'use client';

import { BUNDLE_THEME_OPTIONS, COLOR_OPTIONS, MONOGRAM_OPTIONS, MONOGRAM_ORDER_NOTE, NAME_MAX, NAPKIN_COLOR_OPTIONS, NAPKIN_EXTRA_COLOR_NOTE, NAME_SPELLING_NOTE, NAME_WAIVER, NAME_WAIVER_LABEL, PLACEMENT_OPTIONS, formatThreeLetterMonogram, letterOnly, requiresCustomization } from '@/lib/design-options';
import { SHORT_NAME_MAX } from '@/lib/catalog';
import { useId } from 'react';
import FancySelect from './FancySelect';

export const emptyDesignDraft = {
  wantsDesign: false,
  size: '',
  itemColor: '',
  bundleTheme: '',
  bundleAddons: { outfit: 0, burp: 0, bib: 0, paci: 0 },
  napkinColor: '',
  towelLetter: '',
  towelSet: '',
  threadColor2: '',
  threadColor3: '',
  designName: '',
  monogram: '',
  monogramFirst: '',
  monogramMiddle: '',
  monogramLast: '',
  threadColor: '',
  placement: '',
  extraNotes: '',
  nameVerified: false,
  nameVerifiedAt: '',
  nameVerifiedValue: '',
  reviewed: false,
};

// Short option lists render as radio pills instead of a dropdown.
function OptionPills({ legend, value, options, onChange }) {
  const name = useId(); // unique per line so Checkout's repeated fields don't share a radio group
  return (
    <fieldset className="option-pills">
      <legend>{legend}</legend>
      {options.map((option) => (
        <label key={option.value}>
          <input type="radio" name={name} value={option.value} required checked={value === option.value} onChange={() => onChange(option.value)} />
          <span>{option.label}</span>
        </label>
      ))}
    </fieldset>
  );
}

export function SizePills({ value, options, onChange }) {
  return <OptionPills legend="Size" value={value || ''} options={options} onChange={onChange} />;
}

export function ColorPills({ value, options, onChange }) {
  return <OptionPills legend="Color" value={value || ''} options={options} onChange={onChange} />;
}

// One box covers the spelling and every choice made.
export function OrderReview({ item, onChange }) {
  return (
    <label className="name-confirm">
      <input className="name-confirm-check" type="checkbox" required checked={Boolean(item.reviewed)} onChange={(event) => onChange(applyDesignPatch(item, { reviewed: event.target.checked, nameVerified: event.target.checked }))} />
      <span className="name-confirm-copy">
        <strong>{NAME_WAIVER_LABEL}</strong>
        <small>{NAME_WAIVER}</small>
      </span>
    </label>
  );
}

export function applyDesignPatch(item, patch) {
  const next = { ...item, ...patch };
  // Any change to the choices means they need reviewing again.
  if (!Object.hasOwn(patch, 'reviewed')) next.reviewed = false;
  if (Object.hasOwn(patch, 'designName') && patch.designName !== item.designName) {
    next.nameVerified = false;
    next.nameVerifiedAt = '';
    next.nameVerifiedValue = '';
  }
  if (Object.hasOwn(patch, 'nameVerified')) {
    if (patch.nameVerified && String(next.designName || '').trim()) {
      next.nameVerified = true;
      next.nameVerifiedAt = new Date().toISOString();
      next.nameVerifiedValue = next.designName.trim();
    } else {
      next.nameVerified = false;
      next.nameVerifiedAt = '';
      next.nameVerifiedValue = '';
    }
  }
  return next;
}

export function designDraftFor(product) {
  return requiresCustomization(product)
    ? { ...emptyDesignDraft, wantsDesign: true }
    : { ...emptyDesignDraft };
}

