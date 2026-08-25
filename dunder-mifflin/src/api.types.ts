export type Rol = 'admin' | 'gestor' | 'consulta' | 'cliente';
export type EstadoPedido = 'nuevo' | 'preparando' | 'entregado';

export interface Usuario { id: number; email: string; nombre: string; rol: Rol; passwordHash: string; clienteId?: number; }
export interface CrearUsuarioDto { email: string; nombre: string; password: string; clienteId?: number; }
export interface LoginDto { email: string; password: string; }
export interface ClienteApi { id: number; nombre: string; email: string; empresa?: string; telefono?: string; activo: boolean; }
export interface ProductoApi { id: number; nombre: string; categoria: string; precio: number; stock: number; stockMinimo: number; }
export interface PedidoApi { id: number; clienteId: number; estado: EstadoPedido; fecha: string; total: number; items: Array<{ productoId: number; cantidad: number; precioUnitario: number; subtotal: number; }>; }
