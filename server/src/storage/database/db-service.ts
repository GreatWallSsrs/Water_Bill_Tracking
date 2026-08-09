/**
 * 数据库服务层 - 封装 Supabase CRUD 操作
 * 桶装水记账小程序
 */

import { getSupabaseClient } from './supabase-client';
import type {
  User,
  InsertUser,
  Customer,
  InsertCustomer,
  Order,
  InsertOrder,
  Delivery,
  InsertDelivery,
  Setting,
  AIProvider,
  InsertAIProvider,
} from './shared/schema';

// ==================== 用户服务 ====================
export const userService = {
  /** 获取所有用户 */
  async getAll(): Promise<User[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('users')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(`查询用户失败: ${error.message}`);
    return data as User[];
  },

  /** 根据 ID 获取用户 */
  async getById(id: string): Promise<User | null> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('users')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new Error(`查询用户失败: ${error.message}`);
    return data as User | null;
  },

  /** 创建用户 */
  async create(user: InsertUser): Promise<User> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('users')
      .insert(user)
      .select()
      .single();
    if (error) throw new Error(`创建用户失败: ${error.message}`);
    return data as User;
  },

  /** 更新用户 */
  async update(id: string, updates: Partial<InsertUser>): Promise<User> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('users')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(`更新用户失败: ${error.message}`);
    return data as User;
  },

  /** 删除用户 */
  async delete(id: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.from('users').delete().eq('id', id);
    if (error) throw new Error(`删除用户失败: ${error.message}`);
  },

  /** 获取送水工列表 */
  async getWorkers(): Promise<User[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('users')
      .select('*')
      .eq('role', 'worker')
      .eq('is_active', true)
      .order('name');
    if (error) throw new Error(`查询送水工失败: ${error.message}`);
    return data as User[];
  },
};

// ==================== 客户服务 ====================
export const customerService = {
  /** 获取所有客户 */
  async getAll(): Promise<Customer[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(`查询客户失败: ${error.message}`);
    return data as Customer[];
  },

  /** 根据 ID 获取客户 */
  async getById(id: string): Promise<Customer | null> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .select('*')
      .eq('id', id)
      .maybeSingle();
    if (error) throw new Error(`查询客户失败: ${error.message}`);
    return data as Customer | null;
  },

  /** 根据手机号查询客户 */
  async getByPhone(phone: string): Promise<Customer | null> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();
    if (error) throw new Error(`查询客户失败: ${error.message}`);
    return data as Customer | null;
  },

  /** 按小区筛选客户 */
  async getByCommunity(community: string): Promise<Customer[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .select('*')
      .eq('community', community)
      .order('name');
    if (error) throw new Error(`查询客户失败: ${error.message}`);
    return data as Customer[];
  },

  /** 搜索客户 */
  async search(keyword: string): Promise<Customer[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .select('*')
      .or(`name.ilike.%${keyword}%,phone.ilike.%${keyword}%,wechat.ilike.%${keyword}%`)
      .order('name');
    if (error) throw new Error(`搜索客户失败: ${error.message}`);
    return data as Customer[];
  },

  /** 获取余量不足的客户 */
  async getLowStock(threshold: number = 2): Promise<Customer[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .select('*')
      .lte('remaining_buckets', threshold)
      .order('remaining_buckets');
    if (error) throw new Error(`查询客户失败: ${error.message}`);
    return data as Customer[];
  },

  /** 创建客户 */
  async create(customer: InsertCustomer): Promise<Customer> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .insert(customer)
      .select()
      .single();
    if (error) throw new Error(`创建客户失败: ${error.message}`);
    return data as Customer;
  },

  /** 更新客户 */
  async update(id: string, updates: Partial<InsertCustomer>): Promise<Customer> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(`更新客户失败: ${error.message}`);
    return data as Customer;
  },

  /** 更新客户余量 */
  async updateBuckets(id: string, remainingBuckets: number): Promise<Customer> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .update({ remaining_buckets: remainingBuckets, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(`更新客户余量失败: ${error.message}`);
    return data as Customer;
  },

  /** 删除客户 */
  async delete(id: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.from('customers').delete().eq('id', id);
    if (error) throw new Error(`删除客户失败: ${error.message}`);
  },

  /** 获取客户分配的送水工 */
  async getAssignedWorker(customerId: string): Promise<User | null> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .select('assigned_worker_id')
      .eq('id', customerId)
      .maybeSingle();
    if (error) throw new Error(`查询客户失败: ${error.message}`);
    if (!data?.assigned_worker_id) return null;

    const { data: worker, error: workerError } = await client
      .from('users')
      .select('*')
      .eq('id', data.assigned_worker_id)
      .maybeSingle();
    if (workerError) throw new Error(`查询送水工失败: ${workerError.message}`);
    return worker as User | null;
  },

  /** 分配送水工 */
  async assignWorker(customerId: string, workerId: string | null): Promise<Customer> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .update({ assigned_worker_id: workerId, updated_at: new Date().toISOString() })
      .eq('id', customerId)
      .select()
      .single();
    if (error) throw new Error(`分配送水工失败: ${error.message}`);
    return data as Customer;
  },

  /** 获取所有小区列表 */
  async getCommunities(): Promise<string[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('customers')
      .select('community')
      .order('community');
    if (error) throw new Error(`查询小区失败: ${error.message}`);
    const communities = new Set(data.map((d) => d.community));
    return Array.from(communities);
  },
};

