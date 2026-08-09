import Taro from '@tarojs/taro'

// ===== 数据模型 =====
export interface DeliveryRecord {
  id: number
  date: string
  amount: number
  unit: '桶' | '件'
  actualBottles: number
  remark: string
}

export interface Customer {
  id: number
  name: string
  phone: string
  wechat: string
  inGroup: '是' | '否'
  address: string
  community: string
  totalBottles: number
  balance: number
  daysPerBottle?: number
  deliveryPref: string
  notes: string
  lastDeliveryDate: string
  lastPackage: string
  assignedTo: string | null
  deliveryHistory: DeliveryRecord[]
}

export interface Worker {
  id: string
  name: string
  wechat: string
}

export interface AIModel {
  name: string
  group: string
}

export interface AIProvider {
  id: string
  name: string
  icon: string
  color: string
  enabled: boolean
  apiKey: string
  baseUrl: string
  models: AIModel[]
}

export interface AppSettings {
  daysPerBottle: number
  bucketsPerCase: number
  urgentBalance: number
  criticalDays: number
  warningDays: number
  defaultPackage: string
  autoMatchPackage: boolean
  dailyReminder: boolean
  reminderTime: string
  openPermissions: boolean
}

// ===== 默认数据 =====
const DEFAULT_SETTINGS: AppSettings = {
  daysPerBottle: 12,
  bucketsPerCase: 2,
  urgentBalance: 2,
  criticalDays: 3,
  warningDays: 7,
  defaultPackage: '套餐3',
  autoMatchPackage: true,
  dailyReminder: false,
  reminderTime: '08:00',
  openPermissions: false
}

const DEFAULT_WORKERS: Worker[] = [
  { id: 'w_001', name: '小张', wechat: 'zhang_san_wx' },
  { id: 'w_002', name: '小李', wechat: 'li_si_wx' }
]

const DEFAULT_AI_PROVIDERS: AIProvider[] = [
  { id: 'silicon', name: '硅基流动', icon: 'S', color: '#722ED1', enabled: true, apiKey: '', baseUrl: 'https://api.siliconflow.cn', models: [{ name: 'BAAI/bge-m3', group: 'BAAI' }, { name: 'Pro/MiniMax-M2.5', group: 'Pro' }] },
  { id: 'minimax', name: 'MiniMax', icon: 'M', color: '#eb2f96', enabled: true, apiKey: '', baseUrl: 'https://api.minimax.chat', models: [] },
  { id: 'deepseek', name: '深度求索', icon: 'D', color: '#1890FF', enabled: true, apiKey: '', baseUrl: 'https://api.deepseek.com', models: [] }
]

