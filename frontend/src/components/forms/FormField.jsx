export function FormField({
  id,
  name,
  label,
  type = 'text',
  as = 'input',
  value,
  onChange,
  onBlur,
  error,
  hint,
  required = false,
  autoComplete,
  placeholder,
  rows = 4,
  children,
  className = '',
  ...props
}) {
  const errorId = error ? `${id}-error` : undefined;
  const hintId = hint ? `${id}-hint` : undefined;
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined;

  const baseControlClasses = `w-full rounded-md border bg-white px-3.5 py-2.5 text-base text-charcoal-900 transition-colors min-h-12 placeholder:text-charcoal-400 ${
    error
      ? 'border-red-600 focus-visible:outline-red-600'
      : 'border-charcoal-300 hover:border-charcoal-400 focus:border-brand-600'
  }`;

  return (
    <div className={`flex flex-col gap-1.5 ${className}`.trim()}>
      <label
        htmlFor={id}
        className="text-sm font-semibold text-charcoal-900"
      >
        {label}{' '}
        {required && (
          <span className="text-brand-600" aria-hidden="true">
            *
          </span>
        )}
      </label>

      {hint && (
        <span id={hintId} className="text-xs text-charcoal-500">
          {hint}
        </span>
      )}

      {as === 'textarea' ? (
        <textarea
          id={id}
          name={name || id}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          required={required}
          rows={rows}
          placeholder={placeholder}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={`${baseControlClasses} min-h-28 resize-y`}
          {...props}
        />
      ) : as === 'select' ? (
        <select
          id={id}
          name={name || id}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          required={required}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={baseControlClasses}
          {...props}
        >
          {children}
        </select>
      ) : (
        <input
          id={id}
          name={name || id}
          type={type}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          required={required}
          autoComplete={autoComplete}
          placeholder={placeholder}
          aria-invalid={error ? 'true' : undefined}
          aria-describedby={describedBy}
          className={baseControlClasses}
          {...props}
        />
      )}

      {error && (
        <p id={errorId} className="text-xs font-medium text-red-700">
          {error}
        </p>
      )}
    </div>
  );
}

export default FormField;
