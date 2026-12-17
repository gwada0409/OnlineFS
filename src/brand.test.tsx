import { readFileSync } from 'node:fs';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { APP_NAME, APP_TITLE } from './lib/brand';
import { LoginPage } from './pages/LoginPage';

vi.mock('./contexts/AuthContext', () => ({ useAuth: () => ({ login: vi.fn() }) }));

describe('HELESYS branding', () => {
  it('keeps the browser, mobile installation and offline labels in sync', () => {
    const html = new DOMParser().parseFromString(readFileSync('index.html', 'utf8'), 'text/html');
    expect(APP_TITLE).toBe('HELESYS — Hiblow Electronic Leave System');
    expect(html.title).toBe(APP_TITLE);
    for (const name of ['application-name', 'apple-mobile-web-app-title']) {
      expect(html.querySelector(`meta[name="${name}"]`)?.getAttribute('content')).toBe(APP_NAME);
    }
    const offline = readFileSync('public/offline.html', 'utf8');
    expect(offline).toContain(APP_NAME);
    expect(offline).not.toContain('OnlineFS');
  });

  it('identifies both login modes and the compact phone header', () => {
    const { container } = render(<LoginPage />);
    for (const selector of ['.mobile-login-brand', '.overlay-right', '.overlay-left']) {
      const brand = container.querySelector(selector);
      expect(brand).toHaveTextContent('HELESYS');
      expect(brand).toHaveTextContent('Hiblow Electronic Leave System');
    }
    fireEvent.click(screen.getByRole('button', { name: 'Admin' }));
    expect(screen.getByPlaceholderText('Enter username')).toHaveFocus();
    fireEvent.click(screen.getByRole('button', { name: 'Employee' }));
    expect(screen.getByPlaceholderText('e.g. 12-345')).toHaveFocus();
  });
});