function getDefaultCustomers(): Customer[] {
  const now = Date.now()
  const day = 86400000
  return [
    { id: 1, name: '李刚', phone: '13800138000', wechat: 'ligang_wx', inGroup: '是', address: '朝阳区某某小区3号楼2单元', community: '朝阳区', totalBottles: 20, balance: 2, daysPerBottle: 20, deliveryPref: '放门口', notes: '家有老人，动作轻点', lastDeliveryDate: new Date(now - 10 * day).toISOString(), lastPackage: '套餐3', assignedTo: 'w_001', deliveryHistory: [{ id: 101, date: '2026-08-06 15:23', amount: 3, unit: '件', actualBottles: 6, remark: '' }, { id: 102, date: '2025-10-25 14:30', amount: 4, unit: '桶', actualBottles: 4, remark: '放门口鞋柜上' }] },
    { id: 2, name: '王五', phone: '13900139000', wechat: 'wang_wu', inGroup: '否', address: '海淀区科技园A座', community: '海淀区', totalBottles: 10, balance: 8, daysPerBottle: 7, deliveryPref: '需电话联系', notes: '公司前台代收', lastDeliveryDate: new Date(now - 2 * day).toISOString(), lastPackage: '套餐1', assignedTo: 'w_002', deliveryHistory: [] },
    { id: 3, name: '张三', phone: '13700137000', wechat: 'zhang_san', inGroup: '是', address: '西城区金融街8号', community: '西城区', totalBottles: 50, balance: 1, lastDeliveryDate: new Date(now - 20 * day).toISOString(), lastPackage: '套餐4', assignedTo: 'w_001', deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 4, name: '赵六', phone: '13600136000', wechat: 'zhao_liu', inGroup: '是', address: '丰台区总部基地', community: '丰台区', totalBottles: 15, balance: 5, lastDeliveryDate: new Date(now - 5 * day).toISOString(), lastPackage: '套餐2', assignedTo: 'w_002', deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 5, name: '孙七', phone: '13500135000', wechat: 'sun_qi', inGroup: '否', address: '通州区万达广场', community: '通州区', totalBottles: 8, balance: 3, lastDeliveryDate: new Date(now - 15 * day).toISOString(), lastPackage: '套餐1', assignedTo: null, deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 6, name: '周八', phone: '13400134000', wechat: 'zhou_ba', inGroup: '是', address: '大兴区亦庄', community: '大兴区', totalBottles: 30, balance: 12, lastDeliveryDate: new Date(now - day).toISOString(), lastPackage: '套餐5', assignedTo: 'w_002', deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 7, name: '吴九', phone: '13300133000', wechat: 'wu_jiu', inGroup: '否', address: '昌平区回龙观', community: '昌平区', totalBottles: 5, balance: 0, lastDeliveryDate: new Date(now - 30 * day).toISOString(), lastPackage: '散订', assignedTo: 'w_001', deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 8, name: '郑十', phone: '13200132000', wechat: 'zheng_shi', inGroup: '是', address: '顺义区空港', community: '顺义区', totalBottles: 12, balance: 6, lastDeliveryDate: new Date(now - 8 * day).toISOString(), lastPackage: '套餐3', assignedTo: 'w_002', deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 9, name: '陈十一', phone: '13100131000', wechat: 'chen_shiyi', inGroup: '是', address: '朝阳区望京', community: '朝阳区', totalBottles: 10, balance: 4, lastDeliveryDate: new Date(now - 3 * day).toISOString(), lastPackage: '套餐2', assignedTo: 'w_001', deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 10, name: '林十二', phone: '13000130000', wechat: 'lin_shier', inGroup: '是', address: '房山区良乡', community: '房山区', totalBottles: 5, balance: 2, lastDeliveryDate: new Date(now).toISOString(), lastPackage: '套餐1', assignedTo: null, deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 11, name: '黄十三', phone: '12900129000', wechat: 'huang_shisan', inGroup: '否', address: '门头沟区河滩', community: '门头沟', totalBottles: 3, balance: 1, lastDeliveryDate: new Date(now).toISOString(), lastPackage: '散订', assignedTo: 'w_001', deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 12, name: '何十四', phone: '12800128000', wechat: 'he_shisi', inGroup: '是', address: '平谷区城关', community: '平谷区', totalBottles: 8, balance: 5, lastDeliveryDate: new Date(now).toISOString(), lastPackage: '套餐2', assignedTo: 'w_002', deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 13, name: '高十五', phone: '12700127000', wechat: 'gao_shiwu', inGroup: '是', address: '密云区鼓楼', community: '密云区', totalBottles: 12, balance: 8, lastDeliveryDate: new Date(now).toISOString(), lastPackage: '套餐3', assignedTo: 'w_001', deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 14, name: '罗十六', phone: '12600126000', wechat: 'luo_shiliu', inGroup: '否', address: '延庆区妫川', community: '延庆区', totalBottles: 6, balance: 3, lastDeliveryDate: new Date(now).toISOString(), lastPackage: '套餐1', assignedTo: 'w_002', deliveryHistory: [], deliveryPref: '', notes: '' },
    { id: 15, name: '梁十七', phone: '12500125000', wechat: 'liang_shiqi', inGroup: '是', address: '怀柔区青春路', community: '怀柔区', totalBottles: 9, balance: 4, lastDeliveryDate: new Date(now).toISOString(), lastPackage: '套餐2', assignedTo: 'w_001', deliveryHistory: [], deliveryPref: '', notes: '' }
  ]
}

// ===== 存储键名 =====
const KEY_CUSTOMERS = 'water_customers'
const KEY_SETTINGS = 'water_app_settings'
const KEY_WORKERS = 'water_workers'
const KEY_AI_PROVIDERS = 'water_ai_providers'
const KEY_CUSTOMER_PROFILES = 'water_customer_profiles'
const KEY_ROLE = 'water_current_role'
const KEY_LOGGED_IN = 'water_logged_in'

// ===== 初始化 =====
export function initStore() {
  if (!Taro.getStorageSync(KEY_CUSTOMERS)) {
    Taro.setStorageSync(KEY_CUSTOMERS, getDefaultCustomers())
  }
  if (!Taro.getStorageSync(KEY_SETTINGS)) {
    Taro.setStorageSync(KEY_SETTINGS, DEFAULT_SETTINGS)
  }
  if (!Taro.getStorageSync(KEY_WORKERS)) {
    Taro.setStorageSync(KEY_WORKERS, DEFAULT_WORKERS)
  }
  if (!Taro.getStorageSync(KEY_AI_PROVIDERS)) {
    Taro.setStorageSync(KEY_AI_PROVIDERS, DEFAULT_AI_PROVIDERS)
  }
  if (!Taro.getStorageSync(KEY_ROLE)) {
    Taro.setStorageSync(KEY_ROLE, 'admin')
  }
  if (Taro.getStorageSync(KEY_LOGGED_IN) === '') {
    Taro.setStorageSync(KEY_LOGGED_IN, true)
  }
  // 加载客户档案覆盖
  loadCustomerProfiles()
}

// ===== 客户 =====
export function getCustomers(): Customer[] {
  return Taro.getStorageSync(KEY_CUSTOMERS) || getDefaultCustomers()
}

export function saveCustomers(customers: Customer[]) {
  Taro.setStorageSync(KEY_CUSTOMERS, customers)
}

export function getCustomerById(id: number): Customer | undefined {
  return getCustomers().find(c => c.id === id)
}

