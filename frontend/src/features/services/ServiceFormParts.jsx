import { useState } from 'react';
import { INPUT_CLASS, FormAlert } from '../../components/FormFields';
import { formatPrice } from './serviceData';

// While focused the field shows the raw digits: reformatting under the caret (1000 -> 1.000)
// desyncs Vietnamese IMEs such as Unikey, which then retype their buffer (1000 -> 1100).
export function PriceInput({ id, value, onChange, error, disabled, placeholder = '0' }) {
  const [focused, setFocused] = useState(false);
  const shown = value === '' || focused ? value : formatPrice(Number(value));

  return (
    <div className="relative">
      <input
        id={id}
        type="text"
        inputMode="numeric"
        autoComplete="off"
        value={shown}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        onChange={(e) => onChange(e.target.value.replace(/\D/g, '').slice(0, 10))}
        placeholder={placeholder}
        disabled={disabled}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? `${id}-error` : undefined}
        className={`${INPUT_CLASS} pr-14 text-right`}
      />
      <span className="absolute right-3.5 top-1/2 -translate-y-1/2 text-xs font-semibold text-slate-400 pointer-events-none">VNĐ</span>
    </div>
  );
}
