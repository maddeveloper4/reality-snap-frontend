import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import LoginPage from '@/pages/auth/login';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/router';
import { authAPI } from '@/services/api';
import toast from 'react-hot-toast';

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

jest.mock('@/context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/services/api', () => ({
  authAPI: {
    googleAuth: jest.fn(),
  },
}));

jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
  error: jest.fn(),
}));

// Mock GoogleLogin component to avoid complex Google OAuth setup
jest.mock('@react-oauth/google', () => ({
  GoogleLogin: () => <div data-testid="google-login-btn">Google Login</div>,
}));

describe('LoginPage', () => {
  const mockPush = jest.fn();
  const mockLogin = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
    (useRouter as jest.Mock).mockReturnValue({
      push: mockPush,
      query: {},
    });
    (useAuth as jest.Mock).mockReturnValue({
      login: mockLogin,
    });
  });

  it('renders login form correctly', () => {
    render(<LoginPage />);
    expect(screen.getByRole('heading', { name: /Welcome Back!/i, hidden: true })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Sign In/i })).toBeInTheDocument();
    expect(screen.getByTestId('google-login-btn')).toBeInTheDocument();
  });

  it('handles successful admin login and redirects to admin dashboard', async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue({ user: { role: 'admin' } });

    render(<LoginPage />);

    await user.type(screen.getByPlaceholderText(/your@email.com/i), 'admin@test.com');
    await user.type(screen.getByPlaceholderText(/Your password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(mockLogin).toHaveBeenCalledWith('admin@test.com', 'password123');
    expect(toast.success).toHaveBeenCalledWith('Login successful!');
    expect(mockPush).toHaveBeenCalledWith('/admin');
  });

  it('handles successful buyer login and redirects to properties list', async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue({ user: { role: 'buyer' } });

    render(<LoginPage />);

    await user.type(screen.getByPlaceholderText(/your@email.com/i), 'buyer@test.com');
    await user.type(screen.getByPlaceholderText(/Your password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(mockLogin).toHaveBeenCalledWith('buyer@test.com', 'password123');
    expect(mockPush).toHaveBeenCalledWith('/properties?listingType=sale');
  });

  it('handles successful agent login and redirects to dashboard', async () => {
    const user = userEvent.setup();
    mockLogin.mockResolvedValue({ user: { role: 'agent' } });

    render(<LoginPage />);

    await user.type(screen.getByPlaceholderText(/your@email.com/i), 'agent@test.com');
    await user.type(screen.getByPlaceholderText(/Your password/i), 'password123');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(mockLogin).toHaveBeenCalledWith('agent@test.com', 'password123');
    expect(mockPush).toHaveBeenCalledWith('/dashboard');
  });

  it('displays error toast on login failure', async () => {
    const user = userEvent.setup();
    const errorResponse = { response: { data: { message: 'Invalid credentials' } } };
    mockLogin.mockRejectedValue(errorResponse);

    render(<LoginPage />);

    await user.type(screen.getByPlaceholderText(/your@email.com/i), 'test@test.com');
    await user.type(screen.getByPlaceholderText(/Your password/i), 'wrong');
    await user.click(screen.getByRole('button', { name: /Sign In/i }));

    expect(mockLogin).toHaveBeenCalledWith('test@test.com', 'wrong');
    expect(toast.error).toHaveBeenCalledWith('Invalid credentials');
    expect(mockPush).not.toHaveBeenCalled();
  });
});
