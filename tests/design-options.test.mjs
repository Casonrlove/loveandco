import assert from 'node:assert/strict';
import test from 'node:test';
import {
  DESIGN_BOXES,
  boxHasChoice,
  clearBox,
  NAME_WAIVER,
  buildDesignProof,
  formatThreeLetterMonogram,
  summarizeDesign,
  hasDesignSelections,
  proofRows,
  validateDesignItem,
} from '../lib/design-options.js';
import { resolveCheckoutOrder } from '../lib/checkout-order.js';

test('each defaulted design field is its own selectable value', () => {
  const item = { reviewed: true,
    wantsDesign: true,
    designName: 'Eleanor',
    monogram: '3-letter',
    threadColor: 'navy-blue',
    placement: 'left-chest',
    extraNotes: 'Keep it small',
    nameVerified: true,
    nameVerifiedAt: '2026-08-14T15:04:05.000Z',
    nameVerifiedValue: 'Eleanor',
  };
  assert.equal(hasDesignSelections(item), true);
  const proof = buildDesignProof(item, { now: '2026-08-14T15:10:00.000Z' });
  assert.equal(proof.monogramLabel, '3-letter monogram');
  assert.equal(proof.threadColorLabel, 'Navy blue');
  assert.equal(proof.placementLabel, 'Left chest');
  assert.equal(proof.nameVerified, true);
  assert.equal(proof.nameVerifiedValue, 'Eleanor');
  assert.equal(proof.nameVerifiedAt, '2026-08-14T15:10:00.000Z');
  assert.equal(proof.nameVerifiedAtClient, '2026-08-14T15:04:05.000Z');
  assert.equal(proof.nameWaiverText, NAME_WAIVER);
});

test('name without a confirmation is rejected', () => {
  assert.equal(
    validateDesignItem({ reviewed: true, wantsDesign: true, designName: 'Sam', nameVerified: false }),
    'Confirm the spelling on every item that includes a name.',
  );
});

test('confirmed name that no longer matches is rejected', () => {
  assert.equal(
    validateDesignItem({ reviewed: true,
      wantsDesign: true,
      designName: 'Sam',
      nameVerified: true,
      nameVerifiedValue: 'Samuel',
    }),
    'Name confirmation no longer matches the name to stitch. Confirm the spelling again.',
  );
});

test('design fee items need at least one selection', () => {
  assert.equal(
    validateDesignItem({ reviewed: true, wantsDesign: true }),
    'Choose design options or add notes for each piece with a custom design.',
  );
  assert.equal(validateDesignItem({ reviewed: true, wantsDesign: true, threadColor: 'gold' }), null);
});

test('studio proof lists the waiver and timestamps per item', () => {
  const rows = proofRows(buildDesignProof({
    wantsDesign: true,
    designName: 'James',
    monogram: '',
    threadColor: 'light-pink',
    placement: 'cuff',
    nameVerified: true,
    nameVerifiedValue: 'James',
    nameVerifiedAt: '2026-08-14T12:00:00.000Z',
  }, { now: '2026-08-14T12:01:00.000Z' }));
  const labels = rows.map(([label]) => label);
  assert.ok(labels.includes('Name to stitch'));
  assert.ok(labels.includes('Name confirmed'));
  assert.ok(labels.includes('Confirmed at checkout'));
  assert.ok(labels.includes('Waiver accepted'));
  assert.equal(rows.find(([label]) => label === 'Waiver accepted')[1], NAME_WAIVER);
});

test('3-letter monogram needs first, middle, and last initials', () => {
  assert.equal(
    validateDesignItem({ reviewed: true, wantsDesign: true, monogram: '3-letter', monogramFirst: 'M' }),
    'Enter first, middle, and last initials for the 3-letter monogram.',
  );
  assert.equal(
    validateDesignItem({ reviewed: true,
      wantsDesign: true,
      monogram: '3-letter',
      monogramFirst: 'm',
      monogramMiddle: 'j',
      monogramLast: 's',
    }),
    null,
  );
});

