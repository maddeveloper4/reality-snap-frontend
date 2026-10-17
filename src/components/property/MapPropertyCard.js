import { MapPin, BedDouble, Bath, Ruler, Building2 } from 'lucide-react';
import React from 'react';
import Link from 'next/link';

import { formatPrice } from '@/utils/cn';
import { getImageUrl } from '@/utils/media';

const BedIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4.4668 4.1859V5.55188C4.87482 5.663 5.29563 5.7203 5.71852 5.72231C6.15807 5.72472 6.59591 5.66739 7.02002 5.55188V4.1859C6.1805 3.9876 5.30632 3.9876 4.4668 4.1859ZM8.29664 5.55188V4.1859C9.1361 3.9871 10.0104 3.9871 10.8499 4.1859V5.55188C10.4258 5.66739 9.98791 5.72472 9.54836 5.72231C9.12547 5.7203 8.70467 5.663 8.29664 5.55188Z" fill="#222222"/>
    <path fillRule="evenodd" clipRule="evenodd" d="M13.4048 6.50064V1.27673H1.91529V6.50064C1.54295 6.63178 1.22035 6.87497 0.991768 7.19681C0.763189 7.51865 0.639844 7.90336 0.638672 8.29811V12.1279H2.24912L1.48315 14.0429H2.85806L3.62403 12.1279H11.6961L12.462 14.0429H13.8369L13.071 12.1279H14.6814V8.29811C14.6802 7.90336 14.5569 7.51865 14.3283 7.19681C14.0997 6.87497 13.7771 6.63178 13.4048 6.50064ZM3.1919 2.55335H12.1282V6.38319H3.1919V2.55335ZM13.4048 10.8513H1.91529V8.29811C1.91529 7.9464 2.20189 7.6598 2.55359 7.6598H12.7665C13.1182 7.6598 13.4048 7.9464 13.4048 8.29811V10.8513Z" fill="#222222"/>
  </svg>
);

const BathIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_map_bath)">
      <path d="M10.7542 5.10652C11.0114 5.46844 11.1665 5.90695 11.1691 6.38313H13.114C13.0791 6.47532 13.0514 6.57007 13.031 6.66654L12.2606 10.9623C12.1968 11.2675 11.884 11.4896 11.5176 11.4896H3.80175C3.43537 11.4896 3.12323 11.2675 3.0626 10.9802L2.2845 6.64803C2.26516 6.55798 2.23935 6.46946 2.20726 6.38313H7.06542C7.39542 6.40675 7.65968 6.67356 7.65968 7.01122V8.29805H10.2129V6.38313C10.2129 6.04455 10.0784 5.71984 9.839 5.48043C9.59958 5.24102 9.27487 5.10652 8.93629 5.10652H5.74476V2.0969C5.74476 1.59072 6.11306 1.27667 6.70541 1.27667C7.29393 1.27667 7.65968 1.59072 7.65968 2.0969V2.54882H8.93629V2.0969C8.93629 0.880924 7.99798 6.10352e-05 6.70541 6.10352e-05C5.40965 6.10352e-05 4.46815 0.881563 4.46815 2.0969V5.10652H0V6.38313H0.292344C0.658733 6.38313 0.970865 6.60526 1.0315 6.8925L1.8096 11.224C1.92194 11.7602 2.2711 12.2045 2.73897 12.477L2.11471 14.0428H3.48898L3.99835 12.7662H11.3216L11.8304 14.0428H13.2047L12.5797 12.4764C13.0483 12.2019 13.3987 11.7532 13.5136 11.2062L14.284 6.91101C14.3485 6.60462 14.6606 6.38313 15.027 6.38313H15.3194V5.10652H10.7542Z" fill="#222222"/>
    </g>
    <defs>
      <clipPath id="clip0_map_bath">
        <rect width="15.3194" height="15.3194" fill="white"/>
      </clipPath>
    </defs>
  </svg>
);

const HouseTypeIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1.27734 14.0427H14.0435" stroke="#222222" strokeWidth="1.14895" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M1.88281 14.0428L1.91473 6.3639C1.91473 5.97454 2.09984 5.60435 2.40622 5.3618L6.87437 1.88302C7.33395 1.52557 7.97864 1.52557 8.4446 1.88302L12.9128 5.35541C13.2255 5.59796 13.4042 5.96815 13.4042 6.3639V14.0428" stroke="#222222" strokeWidth="1.14895" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M8.29853 10.8512H7.02191C6.49212 10.8512 6.06445 11.2789 6.06445 11.8087V14.0427H9.25599V11.8087C9.25599 11.2789 8.82832 10.8512 8.29853 10.8512Z" stroke="#222222" strokeWidth="1.14895" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M6.06336 8.77674H4.78674C4.43568 8.77674 4.14844 8.4895 4.14844 8.13843V7.18097C4.14844 6.8299 4.43568 6.54266 4.78674 6.54266H6.06336C6.41443 6.54266 6.70166 6.8299 6.70166 7.18097V8.13843C6.70166 8.4895 6.41443 8.77674 6.06336 8.77674Z" stroke="#222222" strokeWidth="0.995758" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M10.5321 8.77674H9.25549C8.90443 8.77674 8.61719 8.4895 8.61719 8.13843V7.18097C8.61719 6.8299 8.90443 6.54266 9.25549 6.54266H10.5321C10.8832 6.54266 11.1704 6.8299 11.1704 7.18097V8.13843C11.1704 8.4895 10.8832 8.77674 10.5321 8.77674Z" stroke="#222222" strokeWidth="0.995758" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M12.1285 4.46814L12.1093 2.55322H9.30078" stroke="#222222" strokeWidth="0.919162" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
  </svg>
);