export default function DesignFields({ item, onChange, showTheme = false, napkinFields = false, towelFields = false, nameOnly = false, centered = false }) {
  const update = (patch) => onChange(applyDesignPatch(item, patch));
  if (nameOnly) {
    return (
      <div className="design-fields">
        <label className="name-field">
          <span>Name to embroider</span>
          <input className="name-field-input" value={item.designName || ''} maxLength={SHORT_NAME_MAX} required onChange={(event) => update({ designName: event.target.value })} placeholder="Type the name" autoComplete="off" spellCheck="false" />
          <small className="design-note">{String(item.designName || '').length}/{SHORT_NAME_MAX} · {NAME_SPELLING_NOTE}</small>
        </label>
      </div>
    );
  }
  if (towelFields) {
    return (
      <div className="design-fields">
        <OptionPills legend="How many" value={item.towelSet || '1'} options={[{ value: '1', label: 'Single towel' }, { value: '3', label: 'Set of 3' }]} onChange={(value) => update({ towelSet: value })} />
        <label>Letter
          <input
            className="monogram-letter-input"
            value={item.towelLetter || ''}
            maxLength={1}
            autoComplete="off"
            spellCheck="false"
            onChange={(event) => update({ towelLetter: letterOnly(event.target.value) })}
          />
          <small className="design-note">Stitched as: {letterOnly(item.towelLetter) || '—'}</small>
        </label>
        <label>{item.towelSet === '3' ? 'Thread color, towel 1' : 'Thread color'}
          <FancySelect
            required
            value={item.threadColor || ''}
            onChange={(value) => update({ threadColor: value })}
            options={COLOR_OPTIONS.filter((option) => option.value)}
            placeholder="Choose a thread color"
          />
        </label>
        {item.towelSet === '3' && [2, 3].map((n) => (
          <label key={n}>Thread color, towel {n}
            <FancySelect
              value={item[`threadColor${n}`] || ''}
              onChange={(value) => update({ [`threadColor${n}`]: value })}
              options={COLOR_OPTIONS.map((option) => (option.value ? option : { value: '', label: 'Same as towel 1' }))}
            />
          </label>
        ))}
      </div>
    );
  }
  if (napkinFields) {
    return (
      <div className="design-fields">
        <OptionPills legend="Napkin color" value={item.napkinColor || ''} options={NAPKIN_COLOR_OPTIONS} onChange={(value) => update({ napkinColor: value })} />
        <label>Thread color
          <FancySelect
            required
            value={item.threadColor || ''}
            onChange={(value) => update({ threadColor: value })}
            options={COLOR_OPTIONS.filter((option) => option.value)}
            placeholder="Choose a thread color"
          />
          <small className="design-note">{NAPKIN_EXTRA_COLOR_NOTE}</small>
        </label>
        <label className="name-field">
          <span>What to embroider on the napkin</span>
          <textarea
            value={item.designName || ''}
            maxLength={NAME_MAX}
            onChange={(event) => update({ designName: event.target.value })}
            placeholder="Names, date, monogram, or wording"
          />
          <small className="design-note">{String(item.designName || '').length}/{NAME_MAX} · {NAME_SPELLING_NOTE}</small>
        </label>
        <label>Anything else
          <textarea value={item.extraNotes || ''} onChange={(event) => update({ extraNotes: event.target.value })} placeholder="Optional extra notes, including extra thread colors" />
        </label>
      </div>
    );
  }
  return (
    <div className="design-fields">
      {showTheme && (
        <OptionPills legend="Theme" value={item.bundleTheme || ''} options={BUNDLE_THEME_OPTIONS} onChange={(value) => update({ bundleTheme: value })} />
      )}
      <label className="name-field">
        <span>Name to stitch</span>
        <input
          className="name-field-input"
          value={item.designName || ''}
          maxLength={NAME_MAX}
          onChange={(event) => update({ designName: event.target.value })}
          placeholder="Type the name"
          autoComplete="off"
          spellCheck="false"
        />
        <small className="design-note">{String(item.designName || '').length}/{NAME_MAX} · {NAME_SPELLING_NOTE}</small>
      </label>
      <div className="design-fields-row">
        <label>Monogram
          <FancySelect value={item.monogram || ''} onChange={(value) => update({ monogram: value })} options={MONOGRAM_OPTIONS} />
        </label>
        <label>Thread color
          <FancySelect value={item.threadColor || ''} onChange={(value) => update({ threadColor: value })} options={COLOR_OPTIONS} />
        </label>
        {!centered && <label>Placement
          <FancySelect value={item.placement || ''} onChange={(value) => update({ placement: value })} options={PLACEMENT_OPTIONS} />
        </label>}
      </div>
      {centered && <p className="design-note">Your design will be embroidered in the center of the bag.</p>}
      {item.monogram === '3-letter' && (
        <div className="monogram-letter-box">
          <p>Enter initials in this order: first, then middle, then last.</p>
          <div className="monogram-letter-row">
            {[
              ['monogramFirst', 'First'],
              ['monogramMiddle', 'Middle'],
              ['monogramLast', 'Last'],
            ].map(([key, label]) => (
              <label key={key}>
                {label}
                <input
                  className="monogram-letter-input"
                  value={item[key] || ''}
                  maxLength={1}
                  autoComplete="off"
                  spellCheck="false"
                  onChange={(event) => update({ [key]: letterOnly(event.target.value) })}
                />
              </label>
            ))}
          </div>
          <p className="design-note">Stitched as: {formatThreeLetterMonogram(item) || '—'}</p>
          <small className="design-note">{MONOGRAM_ORDER_NOTE}</small>
        </div>
      )}
    </div>
  );
}
