'use client';

import StoreImage from './StoreImage';

import { useModalFocus } from '@/lib/use-modal-focus';

import { Fragment, useMemo, useState } from 'react';
import { Plus, X } from 'react-bootstrap-icons';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { ADDON_QTY_OPTIONS, BUNDLE_ADDONS, CATEGORIES, FAVORITE_SLUGS, NAPKIN_MIN_QTY, NAPKIN_ORDER_DESIGN_FEE, PACKAGE_ORDER_DESIGN_FEE, SHOP_HUB, addonTotal, basePrice, designFee, emptyBundleAddons, findProduct, isBabyBundle, isLittleLove, isMonogramTowel, isPerPersonPackage, isTieredNapkins, needsNameOnly, categoryIds, napkinUnitPrice, normalizeBundleAddons, priceLabel, productHref, productImages, requiresCustomization } from '@/lib/catalog';
import { lineProductId, openBag } from '@/lib/cart';
import { useCart } from '@/lib/use-cart';
import { hasLibraryMenus, colorOptionsFor, isCustomizable, needsSize, sizeOptionsFor, validateDesignItem } from '@/lib/design-options';
import DesignFields, { ColorPills, NotesField, OrderReview, SizePills, applyDesignPatch, designDraftFor, emptyDesignDraft } from './DesignFields';
import FancySelect from './FancySelect';
import FavoritesCarousel from './FavoritesCarousel';
import ProductGallery from './ProductGallery';

const SHOW_BUNDLE_ADDONS = false; // bundle extras are switched off for now

// 0 means the box is empty while someone is typing; leaving the box applies the minimum.
function Stepper({ label, value, min = 1, max, onChange }) {
  return (
    <div className="quantity-stepper">
      <span>{label}</span>
      <div>
        <button type="button" aria-label={`Fewer: ${label}`} disabled={value <= min} onClick={() => onChange(value - 1)}>−</button>
        <input type="number" inputMode="numeric" aria-label={label} min={min} max={max} required value={value || ''}
          onChange={(event) => onChange(Math.min(max, Math.max(0, Math.floor(Number(event.target.value)))))}
          onBlur={() => value < min && onChange(min)} />
        <button type="button" aria-label={`More: ${label}`} disabled={value >= max} onClick={() => onChange(Math.max(min, value + 1))}>+</button>
      </div>
    </div>
  );
}

export default function Shop(props) {
  const pathname = usePathname();
  return <ShopContent key={pathname} {...props} />;
}

// Little Loves filters, matched on the URL name so new listings sort themselves.
// ponytail: beanies only show under All; make this a product field if Studio needs to set it.
const BABY_FILTERS = [['all', 'All', /./], ['bundles', 'Bundles'], ['outfits', 'Outfits', /bubble|sleeper/], ['bibs', 'Bibs', /bib/], ['burp', 'Burp Cloths', /burp/]];

