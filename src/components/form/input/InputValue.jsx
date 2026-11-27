import { Input } from '@/components/ui/input'

const InputValue = ({
  name,
  label,
  type,
  disabled,
  register,
  required,
  maxValue,
  minValue,
  currency,
  product,
  defaultValue,
  placeholder,
  step,
}) => {
  const rules = {
    valueAsNumber: true,
    required: required ? `${label} is required!` : undefined,
    min:
      minValue !== undefined
        ? {
            value: minValue,
            message: `Minimum value ${minValue}!`,
          }
        : undefined,
    max:
      maxValue !== undefined
        ? {
            value: maxValue,
            message: `Maximum value ${maxValue}!`,
          }
        : undefined,
  }

  return (
    <div className="flex flex-row">
      {product && (
        <span className="inline-flex items-center px-3 border border-r-0 bg-gray-50 text-sm">
          {currency}
        </span>
      )}

      <Input
        {...register(name, rules)}
        type={type}
        step={step}
        disabled={disabled}
        placeholder={placeholder}
        className={product ? 'rounded-l-none' : ''}
      />
    </div>
  )
}

export default InputValue
