import { SHORT_NAME_MAX, needsNameOnly, normalizeBundleAddons, requiresCustomization, summarizeBundleAddons } from './catalog.js';

export { requiresCustomization };
import { libraryOptions } from './design-library.js';

export const MONOGRAM_OPTIONS = [
  { value: '3-letter', label: '3-letter monogram' },
  { value: 'initials', label: 'Initials' },
];

// Menus filled from the Customizations pictures: [item key, menu label, picture folder, empty choice].
export const LIBRARY_FIELDS = [['font', 'Font', 'fonts', 'No preference'], ['monogramStyle', 'Monogram style', 'monograms', 'None'], ['motif', 'Motif', 'motifs', 'None']];
export const LIBRARY_OPTIONS = Object.fromEntries(LIBRARY_FIELDS.map(([key, , kind, none]) => [key, [{ value: '', label: none }, ...libraryOptions(kind)]]));
// Everything in the Little Loves collection, bundles included.
export const hasLibraryMenus = (item) => item?.category === 'baby' || item?.category === 'baby-bundles';
const chosenLibrary = (item) => LIBRARY_FIELDS.filter(([key]) => item[key]);

// The "Design options" boxes and the choices each one opens. Unticking a box clears its choices.
export const DESIGN_BOXES = {
  motif: ['motif'],
  font: ['designName', 'font'],
  monogram: ['monogram', 'monogramFirst', 'monogramMiddle', 'monogramLast', 'monogramStyle'],
  designerChoice: ['designerChoice'],
};
export const boxHasChoice = (item, box) => DESIGN_BOXES[box].some((key) => Boolean(item[key]));
export const clearBox = (box) => Object.fromEntries(DESIGN_BOXES[box].map((key) => [key, key === 'designerChoice' ? false : '']));

export const COLOR_OPTIONS = [
  { value: '', label: 'None' },
  { value: 'white', label: 'White' },
  { value: 'cream', label: 'Cream' },
  { value: 'black', label: 'Black' },
  { value: 'gray', label: 'Gray' },
  { value: 'dark-gray', label: 'Dark gray' },
  { value: 'taupe', label: 'Taupe' },
  { value: 'light-yellow', label: 'Light yellow' },
  { value: 'khaki', label: 'Khaki' },
  { value: 'dark-brown', label: 'Dark brown' },
  { value: 'yellow', label: 'Yellow' },
  { value: 'gold', label: 'Gold' },
  { value: 'orange', label: 'Orange' },
  { value: 'dark-orange', label: 'Dark orange' },
  { value: 'red', label: 'Red' },
  { value: 'maroon', label: 'Maroon' },
  { value: 'light-pink', label: 'Light pink' },
  { value: 'pink', label: 'Pink' },
  { value: 'hot-pink', label: 'Hot pink' },
  { value: 'fuchsia', label: 'Fuchsia' },
  { value: 'purple', label: 'Purple' },
  { value: 'light-purple', label: 'Light purple' },
  { value: 'lilac', label: 'Lilac' },
  { value: 'light-blue', label: 'Light blue' },
  { value: 'royal-blue', label: 'Royal blue' },
  { value: 'navy-blue', label: 'Navy blue' },
  { value: 'turquoise', label: 'Turquoise' },
  { value: 'teal', label: 'Teal' },
  { value: 'mint', label: 'Mint' },
  { value: 'light-green', label: 'Light green' },
  { value: 'green', label: 'Green' },
  { value: 'dark-green', label: 'Dark green' },
  { value: 'match-item', label: 'Match thread color to item' },
];

export const SIZE_OPTIONS = [
  { value: 's', label: 'Small' },
  { value: 'm', label: 'Medium' },
  { value: 'l', label: 'Large' },
  { value: 'xl', label: 'X-Large' },
  { value: '2xl', label: 'XX-Large' },
];

export const BABY_SIZE_OPTIONS = [
  { value: '6m', label: '6M' },
  { value: '12m', label: '12M' },
  { value: '18m', label: '18M' },
  { value: '2t', label: '2T' },
  { value: '3t', label: '3T' },
];