function ShopContent({ category, productKey, products }) {
  const router = useRouter();
  const [, setCart] = useCart();
  const [designDraft, setDesignDraft] = useState(() => designDraftFor(findProduct(products, productKey)));
  const [designError, setDesignError] = useState('');
  const [addingProduct, setAddingProduct] = useState(null);
  const itemDialog = useModalFocus(Boolean(addingProduct), () => setAddingProduct(null));
  const [peopleCount, setPeopleCount] = useState(1);
  const [napkinCount, setNapkinCount] = useState(NAPKIN_MIN_QTY);
  const [justAdded, setJustAdded] = useState(false);
  const [formRound, setFormRound] = useState(0); // remounts the design boxes after Add to bag
  const [addQty, setAddQty] = useState(1);
  const [page, setPage] = useState(0);
  const [filter, setFilter] = useState('all');

  const categoryId = category;
  const rawCategory = CATEGORIES.find((item) => item.id === categoryId);
  const activeCategory = rawCategory?.mergedInto ? CATEGORIES.find((item) => item.id === rawCategory.mergedInto) : rawCategory;
  const activeProduct = findProduct(products, productKey);

  const scrollTop = () => {
    if (typeof window !== 'undefined') window.scrollTo({ top: 0, behavior: 'instant' });
  };

  const openCategory = (id) => {
    scrollTop();
    router.push(id ? `/shop/${id}` : '/shop');
  };

  const openItem = (product) => {
    scrollTop();
    router.push(productHref(product));
  };


  const addToCart = (product, extras = emptyDesignDraft) => {
    const extrasWithRequired = requiresCustomization(product)
      ? { ...extras, wantsDesign: true }
      : extras;
    const line = { ...product, ...extrasWithRequired };
    const error = validateDesignItem(line);
    if (error) {
      setDesignError(error);
      return false;
    }
    setDesignError('');
    setCart((items) => {
      if (!extrasWithRequired.wantsDesign && !isPerPersonPackage(product) && !isTieredNapkins(product)) {
        const existing = items.find((item) => lineProductId(item) === product.id && !item.wantsDesign && !item.isCustom && (item.size || '') === (extras.size || '') && (item.itemColor || '') === (extras.itemColor || '') && (item.extraNotes || '') === (extras.extraNotes || ''));
        if (existing) {
          return items.map((item) => item.id === existing.id ? { ...item, quantity: Math.min(500, item.quantity + addQty) } : item);
        }
      }
      const quantity = isPerPersonPackage(product)
        ? peopleCount
        : (isTieredNapkins(product) ? napkinCount : (isBabyBundle(product) ? 1 : addQty));
      return [...items, {
        ...line,
        id: `${product.id}::${crypto.randomUUID()}`,
        productId: product.id,
        quantity,
        people: isPerPersonPackage(product) ? quantity : undefined,
        bundleAddons: isBabyBundle(product) ? normalizeBundleAddons(extrasWithRequired) : undefined,
        personalization: product.personalization || '',
      }];
    });
    setDesignDraft(designDraftFor(product));
    setFormRound((round) => round + 1);
    setAddQty(1);
    setAddingProduct(null);
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
    openBag();
    return true;
  };

  const startAdd = (product) => {
    setDesignDraft(designDraftFor(product));
    setDesignError('');
    setPeopleCount(1);
    setAddQty(1);
    setNapkinCount(NAPKIN_MIN_QTY);
    setAddingProduct(product);
  };

  // Headline price follows the design toggle so it matches the bag line.
  const headlinePrice = (product) => (
    <p className="item-price">${(basePrice({ ...product, towelSet: designDraft.towelSet }) + (designDraft.wantsDesign ? designFee(product) : 0)).toFixed(2)}</p>
  );

  const peoplePicker = (product) => {
    if (!isPerPersonPackage(product)) return null;
    const each = basePrice(product);
    const total = each * peopleCount;
    return (
      <div className="people-picker">
        <p className="helper">Each person gets one trucker hat and one tote bag.</p>
        <Stepper label="Number of people" value={peopleCount} max={20} onChange={setPeopleCount} />
        <p className="item-price">${(total + PACKAGE_ORDER_DESIGN_FEE).toFixed(2)}</p>
        <p className="helper">${each.toFixed(2)} per person · ${PACKAGE_ORDER_DESIGN_FEE.toFixed(2)} design fee once per order</p>
      </div>
    );
  };

  const setAddonQty = (id, value) => {
    setDesignDraft((current) => ({
      ...current,
      bundleAddons: {
        ...emptyBundleAddons(),
        ...normalizeBundleAddons(current),
        [id]: Number(value) || 0,
      },
    }));
  };

  const addonPicker = (product) => {
    if (!SHOW_BUNDLE_ADDONS || !isBabyBundle(product)) return null;
    const extras = addonTotal({ ...product, bundleAddons: normalizeBundleAddons(designDraft) });
    const bundle = basePrice(product);
    return (
      <div className="addon-picker">
        <p className="helper">Add extra embroidered pieces to this bundle. {BUNDLE_ADDONS.map((addon) => `${addon.label.replace('Additional ', '')} $${addon.price}`).join(', ')} each.</p>
        <div className="addon-picker-grid">
          {BUNDLE_ADDONS.map((addon) => (
            <label key={addon.id}>{addon.label}
              <FancySelect
                value={String(normalizeBundleAddons(designDraft)[addon.id] || 0)}
                onChange={(value) => setAddonQty(addon.id, value)}
                options={ADDON_QTY_OPTIONS}
              />
              <small className="design-note">${addon.price.toFixed(2)} each</small>
            </label>
          ))}
        </div>
        <p className="item-price">${(bundle + extras).toFixed(2)}</p>
        {extras > 0
          ? <p className="helper">Bundle ${bundle.toFixed(2)} · extras ${extras.toFixed(2)}</p>
          : <p className="helper">Bundle ${bundle.toFixed(2)} · extras optional</p>}
      </div>
    );
  };

  const napkinPicker = (product) => {
    if (!isTieredNapkins(product)) return null;
    const each = napkinUnitPrice(napkinCount);
    const total = each * napkinCount;
    return (
      <div className="people-picker">
        <p className="helper">Priced per napkin. {NAPKIN_MIN_QTY} minimum. ${napkinUnitPrice(10)} each for 10–19, ${napkinUnitPrice(20)} each for 20–39, ${napkinUnitPrice(40)} each for 40–59, and ${napkinUnitPrice(60)} each for 60 and up.</p>
        <Stepper label="Quantity" value={napkinCount} min={NAPKIN_MIN_QTY} max={100} onChange={setNapkinCount} />
        <p className="item-price">${(total + NAPKIN_ORDER_DESIGN_FEE).toFixed(2)}</p>
        <p className="helper">${each.toFixed(2)} each · ${NAPKIN_ORDER_DESIGN_FEE.toFixed(2)} design fee once per order</p>
      </div>
    );
  };

  // People packages, napkins and bundles already have their own counts.
  const quantityPicker = (product) => {
    if (isPerPersonPackage(product) || isTieredNapkins(product) || isBabyBundle(product)) return null;
    return <Stepper label="Quantity" value={addQty} max={500} onChange={setAddQty} />;
  };

  const designSection = (product) => (
    <>
      {quantityPicker(product)}
      {colorOptionsFor(product) && <ColorPills value={designDraft.itemColor} options={colorOptionsFor(product)} onChange={(itemColor) => setDesignDraft(applyDesignPatch(designDraft, { itemColor }))} />}
      {needsSize(product) && <SizePills value={designDraft.size} options={sizeOptionsFor(product)} onChange={(size) => setDesignDraft(applyDesignPatch(designDraft, { size }))} />}
      {designOptions(product)}
      <NotesField item={designDraft} onChange={setDesignDraft} />
      {isCustomizable({ ...product, ...designDraft }) && <>
        <h2 className="acknowledge">By placing an order, I am acknowledging the following:</h2>
        <OrderReview item={designDraft} onChange={setDesignDraft} />
      </>}
    </>
  );

  const designOptions = (product) => {
    const required = requiresCustomization(product);
    const fee = designFee(product);
    if (required) {
      return (
        <>
          {!needsNameOnly(product) && <p className="helper">
            {isPerPersonPackage(product)
              ? `Design details are required. A $${PACKAGE_ORDER_DESIGN_FEE} design fee is added once per order.`
              : isTieredNapkins(product)
                ? `Design details are required. A $${NAPKIN_ORDER_DESIGN_FEE} design fee is added once per order.`
                : isMonogramTowel(product)
                  ? 'Choose 1 letter and 1 thread color.'
                  : isLittleLove(product)
                    ? 'Personalization is included: select one or more design options.'
                  : 'Customization is included. Choose a theme and design details, then add any extras below.'}
          </p>}
          <DesignFields
            key={`${product.id}:${formRound}`}
            libraryMenus={hasLibraryMenus(product)}
            item={designDraft}
            onChange={setDesignDraft}
            showTheme={isBabyBundle(product)}
            napkinFields={isTieredNapkins(product)}
            towelFields={isMonogramTowel(product)}
            nameOnly={needsNameOnly(product)}
          />
        </>
      );
    }
    if (fee <= 0) return null;
    return (
      <>
        <label className="design-toggle">
          <input
            type="checkbox"
            checked={Boolean(designDraft.wantsDesign)}
            onChange={(event) => setDesignDraft({ ...designDraft, wantsDesign: event.target.checked })}
          />
          <span>{product.slug === 'bags' ? 'Add a name or monogram' : 'Add a custom design'} · ${fee.toFixed(2)}</span>
        </label>
        {designDraft.wantsDesign && (
          <DesignFields key={`${product.id}:${formRound}`} item={designDraft} onChange={setDesignDraft} centered={product.slug === 'bags'} />
        )}
      </>
    );
  };


  const visibleProducts = useMemo(() => products
    .filter((item) => categoryIds(activeCategory?.id ?? categoryId).includes(item.category))
    .sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0)), [products, activeCategory, categoryId]);
  // 4 rows of 4 per page, bundles first. Their last row's empty spots count against the 16.
  // ponytail: page isn't in the URL, so reload or Back returns to page 1.
  const pattern = BABY_FILTERS.find(([id]) => id === filter)[2];
  const matches = filter === 'all' ? visibleProducts : visibleProducts.filter((product) => (filter === 'bundles' ? isBabyBundle(product) : !isBabyBundle(product) && pattern.test(product.slug || '')));
  const ordered = [...matches.filter(isBabyBundle), ...matches.filter((product) => !isBabyBundle(product))];
  const gap = (4 - (ordered.filter(isBabyBundle).length % 4)) % 4;
  const pageCount = Math.max(1, Math.ceil((ordered.length + gap) / 16));
  const pageStart = (index) => (index ? index * 16 - gap : 0);
  const pageItems = ordered.slice(pageStart(page), pageStart(page + 1));
  const counts = useMemo(() => Object.fromEntries(SHOP_HUB.map((hub) => [hub.id, products.filter((item) => categoryIds(hub.id).includes(item.category)).length])), [products]);
  const siblings = activeProduct ? visibleProducts.filter((item) => item.id !== activeProduct.id).slice(0, 4) : [];
  const moreProducts = siblings.length > 0 || !activeProduct ? siblings : FAVORITE_SLUGS
    .map((slug) => products.find((item) => item.slug === slug))
    .filter((item) => item && item.id !== activeProduct.id)
    .slice(0, 3);

  const hubCard = (item, index) => (
    <Link
      className="product-card"
      href={item.shopPath}
      key={item.id}
      onClick={(event) => {
        if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        openCategory(item.id);
      }}
    >
      <StoreImage src={item.image} alt={item.name} fetchPriority={index === 0 && !activeCategory ? 'high' : undefined} sizes="(min-width: 1100px) 23vw, (min-width: 640px) 30vw, 46vw" />
      <div>
        {counts[item.id] === 0 ? <p className="eyebrow">COMING SOON</p> : item.preorder && <p className="eyebrow">PREORDER</p>}
        <h2>{item.name}</h2>
        <p>{item.detail}</p>
        {counts[item.id] > 0 && <p className="hub-count">{counts[item.id]} {counts[item.id] === 1 ? 'piece' : 'pieces'}</p>}
      </div>
    </Link>
  );
  const moreCollections = activeCategory ? SHOP_HUB.filter((item) => item.id !== activeCategory.id && counts[item.id] > 0) : [];

  return (
    <main className={`shop-page${activeProduct ? ' is-item' : activeCategory ? ' is-collection' : ' is-hub'}`}>
      {activeProduct ? (
        <section className="item-page">
          <nav aria-label="Breadcrumb" className="breadcrumb">
            <Link href="/shop">Shop</Link>
            {activeCategory && <> › <Link href={`/shop/${activeCategory.id}`}>{activeCategory.name}</Link></>}
            {' › '}<span aria-current="page">{activeProduct.name}</span>
          </nav>
          <div className="item-page-layout">
            <ProductGallery images={productImages(activeProduct)} name={activeProduct.name} show={colorOptionsFor(activeProduct)?.find((option) => option.value === designDraft.itemColor)?.photo} />
            <div className="item-page-copy">
              {activeCategory?.preorder && <p className="eyebrow">PREORDER</p>}
              <h1>{activeProduct.name}</h1>
              <p>{activeProduct.detail}</p>
              {isPerPersonPackage(activeProduct)
                ? peoplePicker(activeProduct)
                : isTieredNapkins(activeProduct)
                  ? napkinPicker(activeProduct)
                  : isBabyBundle(activeProduct)
                    ? addonPicker(activeProduct)
                    : headlinePrice(activeProduct)}
              {designSection(activeProduct)}
              <div className="item-cta">
                {designError && <p className="form-error" role="alert">{designError}</p>}
                <button className={`studio-primary${justAdded ? ' is-saved' : ''}`} type="button" onClick={() => addToCart(activeProduct, designDraft)}>{justAdded ? 'Added to bag' : 'Add to bag'}</button>
              </div>
            </div>
          </div>
          {moreProducts.length > 0 && (
            <section className="feature-reel home-favorites">
              <h2>{siblings.length > 0 ? `More from ${activeCategory?.name || 'the shop'}` : 'A few of my favorites'}</h2>
              <FavoritesCarousel
                items={moreProducts.map((product) => ({
                  href: productHref(product),
                  image: product.image,
                  name: product.name,
                  price: priceLabel(product),
                }))}
              />
            </section>
          )}
        </section>
      ) : !activeCategory ? (
        <>
          <section className="shop-intro">
            <p className="eyebrow">THE LOVE & CO. SHOP</p>
            <h1>Personal pieces, <i>made for your people.</i></h1>
            <p>Choose a collection, make it yours, and I’ll carefully bring it to life.</p>
          </section>
          <section className="shop-products shop-hub">
            {SHOP_HUB.map(hubCard)}
          </section>
        </>
      ) : (
        <>
          <section className="catalog-hero">
            <Link href="/shop" onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); openCategory(null); }}>← All collections</Link>
            <p className="eyebrow">THE LOVE & CO. SHOP</p>
            <h1>{activeCategory.name}</h1>
            <p>{activeCategory.detail}</p>
          </section>
          <section className="catalog-controls">
            {visibleProducts.length > 0 && <p>{matches.length} {matches.length === 1 ? 'piece' : 'pieces'}</p>}
            {activeCategory.id === 'baby' && (
              <div className="catalog-filters" role="group" aria-label="Filter by type">
                {BABY_FILTERS.map(([id, label]) => (
                  <button key={id} type="button" aria-pressed={filter === id} onClick={() => { setFilter(id); setPage(0); }}>{label}</button>
                ))}
              </div>
            )}
          </section>
          {/* Baby bundles get their own section above the single pieces. */}
          {[true, false].map((bundles) => {
            const group = pageItems.filter((product) => isBabyBundle(product) === bundles);
            if (!group.length) return null;
            return (
              <Fragment key={String(bundles)}>
                {bundles && <h2 className="catalog-subhead">Baby Bundles</h2>}
                {!bundles && visibleProducts.some(isBabyBundle) && <h2 className="catalog-subhead">Little Favorites</h2>}
                <section className="shop-products catalog-products">
                  {group.map((product, index) => (
                    <article className="product-card" key={product.id}>
                      <ProductGallery
                        compact
                        priority={index === 0 && (bundles || !visibleProducts.some(isBabyBundle))}
                        images={productImages(product).slice(0, 4)}
                        name={product.name}
                        onActivate={() => openItem(product)}
                      />
                      <Link href={productHref(product)} onClick={(event) => { if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return; event.preventDefault(); openItem(product); }}>
                        <div>
                          {activeCategory.preorder && <p className="eyebrow">PREORDER</p>}
                          <h2>{product.name}</h2>
                          <p className="card-price">{priceLabel(product)}</p>
                        </div>
                      </Link>
                      <button className="card-add" onClick={() => startAdd(product)} type="button">Add to bag</button>
                    </article>
                  ))}
                </section>
              </Fragment>
            );
          })}
          {pageCount > 1 && (
            <nav className="catalog-pages" aria-label="Pages">
              {Array.from({ length: pageCount }, (_, index) => (
                <button key={index} type="button" aria-current={index === page ? 'page' : undefined} onClick={() => { setPage(index); scrollTop(); }}>{index + 1}</button>
              ))}
            </nav>
          )}
          {visibleProducts.length > 0 && matches.length === 0 && (
            <div className="empty-catalog">
              <p>Nothing here yet. If you have something in mind, I’d love to stitch it for you.</p>
              <Link className="soft-button" href="/custom">Ask about a custom piece</Link>
            </div>
          )}
          {visibleProducts.length === 0 && (
            <div className="empty-catalog">
              <p>New pieces for this collection are still on the hoop. If you have something in mind, I’d love to stitch it just for you.</p>
              <div className="inline-actions">
                <Link className="soft-button" href="/custom">Ask about a custom piece</Link>
                <Link className="outline-button" href="/shop">Browse all collections</Link>
              </div>
            </div>
          )}
          {activeCategory.story && (
            <section className="split-story collection-story">
              <StoreImage src={activeCategory.story.image} alt={activeCategory.name} sizes="(min-width: 800px) 45vw, 100vw" />
              <div>
                <h2>{activeCategory.story.heading}</h2>
                <p>{activeCategory.story.body}</p>
                {activeCategory.id === 'baby'
                  ? <button type="button" className="soft-button" onClick={() => { setFilter('bundles'); setPage(0); scrollTop(); }}>Shop baby bundles</button>
                  : <Link href="/custom" className="soft-button">Start a custom piece</Link>}
              </div>
            </section>
          )}
          {moreCollections.length > 0 && (
            <section className="collection-more">
              <h2>More collections</h2>
              <div className="shop-products shop-hub">
                {moreCollections.map(hubCard)}
              </div>
            </section>
          )}
        </>
      )}

      {addingProduct && (
        <div ref={itemDialog} tabIndex={-1} className="checkout-overlay item-overlay" role="dialog" aria-modal="true" aria-labelledby="add-item-title">
          <section className="checkout-card item-card add-item-card">
            <button className="drawer-close" type="button" onClick={() => setAddingProduct(null)} aria-label="Close"><X /></button>
            <p className="eyebrow">ADD TO BAG</p>
            <h2 id="add-item-title">{addingProduct.name}</h2>
            {isPerPersonPackage(addingProduct)
              ? peoplePicker(addingProduct)
              : isTieredNapkins(addingProduct)
                ? napkinPicker(addingProduct)
                : isBabyBundle(addingProduct)
                  ? addonPicker(addingProduct)
                  : headlinePrice(addingProduct)}
            {designSection(addingProduct)}
            {designError && <p className="form-error" role="alert">{designError}</p>}
            <button className="studio-primary" type="button" onClick={() => addToCart(addingProduct, designDraft)}>Add to bag</button>
          </section>
        </div>
      )}
    </main>
  );
}
