import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';

export interface Cliente {
  id: number;
  nombre: string;
  email: string;
  empresa?: string;
  telefono?: string;
  activo: boolean;
}

export interface Producto {
  id: number;
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  stockMinimo: number;
}

export interface PedidoItem {
  productoId: number;
  cantidad: number;
}

export interface Pedido {
  id: number;
  clienteId: number;
  items: Array<PedidoItem & { nombreProducto: string; precioUnitario: number; subtotal: number }>;
  total: number;
  estado: 'nuevo' | 'preparando' | 'entregado';
  fecha: string;
}

export interface CrearClienteDto {
  nombre: string;
  email: string;
  empresa?: string;
  telefono?: string;
}

export interface CrearProductoDto {
  nombre: string;
  categoria: string;
  precio: number;
  stock: number;
  stockMinimo?: number;
}

export interface CrearPedidoDto {
  clienteId: number;
  items: PedidoItem[];
}

@Injectable()
export class AppService {
  private clientes: Cliente[] = [
    {
      id: 1,
      nombre: 'Paper Co.',
      email: 'compras@paperco.com',
      empresa: 'Paper Co.',
      telefono: '555-0101',
      activo: true,
    },
    {
      id: 2,
      nombre: 'Oficinas Scranton',
      email: 'compras@scranton.example',
      empresa: 'Oficinas Scranton',
      telefono: '555-0102',
      activo: true,
    },
  ];

  private productos: Producto[] = [
    {
      id: 1,
      nombre: 'Resma A4 premium',
      categoria: 'papel',
      precio: 8.5,
      stock: 120,
      stockMinimo: 25,
    },
    {
      id: 2,
      nombre: 'Boligrafo azul',
      categoria: 'escritura',
      precio: 1.25,
      stock: 300,
      stockMinimo: 50,
    },
    {
      id: 3,
      nombre: 'Carpeta archivadora',
      categoria: 'archivo',
      precio: 3.75,
      stock: 18,
      stockMinimo: 20,
    },
  ];

  private pedidos: Pedido[] = [];

  getResumen() {
    return {
      nombre: 'Dunder Mifflin Gestión de Papeleria',
      modulo: 'Clientes, productos, stock y pedidos',
      clientes: this.clientes.length,
      productos: this.productos.length,
      pedidos: this.pedidos.length,
      productosConStockBajo: this.productos
        .filter((producto) => producto.stock <= producto.stockMinimo)
        .map((producto) => ({
          id: producto.id,
          nombre: producto.nombre,
          stock: producto.stock,
          stockMinimo: producto.stockMinimo,
        })),
    };
  }

  listarClientes(): Cliente[] {
    return this.clientes;
  }

  crearCliente(dto: CrearClienteDto): Cliente {
    if (!dto.nombre?.trim() || !dto.email?.trim()) {
      throw new BadRequestException('nombre y email son obligatorios');
    }

    const cliente: Cliente = {
      id: this.clientes.length + 1,
      nombre: dto.nombre.trim(),
      email: dto.email.trim(),
      empresa: dto.empresa?.trim(),
      telefono: dto.telefono?.trim(),
      activo: true,
    };

    this.clientes.push(cliente);
    return cliente;
  }

  listarProductos(): Producto[] {
    return this.productos;
  }

  crearProducto(dto: CrearProductoDto): Producto {
    if (!dto.nombre?.trim() || !dto.categoria?.trim()) {
      throw new BadRequestException('nombre y categoria son obligatorios');
    }

    if (
      !Number.isFinite(dto.precio) ||
      !Number.isFinite(dto.stock) ||
      dto.precio < 0 ||
      dto.stock < 0 ||
      (dto.stockMinimo !== undefined && (!Number.isFinite(dto.stockMinimo) || dto.stockMinimo < 0))
    ) {
      throw new BadRequestException('precio, stock y stock minimo deben ser validos y no negativos');
    }

    const producto: Producto = {
      id: this.productos.reduce((mayorId, item) => Math.max(mayorId, item.id), 0) + 1,
      nombre: dto.nombre.trim(),
      categoria: dto.categoria.trim(),
      precio: dto.precio,
      stock: dto.stock,
      stockMinimo: dto.stockMinimo ?? 10,
    };

    this.productos.push(producto);
    return producto;
  }

  eliminarProducto(id: number): void {
    const indice = this.productos.findIndex((producto) => producto.id === id);
    if (indice === -1) {
      throw new NotFoundException('producto no encontrado');
    }

    this.productos.splice(indice, 1);
  }

  listarPedidos(): Pedido[] {
    return this.pedidos;
  }

  crearPedido(dto: CrearPedidoDto): Pedido {
    const cliente = this.clientes.find((item) => item.id === dto.clienteId);
    if (!cliente) {
      throw new NotFoundException('cliente no encontrado');
    }

    if (!dto.items?.length) {
      throw new BadRequestException('el pedido debe tener al menos un producto');
    }

    const itemsCalculados = dto.items.map((item) => {
      const producto = this.productos.find((entry) => entry.id === item.productoId);
      if (!producto) {
        throw new NotFoundException(`producto ${item.productoId} no encontrado`);
      }

      if (item.cantidad <= 0) {
        throw new BadRequestException('la cantidad debe ser mayor que cero');
      }

      if (producto.stock < item.cantidad) {
        throw new BadRequestException(`stock insuficiente para ${producto.nombre}`);
      }

      return {
        productoId: producto.id,
        cantidad: item.cantidad,
        nombreProducto: producto.nombre,
        precioUnitario: producto.precio,
        subtotal: Number((producto.precio * item.cantidad).toFixed(2)),
      };
    });

    itemsCalculados.forEach((item) => {
      const producto = this.productos.find((entry) => entry.id === item.productoId);
      if (producto) {
        producto.stock -= item.cantidad;
      }
    });

    const total = Number(
      itemsCalculados.reduce((acumulado, item) => acumulado + item.subtotal, 0).toFixed(2),
    );

    const pedido: Pedido = {
      id: this.pedidos.length + 1,
      clienteId: cliente.id,
      items: itemsCalculados,
      total,
      estado: 'nuevo',
      fecha: new Date().toISOString(),
    };

    this.pedidos.push(pedido);
    return pedido;
  }
}