test('bachelorette package requires design details', () => {
  assert.equal(
    validateDesignItem({ reviewed: true, slug: 'bachelorette-package' }),
    'Choose design options or add notes for each piece with a custom design.',
  );
  assert.equal(
    validateDesignItem({ reviewed: true, slug: 'bachelorette-package', threadColor: 'navy-blue' }),
    null,
  );
});

test('monogram towel requires one letter and a thread color', () => {
  assert.equal(
    validateDesignItem({ reviewed: true, slug: 'monogram-towel' }),
    'Choose 1 letter for the monogram towel.',
  );
  assert.equal(
    validateDesignItem({ reviewed: true, slug: 'monogram-towel', towelLetter: 'S' }),
    'Choose a thread color.',
  );
  assert.equal(
    validateDesignItem({ reviewed: true, slug: 'monogram-towel', towelLetter: 's', threadColor: 'gold' }),
    null,
  );
});

test('wedding napkins require napkin color, thread color, and embroidery text', () => {
  assert.equal(
    validateDesignItem({ reviewed: true, slug: 'wedding-cocktail-napkins' }),
    'Choose a napkin color.',
  );
  assert.equal(
    validateDesignItem({ reviewed: true, slug: 'wedding-cocktail-napkins', napkinColor: 'natural' }),
    'Choose a thread color.',
  );
  assert.equal(
    validateDesignItem({ reviewed: true, slug: 'wedding-cocktail-napkins', napkinColor: 'natural', threadColor: 'mint' }),
    'Tell me what to embroider on the napkin.',
  );
  assert.equal(
    validateDesignItem({ reviewed: true,
      slug: 'wedding-cocktail-napkins',
      napkinColor: 'natural',
      threadColor: 'mint',
      designName: 'the O\'Briens',
      nameVerified: true,
      nameVerifiedValue: 'the O\'Briens',
    }),
    null,
  );
});

test('baby bundles require a theme and treat customization as included', () => {
  assert.equal(
    validateDesignItem({ reviewed: true, category: 'baby-bundles', designName: 'Sam', nameVerified: true }),
    'Choose a theme for this baby bundle.',
  );
  assert.equal(
    validateDesignItem({ reviewed: true,
      category: 'baby-bundles',
      bundleTheme: 'cowgirl',
      designName: 'Sam',
      nameVerified: true,
      nameVerifiedValue: 'Sam',
    }),
    null,
  );
});

test('buildDesignProof caps the name at 60 characters', () => {
  const long = 'A'.repeat(80);
  const proof = buildDesignProof({ wantsDesign: true, designName: long, nameVerified: true, nameVerifiedValue: long });
  assert.equal(proof.designName.length, 60);
  assert.equal(proof.nameVerifiedValue.length, 60);
});

test('3-letter monogram stitches First Last Middle from letters only', () => {
  assert.equal(formatThreeLetterMonogram({ monogramFirst: 'm', monogramMiddle: 'j', monogramLast: 's' }), 'M S J');
  assert.equal(formatThreeLetterMonogram({ monogramFirst: 'a1', monogramMiddle: '7' }), 'A');
  assert.equal(formatThreeLetterMonogram({}), '');
});

test('"Stitched as" summary shows the stitched order, napkin text, and labels', () => {
  const summary = summarizeDesign({ monogram: '3-letter', monogramFirst: 'm', monogramMiddle: 'j', monogramLast: 's', threadColor: 'navy-blue' });
  assert.equal(summary, 'Monogram: M S J (First Last Middle)\nColor: Navy blue');
  assert.equal(summarizeDesign({ monogram: '3-letter' }), 'Monogram: 3-letter monogram');
  assert.equal(summarizeDesign({ napkinColor: 'natural', designName: 'the Smiths' }), 'Napkin: Natural linen\nEmbroider: the Smiths');
  assert.equal(summarizeDesign({ towelLetter: 's' }), 'Letter: S');
});

