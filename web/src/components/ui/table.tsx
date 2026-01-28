import { cn } from '@/lib/utils'

export interface TableProps {
  children: React.ReactNode
  className?: string
}

export function Table({ children, className }: TableProps) {
  return (
    <div className="overflow-x-auto">
      <table className={cn('min-w-full divide-y divide-gray-200', className)}>{children}</table>
    </div>
  )
}

export function TableHead({ children, className }: { children: React.ReactNode; className?: string }) {
  return <th className={cn('px-6 py-3 bg-gray-50 text-left text-xs font-medium text-gray-500 uppercase tracking-wider', className)}>{children}</th>
}

export function TableHeader({ children }: { children: React.ReactNode }) {
  return <thead className="bg-gray-50">{children}</thead>
}

export function TableRow({ children, className }: { children: React.ReactNode; className?: string }) {
  return <tr className={cn('bg-white hover:bg-gray-50 transition-colors', className)}>{children}</tr>
}

export function TableCell({ children, className }: { children: React.ReactNode; className?: string }) {
  return <td className={cn('px-6 py-4 whitespace-nowrap text-sm text-gray-900', className)}>{children}</td>
}

export function TableBody({ children }: { children: React.ReactNode }) {
  return <tbody className="bg-white divide-y divide-gray-200">{children}</tbody>
}
