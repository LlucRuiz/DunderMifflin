import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from './../src/app.module';

describe('AppController (e2e)', () => {
  let app: INestApplication<App>;

  beforeEach(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    await app.init();
  });

  it('/ (GET)', () => {
    return request(app.getHttpServer())
      .get('/')
      .expect(200)
      .expect('Content-Type', /html/)
      .expect((response) => {
        expect(response.text).toContain('Dunder Mifflin');
        expect(response.text).toContain('Gestión de papelería con presencia de oficina');
      });
  });

  it('/resumen (GET)', () => {
    return request(app.getHttpServer())
      .get('/resumen')
      .expect(200)
      .expect((response) => {
        expect(response.body).toMatchObject({
          nombre: 'Dunder Mifflin Gestión de Papeleria',
          clientes: 2,
          productos: 3,
          pedidos: 0,
        });
      });
  });

  it('/clientes (GET)', () => {
    return request(app.getHttpServer())
      .get('/clientes')
      .expect(200)
      .expect((response) => {
        expect(response.body).toHaveLength(2);
      });
  });

  afterEach(async () => {
    await app.close();
  });
});
