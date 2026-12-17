# Level-Up Gamer — Frontend

Tienda online gamer en **React 18 + Vite + Bootstrap 5**, integrada con la API REST de Spring Boot `tienda-api` mediante **axios** y autenticación **JWT** con tres roles: **ADMIN**, **VENDEDOR** y **CLIENTE**.

## Tecnologías

- React 18 con Vite.
- **React Router 7** (`BrowserRouter`, `Routes`, `Route`, `NavLink`, `Navigate`, `useNavigate`, `useLocation`) para la navegación con URLs reales.
- Bootstrap 5 para grillas, formularios, navegación y diseño responsive.
- Jasmine y Karma para pruebas unitarias de lógica y componentes React.
- Karma Coverage para medir statements, branches, functions y lines.
- axios para consumir la API REST de Spring Boot (`tienda-api`) con autenticación JWT.
- `localStorage` para conservar el carrito y la sesión (tokens y usuario, nunca la contraseña).

## Instalación y ejecución

```bash
npm install
npm run dev
```

Luego abre la URL que indique Vite, normalmente `http://localhost:5173`.

También puedes comprobar la compilación de producción:

```bash
npm run build
```

## Pruebas

```bash
npm test
```

La suite contiene 85 pruebas Jasmine: lógica del carrito, reglas de validación, formularios (login, registro y contacto con validación en tiempo real), detalle de producto, blog y video, componentes React (incluidos "Mis pedidos", el panel de ventas y la boleta), mapeadores API ↔ frontend, mensajes de error, sesión persistente, restricciones por rol, rutas de React Router (incluida `RutaProtegida`), checkout y pantallas de pago exitoso y fallido. Karma ejecuta las pruebas en Chrome Headless; en Windows, si Chrome no está instalado, la configuración usa Microsoft Edge automáticamente cuando está disponible.

Para generar el reporte HTML de cobertura:

```bash
npm run coverage
```

El reporte queda en `coverage/` y permite analizar la cobertura del código probado.

## Navegación con React Router (`src/rutas.js`)

`main.jsx` envuelve la aplicación en `<BrowserRouter>` y `App.jsx` declara las páginas con `<Routes>` y `<Route>`. Cada vista tiene su URL:

| Ruta | Página | Acceso |
| --- | --- | --- |
| `/` | Inicio | Tienda |
| `/productos`, `/productos/:id` | Catálogo y detalle de producto | Tienda |
| `/carrito` | Carrito | Tienda |
| `/checkout` | Datos del cliente y pago | ADMIN, CLIENTE (sin sesión → login) |
| `/compra/exitosa/:id` | Pago exitoso | ADMIN, CLIENTE |
| `/compra/fallida` | Pago fallido | ADMIN, CLIENTE |
| `/login`, `/registro` | Acceso | Público |
| `/nosotros`, `/blog`, `/blog/:id`, `/contacto` | Contenido | Tienda |
| `/mis-pedidos` | Mis pedidos | ADMIN, CLIENTE |
| `/boleta/:id` | Boleta | Su dueño, ADMIN, VENDEDOR |
| `/ventas` | Panel de productos y órdenes | ADMIN, VENDEDOR |
| `/admin` | Panel de administración | ADMIN |
| cualquier otra | Página 404 | — |

- Cada `<Route>` va envuelta en **`RutaProtegida`**: muestra "Verificando sesión…", el login (sin sesión), "Acceso restringido" (sin el rol) o redirige con `<Navigate>` al vendedor que sale de su panel. Si alguien inicia sesión desde una ruta protegida (por ejemplo `/checkout`), se queda en ella.
- El menú usa **`NavLink`**, que marca el enlace de la página actual.
- `rutaDe('boleta', 15)` → `/boleta/15` y `vistaDeRuta('/boleta/15')` → `{ view: 'boleta', id: 15 }` traducen entre vistas y URLs.
- En producción el servidor debe devolver `index.html` para cualquier ruta (`vite preview` ya lo hace).

## Compra: carrito → checkout → resultado

1. **Carrito** (`/carrito`): "Continuar con el pago". Sin sesión, `/checkout` pide iniciar sesión y luego sigue con la compra.
2. **Checkout** (`/checkout`, `Checkout.jsx`): formulario de **datos del cliente** (nombre, apellidos, correo, celular, región, comuna, dirección e indicaciones) con validación en tiempo real y autocompletado, prellenado con el nombre y correo de la sesión, y el resumen del pedido. "Pagar $…" envía `POST /api/pedidos` con las líneas, el cupón y los datos de despacho.
3. **Pago exitoso** (`/compra/exitosa/:id`): número de pedido, despacho, productos, total pagado y botón para ver la boleta. Funciona también al recargar la página.
4. **Pago fallido** (`/compra/fallida`): el motivo que devolvió la API (por ejemplo "No hay stock suficiente…" o "No hay conexión con el servidor"), aviso de que no se hizo ningún cobro y botón **Reintentar pago**, que vuelve al checkout con el carrito y los datos ya escritos.

