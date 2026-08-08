# 桶装水记账助手 - 设计指南

## 品牌定位
- 应用定位：桶装水配送管理工具，面向送水站/送水师傅
- 设计风格：实用、清晰、信息密度适中，卡片式布局
- 目标用户：送水站老板、送水工人

## 配色方案

### 主色板
| 用途 | 色值 | Tailwind 类名 | 意象 |
|------|------|--------------|------|
| 主色 | #1890FF | `text-blue-500` / `bg-blue-500` | 信任、专业 |
| 成功 | #52C41A | `text-green-500` / `bg-green-500` | 充足、安全 |
| 警告 | #FAAD14 | `text-amber-500` / `bg-amber-500` | 注意、提醒 |
| 危险 | #F5222D | `text-red-500` / `bg-red-500` | 紧急、断水 |
| 紫色 | #722ED1 | `text-purple-600` | AI/高级功能 |
| 青色 | #13C2C2 | `text-cyan-500` | 习惯/偏好 |

### 中性色
| 用途 | 色值 | Tailwind 类名 |
|------|------|--------------|
| 页面背景 | #F5F7FA | `bg-gray-50` |
| 主文字 | #333333 | `text-gray-800` |
| 次要文字 | #888888 | `text-gray-400` |
| 边框 | #EEEEEE | `border-gray-100` |
| 卡片背景 | #FFFFFF | `bg-white` |

### 语义色（预警系统）
| 状态 | 背景色 | 文字色 | 边框色 |
|------|--------|--------|--------|
| 紧急断水 | #FFF1F0 | #CF1322 | #FFA39E |
| 橙色预警 | #FFF7E6 | #D46B08 | #FFD591 |
| 安全/正常 | #F6FFED | #389E0D | #B7EB8F |

## 字体规范
- 标题：18px font-bold
- 正文：15px font-medium
- 次要：13px text-gray-400
- 数字（余量）：28px font-extrabold

## 间距系统
- 页面边距：15px (px-4)
- 卡片间距：12px (gap-3 / mb-3)
- 卡片内边距：12-15px (p-3~p-4)
- 组件间距：8-10px (gap-2)

## 组件使用原则
- 通用 UI 组件优先使用 `@/components/ui/*`
- 按钮：Button 组件
- 输入框：Input 组件（需 View 包裹）
- 卡片：Card 组件
- 弹窗：Dialog 组件
- 标签：Badge 组件
- 开关：Switch 组件
- 图标：lucide-react-taro（需指定 color/size 属性）

## 导航结构
- TabBar：客户 / 工作台 / 我的
- 子页面：客户详情、录入订单、AI配置、参数设置、客户档案、团队管理

## 小程序约束
- 图片通过 TOS 存储
- TabBar 图标使用本地 PNG
- 数据本地存储（Taro.getStorageSync/setStorageSync）