test('verified name falls back to the stitched name and needs a name to count', () => {
  const proof = buildDesignProof({ wantsDesign: true, designName: '  Ana  ', nameVerified: true }, { now: 'N' });
  assert.equal(proof.nameVerifiedValue, 'Ana');
  assert.equal(proof.nameWaiverText, NAME_WAIVER);
  const blank = buildDesignProof({ wantsDesign: true, designName: ' ', nameVerified: true }, { now: 'N' });
  assert.equal(blank.nameVerified, false);
  assert.equal(blank.nameVerifiedAt, null);
  assert.equal(blank.nameWaiverText, '');
});

test('towel letter must be a letter and napkin colour is checked before thread', () => {
  assert.equal(validateDesignItem({ reviewed: true, slug: 'monogram-towel', towelLetter: '7', threadColor: 'gold' }), 'Choose 1 letter for the monogram towel.');
  assert.equal(validateDesignItem({ reviewed: true, slug: 'wedding-cocktail-napkins', threadColor: 'mint', designName: 'Us', nameVerified: true, nameVerifiedValue: 'Us' }), 'Choose a napkin color.');
});

test('zipper sleeper requires a newborn size and a color', () => {
  const item = { reviewed: true, slug: 'infant-zipper-sleeper', size_preset: '' };
  assert.equal(validateDesignItem(item), 'Choose a size.');
  assert.equal(validateDesignItem({ reviewed: true, ...item, size: 'nb' }), 'Choose a color.');
  assert.equal(validateDesignItem({ reviewed: true, ...item, size: 'nb', itemColor: 'white' }), null);
  assert.deepEqual(proofRows(buildDesignProof({ ...item, size: '3m', itemColor: 'blue' })).filter(([key]) => key === 'Size' || key === 'Color'), [['Size', '3M'], ['Color', 'Blue']]);
});

test('a towel set of 3 has its own price and records each thread color', () => {
  const product = { id: 't', slug: 'monogram-towel', name: 'Monogram Towel', price: 18, item_price: 18, active: true };
  const line = { reviewed: true, id: 't::1', productId: 't', quantity: 1, towelLetter: 'L', threadColor: 'navy-blue', threadColor2: 'pink', towelSet: '3' };
  const { items, subtotal } = resolveCheckoutOrder([line], [product]);
  assert.equal(subtotal, 48);
  assert.match(items[0].personalization, /Set of 3 towels\nTowel 2 thread: Pink\nTowel 3 thread: Navy blue/);
  assert.equal(resolveCheckoutOrder([{ ...line, towelSet: '' }], [product]).subtotal, 18);
});

test('the gameday bandana needs a color and a confirmed name, at no extra cost', () => {
  const product = { id: 'g', slug: 'gameday-bandana', name: 'Gameday Bandana', price: 8, item_price: 8, active: true };
  const line = { reviewed: true, id: 'g::1', productId: 'g', quantity: 1, itemColor: 'army-green' };
  assert.throws(() => resolveCheckoutOrder([line], [product]), /name to embroider/);
  assert.throws(() => resolveCheckoutOrder([{ ...line, designName: 'Butterscotch', nameVerified: true, nameVerifiedValue: 'Butterscotch' }], [product]), /10 letters/);
  const named = { ...line, designName: 'Biscuit', nameVerified: true, nameVerifiedValue: 'Biscuit' };
  const { items, subtotal } = resolveCheckoutOrder([named], [product]);
  assert.equal(subtotal, 8);
  assert.match(items[0].personalization, /Color: Army Green[\s\S]*Name: Biscuit/);
});

test('every customizable piece needs the Order Review box', () => {
  const item = { slug: 'classic-bubble', size: 'nb', itemColor: 'navy' };
  assert.equal(validateDesignItem(item), 'Please confirm that the spelling is correct before adding to bag.');
  assert.equal(validateDesignItem({ ...item, reviewed: true }), null);
  assert.equal(validateDesignItem({ slug: 'plain-hat' }), null);
  assert.equal(buildDesignProof({ ...item, reviewed: true }, { now: 'N' }).orderReviewedAt, 'N');
});

