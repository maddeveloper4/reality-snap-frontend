import React from 'react';
import { render, screen } from '@testing-library/react';
import ComparePage from '@/pages/compare';
import { CompareProvider } from '@/context/CompareContext';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'next/router';

jest.mock('@/context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('next/router', () => ({
  useRouter: jest.fn(),
}));

jest.mock('@/context/CompareContext', () => ({
  useCompare: () => ({
    compareList: [
      {
        _id: '1',
        title: 'Luxury Villa',
        price: 15000000,
        address: { city: 'Mumbai' },
        features: { bedrooms: 4, bathrooms: 4, areaSqFt: 3000 },
        media: [{ url: 'http://image.url' }]
      }
    ],
    removeFromCompare: jest.fn(),
    clearCompare: jest.fn()
  }),
  CompareProvider: ({ children }: any) => <>{children}</>
}));

describe('ComparePage', () => {
  beforeEach(() => {
    (useRouter as jest.Mock).mockReturnValue({ push: jest.fn(), back: jest.fn() });
    (useAuth as jest.Mock).mockReturnValue({ user: null });
  });

  it('renders compare list properly', () => {
    render(<ComparePage />);
    
    expect(screen.getByText('Property Comparison')).toBeInTheDocument();
    expect(screen.getAllByText('Luxury Villa')[0]).toBeInTheDocument();
    expect(screen.getByText('Mumbai')).toBeInTheDocument();
  });
});