// ==================== 订单服务 ====================
export const orderService = {
  /** 获取所有订单 */
  async getAll(): Promise<Order[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('orders')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(`查询订单失败: ${error.message}`);
    return data as Order[];
  },

  /** 获取客户的订单 */
  async getByCustomerId(customerId: string): Promise<Order[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('orders')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(`查询订单失败: ${error.message}`);
    return data as Order[];
  },

  /** 获取今日订单 */
  async getTodayOrders(): Promise<Order[]> {
    const client = getSupabaseClient();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { data, error } = await client
      .from('orders')
      .select('*')
      .gte('created_at', today.toISOString())
      .order('created_at', { ascending: false });
    if (error) throw new Error(`查询今日订单失败: ${error.message}`);
    return data as Order[];
  },

  /** 创建订单 */
  async create(order: InsertOrder): Promise<Order> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('orders')
      .insert(order)
      .select()
      .single();
    if (error) throw new Error(`创建订单失败: ${error.message}`);
    return data as Order;
  },

  /** 删除订单 */
  async delete(id: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.from('orders').delete().eq('id', id);
    if (error) throw new Error(`删除订单失败: ${error.message}`);
  },

  /** 统计本月购水数量 */
  async getMonthlyStats(): Promise<{ totalBuckets: number; totalOrders: number }> {
    const client = getSupabaseClient();
    const firstDayOfMonth = new Date();
    firstDayOfMonth.setDate(1);
    firstDayOfMonth.setHours(0, 0, 0, 0);

    const { data, error } = await client
      .from('orders')
      .select('bucket_count')
      .eq('order_type', 'purchase')
      .gte('created_at', firstDayOfMonth.toISOString());
    if (error) throw new Error(`统计失败: ${error.message}`);

    const totalBuckets = data.reduce((sum, o) => sum + (o.bucket_count || 0), 0);
    return { totalBuckets, totalOrders: data.length };
  },
};

// ==================== 配送记录服务 ====================
export const deliveryService = {
  /** 获取所有配送记录 */
  async getAll(): Promise<Delivery[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('deliveries')
      .select('*')
      .order('created_at', { ascending: false });
    if (error) throw new Error(`查询配送记录失败: ${error.message}`);
    return data as Delivery[];
  },

  /** 获取客户的配送记录 */
  async getByCustomerId(customerId: string): Promise<Delivery[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('deliveries')
      .select('*')
      .eq('customer_id', customerId)
      .order('created_at', { ascending: false });
    if (error) throw new Error(`查询配送记录失败: ${error.message}`);
    return data as Delivery[];
  },

  /** 获取送水工的配送记录 */
  async getByWorkerId(workerId: string): Promise<Delivery[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('deliveries')
      .select('*')
      .eq('worker_id', workerId)
      .eq('is_reversed', false)
      .order('created_at', { ascending: false });
    if (error) throw new Error(`查询配送记录失败: ${error.message}`);
    return data as Delivery[];
  },

  /** 获取今日配送记录 */
  async getTodayDeliveries(): Promise<Delivery[]> {
    const client = getSupabaseClient();
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const { data, error } = await client
      .from('deliveries')
      .select('*')
      .eq('is_reversed', false)
      .gte('created_at', today.toISOString())
      .order('created_at', { ascending: false });
    if (error) throw new Error(`查询今日配送失败: ${error.message}`);
    return data as Delivery[];
  },

  /** 创建配送记录 */
  async create(delivery: InsertDelivery): Promise<Delivery> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('deliveries')
      .insert(delivery)
      .select()
      .single();
    if (error) throw new Error(`创建配送记录失败: ${error.message}`);
    return data as Delivery;
  },

  /** 撤销配送 */
  async reverse(id: string): Promise<Delivery> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('deliveries')
      .update({ is_reversed: true, reversed_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(`撤销配送失败: ${error.message}`);
    return data as Delivery;
  },

  /** 统计今日配送桶数 */
  async getTodayStats(): Promise<{ totalBuckets: number; totalDeliveries: number }> {
    const client = getSupabaseClient();
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const { data, error } = await client
      .from('deliveries')
      .select('bucket_count')
      .eq('is_reversed', false)
      .gte('created_at', today.toISOString());
    if (error) throw new Error(`统计失败: ${error.message}`);

    const totalBuckets = data.reduce((sum, d) => sum + (d.bucket_count || 0), 0);
    return { totalBuckets, totalDeliveries: data.length };
  },
};

