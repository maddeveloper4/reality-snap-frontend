import { MapPin, Heart, Edit2, Trash2, CheckCircle, GitMerge, Building2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';

import { formatPrice } from '@/utils/cn';
import { getImageUrl } from '@/utils/media';
import { propertyAPI } from '@/services/api';
import toast from 'react-hot-toast';

const BedIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M4.4668 4.1859V5.55188C4.87482 5.663 5.29563 5.7203 5.71852 5.72231C6.15807 5.72472 6.59591 5.66739 7.02002 5.55188V4.1859C6.1805 3.9876 5.30632 3.9876 4.4668 4.1859ZM8.29664 5.55188V4.1859C9.1361 3.9871 10.0104 3.9871 10.8499 4.1859V5.55188C10.4258 5.66739 9.98791 5.72472 9.54836 5.72231C9.12547 5.7203 8.70467 5.663 8.29664 5.55188Z" fill="#222222"/>
    <path fillRule="evenodd" clipRule="evenodd" d="M13.4048 6.50064V1.27673H1.91529V6.50064C1.54295 6.63178 1.22035 6.87497 0.991768 7.19681C0.763189 7.51865 0.639844 7.90336 0.638672 8.29811V12.1279H2.24912L1.48315 14.0429H2.85806L3.62403 12.1279H11.6961L12.462 14.0429H13.8369L13.071 12.1279H14.6814V8.29811C14.6802 7.90336 14.5569 7.51865 14.3283 7.19681C14.0997 6.87497 13.7771 6.63178 13.4048 6.50064ZM3.1919 2.55335H12.1282V6.38319H3.1919V2.55335ZM13.4048 10.8513H1.91529V8.29811C1.91529 7.9464 2.20189 7.6598 2.55359 7.6598H12.7665C13.1182 7.6598 13.4048 7.9464 13.4048 8.29811V10.8513Z" fill="#222222"/>
  </svg>
);