export function updateCustomer(id: number, updates: Partial<Customer>) {
  const customers = getCustomers()
  const idx = customers.findIndex(c => c.id === id)
  if (idx >= 0) {
    customers[idx] = { ...customers[idx], ...updates }
    saveCustomers(customers)
  }
}

// ===== 设置 =====
export function getSettings(): AppSettings {
  return Taro.getStorageSync(KEY_SETTINGS) || DEFAULT_SETTINGS
}

export function saveSettings(settings: AppSettings) {
  Taro.setStorageSync(KEY_SETTINGS, settings)
}

// ===== 工人 =====
export function getWorkers(): Worker[] {
  return Taro.getStorageSync(KEY_WORKERS) || DEFAULT_WORKERS
}

export function saveWorkers(workers: Worker[]) {
  Taro.setStorageSync(KEY_WORKERS, workers)
}

// ===== AI 配置 =====
export function getAIProviders(): AIProvider[] {
  return Taro.getStorageSync(KEY_AI_PROVIDERS) || DEFAULT_AI_PROVIDERS
}

export function saveAIProviders(providers: AIProvider[]) {
  Taro.setStorageSync(KEY_AI_PROVIDERS, providers)
}

// ===== 角色 =====
export function getCurrentRole(): 'admin' | 'worker' {
  return Taro.getStorageSync(KEY_ROLE) || 'admin'
}

export function setCurrentRole(role: 'admin' | 'worker') {
  Taro.setStorageSync(KEY_ROLE, role)
}

export function isLoggedIn(): boolean {
  const val = Taro.getStorageSync(KEY_LOGGED_IN)
  return val !== false && val !== ''
}

export function setLoggedIn(val: boolean) {
  Taro.setStorageSync(KEY_LOGGED_IN, val)
}

// ===== 登录用户 =====
export interface LoginUser {
  id: string
  name: string
  phone: string
  role: string
}

export function getLoginUser(): LoginUser | null {
  const saved = Taro.getStorageSync('water_login_user')
  if (!saved) return null
  try {
    return JSON.parse(saved as string) as LoginUser
  } catch (_e) {
    return null
  }
}

export function setLoginUser(user: LoginUser | null) {
  if (user) {
    Taro.setStorageSync('water_login_user', JSON.stringify(user))
  } else {
    Taro.removeStorageSync('water_login_user')
  }
}

export function getAuthToken(): string {
  return Taro.getStorageSync('water_auth_token') || ''
}

export function setAuthToken(token: string) {
  if (token) {
    Taro.setStorageSync('water_auth_token', token)
  } else {
    Taro.removeStorageSync('water_auth_token')
  }
}

// ===== 客户档案 =====
function loadCustomerProfiles() {
  const saved = Taro.getStorageSync(KEY_CUSTOMER_PROFILES)
  if (saved) {
    try {
      const profiles = JSON.parse(saved as string) as Record<string, { wechat?: string; daysPerBottle?: number; deliveryPref?: string; notes?: string }>
      const customers = getCustomers()
      customers.forEach(c => {
        if (profiles[c.id]) {
          if (profiles[c.id].wechat !== undefined) c.wechat = profiles[c.id].wechat!
          if (profiles[c.id].daysPerBottle) c.daysPerBottle = profiles[c.id].daysPerBottle
          if (profiles[c.id].deliveryPref) c.deliveryPref = profiles[c.id].deliveryPref!
          if (profiles[c.id].notes) c.notes = profiles[c.id].notes!
        }
      })
      saveCustomers(customers)
    } catch (_e) { /* ignore */ }
  }
}

export function saveCustomerProfiles() {
  const customers = getCustomers()
  const profiles: Record<string, { wechat: string; daysPerBottle?: number; deliveryPref: string; notes: string }> = {}
  customers.forEach(c => {
    profiles[c.id] = { wechat: c.wechat, daysPerBottle: c.daysPerBottle, deliveryPref: c.deliveryPref, notes: c.notes }
  })
  Taro.setStorageSync(KEY_CUSTOMER_PROFILES, JSON.stringify(profiles))
}

// ===== 清除缓存 =====
export function clearAllData() {
  Taro.removeStorageSync(KEY_AI_PROVIDERS)
  Taro.removeStorageSync(KEY_SETTINGS)
  Taro.removeStorageSync(KEY_CUSTOMER_PROFILES)
}

// ===== 工具函数 =====
export function getDaysRemaining(customer: Customer): number {
  const settings = getSettings()
  const personalDays = customer.daysPerBottle || settings.daysPerBottle
  return customer.balance * personalDays
}

export function getVisibleCustomers(): Customer[] {
  const customers = getCustomers()
  const settings = getSettings()
  const role = getCurrentRole()
  if (role === 'admin' || settings.openPermissions) return customers
  return customers.filter(c => c.assignedTo === 'w_001')
}

export function formatDate(dateStr: string): string {
  const d = new Date(dateStr)
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  const h = String(d.getHours()).padStart(2, '0')
  const min = String(d.getMinutes()).padStart(2, '0')
  return `${y}-${m}-${day} ${h}:${min}`
}

export function getTodayStr(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  const day = String(d.getDate()).padStart(2, '0')
  return `${y}-${m}-${day}`
}

export function getCurrentMonthStr(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}
