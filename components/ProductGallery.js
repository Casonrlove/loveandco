'use client';

import StoreImage from './StoreImage';

import { useEffect, useRef, useState } from 'react';

export default function ProductGallery(props) {
  return <Gallery key={(props.images || []).join('|')} {...props} />;
}

function Gallery({ images, name, compact, priority, onActivate, show }) {
  const photos = (images || []).filter(Boolean);
  const scroller = useRef(null);
  const pointer = useRef(null);
  const drag = useRef(null);
  const [index, setIndex] = useState(0);

  // Jump to the photo picked elsewhere (color buttons); onScroll updates the active dot.
  useEffect(() => {
    const el = scroller.current;
    if (el && show !== undefined) el.scrollTo({ left: show * el.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  }, [show]);

  if (photos.length === 0) return null;

  const goTo = (next) => {
    const el = scroller.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(photos.length - 1, next));
    setIndex(clamped);
    el.scrollTo({ left: clamped * el.clientWidth, behavior: window.matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth' });
  };

  const onScroll = () => {
    const el = scroller.current;
    if (!el || !el.clientWidth) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== index && next >= 0 && next < photos.length) setIndex(next);
  };

  const onPointerDown = (event) => {
    const el = scroller.current;
    pointer.current = { x: event.clientX, y: event.clientY };
    if (!el || photos.length < 2) return;
    drag.current = { startX: event.clientX, startScroll: el.scrollLeft };
    el.setPointerCapture?.(event.pointerId);
  };

  const onPointerMove = (event) => {
    const el = scroller.current;
    const current = drag.current;
    if (!el || !current) return;
    el.scrollLeft = current.startScroll - (event.clientX - current.startX);
  };

  const onPointerUp = (event) => {
    const start = pointer.current;
    const el = scroller.current;
    pointer.current = null;
    drag.current = null;
    if (el && photos.length > 1) goTo(Math.round(el.scrollLeft / Math.max(el.clientWidth, 1)));
    if (!start || !onActivate) return;
    const dx = Math.abs(event.clientX - start.x);
    const dy = Math.abs(event.clientY - start.y);
    if (dx < 10 && dy < 10) onActivate();
  };

  return (
    <div className={`item-gallery${compact ? ' is-compact' : ''}${photos.length > 1 ? ' is-swipeable' : ''}`}>
      <div
        className="item-swipe"
        ref={scroller}
        role={onActivate ? 'button' : undefined}
        tabIndex={onActivate ? 0 : undefined}
        aria-label={onActivate ? `View ${name}` : undefined}
        onKeyDown={(event) => {
          if (onActivate && (event.key === 'Enter' || event.key === ' ')) { event.preventDefault(); onActivate(); }
        }}
        onScroll={onScroll}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={onPointerUp}
      >
        {photos.map((src, i) => (
          <StoreImage
            key={src}
            src={src}
            alt={name}
            fetchPriority={i === 0 && (priority || !compact) ? 'high' : undefined}
            draggable={false}
            sizes={compact
              ? '(min-width: 1400px) 18vw, (min-width: 1100px) 23vw, (min-width: 760px) 31vw, (min-width: 360px) 47vw, 100vw'
              : '(min-width: 800px) 48vw, 100vw'}
          />
        ))}
      </div>
      {photos.length > 1 && (
        <div className="item-dots" aria-label="Product photos">
          {photos.map((src, i) => (
            <button
              key={src}
              type="button"
              className={i === index ? 'is-active' : ''}
              onClick={(event) => { event.preventDefault(); event.stopPropagation(); goTo(i); }}
              aria-label={`Photo ${i + 1} of ${photos.length}`}
            >
              {!compact && <StoreImage src={src} alt="" width="64" height="64" sizes="64px" draggable={false} />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
