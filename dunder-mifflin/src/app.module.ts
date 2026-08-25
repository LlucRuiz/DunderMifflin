import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { JwtModule } from '@nestjs/jwt';
import { ApiController } from './api.controller';
import { ApiService } from './api.service';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';
import { JwtAuthGuard, RolesGuard } from './auth.guards';
import { databaseProvider } from './database.provider';

@Module({
  imports: [JwtModule.register({ secret: process.env.JWT_SECRET ?? 'cambia-esta-clave-en-produccion', signOptions: { expiresIn: '8h' } })],
  controllers: [AppController, ApiController, AuthController],
  providers: [AppService, ApiService, AuthService, JwtAuthGuard, RolesGuard, databaseProvider],
})
export class AppModule {}
