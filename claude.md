# 五险一金计算器 - 项目上下文管理中枢

## 项目目标

构建一个"五险一金"计算器 Web 应用，核心功能是根据预设的员工工资数据和城市社保标准，计算出公司为每位员工应缴纳的社保公积金费用，并将结果清晰地展示出来。

---

## 技术栈

| 类别 | 技术 |
|------|------|
| 前端框架 | Next.js (App Router) |
| UI/样式 | Tailwind CSS |
| 数据库/后端 | Supabase |
| 语言 | TypeScript |
| Excel 处理 | xlsx (SheetJS) |

---

## 数据库设计 (Supabase)

### 1. cities（城市标准表）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | int | 主键，自增 |
| city_name | text | 城市名称 |
| year | text | 年份（如 "2024"） |
| base_min | int | 社保基数下限 |
| base_max | int | 社保基数上限 |
| rate | float | 综合缴纳比例（如 0.15） |

### 2. salaries（员工工资表）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | int | 主键，自增 |
| employee_id | text | 员工工号 |
| employee_name | text | 员工姓名 |
| month | text | 年份月份（YYYYMM 格式） |
| salary_amount | int | 该月工资金额 |

### 3. results（计算结果表）

| 字段名 | 类型 | 说明 |
|--------|------|------|
| id | int | 主键，自增 |
| employee_name | text | 员工姓名 |
| avg_salary | float | 年度月平均工资 |
| contribution_base | float | 最终缴费基数 |
| company_fee | float | 公司应缴纳金额 |
| city_name | text | 使用的城市名称 |
| created_at | timestamp | 计算时间 |

---

## 核心业务逻辑

### 计算函数执行步骤

1. **数据读取**：从 `salaries` 表中读取所有数据。

2. **分组计算**：按员工姓名 (`employee_name`) 分组，计算出每位员工的"年度月平均工资"。

3. **获取城市标准**：用户选择城市后，从 `cities` 表中获取该城市的 `year`、`base_min`、`base_max` 和 `rate`。

4. **确定缴费基数**：对于每位员工，将其"年度月平均工资"与所选城市的基数上下限进行比较，确定"最终缴费基数"：
   - 低于 `base_min`：使用 `base_min`
   - 高于 `base_max`：使用 `base_max`
   - 在两者之间：使用平均工资本身

5. **计算缴纳金额**：根据"最终缴费基数"和 `rate`，计算"公司应缴纳金额"。

6. **清空旧数据**：先清空 `results` 表中的所有记录。

7. **存储新结果**：将每位员工的计算结果（姓名、平均工资、缴费基数、公司应缴纳金额、城市名称、计算时间）存入 `results` 表。

---

## 前端页面功能

### 1. `/` - 主页（导航中枢）

**页面定位：** 应用的入口页面和导航中枢

**布局要求：**
- 页面核心是两个并排或垂直排列的功能卡片（Card）
- 卡片样式简洁现代，使用 Tailwind CSS 设计

**卡片一："数据上传"**
- 标题：数据上传
- 说明：上传城市标准和员工工资数据
- 整个卡片为可点击链接，跳转到 `/upload`

**卡片二："结果查询"**
- 标题：结果查询
- 说明：查看五险一金计算结果
- 整个卡片为可点击链接，跳转到 `/results`

---

### 2. `/upload` - 数据上传与操作页

**页面定位：** 后台操作的控制面板，用于数据准备和计算触发

**功能一：上传城市标准数据**
- 文件输入：选择 Excel 文件
- 文件格式：包含 city_name, year, base_min, base_max, rate 列
- 按钮操作：上传到 `cities` 表
- 错误提示：上传失败时在前端显示错误信息
- 成功提示：上传成功后显示成功信息

**功能二：上传员工工资数据**
- 文件输入：选择 Excel 文件
- 文件格式：包含 employee_id, employee_name, month, salary_amount 列
- 按钮操作：上传到 `salaries` 表
- 错误提示：上传失败时在前端显示错误信息
- 成功提示：上传成功后显示成功信息

**功能三：执行计算**
- 城市选择：下拉框选择城市（从 `cities` 表动态加载）
- 按钮操作：执行计算并存储结果
- 错误提示：
  - cities 表为空时提示"请先上传城市标准数据"
  - salaries 表为空时提示"请先上传员工工资数据"
  - 所选城市不存在时提示"未找到该城市的社保标准"
- 成功提示：计算成功后显示"计算完成，共处理 X 位员工"

---

### 3. `/results` - 结果查询与展示页

**页面定位：** 计算成果的最终展示页面

**功能要求：**
- 页面加载时自动从 `results` 表获取所有已存入的计算结果
- 使用清晰的表格（Tailwind CSS 样式）展示所有结果数据
- 表格表头与 results 表字段一一对应

**表格列：**
- 员工姓名
- 年度月平均工资
- 缴费基数
- 公司应缴纳金额
- 城市
- 计算时间

**空状态处理：**
- 如果 results 表为空，显示"暂无计算结果，请先上传数据并执行计算"

---

## Excel 文件格式示例

### cities.xlsx 列结构
| city_name | year | base_min | base_max | rate |
|-----------|------|----------|----------|------|
| 佛山 | 2024 | 1900 | 38082 | 0.15 |
| 广州 | 2024 | 2100 | 39588 | 0.16 |

### salaries.xlsx 列结构
| employee_id | employee_name | month | salary_amount |
|-------------|---------------|-------|---------------|
| E001 | 张三 | 202401 | 8000 |
| E001 | 张三 | 202402 | 8500 |