const BABY_SIZED_SLUGS = ['custom-sweatshirt-bubble', 'airplane-bubble'];
// size_preset ('' | 'adult' | 'baby') is set per product in Studio; products without the field (seed data) fall back to the old rule.
export const NEWBORN_SIZE_OPTIONS = [
  { value: 'nb', label: 'NB' },
  { value: '3m', label: '3M' },
  { value: '6m', label: '6M' },
];
// ponytail: per-slug lists; move to product columns if Studio needs to edit them.
const SLUG_SIZES = Object.fromEntries(['', '-striped'].flatMap((end) => [`infant-zipper-sleeper${end}`, `infant-ruffle-zipper-sleeper${end}`]).map((slug) => [slug, NEWBORN_SIZE_OPTIONS]));
SLUG_SIZES['classic-bubble'] = [...NEWBORN_SIZE_OPTIONS, ...BABY_SIZE_OPTIONS.slice(1)]; // NB through 3T
SLUG_SIZES['piping-collared-bubble'] = SLUG_SIZES['classic-bubble'];
const SLUG_COLORS = {
  // Sweatshirt color and thread color come as a pair.
  'make-heaven-crowded-sweatshirt': [{ value: 'cream-tan', label: 'Cream with Tan' }, { value: 'gray-pink', label: 'Gray with Pink' }],
  'gameday-bandana': ['Navy', 'Tan', 'Brown', 'Maroon', 'Army Green'].map((label) => ({ value: label.toLowerCase().replace(' ', '-'), label })),
  'infant-zipper-sleeper': [{ value: 'blue', label: 'Blue', photo: 0 }, { value: 'white', label: 'White', photo: 1 }],
  'infant-ruffle-zipper-sleeper': [{ value: 'pink', label: 'Pink', photo: 0 }, { value: 'white', label: 'White', photo: 1 }],
  'infant-knot-beanie': ['White', 'Cream', 'Pink', 'Blue'].map((label, photo) => ({ value: label.toLowerCase(), label, photo })),
  'infant-knot-beanie-striped': [{ value: 'blue', label: 'Blue', photo: 0 }, { value: 'pink', label: 'Pink', photo: 1 }],
  // Photo 0 is the blue picture.
  'airplane-bubble': [{ value: 'white', label: 'White', photo: 1 }, { value: 'cream', label: 'Cream', photo: 2 }, { value: 'pink', label: 'Pink', photo: 3 }, { value: 'blue', label: 'Blue', photo: 0 }],
  'classic-bubble': ['Navy', 'Sage Green', 'Light Blue', 'White', 'Yellow'].map((label) => ({ value: label.toLowerCase().replace(' ', '-'), label })),
  'baby-bib-plain': ['White', 'Cream', 'Light Blue', 'Pink Gingham Trim', 'Blue Gingham Trim'].map((label, photo) => ({ value: label.toLowerCase().replaceAll(' ', '-'), label, photo })),
  'baby-bib-ruffle': [{ value: 'white', label: 'White', photo: 0 }, { value: 'pink', label: 'Pink', photo: 1 }],
  // Photo 0 is the existing embroidered example, so colors start at 1.
  'custom-sweatshirt-bubble': ['White', 'Cream', 'Gray', 'Pink', 'Blue', 'Red', 'Hot Pink'].map((label, i) => ({ value: label.toLowerCase().replace(' ', '-'), label, photo: i + 1 })),
};
// `photo` is the position in the product's photos, so reordering them in Studio needs this updated.
// Photo 0 is the group shot, so each color's own picture starts at 1.
SLUG_COLORS['piping-collared-bubble'] = SLUG_COLORS['classic-bubble'].map((option, i) => ({ ...option, photo: i + 1 }));
export const colorOptionsFor = (item) => SLUG_COLORS[item?.slug] || null;

export const sizeOptionsFor = (item) => {
  if (SLUG_SIZES[item?.slug]) return SLUG_SIZES[item.slug];
  const preset = item?.size_preset;
  if (typeof preset === 'string') return preset === 'baby' ? BABY_SIZE_OPTIONS : preset === 'adult' ? SIZE_OPTIONS : null;
  return BABY_SIZED_SLUGS.includes(item?.slug) ? BABY_SIZE_OPTIONS : item?.category === 'clothing' ? SIZE_OPTIONS : null;
};
export const needsSize = (item) => Boolean(sizeOptionsFor(item));
export const sizeSummary = (item) => [
  needsSize(item) && item.size ? `Size: ${optionLabel(sizeOptionsFor(item), item.size)}` : '',
  colorOptionsFor(item) && item.itemColor ? `Color: ${optionLabel(colorOptionsFor(item), item.itemColor)}` : '',
].filter(Boolean).join(' · ');

export const NAME_SPELLING_NOTE = 'Please check the spelling. I can’t fix spelling errors after you approve.';
export const MONOGRAM_ORDER_NOTE = 'It will be stitched in the traditional monogram format (First Last Middle).';
export const NAPKIN_EXTRA_COLOR_NOTE = 'One thread color is included. More than one color is an extra charge per napkin.';

export const NAPKIN_COLOR_OPTIONS = [
  { value: 'natural', label: 'Natural linen' },
  { value: 'white', label: 'White' },
];

