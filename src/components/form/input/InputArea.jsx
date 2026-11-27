import React from 'react'
import { Input } from '@/components/ui/input'

const InputArea = ({
  register,
  defaultValue,
  required,
  name,
  label,
  type,
  autoComplete,
  placeholder,
  pattern,
  minLength,
  maxLength,
  onChange,
}) => {
  return (
    <Input
      {...register(name, {
        ...(required && {
          required: `${label} is required!`,
        }),
        ...(pattern && {
          pattern: {
            value: pattern.value,
            message: pattern.message,
          },
        }),
        ...(minLength && {
          minLength: {
            value: minLength.value,
            message: minLength.message,
          },
        }),
        ...(maxLength && {
          maxLength: {
            value: maxLength.value,
            message: maxLength.message,
          },
        }),
      })}
      defaultValue={defaultValue}
      type={type}
      placeholder={placeholder}
      autoComplete={autoComplete}
      name={name}
      onInput={onChange}
    />
  )
}

export default InputArea
