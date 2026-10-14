import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, act } from '@testing-library/react';
import PropertyHero from '@/components/property/PropertyHero';
import MainSearchBar from '@/components/search/MainSearchBar';

beforeAll(() => {
  global.IntersectionObserver = class {
    observe() {}
    unobserve() {}
    disconnect() {}
  } as any;
});

jest.mock('@/context/AuthContext', () => ({
  useAuth: jest.fn().mockReturnValue({ user: null }),
}));

jest.mock('next/router', () => ({
  useRouter: jest.fn().mockReturnValue({ push: jest.fn(), query: {} }),
}));

jest.mock('@/services/api', () => ({
  searchAPI: {
    getFrequent: jest.fn().mockResolvedValue({ data: { data: {} } }),
    autocomplete: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
  savedSearchAPI: {
    getAll: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
  userAPI: {
    getSearchHistory: jest.fn().mockResolvedValue({ data: { data: [] } }),
  },
}));

describe('New Homes tab removal verification', () => {
  describe('PropertyHero', () => {
    it('does not render the "New Homes" tab button under Buy view', () => {
      const mockFilters = {
        listingType: 'sale',
        propertyType: '',
        possessionStatus: '',
      };

      render(
        <PropertyHero
          isRent={false}
          filters={mockFilters}
          setFilters={jest.fn()}
          handleTabClick={jest.fn()}
          handleFilter={jest.fn()}
          isSearchFocused={false}
          setIsSearchFocused={jest.fn()}
          frequentSearches={[]}
          setShowFilters={jest.fn()}
          heroData={{ title: 'Find Your Next Space', subtitle: '' }}
        />
      );

      // Verify New Homes tab button is NOT rendered
      expect(screen.queryByRole('button', { name: /new homes/i })).not.toBeInTheDocument();

      // Verify the other Buy tabs are still present
      expect(screen.getByRole('button', { name: /^buy$/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^commercial$/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^plot\/land$/i })).toBeInTheDocument();
    });
  });

  describe('MainSearchBar', () => {
    it('does not render the "New Homes" tab button in the search tabs', async () => {
      await act(async () => {
        render(<MainSearchBar />);
      });

      // Verify New Homes tab button is NOT rendered
      expect(screen.queryByRole('button', { name: /new homes/i })).not.toBeInTheDocument();

      // Verify the other primary search tabs are still present
      expect(screen.getByRole('button', { name: /^buy$/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^rent$/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^lease$/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^commercial$/i })).toBeInTheDocument();
      expect(screen.getByRole('button', { name: /^plot\/land$/i })).toBeInTheDocument();
    });
  });
});
