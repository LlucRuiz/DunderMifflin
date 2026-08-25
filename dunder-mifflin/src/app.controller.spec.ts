import { Test, TestingModule } from '@nestjs/testing';
import { AppController } from './app.controller';
import { AppService } from './app.service';

describe('AppController', () => {
  let appController: AppController;

  beforeEach(async () => {
    const app: TestingModule = await Test.createTestingModule({
      controllers: [AppController],
      providers: [AppService],
    }).compile();

    appController = app.get<AppController>(AppController);
  });

  describe('root', () => {
    it('should return the papeleria summary', () => {
      expect(appController.getResumen()).toMatchObject({
        nombre: 'Dunder Mifflin Gestión de Papeleria',
        clientes: 2,
        productos: 3,
        pedidos: 0,
      });
    });

    it('should render the contact page with Pam and LinkedIn', () => {
      const html = appController.getContacto();

      expect(html).toContain('Pam Beesly');
      expect(html).toContain('https://www.linkedin.com');
      expect(html).toContain('Contacta con Pam');
      expect(html).toContain('href="/"');
      expect(html).toContain('href="/productos/gestion"');
    });

    it('should link to the products page from the dashboard', () => {
      const html = appController.getDashboard();

      expect(html).toContain('href="/productos/gestion"');
      expect(html).toContain('Ver catálogo');
    });

    it('should render the products page with the inventory', () => {
      const html = appController.getProductos();

      expect(html).toContain('<title>Productos | Dunder Mifflin</title>');
      expect(html).toContain('Resma A4 premium');
      expect(html).toContain('Catálogo operativo');
    });

    it('should render the orders page with customers and products', () => {
      const html = appController.getPedidos();

      expect(html).toContain('<title>Pedidos | Dunder Mifflin</title>');
      expect(html).toContain('Paper Co.');
      expect(html).toContain('Resma A4 premium');
      expect(html).toContain('Crear pedido');
    });
  });
});
