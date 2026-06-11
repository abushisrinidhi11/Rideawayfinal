import { colors, borderRadius, spacing, transitions } from '../styles/designTokens';

const Input = ({
  type = 'text',
  placeholder = '',
  value,
  onChange,
  onBlur,
  error = null,
  success = false,
  disabled = false,
  required = false,
  label = null,
  helperText = null,
  icon: Icon = null,
  className = '',
  ...props
}) => {
  const baseStyles = `
    w-full px-4 py-2.5
    border border-gray-200 dark:border-gray-700
    rounded-lg
    font-size-base font-family-inherit
    transition-all duration-200
    bg-white dark:bg-gray-800/50
    text-gray-900 dark:text-white
    placeholder:text-gray-400 dark:placeholder:text-gray-500
    disabled:opacity-50 disabled:cursor-not-allowed
    focus:outline-none focus:ring-2 focus:ring-offset-2
  `;

  const stateStyles = error
    ? `border-red-500 focus:ring-red-500`
    : success
    ? `border-green-500 focus:ring-green-500`
    : `focus:ring-blue-500 focus:border-transparent`;

  const iconStyles = Icon ? 'pl-10' : '';
  const finalClassName = `${baseStyles} ${stateStyles} ${iconStyles} ${className}`;

  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {label}
          {required && <span className="text-red-500 ml-1">*</span>}
        </label>
      )}
      <div className="relative">
        {Icon && (
          <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400 dark:text-gray-500 pointer-events-none" />
        )}
        <input
          type={type}
          placeholder={placeholder}
          value={value}
          onChange={onChange}
          onBlur={onBlur}
          disabled={disabled}
          required={required}
          className={finalClassName}
          {...props}
        />
      </div>
      {error && <p className="mt-1 text-sm text-red-500">{error}</p>}
      {success && <p className="mt-1 text-sm text-green-500">✓ Looks good</p>}
      {helperText && !error && !success && (
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">{helperText}</p>
      )}
    </div>
  );
};

export default Input;
