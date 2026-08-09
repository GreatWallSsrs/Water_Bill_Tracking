import { Injectable } from '@nestjs/common';
import { createHash, randomUUID } from 'crypto';
import { getSupabaseClient } from '@/storage/database/supabase-client';

export interface LoginResult {
  token: string;
  user: {
    id: string;
    name: string;
    phone: string;
    role: string;
    wechat?: string | null;
  };
}

// 内存中的 token 存储（简单实现，服务重启后失效）
const tokenStore = new Map<string, { userId: string; expiresAt: number }>();

// 固定盐值（生产环境应使用环境变量）
const TOKEN_SECRET = 'water-bill-tracking-secret';

function sha256(input: string): string {
  return createHash('sha256').update(input).digest('hex');
}

@Injectable()
export class AuthService {
  /** 手机号密码登录 */
  async login(phone: string, password: string): Promise<LoginResult> {
    const client = getSupabaseClient();

    const { data: user, error } = await client
      .from('users')
      .select('*')
      .eq('phone', phone)
      .maybeSingle();

    if (error) {
      throw new Error(`查询用户失败: ${error.message}`);
    }

    if (!user) {
      throw new Error('用户不存在');
    }

    if (!user.is_active) {
      throw new Error('账号已被禁用');
    }

    const passwordHash = sha256(password);
    if (user.password_hash !== passwordHash) {
      throw new Error('密码错误');
    }

    // 生成 token
    const token = this.generateToken(user.id);

    return {
      token,
      user: {
        id: user.id,
        name: user.name,
        phone: user.phone,
        role: user.role,
        wechat: user.wechat || null,
      },
    };
  }

  /** 退出登录 */
  async logout(token: string): Promise<boolean> {
    const removed = tokenStore.delete(token);
    return removed;
  }

  /** 校验 token 是否有效 */
  async validateToken(token: string): Promise<boolean> {
    const record = tokenStore.get(token);
    if (!record) return false;
    if (record.expiresAt < Date.now()) {
      tokenStore.delete(token);
      return false;
    }
    return true;
  }

  /** 根据 token 获取用户信息 */
  async getUserByToken(token: string) {
    const record = tokenStore.get(token);
    if (!record || record.expiresAt < Date.now()) {
      if (record) tokenStore.delete(token);
      return null;
    }

    const client = getSupabaseClient();
    const { data: user, error } = await client
      .from('users')
      .select('*')
      .eq('id', record.userId)
      .maybeSingle();

    if (error || !user) return null;
    return user;
  }

  /** 生成 token */
  private generateToken(userId: string): string {
    const payload = `${userId}:${Date.now()}:${randomUUID()}`;
    const signature = sha256(`${payload}:${TOKEN_SECRET}`);
    const token = `${payload}.${signature}`;
    tokenStore.set(token, {
      userId,
      expiresAt: Date.now() + 7 * 24 * 60 * 60 * 1000, // 7天有效期
    });
    return token;
  }
}