function Chip({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFCE6] px-3 py-1 text-[11.5px] font-bold text-[#1D293D] dark:text-[#F5F7F6]">
      <Icon />
      {children}
    </span>
  );
}

export default function MapPropertyCard({ property }) {
  if (!property) return null;

  const {
    _id: propId,
    title,
    price,
    media,
    address,
    propertyType,
    description
  } = property;

  const bedrooms = property.features?.bedrooms || property.bedrooms;
  const bathrooms = property.features?.bathrooms || property.bathrooms;
  const area = property.features?.areaSqFt || property.area;
  const isLand = propertyType === 'land' || propertyType === 'plot';

  const link = `/properties/${property.slug || propId}`;
  const rawCover = media?.[0]?.url || media?.[0];
  const cover = getImageUrl(rawCover);
  const locality = [address?.locality, address?.city].filter(Boolean).join(', ');

  const shortDesc = description 
    ? (description.length > 75 ? description.substring(0, 75) + '...' : description)
    : `A stunning ${bedrooms || 4}-bedroom, ${bathrooms || 3}-bathroom villa in a peaceful suburban neighborhood...`;

  return (
    <article className="group flex flex-col w-[343.5px] h-[371.91px] rounded-[11.07px] border-[0.69px] border-[#E2E8F0] dark:border-white/5 bg-white dark:bg-[#14223A] p-[19.37px] gap-[5.05px] shadow-[0_2px_12px_rgba(0,0,0,0.04)] transition-all hover:shadow-lg justify-between shrink-0">
      <Link href={link} className="block w-[303.37px] h-[176.44px] rounded-[6.92px] bg-slate-100 dark:bg-[#14223A] relative overflow-hidden shrink-0">
        {cover ? (
          <img
            src={cover}
            alt={title || 'Property'}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-105"
            onError={(e) => {
              e.target.onerror = null;
              e.target.src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80';
            }}
          />
        ) : (
          <span className="grid h-full w-full place-items-center text-slate-300">
            <Building2 size={40} />
          </span>
        )}
      </Link>

      <div className="flex flex-col flex-1 justify-between min-h-0 pt-1">
        <div className="flex flex-col gap-[5.05px]">
          <Link href={link}>
            <h3 className="text-[13.84px] font-semibold text-[#000000] dark:text-[#F5F7F6] leading-[150%] line-clamp-1 hover:text-[#0E9B00] transition-colors font-['Inter']">
              {title || locality}
            </h3>
          </Link>
          <p className="text-[11.5px] font-normal text-slate-400 dark:text-[#B4BFBA] line-clamp-2 leading-[150%]">
            {shortDesc}
          </p>

          <div className="flex flex-wrap gap-[5.05px]">
            {isLand ? (
              <>
                {area > 0 && <Chip icon={Ruler}>{area} Sq.Yds</Chip>}
                <Chip icon={HouseTypeIcon}>Plot/Land</Chip>
              </>
            ) : (
              <>
                {bedrooms > 0 && <Chip icon={BedIcon}>{bedrooms}</Chip>}
                {bathrooms > 0 && <Chip icon={BathIcon}>{bathrooms}</Chip>}
                {propertyType && (
                  <Chip icon={HouseTypeIcon}>
                    <span className="capitalize">{propertyType.replace(/_/g, ' ')}</span>
                  </Chip>
                )}
              </>
            )}
          </div>
        </div>

        <div className="flex justify-between items-center w-[303.37px] h-[34.37px] gap-[27.68px]">
          <div>
            <span className="text-[10.5px] text-slate-400 font-semibold block leading-none mb-1">Price</span>
            <p className="text-[15px] font-bold text-[#000000] dark:text-[#F5F7F6] leading-none">
              {price >= 10000000 ? `₹${(price/10000000).toFixed(2)} Cr` : price >= 100000 ? `₹${(price/100000).toFixed(2)} L` : `$${(price || 550000).toLocaleString('en-US')}`}
            </p>
          </div>
          <Link href={link} className="w-[208.69px] h-[34.37px] bg-[#0E9B00] hover:bg-[#0c8500] text-white rounded-[5.54px] text-[12px] font-semibold transition-colors shrink-0 flex items-center justify-center gap-[5.54px] px-[13.84px] py-[9.69px]">
            View Property Details
          </Link>
        </div>
      </div>
    </article>
  );
}