Para mostrar el pago fallido en la demo: agrega al carrito más unidades de las que hay en stock (la API responde 409), o detén la API y paga.

## Arquitectura React

La aplicación principal está en `src/App.jsx`. El estado global de la tienda se mantiene en `App` y se comunica mediante props:

- `Navbar` recibe el usuario y la cantidad del carrito, y navega con `NavLink`.
- `ProductGrid` administra búsqueda y filtro con `useState` y recibe productos mediante props.
- `ProductCard` recibe un producto y una función `onAdd`.
- `CartView` recibe los productos, descuento y callbacks para eliminar, aplicar cupones y continuar al pago.
- `Checkout`, `PurchaseSuccess` y `PurchaseFailure` forman el proceso de pago; `RutaProtegida` aplica los permisos de cada ruta.
- `LoginForm`, `RegisterForm` y `ContactForm` administran formularios controlados con estado React.
- `AdminDashboard` (solo ADMIN), `SalesDashboard` (ADMIN y VENDEDOR) y `MyOrders` (cualquier usuario con sesión) se muestran según el rol.

El carrito usa funciones puras en `src/utils/cart.js`, lo que facilita probar cantidades, eliminación, descuentos y totales sin depender del navegador.

## Conexión con el backend (tienda-api)

1. Levanta primero la API (`tienda-api`, puerto 9097). Swagger: `http://localhost:9097/swagger-ui.html`.
2. `npm install` y `npm run dev` (puerto 5173). La URL de la API está en `.env.development` (`VITE_API_URL`).
3. Usuarios de prueba (los carga la API al arrancar):

| Correo | Contraseña | Rol |
| --- | --- | --- |
| `admin@levelup.cl` | `admin123` | ADMIN |
| `vendedor@levelup.cl` | `vendedor1` | VENDEDOR |
| `cliente@levelup.cl` | `cliente123` | CLIENTE |

Capa de servicios en `src/servicios/`: `api.js` (instancia de axios e interceptores de token), `auth.js`, `productos.js`, `pedidos.js`, `usuarios.js`, `sesion.js`, `mapeadores.js` y `errores.js`. Las restricciones por rol están en `src/utils/permisos.js`.

## Sesión y restricciones por rol

### Gestión de sesión (`src/servicios/sesion.js` y `api.js`)

- Al iniciar sesión se guardan en `localStorage` el access token, el refresh token y el usuario (nombre, correo, rol). **Nunca la contraseña.**
- Un interceptor de axios agrega `Authorization: Bearer <token>` a cada petición.
- Si la API responde 401 porque venció el access token, el interceptor lo **renueva una sola vez** con `/auth/refresh` y repite la petición (varias peticiones simultáneas comparten la misma renovación).
- **Al recargar la página** la sesión se lee de `localStorage` y se valida con `GET /auth/me`; la pantalla actual se conserva porque es una ruta real (`/ventas`, `/mis-pedidos`, `/admin`…).
- **Cerrar sesión** llama a `POST /auth/logout`, que invalida los tokens en el servidor, y luego borra la sesión local.
- Si la renovación falla (sesión vencida o cuenta eliminada) se cierra la sesión y se pide iniciar sesión otra vez.

### Restricciones de acceso (`src/utils/permisos.js`)

Roles del caso:

- **Administrador**: acceso total al sistema.
- **Vendedor**: puede visualizar la lista de productos y su detalle, y la lista de órdenes y su detalle. Todos los demás accesos **no aparecen** en su vista (ni la tienda, ni el carrito, ni botones para modificar).
- **Cliente**: solo accede a la tienda.

