import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { FiMapPin, FiHeart, FiEdit2, FiTrash2, FiCheckCircle, FiGitMerge } from 'react-icons/fi';
import { MdOutlineApartment } from 'react-icons/md';
import { formatPrice } from '@/utils/cn';
import { propertyAPI } from '@/services/api';
import toast from 'react-hot-toast';

const BedIcon = () => (
  <svg width="18" height="16" viewBox="0 0 19 17" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path fillRule="evenodd" clipRule="evenodd" d="M16.6667 6.82V0H1.66667V6.82C1.18057 6.99121 0.7594 7.3087 0.460981 7.72888C0.162561 8.14905 0.00153044 8.6513 0 9.16667V14.1667H2.1025L1.1025 16.6667H2.8975L3.8975 14.1667H14.4358L15.4358 16.6667H17.2308L16.2308 14.1667H18.3333V9.16667C18.3318 8.6513 18.1708 8.14905 17.8724 7.72888C17.5739 7.3087 17.1528 6.99121 16.6667 6.82ZM3.33333 1.66667H15V6.66667H3.33333V1.66667ZM16.6667 12.5H1.66667V9.16667C1.66667 8.7075 2.04083 8.33333 2.5 8.33333H15.8333C16.2925 8.33333 16.6667 8.7075 16.6667 9.16667V12.5Z" fill="#222222"/>
  </svg>
);

const BathIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <g clipPath="url(#bath-clip)">
      <path d="M14.04 6.66667C14.3758 7.13917 14.5783 7.71167 14.5817 8.33333H17.1208C17.0753 8.45369 17.039 8.5774 17.0125 8.70333L16.0067 14.3117C15.9233 14.71 15.515 15 15.0367 15H4.96333C4.485 15 4.0775 14.71 3.99833 14.335L2.9825 8.67917C2.95725 8.56161 2.92355 8.44604 2.88167 8.33333H9.22417C9.655 8.36417 10 8.7125 10 9.15333V10.8333H13.3333V8.33333C13.3333 7.89131 13.1577 7.46738 12.8452 7.15482C12.5326 6.84226 12.1087 6.66667 11.6667 6.66667H7.5V2.7375C7.5 2.07667 7.98083 1.66667 8.75417 1.66667C9.5225 1.66667 10 2.07667 10 2.7375V3.3275H11.6667V2.7375C11.6667 1.15 10.4417 0 8.75417 0C7.0625 0 5.83333 1.15083 5.83333 2.7375V6.66667H0V8.33333H0.381667C0.86 8.33333 1.2675 8.62333 1.34667 8.99833L2.3625 14.6533C2.50917 15.3533 2.965 15.9333 3.57583 16.2892L2.76083 18.3333H4.555L5.22 16.6667H14.7808L15.445 18.3333H17.2392L16.4233 16.2883C17.035 15.93 17.4925 15.3442 17.6425 14.63L18.6483 9.0225C18.7325 8.6225 19.14 8.33333 19.6183 8.33333H20V6.66667H14.04Z" fill="#222222"/>
    </g>
    <defs><clipPath id="bath-clip"><rect width="20" height="20" fill="white"/></clipPath></defs>
  </svg>
);

