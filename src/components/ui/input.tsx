import { ChangeEventHandler, HTMLInputTypeAttribute } from "react";

const Input = ({
  id,
  type,
  name,
  placeholder,
  label,
  onChange,
  defaultValue,
  extraClass,
  hasIcon,
  hasLabel,
  icon,
  iconClickHandler,
  iconHasHandler = false,
  disabled,
  required,
  readonly,
  value,
}: Partial<InputProps>) => {
  const inputId = id || name;

  return (
    <div className={`min-w-0 space-y-1.5 ${extraClass || ""}`}>
      {hasLabel && (
        <label
          htmlFor={inputId}
          className="block text-sm font-semibold text-slate-800"
        >
          {label}
        </label>
      )}
      <div className="flex min-h-11 items-center gap-2 rounded-xl border border-slate-300 bg-white px-3 transition focus-within:border-cyan-600 focus-within:ring-4 focus-within:ring-cyan-600/10">
        {hasIcon && (
          <span
            onClick={iconClickHandler}
            className={`shrink-0 text-slate-400 ${
              iconHasHandler ? "cursor-pointer" : "cursor-default"
            }`}
          >
            {typeof icon === "string" ? <i className={`${icon}`} /> : icon}
          </span>
        )}
        <input
          id={inputId}
          className="h-11 min-w-0 w-full bg-transparent text-sm text-slate-950 outline-none placeholder:text-slate-400 disabled:cursor-not-allowed disabled:bg-slate-50 disabled:text-slate-500"
          type={type}
          name={name}
          value={value}
          disabled={disabled}
          required={required}
          readOnly={readonly}
          defaultValue={defaultValue}
          onChange={onChange}
          placeholder={placeholder}
        />
      </div>
    </div>
  );
};

export default Input;
export type InputProps = {
  hasIcon: boolean;
  icon: string | JSX.Element;
  iconHasHandler: boolean;
  iconClickHandler: (...args: unknown[]) => void;
  extraClass: string;
  placeholder: string;
  label: string;
  onChange: ChangeEventHandler<HTMLInputElement | HTMLTextAreaElement>;
  defaultValue: string;
  value: string | number;
  id: string;
  type: HTMLInputTypeAttribute;
  disabled: boolean;
  required: boolean;
  name: string;
  readonly: boolean;
  pattern?: string;
  hasLabel: boolean;
};
