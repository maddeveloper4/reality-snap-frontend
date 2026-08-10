'use client';
import { useState } from 'react';
import Link from 'next/link';
import { FiMapPin, FiHeart } from 'react-icons/fi';
import { LuBedDouble, LuBath, LuRuler } from 'react-icons/lu';
import { MdOutlineApartment } from 'react-icons/md';
import { formatPrice } from '@/utils/cn';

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
  saved = false,
  onToggleSave,
}) {
  // Uncontrolled by default so the heart still works without a save handler;
  // pass `saved` + `onToggleSave` to drive it from a parent instead.
  const [localSaved, setLocalSaved] = useState(false);
  const isControlled = typeof onToggleSave === 'function';
  const isSaved = isControlled ? saved : localSaved;

  if (!property) return null;

  const {
    _id,
    title,
    price,
    images,
    address,
    propertyType,
    bedrooms,
    bathrooms,
    area,
    approvalLabel,
  } = property;

  const link = href || `/properties/${_id}`;
  const cover = images?.[0]?.url || images?.[0];
  const locality = [address?.locality, address?.city].filter(Boolean).join(', ');
  const isLand = propertyType === 'land' || propertyType === 'plot';

  return (
    <article className="group flex flex-col rounded-2xl border border-ink-100 dark:border-white/10 bg-white dark:bg-[var(--card)] p-3 shadow-soft transition hover:shadow-lift">
      <div className="relative overflow-hidden rounded-xl">
        <Link href={link} className="block aspect-[4/3] bg-ink-50 dark:bg-white/5">
          {cover ? (
            <img
              src={cover}
              alt={title || 'Property'}
              loading="lazy"
              className="h-full w-full object-cover transition duration-300 group-hover:scale-[1.03]"
            />
          ) : (
            <span className="grid h-full w-full place-items-center text-ink-300">
              <MdOutlineApartment size={40} />
            </span>
          )}
        </Link>

        {approvalLabel && (
          <span className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1 text-[11px] font-semibold text-ink-900 shadow-sm backdrop-blur">
            {approvalLabel}
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.preventDefault();
            e.stopPropagation();
            isControlled ? onToggleSave(property) : setLocalSaved((s) => !s);
          }}
          aria-label={isSaved ? 'Remove from favourites' : 'Save to favourites'}
          aria-pressed={isSaved}
          className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-white/95 text-ink-600 shadow-sm backdrop-blur transition hover:scale-105 hover:text-brand-600 active:scale-95"
        >
          <FiHeart size={17} className={isSaved ? 'fill-brand-500 text-brand-500' : ''} />
        </button>
      </div>

      <div className="flex flex-1 flex-col px-1 pt-3.5">
        <Link href={link}>
          <h3 className="line-clamp-1 text-[15px] font-semibold text-ink-900 dark:text-white transition group-hover:text-brand-600">
            {title}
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
              {formatPrice(price)}{property.listingType === 'rent' ? <span className="text-[11px] font-normal text-slate-500">/mo</span> : ''}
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
            <span className="pb-1 text-xs text-ink-300 dark:text-slate-500">{postedAgo}</span>
          ) : null}
        </div>
      </div>
    </article>
  );
}
