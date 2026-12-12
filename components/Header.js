'use client';

import BagDrawer from './BagDrawer';
import StoreImage from './StoreImage';

import { useEffect, useRef, useState } from 'react';
import { Bag, ChevronDown, ChevronLeft, ChevronRight, List, Person, X } from 'react-bootstrap-icons';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { openBag } from '@/lib/cart';
import { SHOP_COLLECTIONS } from '@/lib/catalog';
import { useCart } from '@/lib/use-cart';

const links = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Collections' },
  { href: '/custom', label: 'Custom' },
  { href: '/customizations', label: 'Customizations' },
  { href: '/contact', label: 'Contact' },
  { href: '/shop-info', label: 'Shop Info' },
];

// Header tabs that open a menu, keyed by their href.
const menus = {
  '/shop': { id: 'collections-menu', items: [['/shop', 'All collections'], ...SHOP_COLLECTIONS.map((collection) => [collection.shopPath, collection.name])] },
  '/customizations': { id: 'customizations-menu', items: [['/customizations/fonts', 'Fonts'], ['/customizations/monograms', 'Monograms'], ['/customizations/motifs', 'Motifs']] },
};

function linkIsActive(pathname, href) {
  if (href === '/') return pathname === '/';
  if (href === '/shop') return pathname === '/shop' || pathname.startsWith('/shop/');
  return pathname === href || pathname.startsWith(`${href}/`);
}

export default function Header({ announcement, ordersOpen = true, pausedMessage }) {
  const menuButton = useRef(null);
  const nav = useRef(null);
  const pathname = usePathname();
  const [cart, , ready] = useCart();
  const itemCount = cart.reduce((count, item) => count + item.quantity, 0);
  const [open, setOpen] = useState(false);
  const [openMenu, setOpenMenu] = useState('');
  const [slide, setSlide] = useState(0);

  useEffect(() => {
    if (!open) return;
    nav.current?.querySelector('a')?.focus();
    const close = (event) => {
      if (event.key === 'Escape') { setOpen(false); menuButton.current?.focus(); }
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [open]);

  useEffect(() => {
    if (!openMenu) return;
    const close = (event) => {
      if (event.key === 'Escape') setOpenMenu('');
      if (event.type === 'pointerdown' && !event.target.closest('.nav-menu')) setOpenMenu('');
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', close); };
  }, [openMenu]);

  // One announcement per line; the paused message replaces them all while orders are closed.
  const lines = (!ordersOpen && pausedMessage) ? [pausedMessage] : String(announcement || '').split('\n').map((line) => line.trim()).filter(Boolean);
  const slides = lines;
  const message = slides[slide % Math.max(slides.length, 1)];
  const step = (by) => setSlide((value) => (value + by + slides.length) % slides.length);
  const showCount = ready && itemCount > 0;

  return (
    <>
    {slides.length > 0 && <div className="announce" role="region" aria-label="Shop announcements">
      {slides.length > 1 && <button type="button" aria-label="Previous announcement" onClick={() => step(-1)}><ChevronLeft aria-hidden="true" /></button>}
      <p aria-live="polite">{message}</p>
      {slides.length > 1 && <button type="button" aria-label="Next announcement" onClick={() => step(1)}><ChevronRight aria-hidden="true" /></button>}
    </div>}
    <header className="site-header">
      <div className="site-bar">
        <div className="header-left">
          <button ref={menuButton} className="menu-toggle" type="button" aria-expanded={open} aria-controls="site-nav" onClick={() => setOpen((value) => !value)}>
            {open ? <X /> : <List />}
            <span>Menu</span>
          </button>
        </div>
        <Link className="brand" href="/">
          <StoreImage src="/images/logo-crest.png" sizes="100px" loading="eager" alt="Love & Co. Embroidery" width="200" height="155" />
        </Link>
        <div className="header-actions">
          <Link className="text-action" aria-label="Account" href="/account" prefetch={false}>
            <Person />
            <span>Account</span>
          </Link>
          <button className="bag-action" type="button" onClick={openBag} aria-label={showCount ? `Open bag, ${itemCount} ${itemCount === 1 ? 'piece' : 'pieces'}` : 'Open bag'}>
            <Bag />
            <span>Bag</span>
            {showCount && <b>{itemCount}</b>}
          </button>
        </div>
      </div>
      <nav ref={nav} id="site-nav" className={`site-nav${open ? ' is-open' : ''}`} aria-label="Main">
        {links.map((link) => menus[link.href] ? (
          <div key={link.href} className="nav-menu">
            <button type="button" aria-expanded={openMenu === link.href} aria-controls={menus[link.href].id} className={linkIsActive(pathname, link.href) ? 'is-active' : ''} onClick={() => setOpenMenu((value) => (value === link.href ? '' : link.href))}>
              {link.label} <ChevronDown aria-hidden="true" />
            </button>
            {openMenu === link.href && (
              <div id={menus[link.href].id} className="nav-dropdown">
                {menus[link.href].items.map(([href, label]) => (
                  <Link key={href} href={href} onClick={() => { setOpenMenu(''); setOpen(false); }}>{label}</Link>
                ))}
              </div>
            )}
          </div>
        ) : (
          <Link key={link.href} href={link.href} onClick={() => setOpen(false)} aria-current={linkIsActive(pathname, link.href) ? 'page' : undefined} className={linkIsActive(pathname, link.href) ? 'is-active' : ''}>{link.label}</Link>
        ))}
      </nav>
      {open && <button className="nav-scrim" type="button" aria-label="Close menu" onClick={() => setOpen(false)} />}
    </header>
    <BagDrawer />
    </>
  );
}
