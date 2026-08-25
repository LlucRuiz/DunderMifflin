import { BadRequestException, NotFoundException } from '@nestjs/common';
import { AppService } from './app.service';

describe('AppService productos', () => {
  let appService: AppService;

  beforeEach(() => {
    appService = new AppService();
  });

  it('crea un producto y asigna un ID nuevo', () => {
    const producto = appService.crearProducto({
      nombre: 'Grapadora compacta',
      categoria: 'oficina',
      precio: 6.5,
      stock: 40,
      stockMinimo: 8,
    });

    expect(producto).toMatchObject({
      id: 4,
      nombre: 'Grapadora compacta',
      stockMinimo: 8,
    });
  });

  it('rechaza precios, stock y mínimos inválidos', () => {
    expect(() =>
      appService.crearProducto({
        nombre: 'Producto inválido',
        categoria: 'oficina',
        precio: -1,
        stock: 2,
      }),
    ).toThrow(BadRequestException);

    expect(() =>
      appService.crearProducto({
        nombre: 'Producto inválido',
        categoria: 'oficina',
        precio: 1,
        stock: 2,
        stockMinimo: Number.NaN,
      }),
    ).toThrow(BadRequestException);
  });

  it('elimina productos y conserva IDs únicos al crear después', () => {
    appService.eliminarProducto(3);

    const producto = appService.crearProducto({
      nombre: 'Caja de clips',
      categoria: 'oficina',
      precio: 2,
      stock: 25,
    });

    expect(producto.id).toBe(3);
    expect(appService.listarProductos().filter((item) => item.id === producto.id)).toHaveLength(1);
  });

  it('rechaza eliminar un producto inexistente', () => {
    expect(() => appService.eliminarProducto(999)).toThrow(NotFoundException);
  });
});