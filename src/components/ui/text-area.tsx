import { InputProps } from "./input";

const Textarea = ({
  hasLabel,
  id,
  label,
  defaultValue,
  onChange,
  disabled,
  readonly,
  required,
  name,
  placeholder,
  extraClass,
  rows = 4,
}: Partial<InputProps> & {
  rows?: number;
}) => {
  const inputId = id || name;

  return (
    <div className="min-w-0 space-y-1.5">
      {hasLabel && (
        <label
          htmlFor={inputId}
          className="block text-sm font-semibold text-slate-800"
        >
          {label}
        </label>
      )}

      <textarea
        id={inputId}
        name={name}
        defaultValue={defaultValue}
        onChange={onChange}
        className={`min-h-28 w-full resize-y rounded-xl border border-slate-300 bg-white px-3.5 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-cyan-600 focus:ring-4 focus:ring-cyan-600/10 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500 ${extraClass || ""}`}
        disabled={disabled}
        readOnly={readonly}
        required={required}
        rows={rows}
        placeholder={placeholder}
      />
    </div>
  );
};

export default Textarea;
