'use client'

import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { FileInput } from '@/components/ui/file-input'
import { Select, SelectOption } from '@/components/ui/select'
import { Alert } from '@/components/ui/alert'
import { uploadCitiesData, uploadSalariesData, getCities, calculateContributions } from '../actions'

export default function UploadPage() {
  const [alert, setAlert] = useState<{ type: 'success' | 'error'; message: string } | null>(null)
  const [isUploadingCities, setIsUploadingCities] = useState(false)
  const [isUploadingSalaries, setIsUploadingSalaries] = useState(false)
  const [isCalculating, setIsCalculating] = useState(false)
  const [cities, setCities] = useState<{ city_name: string; year: string }[]>([])
  const [selectedCity, setSelectedCity] = useState('')

  // 加载城市列表
  const loadCities = async () => {
    const result = await getCities()
    setCities(result)
  }

  // 显示提示
  const showAlert = (type: 'success' | 'error', message: string) => {
    setAlert({ type, message })
    setTimeout(() => setAlert(null), 5000)
  }

  // 上传城市数据
  const handleUploadCities = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsUploadingCities(true)
    setAlert(null)

    try {
      const formData = new FormData(e.currentTarget)
      const result = await uploadCitiesData(formData)

      if (result.success) {
        showAlert('success', result.message || '城市数据上传成功')
        loadCities() // 重新加载城市列表
      } else {
        showAlert('error', result.error || '上传失败')
      }
    } catch (err) {
      showAlert('error', '上传过程中发生错误')
    } finally {
      setIsUploadingCities(false)
    }
  }

  // 上传工资数据
  const handleUploadSalaries = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsUploadingSalaries(true)
    setAlert(null)

    try {
      const formData = new FormData(e.currentTarget)
      const result = await uploadSalariesData(formData)

      if (result.success) {
        showAlert('success', result.message || '工资数据上传成功')
      } else {
        showAlert('error', result.error || '上传失败')
      }
    } catch (err) {
      showAlert('error', '上传过程中发生错误')
    } finally {
      setIsUploadingSalaries(false)
    }
  }

  // 执行计算
  const handleCalculate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    setIsCalculating(true)
    setAlert(null)

    try {
      const formData = new FormData()
      formData.append('cityName', selectedCity)

      const result = await calculateContributions(formData)

      if (result.success) {
        showAlert('success', result.message || '计算完成')
      } else {
        showAlert('error', result.error || '计算失败')
      }
    } catch (err) {
      showAlert('error', '计算过程中发生错误')
    } finally {
      setIsCalculating(false)
    }
  }

  // 页面加载时获取城市列表
  useEffect(() => {
    loadCities()
  }, [])

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-gray-100 py-8">
      <div className="container mx-auto px-4 max-w-4xl">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">数据上传</h1>
          <p className="text-gray-600">上传城市标准和员工工资数据，并执行计算</p>
        </div>

        {/* Alert */}
        {alert && (
          <div className="mb-6">
            <Alert type={alert.type} onClose={() => setAlert(null)}>
              {alert.message}
            </Alert>
          </div>
        )}

        <div className="space-y-8">
          {/* Section 1: Upload Cities Data */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" />
              </svg>
              上传城市标准数据
            </h2>

            <form onSubmit={handleUploadCities} className="space-y-4">
              <FileInput
                name="file"
                label="选择 Excel 文件"
                accept=".xlsx,.xls"
                required
              />
              <div className="bg-blue-50 p-4 rounded-lg text-sm text-blue-800">
                <p className="font-medium mb-2">文件格式要求：</p>
                <p>文件需包含以下列：city_name（城市名称）、year（年份）、base_min（基数下限）、base_max（基数上限）、rate（缴纳比例）</p>
              </div>
              <Button type="submit" isLoading={isUploadingCities}>
                上传城市标准
              </Button>
            </form>
          </div>

          {/* Section 2: Upload Salaries Data */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
              </svg>
              上传员工工资数据
            </h2>

            <form onSubmit={handleUploadSalaries} className="space-y-4">
              <FileInput
                name="file"
                label="选择 Excel 文件"
                accept=".xlsx,.xls"
                required
              />
              <div className="bg-green-50 p-4 rounded-lg text-sm text-green-800">
                <p className="font-medium mb-2">文件格式要求：</p>
                <p>文件需包含以下列：employee_id（员工工号）、employee_name（员工姓名）、month（月份，YYYYMM格式）、salary_amount（工资金额）</p>
              </div>
              <Button type="submit" isLoading={isUploadingSalaries}>
                上传工资数据
              </Button>
            </form>
          </div>

          {/* Section 3: Calculate */}
          <div className="bg-white rounded-xl shadow-md p-6 border border-gray-200">
            <h2 className="text-xl font-bold text-gray-900 mb-4 flex items-center gap-2">
              <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              执行计算
            </h2>

            <form onSubmit={handleCalculate} className="space-y-4">
              <Select
                name="city"
                label="选择城市"
                value={selectedCity}
                onChange={(e) => setSelectedCity(e.target.value)}
                required
              >
                <SelectOption value="">请选择城市</SelectOption>
                {cities.map((city) => (
                  <SelectOption key={`${city.city_name}-${city.year}`} value={city.city_name}>
                    {city.city_name} ({city.year})
                  </SelectOption>
                ))}
              </Select>

              <Button type="submit" variant="primary" isLoading={isCalculating}>
                执行计算并存储结果
              </Button>

              <p className="text-sm text-gray-500">
                点击按钮后将根据选定城市的社保标准，计算所有员工的五险一金缴纳金额
              </p>
            </form>
          </div>

          {/* Back Button */}
          <div className="text-center">
            <a href="/" className="text-blue-600 hover:text-blue-700 font-medium">
              ← 返回主页
            </a>
          </div>
        </div>
      </div>
    </div>
  )
}
