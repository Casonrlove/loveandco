import Link from 'next/link';
import { preload } from 'react-dom';
import { Clock, GeoAlt, Heart } from 'react-bootstrap-icons';
import FavoritesCarousel from './FavoritesCarousel';
import InstagramReel from './InstagramReel';
import StoreImage from './StoreImage';
import TurnaroundNote from './TurnaroundNote';
import generatedImages from '@/lib/generated-images.json';
import { getPublicInstagram, getPublicProducts, getPublicWebsite } from '@/lib/public-data';
import { FAVORITE_SLUGS, SHOP_HUB, categoryIds, basePrice, priceLabel, productHref } from '@/lib/catalog';

export default async function Home() {
  const hero = generatedImages['/images/home-intro-floral.jpg'].src;
  preload(hero, { as: 'image', fetchPriority: 'high' });
  const [instagram, products, website] = await Promise.all([
    getPublicInstagram(),
    getPublicProducts(),
    getPublicWebsite(),
  ]);
  const picked = FAVORITE_SLUGS
    .map((slug) => products.find((product) => product.slug === slug))
    .filter(Boolean);
  const favorites = picked.length >= 3 ? picked : products.slice(0, 3);
  const bundles = products
    .filter((product) => product.category === 'baby-bundles')
    .sort((left, right) => (left.sort_order || 0) - (right.sort_order || 0));
  const counts = products.reduce((map, product) => ({ ...map, [product.category]: (map[product.category] || 0) + 1 }), {});
  const collections = SHOP_HUB.filter((item) => categoryIds(item.id).some((id) => counts[id]));

  return (
    <main className="home-page">
      <section className="home-intro" style={{ backgroundImage: `url(${hero})` }}>
        <div className="scallop">
          <h1 className="script">Love &amp; Co. Embroidery</h1>
          <p className="caps">Custom embroidered keepsakes, made with care</p>
          <Link href="/shop" className="soft-button">Shop the collections</Link>
          <Link href="/custom" className="outline-button">Start a custom piece</Link>
        </div>
      </section>

      <ul className="trust-strip">
        <li><Heart aria-hidden="true" /> Hand-embroidered with care</li>
        <li><Clock aria-hidden="true" /> <TurnaroundNote compact /></li>
        {website?.info?.pickupEnabled && <li><GeoAlt aria-hidden="true" /> Local pickup available</li>}
      </ul>

      <section className="home-welcome">
        <StoreImage src="/images/about-couple.jpg" alt="Anna and Cason Love, the family behind Love & Co." sizes="(min-width: 800px) 30rem, 100vw" />
        <div>
          <p className="caps">Welcome to</p>
          <h2 className="script">Love &amp; Co.</h2>
          <p><strong>Hi there, I’m Anna</strong></p>
          <p>The heart and hands behind Love &amp; Co. Embroidery.</p>
          <p>What started as a love for thoughtful details and meaningful keepsakes has grown into a small business dedicated to creating custom embroidered pieces that feel personal, timeless, and made just for you.</p>
          <p>When I’m not behind the embroidery machine, you’ll usually find me sipping on a good cup of coffee, baking something in my kitchen, or soaking up time with the people I love most. I’m inspired by slow moments, soft colors, and the beauty found in simple, intentional details.</p>
          <p>At Love &amp; Co. Embroidery, it’s always about the little things, because those are the ones that matter most. Every piece is created with care, creativity, and a whole lot of love, so it feels just as special as the moment it’s meant for.</p>
        </div>
      </section>

      <section className="home-steps">
        <h2 className="script">How it works</h2>
        <details open><summary>Choose your piece</summary><p>Pick from the shop, or send me your own idea.</p></details>
        <details><summary>Make it yours</summary><p>Tell me the names or initials and the colors you love.</p></details>
        <details><summary>Review and pay</summary><p>I review your order and send a Venmo request. Stitching starts once it’s paid.</p></details>
        <details><summary>Stitched with care</summary><p>I embroider your piece, then {website?.info?.pickupEnabled ? 'ship it or have it ready for pickup' : 'send it your way'}.</p></details>
      </section>

      {favorites.length > 0 && (
        <section className="feature-reel home-favorites">
          <h2 className="script">My favorites</h2>
          <FavoritesCarousel
            items={favorites.map((product) => ({
              href: productHref(product),
              image: product.image,
              name: product.name,
              price: priceLabel(product),
            }))}
          />
        </section>
      )}

      {collections.length > 0 && <section className="home-collections">
        <h2 className="script">Shop the collections</h2>
        <div className="shop-products shop-hub">
        {collections.map((item) => {
          const count = categoryIds(item.id).reduce((sum, id) => sum + (counts[id] || 0), 0);
          return (
            <Link className="product-card" href={item.shopPath} key={item.id}>
              <StoreImage src={item.image} alt={item.name} sizes="(min-width: 1100px) 23vw, (min-width: 640px) 30vw, 46vw" />
              <div>
                {item.preorder && <p className="eyebrow">PREORDER</p>}
                <h2>{item.name}</h2>
                <p>{item.detail}</p>
                <p className="hub-count">{count} {count === 1 ? 'piece' : 'pieces'}</p>
              </div>
            </Link>
          );
        })}
        </div>
      </section>}

      {bundles.length > 0 && (
        <section className="home-bundles">
          <div className="home-bundles-copy">
            <p className="eyebrow">BABY BUNDLES</p>
            <h2 className="script">The Keepsake, Signature, and Heirloom</h2>
            <p>Curated sets with outfits, bibs, and burp cloths — customization included. Extra outfits, burp cloths, bibs, and paci clips can be added.</p>
          </div>
          <div className="bundle-grid">
            {bundles.map((product) => (
              <Link className="bundle-card" href={productHref(product)} key={product.id}>
                <StoreImage src={product.image} alt={product.name} sizes="(max-width: 640px) 100vw, (max-width: 1100px) 50vw, 33vw" />
                <div>
                  <h3>{product.name}</h3>
                  <p>{product.detail}</p>
                  <strong>${basePrice(product).toFixed(2)}</strong>
                </div>
              </Link>
            ))}
          </div>
          <Link href="/shop/baby" className="soft-button">Shop baby bundles</Link>
        </section>
      )}

      <InstagramReel posts={instagram.posts} />
    </main>
  );
}