export const BUNDLE_THEME_OPTIONS = [
  { value: 'classic', label: 'Classic' },
  { value: 'floral', label: 'Floral' },
  { value: 'cowgirl', label: 'Cowgirl' },
  { value: 'western', label: 'Western' },
  { value: 'airplane', label: 'Airplane' },
  { value: 'neutral', label: 'Neutral' },
  { value: 'other', label: 'Other (tell me in the notes)' },
];

export const PLACEMENT_OPTIONS = [
  { value: 'center-chest', label: 'Center chest' },
  { value: 'left-chest', label: 'Left chest' },
];

export const NAME_MAX = 60;
export const NAME_WAIVER_LABEL = 'Order Review';
export const NAME_WAIVER = 'I have reviewed the spelling of my child’s name, and approve any/all selections that I have made on this form. I acknowledge the design will be created based on this spelling and that Love & Co. Embroidery is not responsible for any mistakes made on this form.';

// Anything the customer chooses or types for a piece needs the Order Review box.
export const isCustomizable = (item) => Boolean(item && (item.isCustom || item.is_custom || item.wantsDesign
  || requiresCustomization(item) || needsSize(item) || colorOptionsFor(item)));

export function optionLabel(options, value) {
  return options.find((option) => option.value === value)?.label || value || 'None';
}

export function formatProofTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return String(iso);
  return date.toLocaleString('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    timeZoneName: 'short',
  });
}

export function letterOnly(value) {
  return String(value || '').replace(/[^a-zA-Z]/g, '').slice(0, 1).toUpperCase();
}

export function formatThreeLetterMonogram(item) {
  const first = letterOnly(item.monogramFirst);
  const middle = letterOnly(item.monogramMiddle);
  const last = letterOnly(item.monogramLast);
  if (!first && !middle && !last) return '';
  return [first, last, middle].filter(Boolean).join(' ');
}

export function hasDesignSelections(item) {
  return Boolean(
    String(item.designName || '').trim()
    || item.monogram
    || item.designerChoice
    || chosenLibrary(item).length
    || formatThreeLetterMonogram(item)
    || item.threadColor
    || item.placement
    || item.bundleTheme
    || item.napkinColor
    || letterOnly(item.towelLetter)
    || String(item.extraNotes || item.designDescription || '').trim()
  );
}

export function validateDesignItem(item) {
  return validateChoices(item)
    || (isCustomizable(item) && !item.reviewed ? 'Please confirm that the spelling is correct before adding to bag.' : null);
}

function validateChoices(item) {
  if (needsSize(item) && !sizeOptionsFor(item).some((option) => option.value === item.size)) return 'Choose a size.';
  if (colorOptionsFor(item) && !colorOptionsFor(item).some((option) => option.value === item.itemColor)) return 'Choose a color.';
  const wantsDesign = Boolean(item.wantsDesign || item.isCustom || item.is_custom || requiresCustomization(item));
  if (!wantsDesign) return null;
  if (item?.category === 'baby-bundles' && !item.bundleTheme) {
    return 'Choose a theme for this baby bundle.';
  }
  if (needsNameOnly(item) && !String(item.designName || '').trim()) return 'Add the name to embroider.';
  if (needsNameOnly(item) && String(item.designName).trim().length > SHORT_NAME_MAX) return `Keep the name to ${SHORT_NAME_MAX} letters or fewer.`;
  if (item?.slug === 'monogram-towel') {
    if (!letterOnly(item.towelLetter)) return 'Choose 1 letter for the monogram towel.';
    if (!item.threadColor) return 'Choose a thread color.';
    return null;
  }
  if (item?.slug === 'wedding-cocktail-napkins') {
    if (!item.napkinColor) return 'Choose a napkin color.';
    if (!item.threadColor) return 'Choose a thread color.';
    if (!String(item.designName || '').trim()) return 'Tell me what to embroider on the napkin.';
  }
  const name = String(item.designName || '').trim();
  if (name && !item.nameVerified) {
    return 'Confirm the spelling on every item that includes a name.';
  }
  if (item.nameVerified && name && String(item.nameVerifiedValue || '').trim() !== name) {
    return 'Name confirmation no longer matches the name to stitch. Confirm the spelling again.';
  }
  if (item.monogram === '3-letter') {
    const first = letterOnly(item.monogramFirst);
    const middle = letterOnly(item.monogramMiddle);
    const last = letterOnly(item.monogramLast);
    if (!first || !middle || !last) {
      return 'Enter first, middle, and last initials for the 3-letter monogram.';
    }
  }
  const unknown = chosenLibrary(item).find(([key]) => !LIBRARY_OPTIONS[key].some((option) => option.value === item[key]));
  if (unknown) return `Choose a ${unknown[1].toLowerCase()} from the list.`;
  if (item?.category === 'baby' && !(name || item.monogram || item.motif || item.designerChoice)) {
    return 'Add a name, monogram, or motif, or choose Designer’s Choice.';
  }
  if (!item.isCustom && !item.is_custom && !hasDesignSelections(item)) {
    return 'Choose design options or add notes for each piece with a custom design.';
  }
  return null;
}

