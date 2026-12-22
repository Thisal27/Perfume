import { useId, useState } from 'react';
import { EyeIcon, EyeOffIcon } from '../ui/Icons';

/** Labelled input with an inline error and an optional show/hide toggle for passwords. */
export default function FormField({ label, error, hint, type = 'text', className = '', as = 'input', ...props }) {
  const id = useId();
  const [reveal, setReveal] = useState(false);
  const isPassword = type === 'password';
  const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;
  const Tag = as;

  return (
    <div className={className}>
      <label htmlFor={id} className="mb-2 block text-[11px] tracking-[0.25em] text-ivory/80 uppercase">
        {label}
      </label>
      <div className="relative">
        <Tag
          id={id}
          type={as === 'input' ? (isPassword && reveal ? 'text' : type) : undefined}
          aria-invalid={!!error}
          aria-describedby={describedBy}
          className={`w-full rounded-xl border bg-ink/40 px-4 py-3.5 text-[15px] text-ivory placeholder:text-mist/50 transition-colors duration-300 focus:outline-none ${
            error ? 'border-red-400/70 focus:border-red-400' : 'border-line hover:border-mist/40 focus:border-gold'
          } ${isPassword ? 'pr-12' : ''} ${as === 'textarea' ? 'min-h-24 resize-y' : ''}`}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            onClick={() => setReveal((r) => !r)}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center text-mist hover:text-gold"
            aria-label={reveal ? 'Hide password' : 'Show password'}
          >
            {reveal ? <EyeOffIcon className="h-[18px] w-[18px]" /> : <EyeIcon className="h-[18px] w-[18px]" />}
          </button>
        )}
      </div>
      {error ? (
        <p id={`${id}-error`} className="mt-2 text-xs text-red-300">
          {error}
        </p>
      ) : (
        hint && (
          <p id={`${id}-hint`} className="mt-2 text-xs text-mist/70">
            {hint}
          </p>
        )
      )}
    </div>
  );
}
