import { Card, CardHeader, CardDescription } from '@/components/ui/card'

export default function Home() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100">
      <div className="container mx-auto px-4 py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-3">
            五险一金计算器
          </h1>
          <p className="text-lg text-gray-600">
            快速计算员工社保公积金缴纳金额
          </p>
        </div>

        {/* Cards Container */}
        <div className="max-w-4xl mx-auto grid md:grid-cols-2 gap-8">
          {/* Card 1: Data Upload */}
          <Card
            asLink
            href="/upload"
            className="group"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 rounded-lg group-hover:bg-blue-200 transition-colors">
                <svg className="w-8 h-8 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
              </div>
              <div className="flex-1">
                <CardHeader>数据上传</CardHeader>
                <CardDescription>
                  上传城市社保标准和员工工资数据，并执行计算
                </CardDescription>
              </div>
            </div>
          </Card>

          {/* Card 2: Results Query */}
          <Card
            asLink
            href="/results"
            className="group"
          >
            <div className="flex items-start gap-4">
              <div className="p-3 bg-green-100 rounded-lg group-hover:bg-green-200 transition-colors">
                <svg className="w-8 h-8 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <div className="flex-1">
                <CardHeader>结果查询</CardHeader>
                <CardDescription>
                  查看所有员工的五险一金计算结果
                </CardDescription>
              </div>
            </div>
          </Card>
        </div>

        {/* Footer */}
        <div className="text-center mt-16 text-gray-500 text-sm">
          <p>使用 Next.js + Tailwind CSS + Supabase 构建</p>
        </div>
      </div>
    </div>
  )
}
