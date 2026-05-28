import { Controller, Post, Body, Get } from '@nestjs/common';
import { AuthService } from './auth.service';

@Controller()
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  async register(@Body() body: any) {
    return this.authService.register(body);
  }

  @Post('login')
  async login(@Body() body: any) {
    return this.authService.login(body);
  }

  @Post('save-profile')
  async saveProfile(@Body() body: any) {
    return this.authService.saveProfile(body);
  }

  @Get('health')
  async health() {
    return {
      status: 'ok',
      databaseConnected: this.authService.isDatabaseConnected(),
    };
  }
}
