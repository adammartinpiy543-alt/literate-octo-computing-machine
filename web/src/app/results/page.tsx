'use client'

import { useEffect, useState } from 'react'
import { createClient } from '@/lib/supabase/client'
import { Table, TableHead, TableHeader, TableRow, TableCell, TableBody } from '@/components/ui/table'
import { Result } from '@/types/calculator'

export default function ResultsPage() {
  const [results, setResults] = useState<Result[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    loadResults()
  }, [])

  const loadResults = async () => {
    try {
      setLoading(true)
      setError(null)

      const supabase = createClient()

      const { data, error } = await supabase
        .from('results')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) {
        setError(`获取结果失败: ${error.message}`)
        return
      }

      setResults(data || [])
    } catch (err) {
      setError('加载过程中发生错误')
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    })
  }

  const formatCurrency = (amount: number) => {
    return `¥${amount.toFixed(2)}`
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">结果查询</h1>
          <p className="text-gray-600">查看所有员工的五险一金计算结果</p>
        </div>

        {/* Content */}
        {loading ? (
          <div className="flex items-center justify-center py-12">
            <svg className="animate-spin h-8 w-8 text-blue-600" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
          </div>
        ) : error ? (
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-red-800">
            <p className="font-medium">发生错误</p>
            <p>{error}</p>
            <button
              onClick={loadResults}
              className="mt-4 px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700"
            >
              重新加载
            </button>
          </div>
        ) : results.length === 0 ? (
          <div className="bg-white rounded-xl shadow-md p-12 border border-gray-200 text-center">
            <svg className="w-16 h-16 mx-auto mb-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
            </svg>
            <h3 className="text-lg font-medium text-gray-900 mb-2">暂无计算结果</h3>
            <p className="text-gray-600 mb-6">请先上传数据并执行计算</p>
            <a
              href="/upload"
              className="inline-block px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 font-medium"
            >
              前往上传数据
            </a>
          </div>
        ) : (
          <>
            {/* Summary */}
            <div className="bg-white rounded-xl shadow-md p-6 mb-6 border border-gray-200">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-3xl font-bold text-blue-600">{results.length}</p>
                  <p className="text-sm text-gray-600">员工人数</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-green-600">
                    {formatCurrency(results.reduce((sum, r) => sum + r.company_fee, 0))}
                  </p>
                  <p className="text-sm text-gray-600">公司总缴纳金额</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-purple-600">
                    {formatCurrency(results.reduce((sum, r) => sum + r.avg_salary, 0) / results.length)}
                  </p>
                  <p className="text-sm text-gray-600">人均工资</p>
                </div>
                <div>
                  <p className="text-3xl font-bold text-orange-600">
                    {results[0]?.city_name || '-'}
                  </p>
                  <p className="text-sm text-gray-600">计算城市</p>
                </div>
              </div>
            </div>

            {/* Table */}
            <div className="bg-white rounded-xl shadow-md overflow-hidden border border-gray-200">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>序号</TableHead>
                    <TableHead>员工姓名</TableHead>
                    <TableHead>平均工资</TableHead>
                    <TableHead>缴费基数</TableHead>
                    <TableHead>公司缴纳金额</TableHead>
                    <TableHead>城市</TableHead>
                    <TableHead>计算时间</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {results.map((result, index) => (
                    <TableRow key={result.id}>
                      <TableCell>{index + 1}</TableCell>
                      <TableCell className="font-medium">{result.employee_name}</TableCell>
                      <TableCell>{formatCurrency(result.avg_salary)}</TableCell>
                      <TableCell>{formatCurrency(result.contribution_base)}</TableCell>
                      <TableCell className="font-semibold text-blue-600">{formatCurrency(result.company_fee)}</TableCell>
                      <TableCell>{result.city_name}</TableCell>
                      <TableCell className="text-sm text-gray-600">{formatDate(result.created_at)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>

            {/* Back Button */}
            <div className="text-center mt-6">
              <a href="/" className="text-blue-600 hover:text-blue-700 font-medium">
                ← 返回主页
              </a>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
