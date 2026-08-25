import { BadRequestException, Body, Controller, Delete, Get, Param, ParseIntPipe, Patch, Post, Query, Req, UseGuards } from '@nestjs/common';
import { ApiService } from './api.service';
import { JwtAuthGuard, Roles, RolesGuard } from './auth.guards';
import type { EstadoPedido } from './api.types';

@Controller('api')
@UseGuards(JwtAuthGuard, RolesGuard)
export class ApiController {
  constructor(private readonly api: ApiService) {}
  @Get('clientes') clientes(@Query('q') q?: string) { return this.api.listarClientes(q); }
  @Post('clientes') @Roles('admin', 'gestor') crearCliente(@Body() body: Record<string, unknown>) { return this.api.crearCliente(body); }
  @Patch('clientes/:id') @Roles('admin', 'gestor') actualizarCliente(@Param('id', ParseIntPipe) id: number, @Body() body: Record<string, unknown>) { return this.api.actualizarCliente(id, body); }
  @Delete('clientes/:id') @Roles('admin') eliminarCliente(@Param('id', ParseIntPipe) id: number) { return this.api.eliminarCliente(id); }
  @Get('productos') productos(@Query('q') texto?: string, @Query('categoria') categoria?: string, @Query('stockBajo') stockBajo?: string) { return this.api.listarProductos({ texto, categoria, stockBajo: stockBajo === 'true' }); }
  @Post('productos') @Roles('admin', 'gestor') crearProducto(@Body() body: Record<string, unknown>) { return this.api.crearProducto(body); }
  @Patch('productos/:id') @Roles('admin', 'gestor') actualizarProducto(@Param('id', ParseIntPipe) id: number, @Body() body: Record<string, unknown>) { return this.api.actualizarProducto(id, body); }
  @Delete('productos/:id') @Roles('admin') eliminarProducto(@Param('id', ParseIntPipe) id: number) { return this.api.eliminarProducto(id); }
  @Get('pedidos') pedidos(@Query('estado') estado?: EstadoPedido) { return this.api.listarPedidos(estado); }
  @Post('pedidos') @Roles('admin', 'gestor') crearPedido(@Body() body: { clienteId: number; items: Array<{ productoId: number; cantidad: number }> }) { return this.api.crearPedido(body); }
  @Post('compras') @Roles('cliente') comprar(@Body() body: { items: Array<{ productoId: number; cantidad: number }> }, @Req() request: { user?: { clienteId?: number } }) {
    if (!request.user?.clienteId) throw new BadRequestException('la cuenta no está vinculada a un cliente');
    return this.api.crearPedido({ clienteId: request.user.clienteId, items: body.items });
  }
  @Patch('pedidos/:id') @Roles('admin', 'gestor') actualizarPedido(@Param('id', ParseIntPipe) id: number, @Body('estado') estado: EstadoPedido) { return this.api.actualizarPedido(id, estado); }
  @Delete('pedidos/:id') @Roles('admin') eliminarPedido(@Param('id', ParseIntPipe) id: number) { return this.api.eliminarPedido(id); }
  @Get('estadisticas') estadisticas() { return this.api.estadisticas(); }
}
