import { Injectable, UnauthorizedException, ConflictException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';
import { CrearUsuarioDto, LoginDto, Rol, Usuario } from './api.types';

@Injectable()
export class AuthService {
  private users: Usuario[] = [];
  private nextId = 1;

  constructor(private readonly jwt: JwtService) {
    this.users.push({
      id: this.nextId++,
      email: (process.env.ADMIN_EMAIL ?? 'admin@dundermifflin.com').toLowerCase(),
      nombre: 'Administrador',
      rol: 'admin',
      passwordHash: bcrypt.hashSync(process.env.ADMIN_PASSWORD ?? 'admin123', 12),
    });
    this.users.push(...[
      ['pam.beesly@dundermifflin.com', 'Pam Beesly'],
      ['michael.scott@dundermifflin.com', 'Michael Scott'],
    ].map(([email, nombre]) => ({
      id: this.nextId++, email, nombre, rol: 'gestor' as const,
      passwordHash: bcrypt.hashSync(process.env.EMPLOYEE_PASSWORD ?? 'empleado123', 12),
    })));
  }

  async register(dto: CrearUsuarioDto): Promise<Omit<Usuario, 'passwordHash'>> {
    if (this.users.some((user) => user.email === dto.email.toLowerCase())) throw new ConflictException('el email ya está registrado');
    const user: Usuario = { id: this.nextId++, email: dto.email.toLowerCase(), nombre: dto.nombre.trim(), rol: 'cliente', clienteId: dto.clienteId, passwordHash: await bcrypt.hash(dto.password, 12) };
    this.users.push(user);
    return this.publicUser(user);
  }

  async login(dto: LoginDto) {
    const user = this.users.find((entry) => entry.email === dto.email.toLowerCase());
    if (!user || !(await bcrypt.compare(dto.password, user.passwordHash))) throw new UnauthorizedException('credenciales inválidas');
    return { accessToken: await this.jwt.signAsync({ sub: user.id, email: user.email, rol: user.rol, nombre: user.nombre }), user: this.publicUser(user) };
  }

  list() { return this.users.map((user) => this.publicUser(user)); }
  setRole(id: number, rol: Rol) { const user = this.users.find((entry) => entry.id === id); if (!user) return undefined; user.rol = rol; return this.publicUser(user); }
  private publicUser(user: Usuario) { const { passwordHash, ...publicUser } = user; return publicUser; }
}