| Vista / acción | ADMIN | VENDEDOR | CLIENTE | Sin sesión |
| --- | :-: | :-: | :-: | :-: |
| Tienda: inicio, catálogo, carrito, contacto… | ✓ | ✗ (no aparece) | ✓ | ✓ |
| Finalizar compra | ✓ | ✗ | ✓ | → login |
| Mis pedidos (`/mis-pedidos`) | ✓ | ✗ | ✓ | → login |
| Panel de productos y órdenes (`/ventas`): lista y detalle | ✓ | ✓ solo lectura | ✗ | ✗ |
| Cambiar estado de una orden / stock de un producto | ✓ | ✗ (no aparece) | ✗ | ✗ |
| Boleta (`/boleta/N`) | ✓ todas | ✓ todas (desde una orden) | solo las suyas | → login |
| Panel de administración (`/admin`): productos y usuarios | ✓ | ✗ | ✗ | ✗ |

- El menú solo muestra los enlaces del rol (`enlacesPorRol`). Al vendedor solo le aparece **Panel vendedor**: sin enlaces de la tienda, sin carrito y sin enlaces en el pie de página. Si escribe otra dirección (por ejemplo `/productos`), `RutaProtegida` lo devuelve a su panel con `<Navigate>`.
- `navigate()` bloquea las vistas restringidas, y **`RutaProtegida`** cubre el acceso directo por URL: muestra "Verificando sesión…", el login o "Acceso restringido" según el caso.
- Los botones y formularios solo se muestran con `puede(user, accion)`: el selector de estado y el formulario de stock existen para el ADMIN, y al vendedor no se le muestran.
- El administrador no puede cambiar su propio rol ni eliminarse a sí mismo; las eliminaciones piden confirmación.
- Estas reglas solo controlan la interfaz: **la seguridad real la aplica la API**, que responde 401/403 aunque se manipule el frontend.

## Evidencias para la presentación

1. Login con cada rol y cómo cambia el menú (Mis pedidos / Ventas / Administración).
2. Recargar la página en `/ventas` o `/admin`: la sesión y la pantalla se mantienen. Los botones atrás y adelante del navegador funcionan.
3. Como CLIENTE, escribir `/admin` en la URL → "Acceso restringido". Una dirección inexistente muestra la página 404.
4. Compra con cupón: carrito → **checkout** con los datos del cliente → **pago exitoso** → **boleta** emitida por la API (detalle, neto, IVA 19 % y total) y el pedido aparece en "Mis pedidos". La boleta se puede imprimir o guardar como PDF.
5. Como VENDEDOR: solo aparece "Panel vendedor"; ver la lista y el detalle de productos y de órdenes (con su boleta), sin ningún botón para modificar. Escribir `/productos` en la URL lo devuelve a su panel.
6. Como ADMIN: cambiar el estado de una orden y el stock. Al cancelar una orden, su boleta aparece **ANULADA**.
7. En la pestaña Red (F12): el header `Authorization: Bearer …` y el refresh automático tras un 401.
8. `npm test` con las 85 pruebas y el resumen de cobertura.
9. Registro: escribir un RUN o correo inválido y ver el mensaje en tiempo real; cambiar la región y ver cómo cambian las comunas.
10. Productos: clic en un producto → detalle con cantidad y productos relacionados. Blog: "Ver caso" abre el detalle. Nosotros: video embebido.
11. Pago fallido: más unidades que el stock → `/compra/fallida` con el motivo → "Reintentar pago" vuelve al checkout con los datos conservados.

## Validación de formularios (`src/utils/validaciones.js`)

Reglas del enunciado, probadas sin navegador y usadas por todos los formularios mediante el hook `useFormulario` y el componente `Campo` (label asociado, `autoComplete`, `maxLength`, `aria-invalid`, mensajes por campo y sugerencias con `datalist`). El error aparece en tiempo real, al escribir o salir del campo.

| Formulario | Reglas |
| --- | --- |
| Inicio de sesión | Correo requerido, máx. 100 y solo @duoc.cl, @profesor.duoc.cl, @gmail.com (y @levelup.cl de la tienda); contraseña requerida de 4 a 10 caracteres |
| Registro / nuevo usuario (admin) | RUN sin puntos ni guion (7 a 9 caracteres, dígito verificador módulo 11); nombre máx. 50; apellidos máx. 100; correo; fecha de nacimiento opcional (no futura); región y comuna dependientes (`src/data/zonas.js`); dirección requerida máx. 300 |
| Contacto | Nombre requerido máx. 100; correo opcional (mismas reglas); comentario requerido máx. 500 con contador |
| Producto (admin) | Nombre requerido máx. 100; descripción opcional máx. 500; precio ≥ 0 con decimales; stock entero ≥ 0; categoría con select |

Nota: la API actual solo guarda nombre, correo, contraseña y rol, por eso los datos extra del perfil (RUN, región, comuna, dirección) se validan en el frontend pero aún no se envían al backend.
