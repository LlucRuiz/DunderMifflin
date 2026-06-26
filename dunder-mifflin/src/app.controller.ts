import { Body, Controller, Get, Header, Post } from '@nestjs/common';
import { AppService } from './app.service';
import type { CrearClienteDto, CrearPedidoDto, CrearProductoDto } from './app.service';

@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @Header('Content-Type', 'text/html; charset=utf-8')
  getDashboard() {
    const resumen = this.appService.getResumen();
    const clientes = this.appService.listarClientes();
    const productos = this.appService.listarProductos();
    const pedidos = this.appService.listarPedidos();

    const formatoMoneda = new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 2,
    });

    const tarjetas = [
      { etiqueta: 'Clientes activos', valor: resumen.clientes, nota: 'Relaciones comerciales vivas' },
      { etiqueta: 'Productos', valor: resumen.productos, nota: 'Catálogo operativo' },
      { etiqueta: 'Pedidos', valor: resumen.pedidos, nota: 'Movimientos recientes' },
      {
        etiqueta: 'Stock bajo',
        valor: resumen.productosConStockBajo.length,
        nota: 'Reponer antes de quedarte sin inventario',
      },
    ]
      .map(
        (tarjeta) => `
          <article class="card stat-card">
            <span class="stat-label">${tarjeta.etiqueta}</span>
            <strong class="stat-value">${tarjeta.valor}</strong>
            <p>${tarjeta.nota}</p>
          </article>
        `,
      )
      .join('');

    const clientesHtml = clientes
      .map(
        (cliente) => `
          <tr>
            <td>${cliente.nombre}</td>
            <td>${cliente.email}</td>
            <td>${cliente.empresa ?? 'Sin empresa'}</td>
            <td>${cliente.activo ? 'Activo' : 'Inactivo'}</td>
          </tr>
        `,
      )
      .join('');

    const productosHtml = productos
      .map((producto) => {
        const bajoStock = producto.stock <= producto.stockMinimo;
        return `
          <tr>
            <td>${producto.nombre}</td>
            <td>${producto.categoria}</td>
            <td>${formatoMoneda.format(producto.precio)}</td>
            <td>${producto.stock}</td>
            <td><span class="badge ${bajoStock ? 'badge-warn' : 'badge-ok'}">${bajoStock ? 'Reponer' : 'OK'}</span></td>
          </tr>
        `;
      })
      .join('');

    const pedidosHtml = pedidos.length
      ? pedidos
          .map(
            (pedido) => `
              <tr>
                <td>#${pedido.id}</td>
                <td>${pedido.clienteId}</td>
                <td>${pedido.items.length}</td>
                <td>${formatoMoneda.format(pedido.total)}</td>
                <td>${pedido.estado}</td>
              </tr>
            `,
          )
          .join('')
      : `<tr><td colspan="5" class="empty-row">Aún no hay pedidos registrados.</td></tr>`;

    const stockBajoHtml = resumen.productosConStockBajo.length
      ? resumen.productosConStockBajo
          .map(
            (producto) => `
              <li>
                <strong>${producto.nombre}</strong>
                <span>${producto.stock} unidades · mínimo ${producto.stockMinimo}</span>
              </li>
            `,
          )
          .join('')
      : '<li>No hay alertas de stock.</li>';

    return `
      <!doctype html>
      <html lang="es">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Dunder Mifflin | Gestión de Papelería</title>
          <style>
            :root {
              color-scheme: light;
              --bg: #f4efe7;
              --panel: rgba(255, 255, 255, 0.82);
              --panel-strong: #fffaf2;
              --text: #1f1b16;
              --muted: #6a5f52;
              --brand: #8c3b1f;
              --brand-2: #d89b4a;
              --line: rgba(31, 27, 22, 0.12);
              --shadow: 0 24px 80px rgba(51, 34, 18, 0.12);
              --radius: 24px;
            }

            * { box-sizing: border-box; }
            body {
              margin: 0;
              font-family: "Aptos", "Segoe UI", "Trebuchet MS", sans-serif;
              color: var(--text);
              background:
                radial-gradient(circle at top left, rgba(216, 155, 74, 0.25), transparent 34%),
                radial-gradient(circle at top right, rgba(140, 59, 31, 0.18), transparent 30%),
                linear-gradient(180deg, #faf6f0 0%, #f2ebe1 52%, #eadfce 100%);
              min-height: 100vh;
            }

            body::before {
              content: '';
              position: fixed;
              inset: 0;
              pointer-events: none;
              background-image:
                linear-gradient(rgba(140, 59, 31, 0.035) 1px, transparent 1px),
                linear-gradient(90deg, rgba(140, 59, 31, 0.028) 1px, transparent 1px);
              background-size: 32px 32px;
              mask-image: linear-gradient(180deg, rgba(0, 0, 0, 0.28), transparent 72%);
            }

            .shell {
              width: min(1180px, calc(100% - 32px));
              margin: 0 auto;
              padding: 28px 0 48px;
            }

            .hero {
              position: relative;
              overflow: hidden;
              border: 1px solid var(--line);
              background: linear-gradient(135deg, rgba(255,255,255,0.88), rgba(255,248,237,0.8));
              backdrop-filter: blur(18px);
              border-radius: 32px;
              box-shadow: var(--shadow);
              padding: 34px;
            }

            .hero::after {
              content: '';
              position: absolute;
              right: -80px;
              top: -80px;
              width: 220px;
              height: 220px;
              border-radius: 50%;
              background: radial-gradient(circle, rgba(216, 155, 74, 0.24), transparent 68%);
            }

            .brand {
              display: inline-flex;
              gap: 10px;
              align-items: center;
              border-radius: 999px;
              padding: 10px 14px;
              background: linear-gradient(135deg, rgba(140, 59, 31, 0.1), rgba(216, 155, 74, 0.14));
              color: var(--brand);
              font-weight: 700;
              letter-spacing: 0.04em;
              text-transform: uppercase;
              font-size: 12px;
            }

            h1 {
              margin: 18px 0 12px;
              font-size: clamp(2.5rem, 5vw, 4.8rem);
              line-height: 0.95;
              letter-spacing: -0.05em;
              max-width: 10ch;
              font-family: "Georgia", "Times New Roman", serif;
            }

            .subtitle {
              margin: 0;
              max-width: 68ch;
              color: var(--muted);
              font-size: 1.03rem;
              line-height: 1.65;
            }

            .hero-grid {
              display: grid;
              grid-template-columns: repeat(4, minmax(0, 1fr));
              gap: 16px;
              margin-top: 28px;
            }

            .card {
              border: 1px solid var(--line);
              background: var(--panel);
              border-radius: var(--radius);
              box-shadow: 0 12px 30px rgba(61, 39, 16, 0.06);
            }

            .card:hover {
              transform: translateY(-1px);
              transition: transform 160ms ease, box-shadow 160ms ease;
              box-shadow: 0 16px 34px rgba(61, 39, 16, 0.08);
            }

            .stat-card {
              padding: 20px;
              min-height: 146px;
              background: linear-gradient(180deg, rgba(255,255,255,0.9), rgba(250,243,230,0.92));
            }

            .stat-label {
              display: block;
              color: var(--muted);
              font-size: 0.85rem;
              margin-bottom: 16px;
            }

            .stat-value {
              display: block;
              font-size: 2.2rem;
              line-height: 1;
              margin-bottom: 8px;
              font-family: "Georgia", "Times New Roman", serif;
            }

            .stat-card p { margin: 0; color: var(--muted); line-height: 1.5; }

            .layout {
              display: grid;
              grid-template-columns: 1.7fr 1fr;
              gap: 18px;
              margin-top: 18px;
            }

            .panel {
              padding: 22px;
            }

            .panel h2 {
              margin: 0 0 14px;
              font-size: 1.1rem;
              letter-spacing: -0.02em;
              font-family: "Georgia", "Times New Roman", serif;
            }

            .table-wrap { overflow-x: auto; }

            .eyebrow {
              margin: 0 0 10px;
              color: var(--brand);
              font-size: 0.78rem;
              font-weight: 700;
              letter-spacing: 0.12em;
              text-transform: uppercase;
            }

            table {
              width: 100%;
              border-collapse: collapse;
              font-size: 0.95rem;
            }

            th, td {
              text-align: left;
              padding: 14px 12px;
              border-bottom: 1px solid rgba(31, 27, 22, 0.08);
              vertical-align: top;
            }

            th {
              color: var(--muted);
              font-size: 0.78rem;
              text-transform: uppercase;
              letter-spacing: 0.08em;
            }

            .badge {
              display: inline-flex;
              align-items: center;
              border-radius: 999px;
              padding: 6px 10px;
              font-size: 0.78rem;
              font-weight: 700;
            }

            .badge-ok { background: rgba(30, 130, 76, 0.12); color: #196f43; }
            .badge-warn { background: rgba(193, 110, 32, 0.14); color: #9a5312; }

            .stack {
              list-style: none;
              padding: 0;
              margin: 0;
              display: grid;
              gap: 12px;
            }

            .stack li {
              display: grid;
              gap: 4px;
              padding: 14px 16px;
              border-radius: 18px;
              background: var(--panel-strong);
              border: 1px solid rgba(31, 27, 22, 0.08);
            }

            .stack span { color: var(--muted); font-size: 0.92rem; }

            .footer {
              margin-top: 18px;
              display: grid;
              grid-template-columns: repeat(3, minmax(0, 1fr));
              gap: 18px;
            }

            .footnote {
              padding: 18px 20px;
              color: var(--muted);
            }

            .footnote strong { display: block; color: var(--text); margin-bottom: 6px; }

            .empty-row {
              color: var(--muted);
              text-align: center;
              padding: 26px 12px;
            }

            .hero-copy {
              display: grid;
              grid-template-columns: minmax(0, 1fr) 320px;
              gap: 22px;
              align-items: end;
              position: relative;
              z-index: 1;
            }

            .quote-card {
              align-self: start;
              padding: 20px;
              border-radius: 24px;
              background: rgba(140, 59, 31, 0.08);
              border: 1px solid rgba(140, 59, 31, 0.14);
            }

            .quote-card strong {
              display: block;
              font-family: "Georgia", "Times New Roman", serif;
              font-size: 1.1rem;
              margin-bottom: 8px;
            }

            .quote-card span {
              color: var(--muted);
              line-height: 1.55;
              display: block;
            }

            .legend {
              display: flex;
              gap: 10px;
              flex-wrap: wrap;
              margin-top: 18px;
            }

            .legend-chip {
              padding: 8px 12px;
              border-radius: 999px;
              background: rgba(255, 255, 255, 0.55);
              border: 1px solid rgba(31, 27, 22, 0.08);
              color: var(--muted);
              font-size: 0.84rem;
            }

            @media (max-width: 980px) {
              .hero-grid,
              .layout,
              .footer { grid-template-columns: 1fr 1fr; }

              .hero-copy { grid-template-columns: 1fr; }
            }

            @media (max-width: 720px) {
              .shell { width: min(100% - 20px, 1180px); padding-top: 12px; }
              .hero { padding: 22px; border-radius: 24px; }
              h1 { max-width: none; font-size: 2.8rem; }
              .hero-grid,
              .layout,
              .footer,
              .hero-copy { grid-template-columns: 1fr; }
              .panel, .stat-card, .footnote { padding: 18px; }
            }
          </style>
        </head>
        <body>
          <main class="shell">
            <section class="hero">
              <div class="brand">Dunder Mifflin</div>
              <div class="hero-copy">
                <div>
                  <h1>Gestión de papelería con presencia de oficina</h1>
                  <p class="subtitle">
                    Una vista limpia para controlar clientes, catálogo, pedidos y alertas de stock.
                    Inspirada en el caos ordenado de Scranton, pero presentada como un panel serio,
                    moderno y fácil de leer.
                  </p>
                  <div class="legend">
                    <span class="legend-chip">Inventario en tiempo real</span>
                    <span class="legend-chip">Pedidos y clientes</span>
                    <span class="legend-chip">Alerta de stock bajo</span>
                  </div>
                </div>
                <aside class="quote-card">
                  <p class="eyebrow">Oficina central</p>
                  <strong>"No vendemos papel. Vendemos tranquilidad operativa."</strong>
                  <span>Un panel pensado para leer rápido, decidir mejor y mantener la mesa de trabajo ordenada.</span>
                </aside>
              </div>

              <div class="hero-grid">${tarjetas}</div>
            </section>

            <section class="layout">
              <article class="card panel">
                <h2>Clientes</h2>
                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Nombre</th>
                        <th>Email</th>
                        <th>Empresa</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${clientesHtml}
                    </tbody>
                  </table>
                </div>
              </article>

              <article class="card panel">
                <h2>Alertas de stock</h2>
                <ul class="stack">${stockBajoHtml}</ul>
              </article>
            </section>

            <section class="layout">
              <article class="card panel">
                <h2>Productos</h2>
                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>Producto</th>
                        <th>Categoría</th>
                        <th>Precio</th>
                        <th>Stock</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${productosHtml}
                    </tbody>
                  </table>
                </div>
              </article>

              <article class="card panel">
                <h2>Pedidos</h2>
                <div class="table-wrap">
                  <table>
                    <thead>
                      <tr>
                        <th>ID</th>
                        <th>Cliente</th>
                        <th>Items</th>
                        <th>Total</th>
                        <th>Estado</th>
                      </tr>
                    </thead>
                    <tbody>
                      ${pedidosHtml}
                    </tbody>
                  </table>
                </div>
              </article>
            </section>

            <section class="footer">
              <article class="card footnote">
                <strong>API disponible</strong>
                <span>GET /, GET /clientes, GET /productos y GET /pedidos.</span>
              </article>
              <article class="card footnote">
                <strong>Flujo de trabajo</strong>
                <span>Crear clientes, cargar inventario y registrar pedidos con stock controlado.</span>
              </article>
              <article class="card footnote">
                <strong>Objetivo visual</strong>
                <span>Una interfaz más editorial y menos genérica, con foco en lectura y jerarquía.</span>
              </article>
            </section>
          </main>
        </body>
      </html>
    `;
  }

  @Get('resumen')
  getResumen() {
    return this.appService.getResumen();
  }

  @Get('clientes')
  listarClientes() {
    return this.appService.listarClientes();
  }

  @Post('clientes')
  crearCliente(@Body() dto: CrearClienteDto) {
    return this.appService.crearCliente(dto);
  }

  @Get('productos')
  listarProductos() {
    return this.appService.listarProductos();
  }

  @Post('productos')
  crearProducto(@Body() dto: CrearProductoDto) {
    return this.appService.crearProducto(dto);
  }

  @Get('pedidos')
  listarPedidos() {
    return this.appService.listarPedidos();
  }

  @Post('pedidos')
  crearPedido(@Body() dto: CrearPedidoDto) {
    return this.appService.crearPedido(dto);
  }
}
