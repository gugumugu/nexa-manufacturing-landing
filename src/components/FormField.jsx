// Reusable labelled control. `control` is "input" or "select".
export default function FormField({
  id,
  label,
  control = 'input',
  value,
  error,
  onChange,
  inputRef,
  placeholder,
  options = [],
  ...rest
}) {
  const errorId = `${id}-error`;
  const common = {
    id,
    name: id,
    value,
    onChange,
    ref: inputRef,
    required: true,
    'aria-required': 'true',
    'aria-invalid': error ? 'true' : 'false',
    'aria-describedby': error ? errorId : undefined,
    className: `field__control${error ? ' field__control--invalid' : ''}`,
  };

  return (
    <div className="field">
      <label className="field__label" htmlFor={id}>
        {label}
      </label>
      {control === 'select' ? (
        <select {...common} {...rest} className={`${common.className}${value ? '' : ' is-empty'}`}>
          <option value="">{placeholder}</option>
          {options.map((o) => (
            <option key={o} value={o}>
              {o}
            </option>
          ))}
        </select>
      ) : (
        <input {...common} {...rest} placeholder={placeholder} />
      )}
      {error && (
        <p className="field__error" id={errorId}>
          {error}
        </p>
      )}
    </div>
  );
}
