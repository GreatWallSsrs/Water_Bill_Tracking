import Taro from '@tarojs/taro'

// 桶装水记账 - 本地数据存储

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
  inGroup: string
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

export interface AIProvider {
  id: string
  name: string
  icon: string
  color: string
  enabled: boolean
  apiKey: string
  baseUrl: string
  models: { name: string; group: string }[]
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

export const DEFAULT_SETTINGS: AppSettings = {
  daysPerBottle: 12,
  bucketsPerCase: 2,
  urgentBalance: 2,
  criticalDays: 3,
  warningDays: 7,
  defaultPackage: '套餐3',
  autoMatchPackage: true,
  dailyReminder: false,
  reminderTime: '08:00',
  openPermissions: false,
}

const DEFAULT_WORKERS: Worker[] = [
  { id: 'w_001', name: '小张', wechat: 'zhang_san_wx' },
  { id: 'w_002', name: '小李', wechat: 'li_si_wx' },
]

const DEFAULT_CUSTOMERS: Customer[] = [
  { id: 1, name: '李刚', phone: '13800138000', wechat: 'ligang_wx', inGroup: '是', address: '朝阳区某某小区3号楼2单元', community: '朝阳区', totalBottles: 20, balance: 2, daysPerBottle: 20, deliveryPref: '放门口', notes: '家有老人，动作轻点', lastDeliveryDate: new Date(Date.now() - 10 * 864e5).toISOString(), lastPackage: '套餐3', assignedTo: 'w_001', deliveryHistory: [{ id: 101, date: '2025-08-06 15:23', amount: 3, unit: '件', actualBottles: 6, remark: '' }, { id: 102, date: '2025-07-25 14:30', amount: 4, unit: '桶', actualBottles: 4, remark: '放门口鞋柜上' }] },
  { id: 2, name: '王五', phone: '13900139000', wechat: 'wang_wu', inGroup: '否', address: '海淀区科技园A座', community: '海淀区', totalBottles: 10, balance: 8, daysPerBottle: 7, deliveryPref: '需电话联系', notes: '公司前台代收', lastDeliveryDate: new Date(Date.now() - 2 * 864e5).toISOString(), lastPackage: '套餐1', assignedTo: 'w_002', deliveryHistory: [] },
  { id: 3, name: '张三', phone: '13700137000', wechat: 'zhang_san', inGroup: '是', address: '西城区金融街8号', community: '西城区', totalBottles: 50, balance: 1, deliveryPref: '', notes: '', lastDeliveryDate: new Date(Date.now() - 20 * 864e5).toISOString(), lastPackage: '套餐4', assignedTo: 'w_001', deliveryHistory: [] },
  { id: 4, name: '赵六', phone: '13600136000', wechat: 'zhao_liu', inGroup: '是', address: '丰台区总部基地', community: '丰台区', totalBottles: 15, balance: 5, deliveryPref: '', notes: '', lastDeliveryDate: new Date(Date.now() - 5 * 864e5).toISOString(), lastPackage: '套餐2', assignedTo: 'w_002', deliveryHistory: [] },
  { id: 5, name: '孙七', phone: '13500135000', wechat: 'sun_qi', inGroup: '否', address: '通州区万达广场', community: '通州区', totalBottles: 8, balance: 3, deliveryPref: '', notes: '', lastDeliveryDate: new Date(Date.now() - 15 * 864e5).toISOString(), lastPackage: '套餐1', assignedTo: null, deliveryHistory: [] },
  { id: 6, name: '周八', phone: '13400134000', wechat: 'zhou_ba', inGroup: '是', address: '大兴区亦庄', community: '大兴区', totalBottles: 30, balance: 12, deliveryPref: '', notes: '', lastDeliveryDate: new Date(Date.now() - 864e5).toISOString(), lastPackage: '套餐5', assignedTo: 'w_002', deliveryHistory: [] },
  { id: 7, name: '吴九', phone: '13300133000', wechat: 'wu_jiu', inGroup: '否', address: '昌平区回龙观', community: '昌平区', totalBottles: 5, balance: 0, deliveryPref: '', notes: '', lastDeliveryDate: new Date(Date.now() - 30 * 864e5).toISOString(), lastPackage: '散订', assignedTo: 'w_001', deliveryHistory: [] },
  { id: 8, name: '郑十', phone: '13200132000', wechat: 'zheng_shi', inGroup: '是', address: '顺义区空港', community: '顺义区', totalBottles: 12, balance: 6, deliveryPref: '', notes: '', lastDeliveryDate: new Date(Date.now() - 8 * 864e5).toISOString(), lastPackage: '套餐3', assignedTo: 'w_002', deliveryHistory: [] },
  { id: 9, name: '陈十一', phone: '13100131000', wechat: 'chen_shiyi', inGroup: '是', address: '朝阳区望京', community: '朝阳区', totalBottles: 10, balance: 4, deliveryPref: '', notes: '', lastDeliveryDate: new Date(Date.now() - 3 * 864e5).toISOString(), lastPackage: '套餐2', assignedTo: 'w_001', deliveryHistory: [] },
  { id: 10, name: '林十二', phone: '13000130000', wechat: 'lin_shier', inGroup: '是', address: '房山区良乡', community: '房山区', totalBottles: 5, balance: 2, deliveryPref: '', notes: '', lastDeliveryDate: new Date().toISOString(), lastPackage: '套餐1', assignedTo: null, deliveryHistory: [] },
]

const DEFAULT_AI_PROVIDERS: AIProvider[] = [
  { id: 'silicon', name: '硅基流动', icon: 'S', color: '#722ED1', enabled: true, apiKey: '', baseUrl: 'https://api.siliconflow.cn', models: [{ name: 'BAAI/bge-m3', group: 'BAAI' }] },
  { id: 'minimax', name: 'MiniMax', icon: 'M', color: '#eb2f96', enabled: true, apiKey: '', baseUrl: 'https://api.minimax.chat', models: [] },
  { id: 'deepseek', name: '深度求索', icon: 'D', color: '#1890FF', enabled: true, apiKey: '', baseUrl: 'https://api.deepseek.com', models: [] },
]

const KEYS = {
  customers: 'water_customers',
  settings: 'water_app_settings',
  aiProviders: 'water_ai_providers',
  workers: 'water_workers',
  role: 'water_current_role',
  workerId: 'water_current_worker_id',
  loggedIn: 'water_logged_in',
}

function get<T>(key: string, fallback: T): T {
  try {
    const raw = Taro.getStorageSync(key)
    if (raw) return JSON.parse(raw) as T
  } catch (_e) { /* empty */ }
  return fallback
}

function set(key: string, value: unknown): void {
  Taro.setStorageSync(key, JSON.stringify(value))
}

// 客户
export function getCustomers(): Customer[] {
  return get<Customer[]>(KEYS.customers, DEFAULT_CUSTOMERS)
}
export function saveCustomers(list: Customer[]): void {
  set(KEYS.customers, list)
}

// 设置
export function getSettings(): AppSettings {
  return get<AppSettings>(KEYS.settings, DEFAULT_SETTINGS)
}
export function saveSettings(s: AppSettings): void {
  set(KEYS.settings, s)
}

// AI 配置
export function getAIProviders(): AIProvider[] {
  return get<AIProvider[]>(KEYS.aiProviders, DEFAULT_AI_PROVIDERS)
}
export function saveAIProviders(list: AIProvider[]): void {
  set(KEYS.aiProviders, list)
}

// 送水工
export function getWorkers(): Worker[] {
  return get<Worker[]>(KEYS.workers, DEFAULT_WORKERS)
}
export function saveWorkers(list: Worker[]): void {
  set(KEYS.workers, list)
}

// 角色
export function getCurrentRole(): string {
  return get<string>(KEYS.role, 'admin')
}
export function saveCurrentRole(role: string): void {
  set(KEYS.role, role)
}

export function getCurrentWorkerId(): string {
  return get<string>(KEYS.workerId, 'w_001')
}
export function saveCurrentWorkerId(id: string): void {
  set(KEYS.workerId, id)
}

export function isLoggedIn(): boolean {
  return get<boolean>(KEYS.loggedIn, true)
}
export function saveLoggedIn(v: boolean): void {
  set(KEYS.loggedIn, v)
}

// 清除所有数据
export function clearAllData(): void {
  Object.values(KEYS).forEach(k => Taro.removeStorageSync(k))
}

// 导出 JSON
export function exportJSON(): string {
  return JSON.stringify({
    customers: getCustomers(),
    settings: getSettings(),
    aiProviders: getAIProviders(),
    workers: getWorkers(),
  }, null, 2)
}

// 导出 CSV
export function exportCSV(): string {
  const customers = getCustomers()
  const header = '姓名,电话,微信,小区,地址,总购桶,余量,套餐,配送偏好,备注\n'
  const rows = customers.map(c =>
    `${c.name},${c.phone},${c.wechat},${c.community},${c.address},${c.totalBottles},${c.balance},${c.lastPackage},${c.deliveryPref},${c.notes}`
  ).join('\n')
  return header + rows
}


