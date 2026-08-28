import React from 'react';
import { render, screen, act } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import PropertyCard from '@/components/property/PropertyCard';
import { useAuth } from '@/context/AuthContext';
import { propertyAPI } from '@/services/api';
import toast from 'react-hot-toast';

jest.mock('@/context/AuthContext', () => ({
  useAuth: jest.fn(),
}));

jest.mock('@/services/api', () => ({
  propertyAPI: {
    save: jest.fn(),
    delete: jest.fn(),
  },
}));

jest.mock('react-hot-toast', () => ({
  success: jest.fn(),
  error: jest.fn(),
}));

jest.mock('@/context/CompareContext', () => ({
  useCompare: jest.fn().mockReturnValue({ compareIds: [], toggleCompare: jest.fn() }),
}));

describe('PropertyCard', () => {
  const mockProperty = {
    _id: 'prop-1',
    title: 'Modern Apartment',
    price: 15000000,
    address: { locality: 'Banjara Hills', city: 'Hyderabad' },
    propertyType: 'apartment',
    bedrooms: 3,
    bathrooms: 2,
    area: 1500,
    isSaved: false,
  };

  beforeEach(() => {
    jest.clearAllMocks();
    (useAuth as jest.Mock).mockReturnValue({ user: null });
  });

  it('renders property details correctly', () => {
    render(<PropertyCard property={mockProperty} href="" cta={null} postedAgo="" saved={false} onToggleSave={undefined} />);
    
    expect(screen.getByText('Modern Apartment')).toBeInTheDocument();
    expect(screen.getByText(/Banjara Hills, Hyderabad/)).toBeInTheDocument();
    expect(screen.getByText('₹1.50 Cr')).toBeInTheDocument(); // Assuming formatPrice outputs this
  });

  it('allows user to toggle save property', async () => {
    const user = userEvent.setup();
    (useAuth as jest.Mock).mockReturnValue({ user: { _id: 'user-1' } });
    (propertyAPI.save as jest.Mock).mockResolvedValue({ data: { message: 'Property saved' } });

    render(<PropertyCard property={mockProperty} href="" cta={null} postedAgo="" saved={false} onToggleSave={undefined} />);
    
    const saveButton = screen.getByLabelText(/Save to favourites/i);
    await user.click(saveButton);

    expect(propertyAPI.save).toHaveBeenCalledWith('prop-1');
  });

  it('displays admin controls for admin users', () => {
    (useAuth as jest.Mock).mockReturnValue({ user: { role: 'admin' } });

    render(<PropertyCard property={mockProperty} href="" cta={null} postedAgo="" saved={false} onToggleSave={undefined} />);
    
    expect(screen.getByTitle('Edit Property')).toBeInTheDocument();
    expect(screen.getByTitle('Delete Property')).toBeInTheDocument();
  });
});