export function buildDesignProof(item, { now = new Date().toISOString() } = {}) {
  const name = String(item.designName || '').trim().slice(0, NAME_MAX);
  const verified = Boolean(item.nameVerified && name);
  const clientAt = item.nameVerifiedAt && !Number.isNaN(new Date(item.nameVerifiedAt).getTime())
    ? item.nameVerifiedAt
    : null;
  return {
    wantsDesign: Boolean(item.wantsDesign || item.isCustom || item.is_custom || requiresCustomization(item)),
    designName: name,
    size: needsSize(item) ? item.size || '' : '',
    sizeLabel: needsSize(item) ? optionLabel(sizeOptionsFor(item), item.size) : '',
    itemColor: colorOptionsFor(item) ? item.itemColor || '' : '',
    itemColorLabel: colorOptionsFor(item) ? optionLabel(colorOptionsFor(item), item.itemColor) : '',
    bundleTheme: item.bundleTheme || '',
    bundleThemeLabel: optionLabel(BUNDLE_THEME_OPTIONS, item.bundleTheme),
    bundleAddons: item.category === 'baby-bundles' ? normalizeBundleAddons(item) : undefined,
    napkinColor: item.napkinColor || '',
    napkinColorLabel: optionLabel(NAPKIN_COLOR_OPTIONS, item.napkinColor),
    towelLetter: letterOnly(item.towelLetter),
    ...(item.slug === 'monogram-towel' && item.towelSet === '3'
      ? { towelSet: '3', threadColor2: item.threadColor2 || '', threadColor3: item.threadColor3 || '' }
      : {}),
    // The label is stored too: picture files can be renamed after an order is placed.
    ...Object.fromEntries(chosenLibrary(item).flatMap(([key]) => [[key, item[key]], [`${key}Label`, optionLabel(LIBRARY_OPTIONS[key], item[key])]])),
    ...(item.designerChoice ? { designerChoice: true } : {}),
    monogram: item.monogram || '',
    monogramLabel: optionLabel(MONOGRAM_OPTIONS, item.monogram),
    monogramFirst: letterOnly(item.monogramFirst),
    monogramMiddle: letterOnly(item.monogramMiddle),
    monogramLast: letterOnly(item.monogramLast),
    monogramStitched: item.monogram === '3-letter' ? formatThreeLetterMonogram(item) : '',
    threadColor: item.threadColor || '',
    threadColorLabel: optionLabel(COLOR_OPTIONS, item.threadColor),
    placement: item.placement || '',
    placementLabel: optionLabel(PLACEMENT_OPTIONS, item.placement),
    extraNotes: String(item.extraNotes || '').trim(),
    orderReviewed: Boolean(item.reviewed),
    orderReviewText: item.reviewed ? NAME_WAIVER : '',
    orderReviewedAt: item.reviewed ? now : null,
    nameVerified: verified,
    nameVerifiedValue: verified ? (String(item.nameVerifiedValue || name).trim().slice(0, NAME_MAX) || name) : '',
    nameVerifiedAtClient: verified ? clientAt : null,
    nameVerifiedAt: verified ? now : null,
    nameWaiverText: verified ? NAME_WAIVER : '',
    submittedAt: now,
  };
}

