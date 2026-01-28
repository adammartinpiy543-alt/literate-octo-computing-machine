import { cn } from '@/lib/utils'

export interface FileInputProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string
  error?: string
}

export function FileInput({ label, error, className, accept, ...props }: FileInputProps) {
  return (
    <div className="w-full">
      {label && (
        <label className="block text-sm font-medium text-gray-700 mb-1">
          {label}
        </label>
      )}
      <input
        type="file"
        accept={accept}
        className={cn(
          'block w-full px-3 py-2 border rounded-lg shadow-sm',
          'focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500',
          'text-sm text-gray-900 file:mr-4 file:py-2 file:px-4',
          'file:rounded-lg file:border-0 file:text-sm file:font-semibold',
          'file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100',
          error ? 'border-red-300' : 'border-gray-300',
          className
        )}
        {...props}
      />
      {error && <p className="mt-1 text-sm text-red-600">{error}</p>}
    </div>
  )
}
