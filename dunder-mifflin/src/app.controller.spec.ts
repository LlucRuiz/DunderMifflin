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
  });
});
