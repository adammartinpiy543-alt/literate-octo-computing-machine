import { Database } from './database'

export type City = Database['public']['Tables']['cities']['Row']
export type Salary = Database['public']['Tables']['salaries']['Row']
export type Result = Database['public']['Tables']['results']['Row']

export interface CityStandard {
  id: number
  city_name: string
  year: string
  base_min: number
  base_max: number
  rate: number
}

export interface EmployeeSalaryData {
  employee_name: string
  salaries: number[]
  avg_salary: number
}

export interface CalculationResult {
  employee_name: string
  avg_salary: number
  contribution_base: number
  company_fee: number
  city_name: string
}
