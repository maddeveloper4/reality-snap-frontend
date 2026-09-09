import React from 'react';

const FavoritesIcon = ({ size = 20, className = '' }) => (
  <svg width={size} height={size} viewBox="0 0 28 25" fill="currentColor" xmlns="http://www.w3.org/2000/svg" className={className}>
    <path d="M25.703 2.2939C24.1444 0.745226 22.1404 0 20.1013 0C18.0856 0 16.0464 0.780158 14.4995 2.2939L14.0073 2.78295L13.5151 2.2939C11.9565 0.745226 9.95248 0 7.91335 0C5.89766 0 3.85853 0.780158 2.3116 2.2939C-0.770534 5.35631 -0.770534 10.34 2.3116 13.4024L2.8038 13.8915L13.9839 25L25.1639 13.8915L25.6561 13.4024C28.7734 10.34 28.7734 5.36795 25.703 2.2939Z" />
  </svg>
);

export default FavoritesIcon;
