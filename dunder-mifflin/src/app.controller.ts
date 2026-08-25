import { Body, Controller, Get, Header, Param, Post, Redirect } from '@nestjs/common';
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

            .section-heading {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 12px;
            }

            .section-link {
              color: var(--brand);
              font-size: 0.82rem;
              font-weight: 700;
              text-decoration: none;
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

            .topbar {
              display: flex;
              justify-content: space-between;
              align-items: center;
              gap: 12px;
              margin-bottom: 18px;
              padding: 12px 8px 0;
            }

            .nav {
              display: flex;
              flex-wrap: wrap;
              gap: 10px;
            }

            .nav a {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              min-height: 40px;
              padding: 10px 14px;
              border-radius: 999px;
              text-decoration: none;
              color: var(--muted);
              background: rgba(255,255,255,0.4);
              border: 1px solid rgba(31,27,22,0.08);
              font-weight: 600;
            }

            .nav a.active {
              background: rgba(140, 59, 31, 0.09);
              color: var(--brand);
              border-color: rgba(140, 59, 31, 0.12);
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
            <div class="topbar">
              <div class="brand">Dunder Mifflin</div>
              <nav class="nav" aria-label="Navegación principal">
                <a href="/" class="active">Dashboard</a>
                <a href="/contacto">Contacto</a>
                <a href="/productos/gestion">Productos</a>
                <a href="/pedidos/gestion">Pedidos</a>
              </nav>
            </div>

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
                <div class="section-heading">
                  <h2>Productos</h2>
                  <a class="section-link" href="/productos/gestion">Ver catálogo</a>
                </div>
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
                <div class="section-heading">
                  <h2>Pedidos</h2>
                  <a class="section-link" href="/pedidos/gestion">Gestionar pedidos</a>
                </div>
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

  @Get('productos/gestion')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getProductos() {
    const productos = this.appService.listarProductos();
    const formatoMoneda = new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 2,
    });
    const productosHtml = productos
      .map((producto) => {
        const bajoStock = producto.stock <= producto.stockMinimo;
        return `
          <tr>
            <td><strong>${producto.nombre}</strong></td>
            <td>${producto.categoria}</td>
            <td>${formatoMoneda.format(producto.precio)}</td>
            <td>${producto.stock}</td>
            <td>${producto.stockMinimo}</td>
            <td><span class="badge ${bajoStock ? 'badge-warn' : 'badge-ok'}">${bajoStock ? 'Reponer' : 'Disponible'}</span></td>
            <td>
              <form method="post" action="/productos/gestion/eliminar/${producto.id}">
                <button class="delete-button" type="submit">Eliminar</button>
              </form>
            </td>
          </tr>
        `;
      })
      .join('');

    return `
      <!doctype html>
      <html lang="es">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Productos | Dunder Mifflin</title>
          <style>
            :root {
              --bg: #f4efe7;
              --panel: rgba(255, 255, 255, 0.86);
              --text: #1f1b16;
              --muted: #6a5f52;
              --brand: #8c3b1f;
              --line: rgba(31, 27, 22, 0.12);
              --shadow: 0 24px 80px rgba(51, 34, 18, 0.12);
            }

            * { box-sizing: border-box; }
            body {
              margin: 0;
              color: var(--text);
              font-family: "Aptos", "Segoe UI", "Trebuchet MS", sans-serif;
              background: radial-gradient(circle at top right, rgba(216, 155, 74, 0.22), transparent 30%), linear-gradient(180deg, #faf6f0 0%, var(--bg) 100%);
              min-height: 100vh;
            }
            .shell { width: min(1180px, calc(100% - 32px)); margin: 0 auto; padding: 28px 0 48px; }
            .topbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 18px; padding: 12px 8px 0; }
            .brand { color: var(--brand); font-size: 0.78rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; }
            .nav { display: flex; flex-wrap: wrap; gap: 10px; }
            .nav a { color: var(--muted); text-decoration: none; padding: 10px 14px; border: 1px solid var(--line); border-radius: 999px; background: rgba(255,255,255,0.5); font-weight: 600; }
            .nav a.active { color: var(--brand); background: rgba(140, 59, 31, 0.09); }
            .panel { padding: 30px; border: 1px solid var(--line); border-radius: 24px; background: var(--panel); box-shadow: var(--shadow); }
            .eyebrow { margin: 0 0 10px; color: var(--brand); font-size: 0.78rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; }
            h1 { margin: 0; font: 3.4rem/0.95 Georgia, "Times New Roman", serif; }
            .lead { max-width: 680px; color: var(--muted); line-height: 1.6; margin: 16px 0 28px; }
            .table-wrap { overflow-x: auto; }
            table { width: 100%; border-collapse: collapse; font-size: 0.95rem; }
            th, td { padding: 14px 12px; text-align: left; border-bottom: 1px solid var(--line); vertical-align: top; }
            th { color: var(--muted); font-size: 0.78rem; letter-spacing: 0.08em; text-transform: uppercase; }
            .badge { display: inline-flex; padding: 6px 10px; border-radius: 999px; font-size: 0.78rem; font-weight: 700; }
            .badge-ok { color: #196f43; background: rgba(30, 130, 76, 0.12); }
            .badge-warn { color: #9a5312; background: rgba(193, 110, 32, 0.14); }
            .catalog-form { display: grid; grid-template-columns: 1.4fr 1fr repeat(3, minmax(110px, 0.6fr)) auto; gap: 12px; align-items: end; margin: 0 0 30px; }
            .field { display: grid; gap: 6px; }
            .field label { color: var(--muted); font-size: 0.78rem; font-weight: 700; }
            .field input { width: 100%; padding: 11px 12px; border: 1px solid var(--line); border-radius: 10px; background: rgba(255,255,255,0.7); color: var(--text); font: inherit; }
            .button { border: 0; border-radius: 10px; padding: 12px 16px; color: white; background: var(--brand); cursor: pointer; font: inherit; font-weight: 700; }
            .delete-button { border: 0; color: var(--brand); background: transparent; cursor: pointer; font: inherit; font-size: 0.82rem; font-weight: 700; }
            @media (max-width: 720px) { .shell { width: min(100% - 20px, 1180px); padding-top: 12px; } .topbar { align-items: flex-start; flex-direction: column; } .panel { padding: 20px; } h1 { font-size: 2.7rem; } }
            @media (max-width: 980px) { .catalog-form { grid-template-columns: repeat(2, minmax(0, 1fr)); } }
          </style>
        </head>
        <body>
          <main class="shell">
            <div class="topbar">
              <div class="brand">Dunder Mifflin</div>
              <nav class="nav" aria-label="Navegación principal">
                <a href="/">Dashboard</a>
                <a href="/contacto">Contacto</a>
                <a href="/productos/gestion" class="active">Productos</a>
                <a href="/pedidos/gestion">Pedidos</a>
              </nav>
            </div>
            <section class="panel">
              <p class="eyebrow">Catálogo operativo</p>
              <h1>Productos</h1>
              <p class="lead">Consulta el inventario disponible, revisa los mínimos y detecta rápidamente qué referencias necesitan reposición.</p>
              <form class="catalog-form" method="post" action="/productos/gestion">
                <div class="field"><label for="nombre">Nombre</label><input id="nombre" name="nombre" required /></div>
                <div class="field"><label for="categoria">Categoría</label><input id="categoria" name="categoria" required /></div>
                <div class="field"><label for="precio">Precio</label><input id="precio" name="precio" type="number" min="0" step="0.01" required /></div>
                <div class="field"><label for="stock">Stock</label><input id="stock" name="stock" type="number" min="0" required /></div>
                <div class="field"><label for="stockMinimo">Stock mínimo</label><input id="stockMinimo" name="stockMinimo" type="number" min="0" value="10" required /></div>
                <button class="button" type="submit">Añadir producto</button>
              </form>
              <div class="table-wrap">
                <table>
                  <thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>Mínimo</th><th>Estado</th><th>Acciones</th></tr></thead>
                  <tbody>${productosHtml}</tbody>
                </table>
              </div>
            </section>
          </main>
        </body>
      </html>
    `;
  }

  @Post('productos/gestion')
  @Redirect('/productos/gestion')
  crearProductoDesdeGestion(@Body() dto: Record<string, string>) {
    return this.appService.crearProducto({
      nombre: dto.nombre,
      categoria: dto.categoria,
      precio: Number(dto.precio),
      stock: Number(dto.stock),
      stockMinimo: Number(dto.stockMinimo),
    });
  }

  @Post('productos/gestion/eliminar/:id')
  @Redirect('/productos/gestion')
  eliminarProductoDesdeGestion(@Param('id') id: string) {
    this.appService.eliminarProducto(Number(id));
  }

  @Get('pedidos/gestion')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getPedidos() {
    const clientes = this.appService.listarClientes();
    const productos = this.appService.listarProductos();
    const pedidos = this.appService.listarPedidos();
    const formatoMoneda = new Intl.NumberFormat('es-ES', {
      style: 'currency',
      currency: 'EUR',
      maximumFractionDigits: 2,
    });
    const clientesOptions = clientes
      .map((cliente) => `<option value="${cliente.id}">${cliente.nombre}</option>`)
      .join('');
    const productosOptions = productos
      .map(
        (producto) =>
          `<option value="${producto.id}">${producto.nombre} · ${formatoMoneda.format(producto.precio)} · ${producto.stock} disponibles</option>`,
      )
      .join('');
    const pedidosHtml = pedidos.length
      ? pedidos
          .map(
            (pedido) => `
              <tr>
                <td><strong>#${pedido.id}</strong></td>
                <td>${clientes.find((cliente) => cliente.id === pedido.clienteId)?.nombre ?? 'Cliente'}</td>
                <td>${pedido.items.map((item) => `${item.nombreProducto} x${item.cantidad}`).join(', ')}</td>
                <td>${formatoMoneda.format(pedido.total)}</td>
                <td><span class="status">${pedido.estado}</span></td>
              </tr>
            `,
          )
          .join('')
      : '<tr><td colspan="5" class="empty">Todavía no hay pedidos. Crea el primero desde el formulario.</td></tr>';

    return `
      <!doctype html>
      <html lang="es">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Pedidos | Dunder Mifflin</title>
          <style>
            :root { --bg: #edf2f1; --panel: rgba(255,255,255,0.9); --text: #17201e; --muted: #61706c; --brand: #176b67; --line: rgba(23,32,30,0.13); --shadow: 0 24px 80px rgba(24,54,49,0.12); }
            * { box-sizing: border-box; }
            body { margin: 0; color: var(--text); font-family: "Aptos", "Segoe UI", sans-serif; background: radial-gradient(circle at top right, rgba(73,157,143,0.2), transparent 30%), linear-gradient(180deg, #f8fbfa, var(--bg)); min-height: 100vh; }
            .shell { width: min(1180px, calc(100% - 32px)); margin: 0 auto; padding: 28px 0 48px; }
            .topbar { display: flex; justify-content: space-between; align-items: center; gap: 12px; margin-bottom: 18px; padding: 12px 8px 0; }
            .brand { color: var(--brand); font-size: 0.78rem; font-weight: 700; letter-spacing: 0.14em; text-transform: uppercase; }
            .nav { display: flex; flex-wrap: wrap; gap: 10px; }
            .nav a { color: var(--muted); text-decoration: none; padding: 10px 14px; border: 1px solid var(--line); border-radius: 999px; background: rgba(255,255,255,0.55); font-weight: 600; }
            .nav a.active { color: var(--brand); background: rgba(23,107,103,0.1); }
            .panel { padding: 30px; border: 1px solid var(--line); border-radius: 24px; background: var(--panel); box-shadow: var(--shadow); }
            .eyebrow { margin: 0 0 10px; color: var(--brand); font-size: 0.78rem; font-weight: 700; letter-spacing: 0.12em; text-transform: uppercase; }
            h1 { margin: 0; font: 3.4rem/0.95 Georgia, "Times New Roman", serif; }
            .lead { max-width: 680px; color: var(--muted); line-height: 1.6; margin: 16px 0 28px; }
            .order-form { display: grid; grid-template-columns: 1fr 1.6fr 130px auto; gap: 12px; align-items: end; padding: 20px; margin-bottom: 30px; border: 1px solid rgba(23,107,103,0.16); border-radius: 16px; background: rgba(23,107,103,0.06); }
            .field { display: grid; gap: 6px; }
            label { color: var(--muted); font-size: 0.78rem; font-weight: 700; }
            select, input { width: 100%; min-height: 44px; padding: 10px 12px; border: 1px solid var(--line); border-radius: 10px; background: white; color: var(--text); font: inherit; }
            button { min-height: 44px; border: 0; border-radius: 10px; padding: 10px 16px; color: white; background: var(--brand); cursor: pointer; font: inherit; font-weight: 700; }
            .table-wrap { overflow-x: auto; }
            table { width: 100%; border-collapse: collapse; font-size: 0.95rem; }
            th, td { padding: 14px 12px; text-align: left; border-bottom: 1px solid var(--line); vertical-align: top; }
            th { color: var(--muted); font-size: 0.78rem; letter-spacing: 0.08em; text-transform: uppercase; }
            .status { display: inline-flex; padding: 6px 10px; border-radius: 999px; color: var(--brand); background: rgba(23,107,103,0.1); font-size: 0.78rem; font-weight: 700; }
            .empty { color: var(--muted); text-align: center; padding: 26px 12px; }
            @media (max-width: 850px) { .order-form { grid-template-columns: 1fr 1fr; } }
            @media (max-width: 720px) { .shell { width: min(100% - 20px, 1180px); padding-top: 12px; } .topbar { align-items: flex-start; flex-direction: column; } .panel { padding: 20px; } h1 { font-size: 2.7rem; } .order-form { grid-template-columns: 1fr; } }
          </style>
        </head>
        <body>
          <main class="shell">
            <div class="topbar">
              <div class="brand">Dunder Mifflin</div>
              <nav class="nav" aria-label="Navegación principal">
                <a href="/">Dashboard</a>
                <a href="/contacto">Contacto</a>
                <a href="/productos/gestion">Productos</a>
                <a href="/pedidos/gestion" class="active">Pedidos</a>
              </nav>
            </div>
            <section class="panel">
              <p class="eyebrow">Ventas y distribución</p>
              <h1>Pedidos</h1>
              <p class="lead">Registra una venta, descuenta el inventario automáticamente y mantén el historial de operaciones en un solo lugar.</p>
              <form class="order-form" method="post" action="/pedidos/gestion">
                <div class="field"><label for="clienteId">Cliente</label><select id="clienteId" name="clienteId" required>${clientesOptions}</select></div>
                <div class="field"><label for="productoId">Producto</label><select id="productoId" name="productoId" required>${productosOptions}</select></div>
                <div class="field"><label for="cantidad">Cantidad</label><input id="cantidad" name="cantidad" type="number" min="1" value="1" required /></div>
                <button type="submit">Crear pedido</button>
              </form>
              <div class="table-wrap"><table><thead><tr><th>Pedido</th><th>Cliente</th><th>Detalle</th><th>Total</th><th>Estado</th></tr></thead><tbody>${pedidosHtml}</tbody></table></div>
            </section>
          </main>
        </body>
      </html>
    `;
  }

  @Post('pedidos/gestion')
  @Redirect('/pedidos/gestion')
  crearPedidoDesdeGestion(@Body() dto: Record<string, string>) {
    return this.appService.crearPedido({
      clienteId: Number(dto.clienteId),
      items: [{ productoId: Number(dto.productoId), cantidad: Number(dto.cantidad) }],
    });
  }

  @Get('contacto')
  @Header('Content-Type', 'text/html; charset=utf-8')
  getContacto() {
    const linkedinUrl = 'https://www.linkedin.com';
    const email = 'pam.beesly@dundermifflin.com';

    return `
      <!doctype html>
      <html lang="es">
        <head>
          <meta charset="utf-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1" />
          <title>Contacta con Pam | Dunder Mifflin</title>
          <style>
            :root {
              --bg: #f5efe8;
              --panel: rgba(255,255,255,0.85);
              --text: #1f1b16;
              --muted: #6d6158;
              --brand: #8c3b1f;
              --brand-soft: #f0d7ba;
              --line: rgba(31,27,22,0.1);
              --shadow: 0 24px 80px rgba(48,31,18,0.12);
              --radius: 26px;
            }

            * { box-sizing: border-box; }
            body {
              margin: 0;
              font-family: "Aptos", "Segoe UI", sans-serif;
              color: var(--text);
              background: radial-gradient(circle at top left, rgba(212,158,92,0.18), transparent 28%), linear-gradient(180deg, #faf7f2 0%, #f2e9de 100%);
              min-height: 100vh;
            }

            .page {
              width: min(980px, calc(100% - 28px));
              margin: 32px auto 48px;
            }

            .card {
              background: var(--panel);
              border: 1px solid var(--line);
              border-radius: var(--radius);
              box-shadow: var(--shadow);
              overflow: hidden;
            }

            .header {
              padding: 30px 30px 18px;
              background: linear-gradient(135deg, rgba(255,255,255,0.94), rgba(248,239,228,0.9));
              border-bottom: 1px solid var(--line);
            }

            .header-content {
              display: flex;
              align-items: center;
              justify-content: space-between;
              gap: 16px;
            }

            .nav {
              display: flex;
              flex-wrap: wrap;
              gap: 10px;
            }

            .nav a {
              color: var(--muted);
              text-decoration: none;
              padding: 9px 13px;
              border: 1px solid var(--line);
              border-radius: 999px;
              background: rgba(255,255,255,0.5);
              font-size: 0.9rem;
              font-weight: 600;
            }

            .nav a.active {
              color: var(--brand);
              background: rgba(140, 59, 31, 0.09);
            }

            .brand {
              display: inline-flex;
              align-items: center;
              gap: 8px;
              background: rgba(140, 59, 31, 0.08);
              color: var(--brand);
              border: 1px solid rgba(140, 59, 31, 0.14);
              border-radius: 999px;
              padding: 8px 12px;
              font-size: 0.74rem;
              letter-spacing: 0.14em;
              text-transform: uppercase;
              font-weight: 700;
            }

            .hero {
              display: grid;
              grid-template-columns: 1.2fr 0.8fr;
              gap: 22px;
              padding: 26px 30px 30px;
            }

            .eyebrow {
              margin: 0 0 10px;
              color: var(--brand);
              font-size: 0.76rem;
              letter-spacing: 0.12em;
              text-transform: uppercase;
              font-weight: 700;
            }

            h1 {
              margin: 0;
              font-family: Georgia, "Times New Roman", serif;
              font-size: clamp(2.5rem, 5vw, 4.3rem);
              line-height: 0.94;
              letter-spacing: -0.06em;
            }

            .lead {
              color: var(--muted);
              font-size: 1.03rem;
              line-height: 1.65;
              margin-top: 16px;
            }

            .actions {
              display: flex;
              flex-wrap: wrap;
              gap: 12px;
              margin-top: 20px;
            }

            .button {
              display: inline-flex;
              align-items: center;
              justify-content: center;
              padding: 12px 18px;
              border-radius: 999px;
              text-decoration: none;
              font-weight: 700;
              transition: transform 0.2s ease;
            }

            .button:hover { transform: translateY(-1px); }

            .button.primary {
              background: var(--brand);
              color: white;
            }

            .button.secondary {
              background: rgba(140, 59, 31, 0.08);
              color: var(--brand);
              border: 1px solid rgba(140, 59, 31, 0.14);
            }

            .profile {
              display: grid;
              place-items: center;
              background: linear-gradient(160deg, rgba(140,59,31,0.08), rgba(217,170,117,0.12));
              border: 1px solid rgba(140,59,31,0.14);
              border-radius: 24px;
              min-height: 280px;
              padding: 18px;
            }

            .avatar {
              width: 160px;
              height: 160px;
              border-radius: 50%;
              display: grid;
              place-items: center;
              background: linear-gradient(135deg, #8c3b1f, #d89b4a);
              color: white;
              font-family: Georgia, serif;
              font-size: 4.2rem;
              font-weight: 700;
              box-shadow: 0 18px 40px rgba(140,59,31,0.25);
            }

            .name {
              margin-top: 14px;
              font-size: 1.38rem;
              font-weight: 700;
              text-align: center;
            }

            .role {
              color: var(--muted);
              text-align: center;
            }

            .details {
              display: grid;
              grid-template-columns: repeat(3, 1fr);
              gap: 16px;
              padding: 0 30px 30px;
            }

            .info {
              background: rgba(255,255,255,0.7);
              border: 1px solid var(--line);
              border-radius: 20px;
              padding: 18px 18px 16px;
            }

            .info strong {
              display: block;
              margin-bottom: 8px;
              font-size: 0.78rem;
              letter-spacing: 0.1em;
              text-transform: uppercase;
              color: var(--muted);
            }

            .info a, .info span {
              color: var(--text);
              text-decoration: none;
              line-height: 1.6;
            }

            .quote {
              padding: 0 30px 30px;
            }

            .quote-box {
              background: rgba(140,59,31,0.08);
              border: 1px solid rgba(140,59,31,0.12);
              border-radius: 22px;
              padding: 20px 22px;
              color: var(--muted);
              line-height: 1.7;
            }

            @media (max-width: 760px) {
              .hero, .details { grid-template-columns: 1fr; }
              .page { width: min(100% - 20px, 980px); }
              .header, .hero, .details, .quote { padding-left: 18px; padding-right: 18px; }
              .header-content { align-items: flex-start; flex-direction: column; }
            }
          </style>
        </head>
        <body>
          <main class="page">
            <section class="card">
              <div class="header">
                <div class="header-content">
                  <div class="brand">Dunder Mifflin</div>
                  <nav class="nav" aria-label="Navegación principal">
                    <a href="/">Dashboard</a>
                    <a href="/contacto" class="active">Contacto</a>
                    <a href="/productos/gestion">Productos</a>
                    <a href="/pedidos/gestion">Pedidos</a>
                  </nav>
                </div>
              </div>

              <div class="hero">
                <div>
                  <p class="eyebrow">Contacto</p>
                  <h1>Contacta con Pam</h1>
                  <p class="lead">
                    Si necesitas hablar con la persona más equilibrada de la oficina, este es el canal correcto.
                    Pam Beesly se encarga de mantener todo en orden, desde el papel hasta la energía de la sala.
                  </p>

                  <div class="actions">
                    <a class="button primary" href="${linkedinUrl}" target="_blank" rel="noreferrer">Ver LinkedIn</a>
                    <a class="button secondary" href="mailto:${email}">Enviar email</a>
                  </div>
                </div>

                <div class="profile">
                  <div>
                    <div class="avatar">P</div>
                    <div class="name">Pam Beesly</div>
                    <div class="role">Office Administrator · People person</div>
                  </div>
                </div>
              </div>

              <div class="details">
                <div class="info">
                  <strong>Nombre</strong>
                  <span>Pam Beesly</span>
                </div>
                <div class="info">
                  <strong>Email</strong>
                  <a href="mailto:${email}">${email}</a>
                </div>
                <div class="info">
                  <strong>LinkedIn</strong>
                  <a href="${linkedinUrl}" target="_blank" rel="noreferrer">Perfil principal</a>
                </div>
              </div>

              <div class="quote">
                <div class="quote-box">
                  “I am Beyoncé, always.” Michael Scott
                </div>
              </div>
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
