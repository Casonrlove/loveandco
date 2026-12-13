import assert from 'node:assert/strict';
import test from 'node:test';
import { resolveCheckoutOrder } from '../lib/checkout-order.js';
import { parseCart } from '../lib/cart.js';
import { parseCustomQuantity } from '../lib/custom-order.js';

const product = { id: 'hat', slug: 'hat', name: 'Hat', active: true, category: 'trucker-hats', item_price: 30, embroidery_price: 10, design_minutes: 15, stitch_minutes: 30 };

test('catalog identity and prices defeat forged cart slugs, categories, and fees', () => {
  const forged = { id: 'hat', reviewed: true, quantity: 2, name: 'Cheap hat', slug: 'wedding-cocktail-napkins', category: 'baby-bundles', item_price: 1, embroideryPrice: 0 };
  const result = resolveCheckoutOrder([forged], [product]);
  assert.equal(result.subtotal, 60);
  assert.equal(result.items.length, 1);
  assert.equal(result.items[0].name, 'Hat');
  assert.equal(result.items[0].stitch_minutes, 30);
  assert.equal(forged.slug, 'wedding-cocktail-napkins');
});

test('unknown and hidden products cannot be purchased', () => {
  assert.throws(() => resolveCheckoutOrder([{ id: 'missing', quantity: 1 }], [product]), { status: 400 });
  assert.throws(() => resolveCheckoutOrder([{ id: 'hat', reviewed: true, quantity: 1 }], [{ ...product, active: false }]), { status: 400 });
});

test('custom requests stay unpriced and cannot inject production minutes or proof flags', () => {
  const result = resolveCheckoutOrder([{ id: 'custom', reviewed: true, name: 'Custom request', isCustom: true, quantity: 12, stitch_minutes: 999999, embroideryPrice: 9999, custom_details: { type: 'home', details: 'Blue napkins', paid: true, quantity: '1' } }], []);
  assert.equal(result.subtotal, 0);
  assert.equal(result.items[0].stitch_minutes, 0);
  assert.equal(result.items[0].embroidery_price, 0);
  assert.equal(result.items[0].quantity, 12);
  assert.equal(result.items[0].custom_details.quantity, '12');
  assert.equal(result.items[0].custom_details.details, 'Blue napkins');
  assert.equal(result.items[0].custom_details.paid, undefined);
});

test('custom quantities are whole numbers from 1 through 500 throughout checkout', () => {
  assert.equal(parseCustomQuantity('1'), 1);
  assert.equal(parseCustomQuantity('500'), 500);
  for (const value of ['0', '-1', '501', '1.5', '']) assert.equal(parseCustomQuantity(value), null);
  for (const quantity of [0, 501, 2.5]) {
    assert.throws(() => resolveCheckoutOrder([{ id: 'custom', reviewed: true, isCustom: true, quantity }], []), { status: 400 });
  }
});

test('cart hydration rejects malformed storage without breaking the page', () => {
  for (const value of ['null', '{}', 'bad', '[null]', '[{"id":"x","quantity":-1}]']) assert.deepEqual(parseCart(value), []);
  assert.equal(parseCart(JSON.stringify([{ id: 'hat', name: 'Hat', quantity: 2 }])).length, 1);
});

test('design details are dropped when the paid design option is not chosen', () => {
  const unchecked = resolveCheckoutOrder([{ id: 'hat', reviewed: true, quantity: 1, wantsDesign: false, threadColor: 'royal-blue', extraNotes: 'Stitch a rainbow' }], [product]);
  assert.equal(unchecked.items[0].embroidery_price, 0);
  assert.equal(unchecked.items[0].personalization, 'Notes: Stitch a rainbow'); // the note stays, the unpaid thread color does not
  const chosen = resolveCheckoutOrder([{ id: 'hat', reviewed: true, quantity: 1, wantsDesign: true, threadColor: 'royal-blue', extraNotes: 'Stitch a rainbow' }], [product]);
  assert.equal(chosen.items[0].embroidery_price, 10);
  assert.notEqual(chosen.items[0].personalization, '');
});

test('clothing needs a valid size and it is saved on the order line', () => {
  const sweatshirt = { id: 'sw', slug: 'sw', name: 'Sweatshirt', active: true, category: 'clothing', item_price: 50, embroidery_price: 0, design_minutes: 0, stitch_minutes: 30 };
  assert.throws(() => resolveCheckoutOrder([{ id: 'sw', reviewed: true, quantity: 1 }], [sweatshirt]), { status: 400 });
  assert.throws(() => resolveCheckoutOrder([{ id: 'sw', reviewed: true, quantity: 1, size: 'xxxl' }], [sweatshirt]), { status: 400 });
  const { items } = resolveCheckoutOrder([{ id: 'sw', reviewed: true, quantity: 1, size: '2xl' }], [sweatshirt]);
  assert.equal(items[0].custom_details.sizeLabel, 'XX-Large');
  assert.match(items[0].personalization, /Size: XX-Large/);
});

test('the bubbles use baby sizes, not adult sizes', () => {
  const bubble = { id: 'cb', slug: 'custom-sweatshirt-bubble', name: 'Custom Sweatshirt Bubble', active: true, category: 'baby', item_price: 38, embroidery_price: 10, design_minutes: 15, stitch_minutes: 30 };
  assert.throws(() => resolveCheckoutOrder([{ id: 'cb', reviewed: true, quantity: 1, size: 'xl' }], [bubble]), { status: 400 });
  assert.throws(() => resolveCheckoutOrder([{ id: 'cb', reviewed: true, quantity: 1 }], [bubble]), { status: 400 });
  const { items } = resolveCheckoutOrder([{ id: 'cb', reviewed: true, quantity: 1, size: '18m', itemColor: 'hot-pink', designName: 'Ava', nameVerified: true, nameVerifiedValue: 'Ava' }], [bubble]);
  assert.match(items[0].personalization, /Color: Hot Pink/);
  assert.equal(items[0].custom_details.sizeLabel, '18M');
});

test('the short sleeve bubble (airplane-bubble) also needs a baby size', () => {
  const bubble = { id: 'ab', slug: 'airplane-bubble', name: 'Short Sleeve Bubble', active: true, category: 'baby', item_price: 32, embroidery_price: 10, design_minutes: 15, stitch_minutes: 30 };
  assert.throws(() => resolveCheckoutOrder([{ id: 'ab', reviewed: true, quantity: 1 }], [bubble]), { status: 400 });
  assert.equal(resolveCheckoutOrder([{ id: 'ab', reviewed: true, quantity: 1, size: '3t', itemColor: 'pink', designName: 'Ava', nameVerified: true, nameVerifiedValue: 'Ava' }], [bubble]).items[0].custom_details.sizeLabel, '3T');
});

test('size_preset on a product overrides the old slug and category rules', async () => {
  const { sizeOptionsFor } = await import('../lib/design-options.js');
  assert.equal(sizeOptionsFor({ category: 'clothing', size_preset: '' }), null);
  assert.equal(sizeOptionsFor({ category: 'home-gift', size_preset: 'baby' })[0].value, '6m');
  assert.equal(sizeOptionsFor({ category: 'clothing' })[0].value, 's');
});
