import { cn } from '@/lib/utils'

export interface CardProps {
  children: React.ReactNode
  className?: string
  asLink?: boolean
  href?: string
  onClick?: () => void
}

export function Card({ children, className, asLink = false, href, onClick }: CardProps) {
  const content = (
    <div
      className={cn(
        'bg-white rounded-xl shadow-md hover:shadow-lg transition-shadow duration-200',
        'p-6 border border-gray-200',
        asLink && 'cursor-pointer hover:border-blue-300',
        className
      )}
      onClick={onClick}
    >
      {children}
    </div>
  )

  if (asLink && href) {
    return <a href={href}>{content}</a>
  }
  return content
}

export function CardHeader({ children, className }: { children: React.ReactNode; className?: string }) {
  return <h2 className={cn('text-xl font-bold text-gray-900 mb-2', className)}>{children}</h2>
}

export function CardDescription({ children, className }: { children: React.ReactNode; className?: string }) {
  return <p className={cn('text-gray-600', className)}>{children}</p>
}
