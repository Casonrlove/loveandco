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
import { fetchTurnaround } from '@/lib/turnaround-client';

const links = [
  { href: '/', label: 'Home' },
  { href: '/shop', label: 'Collections' },
  { href: '/custom', label: 'Custom' },
  { href: '/contact', label: 'Contact' },
  { href: '/shop-info', label: 'Shop Info' },
];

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
  const [shopOpen, setShopOpen] = useState(false);
  const [slide, setSlide] = useState(0);
  const shopMenu = useRef(null);
  const [turnaroundLabel, setTurnaroundLabel] = useState('Custom-made with care');

  useEffect(() => {
    let active = true;
    fetchTurnaround().then((value) => { if (active && value?.label) setTurnaroundLabel(value.label); });
    return () => { active = false; };
  }, []);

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
    if (!shopOpen) return;
    const close = (event) => {
      if (event.key === 'Escape') setShopOpen(false);
      if (event.type === 'pointerdown' && !shopMenu.current?.contains(event.target)) setShopOpen(false);
    };
    document.addEventListener('keydown', close);
    document.addEventListener('pointerdown', close);
    return () => { document.removeEventListener('keydown', close); document.removeEventListener('pointerdown', close); };
  }, [shopOpen]);

  // One announcement per line; the paused message replaces them all while orders are closed.
  const lines = (!ordersOpen && pausedMessage) ? [pausedMessage] : String(announcement || '').split('\n').map((line) => line.trim()).filter(Boolean);
  const slides = lines.length ? lines : [`${turnaroundLabel} · Shipping time not included`];
  const message = slides[slide % slides.length];
  const step = (by) => setSlide((value) => (value + by + slides.length) % slides.length);
  const showCount = ready && itemCount > 0;

  return (
    <>
    <div className="announce" role="region" aria-label="Shop announcements">
      {slides.length > 1 && <button type="button" aria-label="Previous announcement" onClick={() => step(-1)}><ChevronLeft aria-hidden="true" /></button>}
      <p aria-live="polite">{message}</p>
      {slides.length > 1 && <button type="button" aria-label="Next announcement" onClick={() => step(1)}><ChevronRight aria-hidden="true" /></button>}
    </div>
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
        {links.map((link) => link.href === '/shop' ? (
          <div key={link.href} ref={shopMenu} className="nav-menu">
            <button type="button" aria-expanded={shopOpen} aria-controls="collections-menu" className={linkIsActive(pathname, link.href) ? 'is-active' : ''} onClick={() => setShopOpen((value) => !value)}>
              {link.label} <ChevronDown aria-hidden="true" />
            </button>
            {shopOpen && (
              <div id="collections-menu" className="nav-dropdown">
                <Link href="/shop" onClick={() => { setShopOpen(false); setOpen(false); }}>All collections</Link>
                {SHOP_COLLECTIONS.map((collection) => (
                  <Link key={collection.id} href={collection.shopPath} onClick={() => { setShopOpen(false); setOpen(false); }}>{collection.name}</Link>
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