const HouseTypeIcon = () => (
  <svg width="18" height="18" viewBox="0 0 20 20" fill="none" xmlns="http://www.w3.org/2000/svg">
    <path d="M1.66602 18.3335H18.3327" stroke="#222222" strokeWidth="1.5" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
    <path d="M2.45898 18.3334L2.50065 8.30836C2.50065 7.80003 2.74232 7.31674 3.14232 7.00008L8.97565 2.4584C9.57565 1.99173 10.4173 1.99173 11.0256 2.4584L16.859 6.99173C17.2673 7.3084 17.5007 7.7917 17.5007 8.30836V18.3334" stroke="#222222" strokeWidth="1.5" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M10.8327 14.1665H9.16602C8.47435 14.1665 7.91602 14.7248 7.91602 15.4165V18.3332H12.0827V15.4165C12.0827 14.7248 11.5243 14.1665 10.8327 14.1665Z" stroke="#222222" strokeWidth="1.5" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M7.91602 11.4582H6.24935C5.79102 11.4582 5.41602 11.0832 5.41602 10.6248V9.37484C5.41602 8.9165 5.79102 8.5415 6.24935 8.5415H7.91602C8.37435 8.5415 8.74935 8.9165 8.74935 9.37484V10.6248C8.74935 11.0832 8.37435 11.4582 7.91602 11.4582Z" stroke="#222222" strokeWidth="1.3" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M13.75 11.4582H12.0833C11.625 11.4582 11.25 11.0832 11.25 10.6248V9.37484C11.25 8.9165 11.625 8.5415 12.0833 8.5415H13.75C14.2083 8.5415 14.5833 8.9165 14.5833 9.37484V10.6248C14.5833 11.0832 14.2083 11.4582 13.75 11.4582Z" stroke="#222222" strokeWidth="1.3" strokeMiterlimit="10" strokeLinejoin="round"/>
    <path d="M15.8342 5.8335L15.8092 3.3335H12.1426" stroke="#222222" strokeWidth="1.2" strokeMiterlimit="10" strokeLinecap="round" strokeLinejoin="round"/>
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
  const cover = media?.[0]?.url || media?.[0];
  const locality = [address?.locality, address?.city].filter(Boolean).join(', ');
  const isLand = propertyType === 'land' || propertyType === 'plot';

  return (
    <article className="group flex flex-col w-full rounded-[20px] border border-[#E6E9ED] dark:border-white/10 bg-white dark:bg-[var(--card)] p-[20px] gap-[12px] shadow-[0px_2px_8px_rgba(0,0,0,0.06)] transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lg">
      <div className="relative overflow-hidden rounded-xl">
        <Link href={link} className="block aspect-[4/3] bg-ink-50 dark:bg-white dark:bg-slate-900/5">
          {cover ? (
            <img
              src={cover}
              alt={title || 'Property'}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-700 ease-out group-hover:scale-110"
            />
          ) : (
            <span className="grid h-full w-full place-items-center text-ink-300">
              <MdOutlineApartment size={40} />
            </span>
          )}
        </Link>

        {/* Listing type tag */}
        <span className="absolute left-[16px] top-[16px] bg-[#ECFCE6] text-[#1D293D] text-[12px] font-bold px-3 py-1.5 rounded-full z-10 capitalize">
          {property.listingType === 'rent' ? 'Rent' : 'Sale'}
        </span>

        {approvalLabel && (
          <span className="absolute left-3 top-3 rounded-full bg-white dark:bg-slate-900/95 px-3 py-1 text-[11px] font-semibold text-ink-900 shadow-sm backdrop-blur">
            {approvalLabel}
          </span>
        )}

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
              <FiEdit2 size={14} />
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
              <FiTrash2 size={14} />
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
            <FiHeart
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
              className="grid h-9 w-9 place-items-center rounded-full bg-white dark:bg-slate-900/95 text-ink-600 shadow-sm backdrop-blur transition hover:scale-105 hover:text-brand-600 active:scale-95"
            >
              <FiGitMerge size={17} className={isCompared ? 'text-brand-500' : ''} />
            </button>
          )}
        </div>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3.5">
        <Link href={link}>
          <h3 className="line-clamp-2 flex items-center gap-1.5 text-[20px] font-semibold leading-[150%] text-[#222222] dark:text-white transition group-hover:text-brand-600">
            {title}
          </h3>
        </Link>

        {locality && (
          <p className="mt-1 flex items-center gap-2 text-[16px] font-medium leading-none text-[#222222] dark:text-slate-400">
            <svg width="14" height="18" viewBox="0 0 16 20" fill="none" xmlns="http://www.w3.org/2000/svg" className="shrink-0">
              <path d="M16 8C16 12.418 8 20 8 20C8 20 0 12.418 0 8C0 5.87827 0.842855 3.84344 2.34315 2.34315C3.84344 0.842855 5.87827 0 8 0C10.1217 0 12.1566 0.842855 13.6569 2.34315C15.1571 3.84344 16 5.87827 16 8Z" fill="#0E9B00"/>
              <path d="M8.00078 8.80039C8.31904 8.80039 8.62426 8.67396 8.84931 8.44892C9.07435 8.22388 9.20078 7.91865 9.20078 7.60039C9.20078 7.28213 9.07435 6.97691 8.84931 6.75186C8.62426 6.52682 8.31904 6.40039 8.00078 6.40039C7.68252 6.40039 7.3773 6.52682 7.15225 6.75186C6.92721 6.97691 6.80078 7.28213 6.80078 7.60039C6.80078 7.91865 6.92721 8.22388 7.15225 8.44892C7.3773 8.67396 7.68252 8.80039 8.00078 8.80039Z" fill="white" stroke="white" strokeWidth="1.25" strokeLinecap="round" strokeLinejoin="round"/>
            </svg>
            <span className="line-clamp-1">{locality}</span>
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {isLand ? (
            <>
              {area > 0 && <Chip icon={AreaIcon}>{area} Sq.Yards</Chip>}
              <Chip icon={HouseTypeIcon}>Plot/Land</Chip>
            </>
          ) : (
            <>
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

        <div className="mt-4 flex items-end justify-between gap-3 pt-1">
          <div>
            <p className="text-[11px] text-ink-400 dark:text-slate-400">Price</p>
            <p className="text-lg font-bold text-ink-900 dark:text-white">
              {formatPrice(price)}{property.listingType === 'rent' ? <span className="text-[11px] font-normal text-slate-500 dark:text-slate-400">/mo</span> : ''}
            </p>
          </div>

          {cta ? (
            <Link
              href={link}
              className="rounded-lg bg-brand-500 px-4 py-2.5 text-[13px] font-semibold text-white transition hover:bg-brand-600"
            >
              {cta}
            </Link>
          ) : postedAgo ? (
            <span className="pb-1 text-xs text-ink-300 dark:text-slate-500 dark:text-slate-400">{postedAgo}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
