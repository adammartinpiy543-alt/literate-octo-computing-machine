export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      cities: {
        Row: {
          id: number
          city_name: string
          year: string
          base_min: number
          base_max: number
          rate: number
        }
        Insert: {
          id?: number
          city_name: string
          year: string
          base_min: number
          base_max: number
          rate: number
        }
        Update: {
          id?: number
          city_name?: string
          year?: string
          base_min?: number
          base_max?: number
          rate?: number
        }
      }
      salaries: {
        Row: {
          id: number
          employee_id: string
          employee_name: string
          month: string
          salary_amount: number
        }
        Insert: {
          id?: number
          employee_id: string
          employee_name: string
          month: string
          salary_amount: number
        }
        Update: {
          id?: number
          employee_id?: string
          employee_name?: string
          month?: string
          salary_amount?: number
        }
      }
      results: {
        Row: {
          id: number
          employee_name: string
          avg_salary: number
          contribution_base: number
          company_fee: number
          city_name: string
          created_at: string
        }
        Insert: {
          id?: number
          employee_name: string
          avg_salary: number
          contribution_base: number
          company_fee: number
          city_name: string
          created_at?: string
        }
        Update: {
          id?: number
          employee_name?: string
          avg_salary?: number
          contribution_base?: number
          company_fee?: number
          city_name?: string
          created_at?: string
        }
      }
    }
  }
}
