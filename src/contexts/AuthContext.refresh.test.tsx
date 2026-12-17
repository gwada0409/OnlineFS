import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import api from '../lib/api';
import { AuthProvider, useAuth } from './AuthContext';

vi.mock('../lib/api', () => ({ default: { get: vi.fn(), post: vi.fn() } }));

function AccessProbe() {
  const { user, capabilities, accessLoading } = useAuth();
  return <output data-testid="access">{JSON.stringify({ role: user?.role, orgRole: user?.orgRole, capabilities, accessLoading })}</output>;
}

describe('current HR role refresh', () => {
  beforeEach(() => {
    sessionStorage.setItem('token', 'synthetic-token');
    sessionStorage.setItem('user', JSON.stringify({ id: 56, username: 'Synthetic HR', role: 'HRStaff', capabilities: ['PersonalLeave', 'HROperations'] }));
  });
  afterEach(() => sessionStorage.clear());

  it('replaces a stale HRStaff role and stores current HRManager access for reloads', async () => {
    vi.mocked(api.get).mockResolvedValue({ data: { role: 'HRManager', capabilities: ['PersonalLeave', 'Approvals', 'HROperations', 'HRManagement'] } });
    render(<AuthProvider><AccessProbe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId('access')).toHaveTextContent('HRManagement'));
    const stored = JSON.parse(sessionStorage.getItem('user')!);
    expect(stored).toMatchObject({ role: 'HRManager', orgRole: 'HRManager', isApprover: true });
    expect(stored.capabilities).toEqual(['PersonalLeave', 'Approvals', 'HROperations', 'HRManagement']);
    expect(stored.capabilities).not.toContain('SystemOperations');
  });

  it('refreshes permissions on refocus and removes management after a downgrade', async () => {
    vi.mocked(api.get).mockResolvedValueOnce({ data: { role: 'HRManager', capabilities: ['PersonalLeave', 'HROperations', 'HRManagement'] } });
    render(<AuthProvider><AccessProbe /></AuthProvider>);
    await waitFor(() => expect(screen.getByTestId('access')).toHaveTextContent('HRManagement'));
    vi.mocked(api.get).mockResolvedValueOnce({ data: { role: 'HRStaff', capabilities: ['PersonalLeave', 'HROperations'] } });
    act(() => window.dispatchEvent(new Event('focus')));
    await waitFor(() => expect(screen.getByTestId('access')).not.toHaveTextContent('HRManagement'));
    expect(JSON.parse(sessionStorage.getItem('user')!).role).toBe('HRStaff');
  });

  it('does not restore older permissions when concurrent refreshes complete out of order', async () => {
    let completeOld!: (value: any) => void;
    vi.mocked(api.get).mockImplementationOnce(() => new Promise(resolve => { completeOld = resolve; }));
    render(<AuthProvider><AccessProbe /></AuthProvider>);
    vi.mocked(api.get).mockResolvedValueOnce({ data: { role: 'HRStaff', capabilities: ['PersonalLeave', 'HROperations'] } });
    act(() => window.dispatchEvent(new Event('focus')));
    await waitFor(() => expect(screen.getByTestId('access')).toHaveTextContent('"accessLoading":false'));
    await act(async () => completeOld({ data: { role: 'HRManager', capabilities: ['HRManagement'] } }));
    expect(screen.getByTestId('access')).not.toHaveTextContent('HRManagement');
    expect(JSON.parse(sessionStorage.getItem('user')!).role).toBe('HRStaff');
  });
});
