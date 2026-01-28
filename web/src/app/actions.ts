'use server'

import { createAdminClient } from '@/lib/supabase/server'
import { revalidatePath } from 'next/cache'
import { Database } from '@/types/database'
import * as xlsx from 'xlsx'
import { Readable } from 'stream'

interface CityData {
  city_name: string
  year: string
  base_min: number
  base_max: number
  rate: number
}

interface SalaryData {
  employee_id: string
  employee_name: string
  month: string
  salary_amount: number
}

// 上传城市标准数据
export async function uploadCitiesData(formData: FormData) {
  try {
    const file = formData.get('file') as File
    if (!file) {
      return { success: false, error: '请选择文件' }
    }

    const arrayBuffer = await file.arrayBuffer()
    const workbook = xlsx.read(arrayBuffer, { type: 'array' })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const data = xlsx.utils.sheet_to_json(worksheet) as any[]

    const cities: CityData[] = data.map((row: any) => ({
      city_name: row.city_name || row['城市名称'] || '',
      year: String(row.year || row['年份'] || ''),
      base_min: Number(row.base_min || row['基数下限'] || 0),
      base_max: Number(row.base_max || row['基数上限'] || 0),
      rate: Number(row.rate || row['缴纳比例'] || 0),
    }))

    // 验证数据
    for (const city of cities) {
      if (!city.city_name || !city.year) {
        return { success: false, error: '数据格式错误：城市名称和年份不能为空' }
      }
      if (city.base_min <= 0 || city.base_max <= 0 || city.rate <= 0) {
        return { success: false, error: `数据格式错误：${city.city_name} 的基数或比例无效` }
      }
    }

    const supabase = await createAdminClient()

    // 使用 upsert 更新或插入数据（冲突时更新现有记录）
    const { error } = await supabase
      .from('cities')
      .upsert(cities, { onConflict: 'city_name,year' })

    if (error) {
      console.error('Supabase error:', error)
      return { success: false, error: `数据库错误: ${error.message}` }
    }

    revalidatePath('/upload')
    return { success: true, message: `成功上传 ${cities.length} 条城市数据` }
  } catch (e) {
    console.error('Upload cities error:', e)
    return { success: false, error: '文件解析失败，请检查文件格式' }
  }
}

// 上传员工工资数据
export async function uploadSalariesData(formData: FormData) {
  try {
    const file = formData.get('file') as File
    if (!file) {
      return { success: false, error: '请选择文件' }
    }

    const arrayBuffer = await file.arrayBuffer()
    const workbook = xlsx.read(arrayBuffer, { type: 'array' })
    const sheetName = workbook.SheetNames[0]
    const worksheet = workbook.Sheets[sheetName]
    const data = xlsx.utils.sheet_to_json(worksheet) as any[]

    const salaries: SalaryData[] = data.map((row: any) => ({
      employee_id: String(row.employee_id || row['员工工号'] || ''),
      employee_name: row.employee_name || row['员工姓名'] || '',
      month: String(row.month || row['月份'] || ''),
      salary_amount: Number(row.salary_amount || row['工资金额'] || 0),
    }))

    // 验证数据
    for (const salary of salaries) {
      if (!salary.employee_id || !salary.employee_name || !salary.month) {
        return { success: false, error: '数据格式错误：员工工号、姓名和月份不能为空' }
      }
      if (salary.salary_amount <= 0) {
        return { success: false, error: `数据格式错误：${salary.employee_name} 的工资金额无效` }
      }
    }

    const supabase = await createAdminClient()

    // 使用 upsert 更新或插入数据
    const { error } = await supabase
      .from('salaries')
      .upsert(salaries, { onConflict: 'employee_id,month' })

    if (error) {
      console.error('Supabase error:', error)
      return { success: false, error: `数据库错误: ${error.message}` }
    }

    revalidatePath('/upload')
    return { success: true, message: `成功上传 ${salaries.length} 条工资数据` }
  } catch (e) {
    console.error('Upload salaries error:', e)
    return { success: false, error: '文件解析失败，请检查文件格式' }
  }
}

// 获取所有城市列表
export async function getCities() {
  const supabase = await createAdminClient()

  const { data, error } = await supabase
    .from('cities')
    .select('city_name, year')
    .order('city_name', { ascending: true })

  if (error) {
    console.error('Get cities error:', error)
    return []
  }

  return data || []
}

// 计算并存储结果
export async function calculateContributions(formData: FormData) {
  try {
    const cityName = formData.get('cityName') as string

    if (!cityName) {
      return { success: false, error: '请选择城市' }
    }

    const supabase = await createAdminClient()

    // 获取城市标准
    const { data: cities, error: citiesError } = await supabase
      .from('cities')
      .select('*')
      .eq('city_name', cityName)
      .order('year', { ascending: false })
      .limit(1)

    if (citiesError) {
      console.error('Get city error:', citiesError)
      return { success: false, error: '获取城市标准失败' }
    }

    if (!cities || cities.length === 0) {
      return { success: false, error: `未找到城市 "${cityName}" 的社保标准` }
    }

    const cityStandard = cities[0]

    // 获取所有工资数据
    const { data: salaries, error: salariesError } = await supabase
      .from('salaries')
      .select('*')

    if (salariesError) {
      console.error('Get salaries error:', salariesError)
      return { success: false, error: '获取工资数据失败' }
    }

    if (!salaries || salaries.length === 0) {
      return { success: false, error: '请先上传员工工资数据' }
    }

    // 按员工分组并计算平均工资
    const employeeSalaries = new Map<string, number[]>()
    for (const salary of salaries) {
      if (!employeeSalaries.has(salary.employee_name)) {
        employeeSalaries.set(salary.employee_name, [])
      }
      employeeSalaries.get(salary.employee_name)!.push(salary.salary_amount)
    }

    // 计算结果
    const results: Database['public']['Tables']['results']['Insert'][] = []

    for (const [employeeName, salaryList] of employeeSalaries) {
      const avgSalary = salaryList.reduce((sum, s) => sum + s, 0) / salaryList.length

      // 确定缴费基数
      let contributionBase: number
      if (avgSalary < cityStandard.base_min) {
        contributionBase = cityStandard.base_min
      } else if (avgSalary > cityStandard.base_max) {
        contributionBase = cityStandard.base_max
      } else {
        contributionBase = avgSalary
      }

      // 计算公司应缴纳金额
      const companyFee = contributionBase * cityStandard.rate

      results.push({
        employee_name: employeeName,
        avg_salary: Math.round(avgSalary * 100) / 100,
        contribution_base: Math.round(contributionBase * 100) / 100,
        company_fee: Math.round(companyFee * 100) / 100,
        city_name: cityName,
      })
    }

    // 清空旧结果
    const { error: deleteError } = await supabase
      .from('results')
      .delete()
      .neq('id', 0)

    if (deleteError) {
      console.error('Delete results error:', deleteError)
      // 继续执行，清空失败可能是因为表为空
    }

    // 插入新结果
    const { error: insertError } = await supabase
      .from('results')
      .insert(results)

    if (insertError) {
      console.error('Insert results error:', insertError)
      return { success: false, error: `保存结果失败: ${insertError.message}` }
    }

    revalidatePath('/results')
    revalidatePath('/upload')

    return {
      success: true,
      message: `计算完成，共处理 ${results.length} 位员工`,
    }
  } catch (e) {
    console.error('Calculate error:', e)
    return { success: false, error: '计算过程中发生错误' }
  }
}
