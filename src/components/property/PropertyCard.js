'use client';
import { useState } from 'react';
import Link from 'next/link';
import { useAuth } from '@/context/AuthContext';
import { FiMapPin, FiHeart, FiEdit2, FiTrash2, FiCheckCircle, FiGitMerge } from 'react-icons/fi';
import { LuBedDouble, LuBath, LuRuler } from 'react-icons/lu';
import { MdOutlineApartment } from 'react-icons/md';
import { formatPrice } from '@/utils/cn';
import { propertyAPI } from '@/services/api';
import toast from 'react-hot-toast';

/**
 * Property card — matches the Realto reference exactly:
 * inset rounded image with an approval pill (RERA / HMDA) top-left and a heart
 * top-right, navy title, green pin + locality, pale-green feature chips, then a
 * "Price" block paired with either a posted-age stamp or a green CTA.
 */
function Chip({ icon: Icon, children }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#ECFCE6] border border-[#0E9B00]/20 px-3 py-1.5 text-[11px] font-bold text-[#0E9B00]">
      <Icon size={14} />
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
  const isControlled = typeof onToggleSave === 'function';
  const isSaved = isControlled ? initialSaved : localSaved;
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
    <article className="group flex flex-col rounded-2xl border border-ink-100 dark:border-white/10 bg-white dark:bg-[var(--card)] p-3 shadow-soft transition-all duration-300 hover:-translate-y-1.5 hover:shadow-lift">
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

        <div className="absolute right-3 top-3 flex flex-col gap-2 z-10">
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
                  setLocalSaved(!newSavedState); // Revert on failure
                  toast.error('Failed to save property');
                }
              }
            }}
            aria-label={isSaved ? 'Remove from favourites' : 'Save to favourites'}
            aria-pressed={isSaved}
            className="grid h-9 w-9 place-items-center rounded-full bg-white dark:bg-slate-900/95 text-ink-600 shadow-sm backdrop-blur transition hover:scale-105 hover:text-brand-600 active:scale-95"
          >
            <FiHeart size={17} className={isSaved ? 'fill-brand-500 text-brand-500' : ''} />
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
          <h3 className="line-clamp-1 flex items-center gap-1.5 text-[15px] font-semibold text-ink-900 dark:text-white transition group-hover:text-brand-600">
            {title}
            {property.isVerified && (
              <FiCheckCircle size={16} className="text-brand-500 shrink-0" title="Verified Property" />
            )}
          </h3>
        </Link>

        {locality && (
          <p className="mt-1.5 flex items-center gap-1.5 text-[13px] text-ink-400 dark:text-slate-400">
            <FiMapPin size={14} className="shrink-0 text-brand-500" />
            <span className="line-clamp-1">{locality}</span>
          </p>
        )}

        <div className="mt-3 flex flex-wrap gap-2">
          {isLand ? (
            <>
              {area > 0 && <Chip icon={LuRuler}>{area} Sq.Yards</Chip>}
              <Chip icon={MdOutlineApartment}>Plot/Land</Chip>
            </>
          ) : (
            <>
              {bedrooms > 0 && <Chip icon={LuBedDouble}>{bedrooms}</Chip>}
              {bathrooms > 0 && <Chip icon={LuBath}>{bathrooms}</Chip>}
              {propertyType && (
                <Chip icon={MdOutlineApartment}>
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
