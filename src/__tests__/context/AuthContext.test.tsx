import React from 'react';
import { render, screen, act } from '@testing-library/react';
import '@testing-library/jest-dom';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { authAPI } from '@/services/api';

import { useRouter } from 'next/router';

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

jest.mock('@/services/api', () => ({
  authAPI: {
    getMe: jest.fn(),
    login: jest.fn(),
    logout: jest.fn(),
  },
}));

const mockPush = jest.fn();

beforeEach(() => {
  localStorage.clear();
  jest.clearAllMocks();
  (useRouter as jest.Mock).mockReturnValue({ push: mockPush });
});

const TestComponent = () => {
  const { user, loading, login, logout } = useAuth();
  
  if (loading) return <div>Loading...</div>;
  
  return (
    <div>
      <div data-testid="user">{user ? user.name : 'No User'}</div>
      <button onClick={() => login('test@example.com', 'password')}>Login</button>
      <button onClick={logout}>Logout</button>
    </div>
  );
};

describe('AuthContext', () => {


  it('sets user when checkAuth succeeds', async () => {
    localStorage.setItem('token', 'fake-token');
    (authAPI.getMe as jest.Mock).mockResolvedValue({ data: { data: { user: { name: 'John Doe' } } } });

    await act(async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
    });

    expect(screen.getByTestId('user')).toHaveTextContent('John Doe');
    expect(authAPI.getMe).toHaveBeenCalledTimes(1);
  });

  it('does not call getMe if there is no token', async () => {
    await act(async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
    });

    expect(screen.getByTestId('user')).toHaveTextContent('No User');
    expect(authAPI.getMe).not.toHaveBeenCalled();
  });

  it('logs user in successfully', async () => {
    const user = userEvent.setup();
    (authAPI.login as jest.Mock).mockResolvedValue({
      data: { data: { accessToken: 'new-token', refreshToken: 'new-refresh', user: { name: 'Jane Doe' } } }
    });
    (authAPI.getMe as jest.Mock).mockResolvedValue({
      data: { data: { user: { name: 'Jane Doe' } } }
    });

    await act(async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
    });

    await act(async () => {
      await user.click(screen.getByText('Login'));
    });

    expect(localStorage.getItem('token')).toBe('new-token');
    expect(screen.getByTestId('user')).toHaveTextContent('Jane Doe');
  });

  it('logs user out successfully', async () => {
    const user = userEvent.setup();
    localStorage.setItem('token', 'old-token');
    (authAPI.getMe as jest.Mock).mockResolvedValue({ data: { data: { user: { name: 'John Doe' } } } });
    (authAPI.logout as jest.Mock).mockResolvedValue({});

    await act(async () => {
      render(
        <AuthProvider>
          <TestComponent />
        </AuthProvider>
      );
    });

    await act(async () => {
      await user.click(screen.getByText('Logout'));
    });

    expect(localStorage.getItem('token')).toBeNull();
    expect(authAPI.logout).toHaveBeenCalledTimes(1);
  });
});
