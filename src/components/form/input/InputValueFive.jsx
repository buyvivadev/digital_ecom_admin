import { Input } from '@/components/ui/input'

const InputValueFive = ({
  name,
  label,
  type,
  disabled,
  register,
  required,
  minValue,
  maxValue,
  placeholder,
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
    <Input {...register(name, rules)} type={type} disabled={disabled} placeholder={placeholder} />
  )
}

export default InputValueFive