export function proofRows(details) {
  if (!details) return [];
  const rows = [];
  if (details.type) rows.push(['Project type', details.type]);
  if (details.item && typeof details.item === 'string') rows.push(['Item', details.item]);
  if (details.color) rows.push(['Color / material', details.color]);
  if (details.neededBy) rows.push(['Needed by', details.neededBy]);
  if (details.details) rows.push(['Project details', details.details]);
  if (details.personalization && details.personalization !== details.designName) {
    rows.push(['Shop notes', details.personalization]);
  }
  if (details.size) rows.push(['Size', details.sizeLabel || optionLabel([...SIZE_OPTIONS, ...BABY_SIZE_OPTIONS], details.size)]);
  if (details.itemColor) rows.push(['Color', details.itemColorLabel || details.itemColor]);
  if (details.bundleTheme) rows.push(['Theme', details.bundleThemeLabel || optionLabel(BUNDLE_THEME_OPTIONS, details.bundleTheme)]);
  if (details.bundleAddons && summarizeBundleAddons({ category: 'baby-bundles', bundleAddons: details.bundleAddons })) {
    rows.push(['Add-ons', summarizeBundleAddons({ category: 'baby-bundles', bundleAddons: details.bundleAddons }).replaceAll('\n', '; ')]);
  }
  if (details.towelLetter) rows.push(['Letter', details.towelLetter]);
  if (details.towelSet === '3') rows.push(['Quantity per set', '3 towels'], ...towelSetRows(details));
  if (details.napkinColor) rows.push(['Napkin color', details.napkinColorLabel || optionLabel(NAPKIN_COLOR_OPTIONS, details.napkinColor)]);
  if (details.designName) rows.push([details.napkinColor ? 'Embroidery' : 'Name to stitch', details.designName]);
  for (const [key, label] of LIBRARY_FIELDS) if (details[key]) rows.push([label, details[`${key}Label`] || details[key]]);
  if (details.designerChoice) rows.push(['Designer’s Choice', 'Yes']);
  if (details.monogram) {
    const letters = details.monogram === '3-letter' && details.monogramStitched
      ? `${details.monogramLabel || '3-letter monogram'} · entered ${[details.monogramFirst, details.monogramMiddle, details.monogramLast].filter(Boolean).join(' ')} · stitched ${details.monogramStitched}`
      : (details.monogramLabel || optionLabel(MONOGRAM_OPTIONS, details.monogram));
    rows.push(['Monogram', letters]);
  }
  if (details.threadColor) rows.push(['Thread color', details.threadColorLabel || optionLabel(COLOR_OPTIONS, details.threadColor)]);
  if (details.placement) rows.push(['Placement', details.placementLabel || optionLabel(PLACEMENT_OPTIONS, details.placement)]);
  if (details.extraNotes) rows.push(['Notes', details.extraNotes]);
  if (details.orderReviewed && !details.nameVerified) rows.push(['Order Review accepted', details.orderReviewText]);
  if (details.nameVerified) {
    rows.push(['Name confirmed', details.nameVerifiedValue || details.designName || 'Yes']);
    rows.push(['Confirmed at checkout', formatProofTime(details.nameVerifiedAt)]);
    if (details.nameVerifiedAtClient) rows.push(['Checked on device at', formatProofTime(details.nameVerifiedAtClient)]);
    if (details.nameWaiverText) rows.push(['Waiver accepted', details.nameWaiverText]);
  }
  return rows;
}

// Towels 2 and 3 of a set use towel 1's thread unless another color is picked.
const towelSetRows = (item) => [2, 3]
  .map((n) => [`Towel ${n} thread`, optionLabel(COLOR_OPTIONS, item[`threadColor${n}`] || item.threadColor)]);

export function summarizeDesign(item) {
  const parts = [];
  if (item.bundleTheme) parts.push(`Theme: ${optionLabel(BUNDLE_THEME_OPTIONS, item.bundleTheme)}`);
  if (item.towelLetter) parts.push(`Letter: ${letterOnly(item.towelLetter)}`);
  if (item.towelSet === '3') parts.push('Set of 3 towels', ...towelSetRows(item).map((row) => row.join(': ')));
  if (item.napkinColor) parts.push(`Napkin: ${optionLabel(NAPKIN_COLOR_OPTIONS, item.napkinColor)}`);
  if (item.designName) parts.push(item.napkinColor ? `Embroider: ${item.designName}` : `Name: ${item.designName}`);
  for (const [key, label] of chosenLibrary(item)) parts.push(`${label}: ${optionLabel(LIBRARY_OPTIONS[key], item[key])}`);
  if (item.designerChoice) parts.push('Designer’s Choice');
  if (item.monogram === '3-letter' && formatThreeLetterMonogram(item)) {
    parts.push(`Monogram: ${formatThreeLetterMonogram(item)} (First Last Middle)`);
  } else if (item.monogram) {
    parts.push(`Monogram: ${optionLabel(MONOGRAM_OPTIONS, item.monogram)}`);
  }
  if (item.threadColor) parts.push(`Color: ${optionLabel(COLOR_OPTIONS, item.threadColor)}`);
  if (item.placement) parts.push(`Placement: ${optionLabel(PLACEMENT_OPTIONS, item.placement)}`);
  if (item.extraNotes) parts.push(`Notes: ${item.extraNotes}`);
  if (item.nameVerified) parts.push(`Name verified ${item.nameVerifiedAt || ''}`);
  return parts.join('\n');
}