test('Little Loves pieces need something to stitch, at no extra fee', () => {
  const product = { id: 'b', slug: 'baby-bib-plain', category: 'baby', name: 'Bib', price: 22, item_price: 22, embroidery_price: 10, active: true };
  const line = { id: 'b::1', productId: 'b', quantity: 1, itemColor: 'white', reviewed: true };
  assert.throws(() => resolveCheckoutOrder([line], [product]), /name, monogram, or motif/);
  assert.throws(() => resolveCheckoutOrder([{ ...line, threadColor: 'gold' }], [product]), /name, monogram, or motif/);
  const { items, subtotal } = resolveCheckoutOrder([{ ...line, monogram: 'initials' }], [product]);
  assert.equal(subtotal, 22);
  assert.match(items[0].personalization, /Monogram: Initials/);
});

test('Little Loves font, monogram style and motif choices reach the order', () => {
  const product = { id: 'b', slug: 'baby-bib-plain', category: 'baby', name: 'Bib', price: 22, item_price: 22, active: true };
  const line = { id: 'b::1', productId: 'b', quantity: 1, itemColor: 'white', reviewed: true };
  const { items } = resolveCheckoutOrder([{ ...line, motif: 'lion', font: 'baby', monogramStyle: 'avery-monogram' }], [product]);
  assert.match(items[0].personalization, /Font: Baby\nMonogram style: Avery Monogram\nMotif: Lion/);
  assert.equal(items[0].custom_details.motifLabel, 'Lion');
  assert.throws(() => resolveCheckoutOrder([{ ...line, motif: 'dragon' }], [product]), /Choose a motif from the list/);
});

test('Designer’s Choice is enough on a Little Loves piece and reaches the order', () => {
  const product = { id: 'b', slug: 'baby-bib-plain', category: 'baby', name: 'Bib', price: 22, item_price: 22, active: true };
  const { items } = resolveCheckoutOrder([{ id: 'b::1', productId: 'b', quantity: 1, itemColor: 'white', reviewed: true, designerChoice: true }], [product]);
  assert.match(items[0].personalization, /Designer’s Choice/);
  assert.equal(items[0].custom_details.designerChoice, true);
});

test('unticking a design box clears everything under it', () => {
  const item = { designName: 'Ava', font: 'baby', monogram: '3-letter', monogramFirst: 'A', monogramStyle: 'avery-monogram', motif: 'lion', designerChoice: true };
  for (const box of Object.keys(DESIGN_BOXES)) Object.assign(item, clearBox(box));
  assert.deepEqual(Object.keys(DESIGN_BOXES).filter((box) => boxHasChoice(item, box)), []);
});

test('a paid custom design still charges its fee and keeps the choices', () => {
  const product = { id: 's', slug: 'sweat', category: 'clothing', size_preset: '', name: 'Sweatshirt', price: 30, item_price: 30, embroidery_price: 10, active: true };
  const { items, subtotal } = resolveCheckoutOrder([{ id: 's::1', productId: 's', quantity: 1, wantsDesign: true, designerChoice: true, reviewed: true }], [product]);
  assert.equal(subtotal, 40);
  assert.match(items[0].personalization, /Designer’s Choice/);
});

test('a note is kept on an item that has no design', () => {
  const product = { id: 'h', slug: 'do-small-things', category: 'trucker-hats', size_preset: '', name: 'Hat', price: 30, item_price: 30, embroidery_price: 0, active: true };
  const { items } = resolveCheckoutOrder([{ id: 'h::1', productId: 'h', quantity: 1, extraNotes: 'Gift wrap, please' }], [product]);
  assert.equal(items[0].personalization, 'Notes: Gift wrap, please');
});
