import { BadRequestException } from '@nestjs/common';
import { ApiService } from './api.service';

describe('ApiService compras e inventario', () => {
  let service: ApiService;

  beforeEach(() => {
    service = new ApiService(null);
  });

  it('descuenta existencias al completar una compra', async () => {
    const before = (await service.listarProductos()).find((product) => product.id === 1)?.stock;
    const order = await service.crearPedido({ clienteId: 1, items: [{ productoId: 1, cantidad: 3 }] });
    const after = (await service.listarProductos()).find((product) => product.id === 1)?.stock;

    expect(order.total).toBe(25.5);
    expect(after).toBe((before ?? 0) - 3);
  });

  it('rechaza compras que superan el stock disponible', async () => {
    await expect(service.crearPedido({ clienteId: 1, items: [{ productoId: 1, cantidad: 9999 }] })).rejects.toThrow(BadRequestException);
  });

  it('permite añadir productos al servicio de inventario', async () => {
    const product = await service.crearProducto({ nombre: 'Grapadora', categoria: 'oficina', precio: 6, stock: 20 });

    expect(product).toMatchObject({ nombre: 'Grapadora', stock: 20 });
  });
});
