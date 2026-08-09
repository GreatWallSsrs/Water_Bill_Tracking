import { sql } from "drizzle-orm";
import {
  pgTable,
  varchar,
  text,
  integer,
  boolean,
  timestamp,
  jsonb,
  index,
} from "drizzle-orm/pg-core";

// 保留系统表（禁止删除）
export const healthCheck = pgTable("health_check", {
  id: integer("id").notNull(),
  updatedAt: timestamp("updated_at", { withTimezone: true, mode: "string" }).defaultNow(),
});

// ==================== 用户表（服务商/送水工）====================
export const users = pgTable(
  "users",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 100 }).notNull(),
    phone: varchar("phone", { length: 20 }),
    password_hash: varchar("password_hash", { length: 255 }), // 密码哈希
    role: varchar("role", { length: 20 }).notNull().default("worker"), // admin | worker
    wechat: varchar("wechat", { length: 100 }),
    is_active: boolean("is_active").default(true).notNull(),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("users_phone_idx").on(table.phone),
    index("users_role_idx").on(table.role),
  ]
);

// ==================== 客户表 ====================
export const customers = pgTable(
  "customers",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 100 }).notNull(),
    phone: varchar("phone", { length: 20 }).notNull(),
    wechat: varchar("wechat", { length: 100 }),
    community: varchar("community", { length: 200 }).notNull(), // 小区
    address: text("address"), // 详细地址
    in_group: boolean("in_group").default(false).notNull(), // 是否在微信群
    package_type: varchar("package_type", { length: 50 }), // 套餐类型
    total_buckets: integer("total_buckets").default(0).notNull(), // 总桶数
    remaining_buckets: integer("remaining_buckets").default(0).notNull(), // 剩余桶数
    gift_buckets: integer("gift_buckets").default(0).notNull(), // 赠送桶数
    drink_days: integer("drink_days").default(7).notNull(), // 每桶饮用天数
    delivery_preference: varchar("delivery_preference", { length: 50 }), // 配送偏好
    notes: text("notes"), // 备注
    assigned_worker_id: varchar("assigned_worker_id", { length: 36 }).references(() => users.id), // 分配的送水工
    last_delivery_at: timestamp("last_delivery_at", { withTimezone: true }), // 最后配送时间
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("customers_phone_idx").on(table.phone),
    index("customers_community_idx").on(table.community),
    index("customers_assigned_worker_idx").on(table.assigned_worker_id),
    index("customers_remaining_buckets_idx").on(table.remaining_buckets),
    index("customers_last_delivery_idx").on(table.last_delivery_at),
  ]
);

// ==================== 订单表 ====================
export const orders = pgTable(
  "orders",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    customer_id: varchar("customer_id", { length: 36 }).notNull().references(() => customers.id, { onDelete: "cascade" }),
    order_type: varchar("order_type", { length: 20 }).notNull(), // purchase | delivery
    bucket_count: integer("bucket_count").default(0).notNull(), // 购买/配送桶数
    gift_count: integer("gift_count").default(0).notNull(), // 赠送桶数
    package_type: varchar("package_type", { length: 50 }), // 套餐类型
    notes: text("notes"),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("orders_customer_id_idx").on(table.customer_id),
    index("orders_order_type_idx").on(table.order_type),
    index("orders_created_at_idx").on(table.created_at),
  ]
);

// ==================== 配送记录表 ====================
export const deliveries = pgTable(
  "deliveries",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    customer_id: varchar("customer_id", { length: 36 }).notNull().references(() => customers.id, { onDelete: "cascade" }),
    worker_id: varchar("worker_id", { length: 36 }).references(() => users.id), // 配送员
    bucket_count: integer("bucket_count").default(1).notNull(), // 配送桶数
    is_reversed: boolean("is_reversed").default(false).notNull(), // 是否已撤销
    reversed_at: timestamp("reversed_at", { withTimezone: true }), // 撤销时间
    notes: text("notes"),
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
  },
  (table) => [
    index("deliveries_customer_id_idx").on(table.customer_id),
    index("deliveries_worker_id_idx").on(table.worker_id),
    index("deliveries_created_at_idx").on(table.created_at),
    index("deliveries_is_reversed_idx").on(table.is_reversed),
  ]
);

// ==================== 参数设置表 ====================
export const settings = pgTable(
  "settings",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    key: varchar("key", { length: 100 }).notNull().unique(), // 设置项键名
    value: text("value"), // 设置值（JSON 字符串）
    description: varchar("description", { length: 500 }), // 描述
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("settings_key_idx").on(table.key),
  ]
);

// ==================== AI 模型配置表 ====================
export const ai_providers = pgTable(
  "ai_providers",
  {
    id: varchar("id", { length: 36 }).primaryKey().default(sql`gen_random_uuid()`),
    name: varchar("name", { length: 100 }).notNull(), // 提供商名称
    api_key: text("api_key"), // API 密钥
    base_url: text("base_url"), // API 地址
    models: jsonb("models"), // 模型列表（JSON 数组）
    is_enabled: boolean("is_enabled").default(false).notNull(), // 是否启用
    created_at: timestamp("created_at", { withTimezone: true }).defaultNow().notNull(),
    updated_at: timestamp("updated_at", { withTimezone: true }),
  },
  (table) => [
    index("ai_providers_name_idx").on(table.name),
    index("ai_providers_is_enabled_idx").on(table.is_enabled),
  ]
);

// ==================== 类型导出 ====================
export type User = typeof users.$inferSelect;
export type InsertUser = typeof users.$inferInsert;

export type Customer = typeof customers.$inferSelect;
export type InsertCustomer = typeof customers.$inferInsert;

export type Order = typeof orders.$inferSelect;
export type InsertOrder = typeof orders.$inferInsert;

export type Delivery = typeof deliveries.$inferSelect;
export type InsertDelivery = typeof deliveries.$inferInsert;

export type Setting = typeof settings.$inferSelect;
export type InsertSetting = typeof settings.$inferInsert;

export type AIProvider = typeof ai_providers.$inferSelect;
export type InsertAIProvider = typeof ai_providers.$inferInsert;