// ==================== 设置服务 ====================
export const settingService = {
  /** 获取所有设置 */
  async getAll(): Promise<Setting[]> {
    const client = getSupabaseClient();
    const { data, error } = await client.from('settings').select('*');
    if (error) throw new Error(`查询设置失败: ${error.message}`);
    return data as Setting[];
  },

  /** 获取单个设置 */
  async getByKey(key: string): Promise<string | null> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('settings')
      .select('value')
      .eq('key', key)
      .maybeSingle();
    if (error) throw new Error(`查询设置失败: ${error.message}`);
    return data?.value || null;
  },

  /** 设置配置项 */
  async set(key: string, value: string, description?: string): Promise<Setting> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('settings')
      .upsert(
        { key, value, description, updated_at: new Date().toISOString() },
        { onConflict: 'key' }
      )
      .select()
      .single();
    if (error) throw new Error(`设置失败: ${error.message}`);
    return data as Setting;
  },

  /** 删除设置 */
  async delete(key: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.from('settings').delete().eq('key', key);
    if (error) throw new Error(`删除设置失败: ${error.message}`);
  },

  /** 获取 JSON 格式的设置 */
  async getJson<T>(key: string, defaultValue: T): Promise<T> {
    const value = await this.getByKey(key);
    if (!value) return defaultValue;
    try {
      return JSON.parse(value) as T;
    } catch {
      return defaultValue;
    }
  },

  /** 设置 JSON 格式的配置 */
  async setJson<T>(key: string, value: T, description?: string): Promise<Setting> {
    return this.set(key, JSON.stringify(value), description);
  },
};

// ==================== AI 提供商服务 ====================
export const aiProviderService = {
  /** 获取所有 AI 提供商 */
  async getAll(): Promise<AIProvider[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('ai_providers')
      .select('*')
      .order('name');
    if (error) throw new Error(`查询 AI 提供商失败: ${error.message}`);
    return data as AIProvider[];
  },

  /** 获取启用的 AI 提供商 */
  async getEnabled(): Promise<AIProvider[]> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('ai_providers')
      .select('*')
      .eq('is_enabled', true)
      .order('name');
    if (error) throw new Error(`查询 AI 提供商失败: ${error.message}`);
    return data as AIProvider[];
  },

  /** 创建 AI 提供商 */
  async create(provider: InsertAIProvider): Promise<AIProvider> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('ai_providers')
      .insert(provider)
      .select()
      .single();
    if (error) throw new Error(`创建 AI 提供商失败: ${error.message}`);
    return data as AIProvider;
  },

  /** 更新 AI 提供商 */
  async update(id: string, updates: Partial<InsertAIProvider>): Promise<AIProvider> {
    const client = getSupabaseClient();
    const { data, error } = await client
      .from('ai_providers')
      .update({ ...updates, updated_at: new Date().toISOString() })
      .eq('id', id)
      .select()
      .single();
    if (error) throw new Error(`更新 AI 提供商失败: ${error.message}`);
    return data as AIProvider;
  },

  /** 删除 AI 提供商 */
  async delete(id: string): Promise<void> {
    const client = getSupabaseClient();
    const { error } = await client.from('ai_providers').delete().eq('id', id);
    if (error) throw new Error(`删除 AI 提供商失败: ${error.message}`);
  },
};

// ==================== 导出所有服务 ====================
export const db = {
  users: userService,
  customers: customerService,
  orders: orderService,
  deliveries: deliveryService,
  settings: settingService,
  aiProviders: aiProviderService,
};

export default db;
