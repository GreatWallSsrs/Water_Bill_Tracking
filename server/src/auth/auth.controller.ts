import { Controller, Post, Body, Headers, HttpException, HttpStatus } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  /** 手机号密码登录 */
  @Post('login')
  async login(
    @Body() body: { phone: string; password: string },
  ) {
    const { phone, password } = body || {};

    if (!phone || !password) {
      throw new HttpException('手机号和密码不能为空', HttpStatus.BAD_REQUEST);
    }

    try {
      const result = await this.authService.login(phone.trim(), password);
      return { code: 0, msg: '登录成功', data: result };
    } catch (err: any) {
      const msg = err.message || '登录失败';
      const status =
        msg.includes('不存在') || msg.includes('密码错误') || msg.includes('禁用')
          ? HttpStatus.UNAUTHORIZED
          : HttpStatus.INTERNAL_SERVER_ERROR;
      throw new HttpException(msg, status);
    }
  }

  /** 退出登录 */
  @Post('logout')
  async logout(@Headers('authorization') authorization?: string) {
    const token = authorization?.replace(/^Bearer\s+/i, '') || '';
    if (!token) {
      throw new HttpException('未提供 token', HttpStatus.BAD_REQUEST);
    }

    const removed = await this.authService.logout(token);
    return { code: 0, msg: removed ? '退出成功' : 'token 已失效', data: null };
  }

  /** 获取当前登录用户信息 */
  @Post('me')
  async me(@Headers('authorization') authorization?: string) {
    const token = authorization?.replace(/^Bearer\s+/i, '') || '';
    if (!token) {
      throw new HttpException('未提供 token', HttpStatus.UNAUTHORIZED);
    }

    const user = await this.authService.getUserByToken(token);
    if (!user) {
      throw new HttpException('登录已过期，请重新登录', HttpStatus.UNAUTHORIZED);
    }

    return {
      code: 0,
      msg: 'success',
      data: {
        user: {
          id: user.id,
          name: user.name,
          phone: user.phone,
          role: user.role,
          wechat: user.wechat || null,
        },
      },
    };
  }
}