---

## 环境配置说明

### Supabase 配置
- Supabase 项目 URL
- Supabase Anon Key（从 Supabase 项目设置中获取）
- Supabase Service Role Key（用于服务器端操作，从 Supabase 项目设置中获取）

### 环境变量文件 `.env.local`
```
NEXT_PUBLIC_SUPABASE_URL=your_supabase_url
NEXT_PUBLIC_SUPABASE_ANON_KEY=your_supabase_anon_key
SUPABASE_SERVICE_ROLE_KEY=your_supabase_service_role_key
```

---

## 开发任务清单 (TODO)

### 阶段一：项目初始化
- [ ] 创建 Next.js 项目（使用 App Router）
- [ ] 安装依赖包
  - [ ] @supabase/supabase-js
  - [ ] xlsx (SheetJS)
  - [ ] clsx
  - [ ] tailwind-merge
- [ ] 配置 Tailwind CSS
- [ ] 创建环境变量文件 `.env.local`
- [ ] 创建 Supabase 客户端工具函数（区分客户端和服务端）

### 阶段二：数据库表创建
- [ ] 在 Supabase Dashboard 中创建 `cities` 表
- [ ] 在 Supabase Dashboard 中创建 `salaries` 表
- [ ] 在 Supabase Dashboard 中创建 `results` 表
- [ ] 配置表的 RLS（Row Level Security）策略

### 阶段三：项目结构与基础组件
- [ ] 创建项目目录结构
  - [ ] /app - 页面目录
  - [ ] /components - 组件目录
  - [ ] /lib - 工具函数目录
  - [ ] /types - TypeScript 类型定义
- [ ] 创建通用 UI 组件
  - [ ] Button 组件
  - [ ] Card 组件
  - [ ] Table 组件
  - [ ] Alert/Message 组件（用于错误和成功提示）

### 阶段四：主页 `/` 开发
- [ ] 创建 `/app/page.tsx`
- [ ] 设计并实现页面布局
- [ ] 创建并实现"数据上传"卡片
- [ ] 创建并实现"结果查询"卡片
- [ ] 添加卡片点击跳转功能

### 阶段五：数据上传页 `/upload` 开发
- [ ] 创建 `/app/upload/page.tsx`
- [ ] 实现城市标准数据上传功能
  - [ ] 文件选择器组件
  - [ ] Excel 解析逻辑
  - [ ] 上传到 Supabase API（Server Action）
  - [ ] 成功/错误提示
- [ ] 实现员工工资数据上传功能
  - [ ] 文件选择器组件
  - [ ] Excel 解析逻辑
  - [ ] 上传到 Supabase API（Server Action）
  - [ ] 成功/错误提示
- [ ] 实现计算功能
  - [ ] 城市选择下拉框（动态加载城市列表）
  - [ ] 计算触发按钮
  - [ ] 计算逻辑（Server Action）
  - [ ] 数据验证和错误提示
  - [ ] 成功提示

### 阶段六：结果展示页 `/results` 开发
- [ ] 创建 `/app/results/page.tsx`
- [ ] 实现从 Supabase 获取结果的 API 调用
- [ ] 创建结果展示表格组件
- [ ] 实现空状态提示
- [ ] 添加数据格式化（金额显示、日期显示等）

### 阶段七：核心计算逻辑实现
- [ ] 在 `/lib` 中创建计算函数 `calculateContributions`
- [ ] 实现从 salaries 表读取数据并分组
- [ ] 实现平均工资计算
- [ ] 实现缴费基数确定逻辑
- [ ] 实现公司缴纳金额计算
- [ ] 实现清空 results 表逻辑
- [ ] 实现结果存储逻辑

### 阶段八：类型定义
- [ ] 创建 `/types/database.ts` - 数据库表类型定义
- [ ] 创建 `/types/calculator.ts` - 计算相关类型定义

### 阶段九：样式优化与响应式设计
- [ ] 确保所有页面响应式适配（移动端友好）
- [ ] 统一页面配色和风格
- [ ] 添加页面过渡动画（可选）

### 阶段十：错误处理与用户体验
- [ ] 添加加载状态提示（Loading）
- [ ] 完善所有错误场景的提示信息
- [ ] 添加操作成功后的确认反馈
- [ ] 添加表单验证

### 阶段十一：测试
- [ ] 本地功能测试
  - [ ] 测试 Excel 上传功能
  - [ ] 测试计算功能
  - [ ] 测试结果展示
- [ ] 边界情况测试
  - [ ] 空数据上传
  - [ ] 格式错误的 Excel
  - [ ] 数据库连接失败

### 阶段十二：部署准备
- [ ] 配置 Vercel 部署（或其他托管平台）
- [ ] 配置生产环境变量
- [ ] 确认 Supabase RLS 策略的安全性
- [ ] 部署到生产环境
- [ ] 生产环境功能验证

---

## 开发注意事项

1. **Server Actions 使用**：数据库操作使用 Next.js Server Actions 确保安全性
2. **环境变量安全**：Service Role Key 仅在服务端使用，不暴露给客户端
3. **Excel 验证**：上传前验证 Excel 文件格式，防止错误数据入库
4. **错误处理**：所有 API 调用和数据库操作都要有 try-catch 和用户友好的错误提示
5. **响应式设计**：确保在移动端和桌面端都有良好的用户体验
6. **TypeScript**：充分利用 TypeScript 的类型检查，减少运行时错误
