import { afterEach, describe, expect, it, vi } from 'vitest';
import api, { ApprovalAPI, LeaveAPI } from './api';

afterEach(() => vi.restoreAllMocks());

describe('successful workflow notification refresh', () => {
  it.each(['approve', 'disapprove'] as const)('refreshes the notification bell after %s succeeds', async action => {
    vi.spyOn(api, 'post').mockResolvedValue({ data: { message: 'Synthetic success' } });
    const listener = vi.fn();
    window.addEventListener('onlinefs:notifications-changed', listener);
    try {
      await ApprovalAPI[action](123, {});
      expect(listener).toHaveBeenCalledTimes(1);
    } finally { window.removeEventListener('onlinefs:notifications-changed', listener); }
  });

  it('retains existing notifications when an approval fails', async () => {
    vi.spyOn(api, 'post').mockRejectedValue(new Error('Synthetic conflict'));
    const listener = vi.fn();
    window.addEventListener('onlinefs:notifications-changed', listener);
    try {
      await expect(ApprovalAPI.approve(123, {})).rejects.toThrow('Synthetic conflict');
      expect(listener).not.toHaveBeenCalled();
    } finally { window.removeEventListener('onlinefs:notifications-changed', listener); }
  });

  it('refreshes pending alerts after employee cancellation', async () => {
    vi.spyOn(api, 'put').mockResolvedValue({ data: {} });
    const listener = vi.fn();
    window.addEventListener('onlinefs:notifications-changed', listener);
    try {
      await LeaveAPI.cancel(123);
      expect(listener).toHaveBeenCalledTimes(1);
    } finally { window.removeEventListener('onlinefs:notifications-changed', listener); }
  });
});
