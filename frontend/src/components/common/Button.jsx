import { Loader2 } from 'lucide-react'
import { clsx } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs) {
  return twMerge(clsx(inputs))
}

const Button = ({
  children,
  className,
  variant = 'primary',
  size = 'md',
  isLoading = false,
  fullWidth = false,
  disabled,
  type = 'button',
  ...props
}) => {
  const baseStyles = 'inline-flex items-center justify-center font-medium transition-all duration-300 ease-out rounded-xl focus:outline-none disabled:opacity-50 disabled:pointer-events-none'
  
  const variants = {
    primary: 'btn-primary-glass', // Uses our custom index.css class
    secondary: 'bg-purple-50 text-purple-700 hover:bg-purple-100 border border-purple-200 shadow-sm hover:shadow-md',
    outline: 'bg-transparent text-purple-600 border border-purple-600 hover:bg-purple-50',
    ghost: 'bg-transparent text-text-secondary hover:text-purple-600 hover:bg-purple-50',
    danger: 'bg-error text-white hover:brightness-110 shadow-sm hover:shadow-md',
  }

  const sizes = {
    sm: 'text-sm px-3 py-1.5',
    md: 'text-base px-6 py-2.5',
    lg: 'text-lg px-8 py-3.5',
    icon: 'p-2',
  }

  return (
    <button
      type={type}
      disabled={isLoading || disabled}
      className={cn(
        baseStyles,
        variants[variant],
        sizes[size],
        fullWidth ? 'w-full' : '',
        className
      )}
      {...props}
    >
      {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
      {children}
    </button>
  )
}

export default Button
