import { forwardRef } from 'react'
import { cn } from './Button' // Reuse cn utility
import { AlertCircle } from 'lucide-react'

const Input = forwardRef(({
  label,
  error,
  icon: Icon,
  className,
  containerClassName,
  type = 'text',
  helperText,
  ...props
}, ref) => {
  return (
    <div className={cn("w-full mb-4", containerClassName)}>
      {label && (
        <label className="block text-sm font-medium text-text-primary mb-1.5 ml-1">
          {label}
        </label>
      )}
      <div className="relative group">
        {Icon && (
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none">
            <Icon className={cn("h-5 w-5 transition-colors", error ? "text-error" : "text-text-muted group-focus-within:text-purple-500")} />
          </div>
        )}
        <input
          ref={ref}
          type={type}
          className={cn(
            "w-full rounded-xl border bg-white/70 backdrop-blur-sm px-4 py-2.5 text-sm transition-all duration-200 outline-none",
            Icon ? "pl-11" : "",
            error 
              ? "border-error focus:ring-2 focus:ring-error/20" 
              : "border-purple-100 hover:border-purple-300 focus:border-purple-500 focus:ring-4 focus:ring-purple-500/10 focus:bg-white shadow-xs focus:shadow-sm",
            className
          )}
          {...props}
        />
        {error && (
          <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
            <AlertCircle className="h-5 w-5 text-error" />
          </div>
        )}
      </div>
      {error && (
        <p className="mt-1.5 text-sm text-error ml-1 animate-fade-in-up">
          {error.message || error}
        </p>
      )}
      {!error && helperText && (
        <p className="mt-1.5 text-sm text-text-secondary ml-1">
          {helperText}
        </p>
      )}
    </div>
  )
})

Input.displayName = 'Input'

export default Input