const BathIcon = () => (
  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#clip0_2867_28398)">
      <path d="M10.7542 5.10652C11.0114 5.46844 11.1665 5.90695 11.1691 6.38313H13.114C13.0791 6.47532 13.0514 6.57007 13.031 6.66654L12.2606 10.9623C12.1968 11.2675 11.884 11.4896 11.5176 11.4896H3.80175C3.43537 11.4896 3.12323 11.2675 3.0626 10.9802L2.2845 6.64803C2.26516 6.55798 2.23935 6.46946 2.20726 6.38313H7.06542C7.39542 6.40675 7.65968 6.67356 7.65968 7.01122V8.29805H10.2129V6.38313C10.2129 6.04455 10.0784 5.71984 9.839 5.48043C9.59958 5.24102 9.27487 5.10652 8.93629 5.10652H5.74476V2.0969C5.74476 1.59072 6.11306 1.27667 6.70541 1.27667C7.29393 1.27667 7.65968 1.59072 7.65968 2.0969V2.54882H8.93629V2.0969C8.93629 0.880924 7.99798 6.10352e-05 6.70541 6.10352e-05C5.40965 6.10352e-05 4.46815 0.881563 4.46815 2.0969V5.10652H0V6.38313H0.292344C0.658733 6.38313 0.970865 6.60526 1.0315 6.8925L1.8096 11.224C1.92194 11.7602 2.2711 12.2045 2.73897 12.477L2.11471 14.0428H3.48898L3.99835 12.7662H11.3216L11.8304 14.0428H13.2047L12.5797 12.4764C13.0483 12.2019 13.3987 11.7532 13.5136 11.2062L14.284 6.91101C14.3485 6.60462 14.6606 6.38313 15.027 6.38313H15.3194V5.10652H10.7542Z" fill="#222222"/>
    </g>
    <defs>
      <clipPath id="clip0_2867_28398">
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

const AreaIcon = () => (
  <svg width="16" height="15" viewBox="0 0 19 18" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#area-clip)">
      <path d="M4.06428 17.6096H14.1078C16.1229 17.6096 17.7599 16.0587 17.7599 14.1496V13.573C17.7599 13.2554 17.4865 12.9963 17.1512 12.9963C16.816 12.9963 16.5425 13.2554 16.5425 13.573V14.1496C16.5425 15.4212 15.45 16.4563 14.1078 16.4563H4.06428C2.72205 16.4563 1.6295 15.4212 1.6295 14.1496V4.63476C1.6295 3.36317 2.72205 2.32812 4.06428 2.32812H4.67298C5.00825 2.32812 5.28167 2.06908 5.28167 1.75146C5.28167 1.43385 5.00824 1.1748 4.67298 1.1748H4.06428C2.04917 1.1748 0.412109 2.7257 0.412109 4.63476V14.1496C0.412109 16.0587 2.04917 17.6096 4.06428 17.6096Z" fill="currentColor" stroke="currentColor" strokeWidth="0.6"/>
      <path d="M18.5869 4.65869C18.5869 4.31412 18.2595 4.03845 17.8841 4.09846C17.5896 4.14404 17.3854 4.40857 17.3854 4.69312V7.4875C17.3854 7.61866 17.22 7.6809 17.1238 7.58976L10.9899 1.77865C10.8937 1.68751 10.9629 1.53078 11.0978 1.53078H14.0474C14.3478 1.53078 14.6247 1.33738 14.6716 1.05837C14.735 0.702682 14.4428 0.392578 14.0803 0.392578H11.0767C9.74854 0.392578 8.67383 1.41073 8.67383 2.66899V5.48337C8.67383 5.76792 8.87798 6.03025 9.17248 6.07803C9.54793 6.13805 9.87526 5.86128 9.87526 5.5178V2.68896C9.87526 2.5578 10.0407 2.49556 10.1369 2.5867L16.2708 8.39781C16.367 8.48895 16.2978 8.64568 16.1629 8.64568H13.2133C12.9129 8.64568 12.636 8.83908 12.5891 9.11809C12.5257 9.47378 12.8179 9.78388 13.1804 9.78388H16.184C17.5122 9.78388 18.5869 8.76573 18.5869 7.50747L18.5869 4.65869Z" fill="currentColor" stroke="currentColor" strokeWidth="0.6"/>
    </g>
    <defs><clipPath id="area-clip"><rect width="19" height="18" fill="white"/></clipPath></defs>
  </svg>
);

/**
 * Property card — matches the Realto reference exactly:
 * inset rounded image with an approval pill (RERA / HMDA) top-left and a heart
 * top-right, navy title, green pin + locality, pale-green feature chips, then a
 * "Price" block paired with either a posted-age stamp or a green CTA.
 */
function Chip({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-2 rounded-full bg-[#ECFCE6] px-4 py-2 text-[14px] font-bold text-[#1D293D]">
      <Icon />
      {children}
    </span>
  );
}

export default function PropertyCard({
  property,
  href,
  cta,
  postedAgo,
  saved,
  onToggleSave,
}) {
  // Use property.isSaved from backend if saved is not explicitly passed
  const initialSaved = saved !== undefined ? saved : (property?.isSaved || false);

  // Uncontrolled by default so the heart still works without a save handler;
  // pass `saved` + `onToggleSave` to drive it from a parent instead.
  const [localSaved, setLocalSaved] = useState(initialSaved);

  // Sync state if initialSaved prop changes asynchronously
  useEffect(() => {
    setLocalSaved(initialSaved);
  }, [initialSaved]);

  const isControlled = typeof onToggleSave === 'function';
  const isSaved = isControlled ? saved !== undefined ? saved : localSaved : localSaved;
  const { user } = useAuth();
  const isAdmin = user && ['admin', 'moderator', 'content_manager'].includes(user.role);

  // Conditionally use compare context (since this component might be used where CompareProvider isn't ready, though it's global now)
  const compareContext = require('@/context/CompareContext');
  const { compareIds = [], toggleCompare } = compareContext.useCompare ? compareContext.useCompare() : {};
  const isCompared = compareIds.includes(property?._id);

  if (!property) return null;

  const {
    _id: propId,
    title,
    price,
    media,
    address,
    propertyType,
    approvalLabel,
  } = property;

  const bedrooms = property.features?.bedrooms || property.bedrooms;
  const bathrooms = property.features?.bathrooms || property.bathrooms;
  const area = property.features?.areaSqFt || property.area;

  const link = href || `/properties/${propId}`;
  const rawCover = media?.[0]?.url || media?.[0];
  const cover = getImageUrl(rawCover);
  const locality = [address?.locality, address?.city].filter(Boolean).join(', ');
  const isLand = propertyType === 'land' || propertyType === 'plot';

  return (
    <article className="group flex flex-col w-full rounded-[20px] border border-[#E6E9ED] dark:border-white/10 bg-white dark:bg-[var(--card)] p-[20px] gap-[12px] shadow-[0px_2px_8px_rgba(0,0,0,0.06)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg">
      <div className="relative overflow-hidden rounded-xl">
        <Link href={link} className="block aspect-[4/3] bg-ink-50 dark:bg-white/5">
          {cover ? (
            <img
              src={cover}
              alt={title || 'Property'}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
              onError={(e) => {
                e.target.onerror = null;
                e.target.src = 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?w=800&q=80';
              }}
            />
          ) : (
            <span className="grid h-full w-full place-items-center text-ink-300">
              <Building2 size={40} />
            </span>
          )}
        </Link>

        {/* Listing type tag */}
        <span className="absolute left-[16px] top-[16px] bg-[#ECFCE6] text-[#1D293D] text-[12px] font-bold px-3 py-1.5 rounded-full z-10 capitalize shadow-sm">
          {property.listingType === 'rent' ? 'Rent' : 'Sale'}
        </span>

        {isAdmin && (
          <div className="absolute left-3 bottom-3 flex gap-2 z-10">
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                window.location.href = `/admin/properties/${propId}/edit`;
              }}
              className="grid h-8 w-8 place-items-center rounded-full bg-blue-500/90 text-white shadow-sm backdrop-blur transition hover:scale-105 active:scale-95"
              title="Edit Property"
            >
              <Edit2 size={14} />
            </button>
            <button
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                if (window.confirm('Delete this property?')) {
                  console.log('Delete property', propId);
                  // Implement actual delete logic here in the future
                }
              }}
              className="grid h-8 w-8 place-items-center rounded-full bg-red-500/90 text-white shadow-sm backdrop-blur transition hover:scale-105 active:scale-95"
              title="Delete Property"
            >
              <Trash2 size={14} />
            </button>
          </div>
        )}

        <div className="absolute right-[16px] top-[16px] flex flex-col gap-2 z-10">
          <button
            type="button"
            onClick={async (e) => {
              e.preventDefault();
              e.stopPropagation();
              if (isControlled) {
                onToggleSave(property);
              } else {
                if (!user) {
                  toast.error('Please login to save properties');
                  return;
                }
                const newSavedState = !localSaved;
                setLocalSaved(newSavedState);
                try {
                  await propertyAPI.save(propId);
                  toast.success(newSavedState ? 'Property saved!' : 'Property removed from saved');
                } catch (err) {
                  setLocalSaved(!newSavedState);
                  toast.error('Failed to save property');
                }
              }
            }}
            aria-label={isSaved ? 'Remove from favourites' : 'Save to favourites'}
            aria-pressed={isSaved}
            className="transition-transform hover:scale-110 drop-shadow-md"
          >
            <Heart
              style={{ width: '37px', height: '33px' }}
              fill={isSaved ? '#FF1F2A' : 'rgba(75, 86, 107, 1)'}
              stroke={isSaved ? '#FF1F2A' : 'white'}
              strokeWidth={1.5}
            />
          </button>

          {toggleCompare && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();
                toggleCompare(propId);
              }}
              aria-label={isCompared ? 'Remove from comparison' : 'Add to compare'}
              aria-pressed={isCompared}
              title="Compare Property"
              className="grid h-9 w-9 place-items-center rounded-full bg-white dark:bg-[#101D33] text-ink-600 shadow-sm backdrop-blur transition hover:scale-105 hover:text-brand-600 active:scale-95"
            >
              <GitMerge size={17} className={isCompared ? 'text-brand-500' : ''} />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3.5">
        <Link href={link} className="flex items-center gap-1.5 group">
          <h3 className="line-clamp-2 text-[20px] font-semibold leading-[30px] text-[#222222] dark:text-[#F5F7F6] transition group-hover:text-brand-600">
            {title}
          </h3>
          {property.isVerified && (
            <CheckCircle className="text-[#0E9B00] flex-shrink-0" size={18} fill="currentColor" stroke="white" title="Verified Property" />
          )}
        </Link>

        {property.description ? (
          <p className="mt-1 text-[16px] font-normal leading-[24px] text-[#555555] dark:text-[#B4BFBA] line-clamp-2">
            {property.description.length > 80 ? property.description.slice(0, 80) + '...' : property.description}
          </p>
        ) : locality ? (
          <p className="mt-1 flex items-center gap-2 text-[16px] font-medium leading-snug text-[#222222] dark:text-[#B4BFBA]">
            <svg width="14" height="18" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
              <path d="M16 8C16 12.418 8 20 8 20C8 20 0 12.418 0 8C0 5.87827 0.842855 3.84344 2.34315 2.34315C3.84344 0.842855 5.87827 0 8 0C10.1217 0 12.1566 0.842855 13.6569 2.34315C15.1571 3.84344 16 5.87827 16 8Z" fill="#0E9B00"/>
              <path d="M8.00078 8.80039C8.31904 8.80039 8.62426 8.67396 8.84931 8.44892C9.07435 8.22388 9.20078 7.91865 9.20078 7.60039C9.20078 7.28213 9.07435 6.97691 8.84931 6.75186C8.62426 6.52682 8.31904 6.40039 8.00078 6.40039C7.68252 6.40039 7.3773 6.52682 7.15225 6.75186C6.92721 6.97691 6.80078 7.28213 6.80078 7.60039C6.80078 7.91865 6.92721 8.22388 7.15225 8.44892C7.3773 8.67396 7.68252 8.80039 8.00078 8.80039Z" fill="white" stroke="white" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="line-clamp-1">{locality}</span>
          </p>
        ) : null}

        <div className="mt-3 flex flex-wrap gap-2">
          {isLand ? (
            <>
              {area > 0 && <Chip icon={AreaIcon}>{area} Sq.Yards</Chip>}
              <Chip icon={HouseTypeIcon}>Plot/Land</Chip>
            </>
          ) : (
            <>
              {area > 0 && <Chip icon={AreaIcon}>{area} sq.ft</Chip>}
              {bedrooms > 0 && <Chip icon={BedIcon}>{bedrooms} Bed</Chip>}
              {bathrooms > 0 && <Chip icon={BathIcon}>{bathrooms} Bath</Chip>}
              {propertyType && (
                <Chip icon={HouseTypeIcon}>
                  <span className="capitalize">{String(propertyType).replace(/_/g, ' ')}</span>
                </Chip>
              )}
            </>
          )}
        </div>

        <div className="mt-auto pt-4 flex items-end justify-between gap-3">
          <div>
            <p className="text-[11px] text-ink-400 dark:text-[#B4BFBA]">Price</p>
            <p className="text-lg font-bold text-ink-900 dark:text-[#F5F7F6]">
              {formatPrice(price)}{property.listingType === 'rent' ? <span className="text-[11px] font-normal text-slate-500 dark:text-[#B4BFBA]">/mo</span> : ''}
            </p>
          </div>

          {cta ? (
            <Link
              href={link}
              className="rounded-[8px] bg-[#0E9B00] hover:bg-[#0B7A00] px-[20px] py-[14px] text-[16px] font-semibold text-white transition-colors text-center"
            >
              {cta}
            </Link>
          ) : postedAgo ? (
            <span className="pb-1 text-xs text-ink-300 dark:text-slate-500 dark:text-[#B4BFBA]">{postedAgo}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
