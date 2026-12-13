'use client';

import { ChevronDown } from 'react-bootstrap-icons';

const renderOption = (option) => <option key={String(option.value)} value={option.value}>{option.label}</option>;

export default function FancySelect({ value, onChange, options, placeholder = 'Choose…', required = false, name, 'aria-label': ariaLabel }) {
  return (
    <span className="fancy-select">
      <select className="fancy-select-trigger" name={name} value={value ?? ''} required={required}
        aria-label={ariaLabel} onChange={(event) => {
          const selected = options.find((option) => String(option.value) === event.target.value);
          onChange(selected ? selected.value : event.target.value);
        }}>
        {!options.some((option) => option.value === '') && <option value="" disabled>{placeholder}</option>}
        {options.filter((option) => !option.group).map(renderOption)}
        {[...new Set(options.map((option) => option.group).filter(Boolean))].map((group) => (
          <optgroup key={group} label={group}>{options.filter((option) => option.group === group).map(renderOption)}</optgroup>
        ))}
      </select>
      <ChevronDown className="select-chevron" aria-hidden="true" />
    </span>
  );
}
