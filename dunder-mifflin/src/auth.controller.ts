import { Body, Controller, Get, Param, ParseIntPipe, Patch, Post, UseGuards } from '@nestjs/common';
import { AuthService } from './auth.service';
import { JwtAuthGuard, Roles, RolesGuard } from './auth.guards';
import type { CrearUsuarioDto, LoginDto, Rol } from './api.types';

@Controller('api/auth')
export class AuthController {
  constructor(private readonly auth: AuthService) {}
  @Post('register') register(@Body() dto: CrearUsuarioDto) { return this.auth.register(dto); }
  @Post('login') login(@Body() dto: LoginDto) { return this.auth.login(dto); }
  @Get('users') @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin') users() { return this.auth.list(); }
  @Patch('users/:id/role') @UseGuards(JwtAuthGuard, RolesGuard) @Roles('admin') setRole(@Param('id', ParseIntPipe) id: number, @Body('rol') rol: Rol) { return this.auth.setRole(id, rol); }
}
