import { cn } from './Button'

const Skeleton = ({ className, variant = 'rectangular', ...props }) => {
  const variants = {
    rectangular: 'rounded-xl',
    circular: 'rounded-full',
    text: 'rounded-md h-4 w-full',
  }

  return (
    <div
      className={cn(
        "bg-purple-100/50 animate-shimmer bg-[length:400%_100%] bg-gradient-to-r from-purple-100/50 via-purple-50/80 to-purple-100/50",
        variants[variant],
        className
      )}
      {...props}
    />
  )
}

// Pre-built Skeleton for Food Card to maintain UI consistency during loading
export const FoodCardSkeleton = () => {
  return (
    <div className="glass-panel rounded-2xl overflow-hidden p-0 flex flex-col h-full border-none shadow-sm">
      <Skeleton className="w-full aspect-[4/3] rounded-none" />
      <div className="p-4 flex flex-col flex-grow">
        <Skeleton variant="text" className="w-3/4 h-5 mb-2" />
        <Skeleton variant="text" className="w-1/2 h-4 mb-4" />
        
        <div className="mt-auto flex justify-between items-end">
          <div className="w-1/2">
            <Skeleton variant="text" className="w-3/4 h-6 mb-1" />
            <Skeleton variant="text" className="w-1/2 h-3" />
          </div>
          <Skeleton variant="circular" className="w-10 h-10" />
        </div>
      </div>
    </div>
  )
}

export default Skeleton
