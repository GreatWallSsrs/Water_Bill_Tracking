# 桶装水记账助手 - 设计指南

## 品牌定位
- 应用定位：桶装水配送记账管理工具，面向送水师傅/服务商
- 设计风格：简洁实用、信息密度适中、操作高效
- 目标用户：送水师傅、桶装水服务商

## 配色方案
- 主色：`#1890FF` (蓝色，信任感、专业) → Tailwind `bg-blue-500` / `text-blue-500`
- 成功色：`#52C41A` → `text-green-500`
- 警告色：`#FAAD14` → `text-amber-500`
- 危险色：`#F5222D` → `text-red-500`
- 紫色：`#722ED1` → `text-purple-600`
- 青色：`#13C2C2` → `text-cyan-600`
- 背景色：`#F5F7FA` → `bg-gray-50`
- 主文字：`#333333` → `text-gray-800`
- 副文字：`#888888` → `text-gray-500`
- 边框色：`#EEEEEE` → `border-gray-200`

## 字体规范
- 标题：`text-lg font-bold`
- 正文：`text-sm`
- 辅助：`text-xs text-gray-500`
- 数字强调：`text-2xl font-extrabold`

## 间距系统
- 页面边距：`px-4`
- 卡片间距：`mb-3`
- 组件内边距：`p-3` / `p-4`
- 列表项间距：`gap-2` / `gap-3`

## 组件使用原则
- 通用 UI 组件优先使用 `@/components/ui/*`（Button / Card / Input / Dialog / Tabs / Badge / Switch 等）
- 卡片容器使用 `@/components/ui/card`
- 按钮使用 `@/components/ui/button`
- 弹窗确认使用 `@/components/ui/dialog`
- 标签使用 `@/components/ui/badge`
- 开关使用 `@/components/ui/switch`
- 输入框使用 `@/components/ui/input`

## 导航结构
- TabBar：客户 / 工作台 / 我的
- 客户列表为首页，悬浮按钮跳转录入
- 客户详情、录入订单、设置等为子页面（navigateTo）

## 容器样式
- 卡片：`rounded-xl bg-white shadow-sm border border-gray-100`
- 页面背景：`bg-gray-50`
- 头部：`bg-white border-b border-gray-100`

## 状态展示
- 紧急：红色背景 `bg-red-50` + 红色文字 `text-red-600`
- 警告：橙色背景 `bg-amber-50` + 橙色文字 `text-amber-600`
- 安全：绿色背景 `bg-green-50` + 绿色文字 `text-green-600`
- 空状态：居中灰色文字 + 图标
