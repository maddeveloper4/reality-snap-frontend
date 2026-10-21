import React from 'react';
import '@testing-library/jest-dom';
import { render, screen, fireEvent } from '@testing-library/react';
import PropertyHero from '@/components/property/PropertyHero';

// Mock IntersectionObserver for FloatingSearchBar
class MockIntersectionObserver {
  observe = jest.fn();
  unobserve = jest.fn();
  disconnect = jest.fn();
}
Object.defineProperty(window, 'IntersectionObserver', {
  writable: true,
  configurable: true,
  value: MockIntersectionObserver
});

describe('PropertyHero Dropdown & Filter Selection', () => {
  const defaultFilters = {
    listingType: 'rent',
    propertyType: '',
    locality: '',
    search: '',
    possessionStatus: '',
  };

  const mockSetFilters = jest.fn();
  const mockHandleTabClick = jest.fn();
  const mockHandleFilter = jest.fn();
  const mockSetIsSearchFocused = jest.fn();

  beforeEach(() => {
    jest.clearAllMocks();
  });

  const renderHero = (isRent = true, filters = defaultFilters) => {
    return render(
      <div>
        <div data-testid="outside-area">Outside Area</div>
        <PropertyHero
          isRent={isRent}
          heroData={{ title: 'Properties for Rent', subtitle: 'Find your home' }}
          filters={filters}
          setFilters={mockSetFilters}
          handleTabClick={mockHandleTabClick}
          handleFilter={mockHandleFilter}
          isSearchFocused={false}
          setIsSearchFocused={mockSetIsSearchFocused}
          frequentSearches={{ trendingLocalities: [], popularCategories: [] }}
          setShowFilters={jest.fn()}
        />
      </div>
    );
  };

  it('toggles dropdown open and renders residential options on click', () => {
    renderHero(true);

    // Initial label is All Residential
    const dropdownTrigger = screen.getByText('All Residential');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    // Click to open dropdown
    fireEvent.click(dropdownTrigger);

    // Listbox should now be visible with options
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Apartment' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Villa' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Builder Floor' })).toBeInTheDocument();
  });

  it('selects an option, calls handleTabClick and closes dropdown without fixed backdrop interference', () => {
    renderHero(true);

    const dropdownTrigger = screen.getByText('All Residential');
    fireEvent.click(dropdownTrigger);

    const apartmentOption = screen.getByRole('option', { name: 'Apartment' });
    fireEvent.click(apartmentOption);

    // Verify handleTabClick was called with propertyType: 'apartment'
    expect(mockHandleTabClick).toHaveBeenCalledWith({ propertyType: 'apartment' });
    expect(mockSetFilters).toHaveBeenCalledWith(expect.objectContaining({ propertyType: 'apartment' }));

    // Dropdown should be closed
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('closes dropdown when clicking outside using useRef outside click listener', () => {
    renderHero(true);

    const dropdownTrigger = screen.getByText('All Residential');
    fireEvent.click(dropdownTrigger);
    expect(screen.getByRole('listbox')).toBeInTheDocument();

    // Click outside
    const outsideArea = screen.getByTestId('outside-area');
    fireEvent.mouseDown(outsideArea);

    // Dropdown should close
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();
  });

  it('switches to commercial property types when Commercial tab is selected under rent', () => {
    renderHero(true, { ...defaultFilters, propertyType: 'commercial' });

    // When filters.propertyType is commercial, trigger displays All Commercial
    const dropdownTrigger = screen.getByText('All Commercial');
    fireEvent.click(dropdownTrigger);

    // Commercial options should be rendered
    expect(screen.getByRole('option', { name: 'Offices / Retail' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Warehouses' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Showrooms' })).toBeInTheDocument();
    expect(screen.getByRole('option', { name: 'Coworking Spaces' })).toBeInTheDocument();
  });

  it('passes listingType: rent when clicking Commercial tab under Rent view', () => {
    renderHero(true);

    const commercialTab = screen.getByRole('button', { name: /^commercial$/i });
    fireEvent.click(commercialTab);

    expect(mockHandleTabClick).toHaveBeenCalledWith({
      listingType: 'rent',
      propertyType: 'commercial',
      possessionStatus: '',
    });
  });
});
