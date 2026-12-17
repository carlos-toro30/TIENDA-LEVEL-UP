import { useEffect, useMemo, useState } from 'react';
import { Route, Routes, useLocation, useNavigate } from 'react-router-dom';
import { AdminDashboard } from './components/AdminDashboard';
import { CartView } from './components/CartView';
import { CatalogStatus } from './components/CatalogStatus';
import { Checkout, datosInicialesEnvio } from './components/Checkout';
import { ContactForm } from './components/ContactForm';
import { Footer } from './components/Footer';
import { LoginForm } from './components/LoginForm';
import { MyOrders } from './components/MyOrders';
import { Receipt } from './components/Receipt';
import { Navbar } from './components/Navbar';
import { ProductGrid } from './components/ProductGrid';
import { RegisterForm } from './components/RegisterForm';
import { SalesDashboard } from './components/SalesDashboard';
import { ProductDetail } from './components/ProductDetail';
import { PurchaseFailure, PurchaseSuccess } from './components/PurchaseResult';
import { RutaProtegida } from './components/RutaProtegida';
import { RUTAS, rutaDe, vistaDeRuta } from './rutas';
import { VideoEmbed } from './components/VideoEmbed';
import { BLOGS } from './data/blogs';
import {
  COUPON_CODE,
  addToCart,
  formatPrice,
  getCartCount,
  readStorage,
  removeFromCart,
} from './utils/cart';
import { esVendedor, esVistaRestringida, motivoDeNegacion, puede, tienePermiso, vistaDeInicio } from './utils/permisos';
import { EVENTO_SESION_EXPIRADA } from './servicios/api';
import { obtenerBoleta } from './servicios/boletas';
import { cerrarSesionEnServidor, iniciarSesion, obtenerPerfil, registrarUsuario } from './servicios/auth';
import { mensajeDeError } from './servicios/errores';
import { cambiarEstadoPedido, enviarPedido, listarMisPedidos, listarPedidos, obtenerPedido } from './servicios/pedidos';
import { actualizarProducto, actualizarStock, crearProducto, eliminarProducto, listarProductos } from './servicios/productos';
import { borrarSesion, guardarSesion, leerSesion } from './servicios/sesion';
import { actualizarUsuario, crearUsuario, eliminarUsuario, listarUsuarios } from './servicios/usuarios';

function HomePage({ products, status, onNavigate, onAdd, onOpen }) {
  return (
    <>
      <section className="hero-section">
        <div className="container">
          <div className="row align-items-center g-5">
            <div className="col-12 col-lg-7">
              <p className="eyebrow">Tu próxima partida comienza aquí</p>
              <h1>Equipa tu <span>universo gamer.</span></h1>
              <p className="hero-copy">Consolas, periféricos y componentes seleccionados para que cada partida se sienta como un nuevo nivel.</p>
              <div className="d-flex flex-wrap gap-3">
                <button className="btn btn-success btn-lg" type="button" onClick={() => onNavigate('catalog')}>Explorar productos</button>
                <button className="btn btn-outline-light btn-lg" type="button" onClick={() => onNavigate('about')}>Conócenos</button>
              </div>
              <div className="hero-stats row g-3 mt-4">
                <div className="col-4"><strong>12+</strong><span>productos</span></div>
                <div className="col-4"><strong>24h</strong><span>despacho</span></div>
                <div className="col-4"><strong>100%</strong><span>gamer</span></div>
              </div>
            </div>
            <div className="col-12 col-lg-5">
              <div className="hero-art" aria-label="Ilustración de setup gamer" role="img">
                <span className="hero-art-glow" />
                <span className="hero-console" aria-hidden="true">🎮</span>
                <span className="hero-art-label">LEVEL UP</span>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="container page-section">
        <CatalogStatus loading={status.loading} error={status.error} onRetry={status.retry}>
          <ProductGrid products={products.slice(0, 4)} onAdd={onAdd} onOpen={onOpen} />
        </CatalogStatus>
        <div className="text-center mt-5">
          <button className="btn btn-outline-success" type="button" onClick={() => onNavigate('catalog')}>Ver catálogo completo →</button>
        </div>
      </section>
    </>
  );
}

function AboutPage() {
  return (
    <section className="container page-section narrow-content" aria-labelledby="about-title">
      <p className="eyebrow">Quiénes somos</p>
      <h2 id="about-title">Tecnología para jugar mejor</h2>
      <p className="lead text-secondary">Level-Up Gamer nace para reunir en un solo lugar hardware, accesorios y cultura gamer. Buscamos que cada persona pueda construir un setup que se adapte a su estilo y presupuesto.</p>
      <div className="row g-4 mt-2">
        <div className="col-12 col-md-4"><div className="info-card"><span className="info-icon">⚡</span><h3 className="h5">Curaduría</h3><p className="text-secondary mb-0">Seleccionamos productos con foco en rendimiento y experiencia.</p></div></div>
        <div className="col-12 col-md-4"><div className="info-card"><span className="info-icon">🛡️</span><h3 className="h5">Confianza</h3><p className="text-secondary mb-0">Información clara y soporte para decidir con seguridad.</p></div></div>
        <div className="col-12 col-md-4"><div className="info-card"><span className="info-icon">🚀</span><h3 className="h5">Comunidad</h3><p className="text-secondary mb-0">Compartimos novedades para que siempre estés actualizado.</p></div></div>
      </div>
      <div className="mt-5">
        <h3 className="h4 mb-3">Conoce Level-Up Gamer</h3>
        <VideoEmbed />
      </div>
    </section>
  );
}

function BlogPage({ onOpenBlog }) {
  return (
    <section className="container page-section" aria-labelledby="blog-title">
      <p className="eyebrow">Noticias y consejos</p>
      <h2 id="blog-title">Blog gamer</h2>
      <div className="row row-cols-1 row-cols-md-3 g-4 mt-2">
        {BLOGS.map((article) => (
          <article className="col" key={article.id}>
            <div className="info-card h-100 d-flex flex-column">
              <span className="info-icon" role="img" aria-label="Imagen del artículo">{article.icon}</span>
              <span className="article-tag">{article.tag}</span>
              <h3 className="h5 mt-3">{article.title}</h3>
              <p className="text-secondary flex-grow-1">{article.text}</p>
              <a className="text-button text-start" href={rutaDe('blogdetalle', article.id)} onClick={(event) => { event.preventDefault(); onOpenBlog(article.id); }}>Ver caso →</a>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}

function BlogDetailPage({ blogId, onNavigate, onOpenBlog }) {
  const article = BLOGS.find((item) => item.id === blogId);
  if (!article) {
    return <section className="container page-section"><div className="empty-state text-center" role="alert">No encontramos ese artículo. <button type="button" className="text-button" onClick={() => onNavigate('blog')}>Volver al blog</button></div></section>;
  }
  const otros = BLOGS.filter((item) => item.id !== article.id);
  return (
    <article className="container page-section narrow-content" aria-labelledby="blog-detail-title">
      <button type="button" className="text-button mb-3" onClick={() => onNavigate('blog')}>← Volver al blog</button>
      <div className="hero-art blog-art" role="img" aria-label={`Ilustración: ${article.title}`}><span className="hero-console" aria-hidden="true">{article.icon}</span></div>
      <span className="article-tag mt-4 d-inline-block">{article.tag}</span>
      <h2 id="blog-detail-title" className="mt-2">{article.title}</h2>
      {article.body.map((paragraph) => <p key={paragraph} className="lead-sm text-secondary">{paragraph}</p>)}
      <h3 className="h5 mt-5">Otros artículos</h3>
      <ul>
        {otros.map((item) => <li key={item.id}><a href={rutaDe('blogdetalle', item.id)} onClick={(event) => { event.preventDefault(); onOpenBlog(item.id); }}>{item.title}</a></li>)}
      </ul>
    </article>
  );
}

function NotFoundPage({ onNavigate }) {
  return (
    <section className="container page-section">
      <div className="empty-state text-center" role="alert">
        <h2 className="h4">Página no encontrada (404)</h2>
        <p>La dirección que escribiste no existe en Level-Up Gamer.</p>
        <button className="btn btn-success" type="button" onClick={() => onNavigate('home')}>Ir al inicio</button>
      </div>
    </section>
  );
}

export function App() {
  // Navegación con React Router: la vista y su id (producto, blog, boleta,
  // compra) salen de la URL actual. Ej: /boleta/15 → { view: 'boleta', id: 15 }.
  const location = useLocation();
  const irA = useNavigate();
  const { view, id: routeId } = vistaDeRuta(location.pathname);
  const go = (vista, id, opciones) => irA(rutaDe(vista, id), opciones);
  const receiptNumber = view === 'boleta' ? routeId : null;
  const detailId = view === 'producto' || view === 'blogdetalle' ? routeId : null;
  const [receipt, setReceipt] = useState({ data: null, loading: false, error: null, attempt: 0 });
  // A qué pantalla vuelve el botón "Volver" de la boleta.
  const [receiptBack, setReceiptBack] = useState('pedidos');
  const [catalogProducts, setCatalogProducts] = useState([]);
  const [catalogLoading, setCatalogLoading] = useState(true);
  const [catalogError, setCatalogError] = useState(null);
  const [catalogAttempt, setCatalogAttempt] = useState(0);
  const [cart, setCart] = useState(() => readStorage('carrito-react', []));
  const [discountRate, setDiscountRate] = useState(() => readStorage('descuento-react', 0));
  // La sesión (tokens + usuario) vive en localStorage vía servicios/sesion.js:
  // al recargar la página se recupera desde ahí y se valida contra la API.
  const [user, setUser] = useState(() => leerSesion()?.usuario ?? null);
  const [verifyingSession, setVerifyingSession] = useState(() => Boolean(leerSesion()));
  const [notice, setNotice] = useState(null);
  const [checkingOut, setCheckingOut] = useState(false);
  // Checkout: datos de despacho escritos (se conservan si el pago falla) y el
  // resultado de la última compra (pedido confirmado o motivo del rechazo).
  const [shippingDraft, setShippingDraft] = useState(null);
  const [purchase, setPurchase] = useState({ order: null, error: null, loading: false, checkedId: null });
  const [adminUsers, setAdminUsers] = useState([]);
  // Pedidos: los propios ("Mis pedidos") y todos (panel de ventas).
  const [orders, setOrders] = useState({ list: [], loading: false, error: null, attempt: 0 });

  const showError = (error) => setNotice({ type: 'danger', text: mensajeDeError(error) });

  // Versiones anteriores guardaban contraseñas y usuarios en claro en el
  // navegador. Se eliminan: ahora todo eso vive (cifrado) en la API.
  useEffect(() => {
    ['usuario-react', 'usuarios-react', 'productos-react'].forEach((key) => localStorage.removeItem(key));
  }, []);

  // Catálogo desde la API. Se repite al pulsar "Reintentar" o tras una compra
  // (para ver el stock actualizado).
  useEffect(() => {
    let ignore = false;
    setCatalogLoading(true);
    setCatalogError(null);
    listarProductos()
      .then((data) => { if (!ignore) setCatalogProducts(data); })
      .catch((error) => { if (!ignore) setCatalogError(mensajeDeError(error)); })
      .finally(() => { if (!ignore) setCatalogLoading(false); });
    return () => { ignore = true; };
  }, [catalogAttempt]);

  // Al abrir la app con una sesión guardada, se pregunta a la API quién es.
  // Si el token venció, el interceptor de axios lo renueva solo; si ya no se
  // puede renovar, la sesión se cierra. Si solo falló la red, se conserva.
  useEffect(() => {
    if (!leerSesion()) return undefined;
    let ignore = false;
    obtenerPerfil()
      .then((profile) => {
        if (ignore) return;
        const session = leerSesion();
        if (session) guardarSesion({ ...session, usuario: profile });
        setUser(profile);
      })
      .catch((error) => {
        if (ignore || !error.response) return;
        borrarSesion();
        setUser(null);
      })
      .finally(() => { if (!ignore) setVerifyingSession(false); });
    return () => { ignore = true; };
  }, []);

  // Cuando la API rechaza la renovación (token vencido, cuenta eliminada…).
  useEffect(() => {
    const onExpired = () => {
      setUser(null);
      setAdminUsers([]);
      setOrders({ list: [], loading: false, error: null, attempt: 0 });
      go('login');
      setNotice({ type: 'warning', text: 'Tu sesión expiró. Inicia sesión nuevamente.' });
    };
    window.addEventListener(EVENTO_SESION_EXPIRADA, onExpired);
    return () => window.removeEventListener(EVENTO_SESION_EXPIRADA, onExpired);
  }, []);

  // El panel de administración carga la lista de usuarios desde la API.
  const isAdmin = user?.role === 'ADMIN';
  useEffect(() => {
    if (!isAdmin || view !== 'admin' || verifyingSession) return undefined;
    let ignore = false;
    listarUsuarios()
      .then((data) => { if (!ignore) setAdminUsers(data); })
      .catch((error) => { if (!ignore) showError(error); });
    return () => { ignore = true; };
  }, [isAdmin, view, verifyingSession]);

  // Pedidos: "Mis pedidos" pide solo los del usuario; el panel de ventas
  // (ADMIN/VENDEDOR) pide todos. Si el rol no corresponde no se llama a la API.
  const ordersView = view === 'pedidos' || view === 'ventas' ? view : null;
  const canLoadOrders = Boolean(ordersView) && !verifyingSession && tienePermiso(user, ordersView);
  useEffect(() => {
    if (!canLoadOrders) return undefined;
    let ignore = false;
    setOrders((current) => ({ ...current, loading: true, error: null }));
    (ordersView === 'ventas' ? listarPedidos() : listarMisPedidos())
      .then((list) => { if (!ignore) setOrders((current) => ({ ...current, list, loading: false })); })
      .catch((error) => { if (!ignore) setOrders((current) => ({ ...current, loading: false, error: mensajeDeError(error) })); });
    return () => { ignore = true; };
  }, [canLoadOrders, ordersView, orders.attempt, user?.email]);

  // Boleta: se pide a la API al abrir #boleta/N (también al recargar la página).
  const canLoadReceipt = view === 'boleta' && Boolean(receiptNumber) && !verifyingSession && Boolean(user);
  useEffect(() => {
    if (!canLoadReceipt) return undefined;
    let ignore = false;
    setReceipt((current) => ({ ...current, data: null, loading: true, error: null }));
    obtenerBoleta(receiptNumber)
      .then((data) => { if (!ignore) setReceipt((current) => ({ ...current, data, loading: false })); })
      .catch((error) => { if (!ignore) setReceipt((current) => ({ ...current, loading: false, error: mensajeDeError(error) })); });
    return () => { ignore = true; };
  }, [canLoadReceipt, receiptNumber, receipt.attempt]);

  const openReceipt = (number, back = view) => {
    if (!number) return;
    setReceiptBack(back === 'boleta' ? 'pedidos' : back);
    navigate('boleta', number);
  };

  // Pantalla "pago exitoso" abierta directamente o tras recargar la página:
  // se busca el pedido entre los del cliente.
  const needsPurchase = view === 'compra-exitosa' && Boolean(routeId) && purchase.checkedId !== routeId
    && !verifyingSession && tienePermiso(user, 'compra-exitosa');
  useEffect(() => {
    if (!needsPurchase) return undefined;
    let ignore = false;
    setPurchase((current) => ({ ...current, loading: true }));
    listarMisPedidos()
      .then((list) => { if (!ignore) setPurchase({ order: list.find((o) => o.id === routeId) ?? null, error: null, loading: false, checkedId: routeId }); })
      .catch((error) => { if (!ignore) setPurchase({ order: null, error: mensajeDeError(error), loading: false, checkedId: routeId }); });
    return () => { ignore = true; };
  }, [needsPurchase, routeId]);

  const reloadOrders = () => setOrders((current) => ({ ...current, attempt: current.attempt + 1 }));

  useEffect(() => {
    localStorage.setItem('carrito-react', JSON.stringify(cart));
  }, [cart]);

  useEffect(() => {
    localStorage.setItem('descuento-react', JSON.stringify(discountRate));
  }, [discountRate]);

  const cartCount = useMemo(() => getCartCount(cart), [cart]);

  // Navegación con control de acceso. `navigate('boleta', 15)` lleva a
  // /boleta/15 con React Router. Las vistas restringidas solo se abren si el
  // rol lo permite; sin sesión se abre la ruta y RutaProtegida muestra el login
  // (al iniciar sesión el usuario se queda donde iba, por ejemplo el checkout).
  const navigate = (next, id) => {
    if (!tienePermiso(user, next) && !(!user && esVistaRestringida(next))) {
      setNotice({ type: 'warning', text: motivoDeNegacion(user) });
      go(user ? vistaDeInicio(user) : 'login');
      return;
    }
    go(next, id);
  };

  const addProduct = (product, quantity = 1) => {
    setCart((current) => addToCart(current, product, quantity));
    setNotice({ type: 'success', text: `${product.name} fue agregado al carrito.` });
  };

  const openProduct = (id) => navigate('producto', id);

  const openBlog = (id) => navigate('blogdetalle', id);

  const removeProduct = (productId) => {
    setCart((current) => removeFromCart(current, productId));
    setNotice({ type: 'info', text: 'Producto eliminado del carrito.' });
  };

  const applyCoupon = (rate) => {
    setDiscountRate(rate);
    setNotice({ type: 'success', text: 'Cupón aplicado correctamente.' });
  };

  const startSession = (session, text) => {
    guardarSesion(session);
    setUser(session.usuario);
    // Si inició sesión desde una ruta protegida que su rol puede ver (por
    // ejemplo /checkout), se queda ahí; si no, va a su pantalla de inicio.
    if (!(esVistaRestringida(view) && tienePermiso(session.usuario, view))) go(vistaDeInicio(session.usuario));
    setNotice({ type: 'success', text });
  };

  const login = async ({ email, password }) => {
    try {
      const session = await iniciarSesion({ email, password });
      const bienvenida = { ADMIN: 'Bienvenido al panel administrativo.', VENDEDOR: 'Bienvenido al panel del vendedor.' };
      startSession(session, bienvenida[session.usuario.role] ?? 'Inicio de sesión exitoso.');
    } catch (error) {
      showError(error);
    }
  };

  const register = async ({ name, lastName, email, password }) => {
    try {
      // La API guarda un solo nombre: se envían nombre y apellidos juntos.
      const session = await registrarUsuario({ name: `${name} ${lastName ?? ''}`.trim(), email, password });
      startSession(session, 'Cuenta creada correctamente.');
    } catch (error) {
      showError(error);
    }
  };

  // Cerrar sesión: primero se avisa a la API (invalida los tokens en el
  // servidor) y luego se borra la sesión del navegador. Si la API no responde,
  // la sesión local se borra igual.
  const logout = async () => {
    try {
      await cerrarSesionEnServidor();
    } catch {
      // Sin conexión o token ya vencido: no impide cerrar la sesión local.
    }
    borrarSesion();
    setUser(null);
    setAdminUsers([]);
    setOrders({ list: [], loading: false, error: null, attempt: 0 });
    setReceipt({ data: null, loading: false, error: null, attempt: 0 });
    setPurchase({ order: null, error: null, loading: false, checkedId: null });
    setShippingDraft(null);
    go('home');
    setNotice({ type: 'info', text: 'Sesión cerrada.' });
  };

  // Paso 1 → 2: del carrito al checkout. Sin sesión, la ruta /checkout
  // muestra el login y, al entrar, el cliente sigue con su compra.
  const goToCheckout = () => {
    if (!cart.length) {
      setNotice({ type: 'warning', text: 'Agrega productos antes de procesar la compra.' });
      return;
    }
    if (!user) setNotice({ type: 'warning', text: 'Inicia sesión para finalizar tu compra.' });
    navigate('checkout');
  };

  // Paso 2 → 3: pagar. La API crea el pedido, descuenta stock, guarda los
  // datos de despacho y emite la boleta. Si responde con error (sin stock,
  // datos inválidos, sin conexión) se muestra la pantalla de pago fallido y el
  // carrito y los datos escritos se conservan para reintentar.
  const pay = async (valores, envio) => {
    if (!puede(user, 'tienda:comprar')) {
      setNotice({ type: 'warning', text: motivoDeNegacion(user) });
      return;
    }
    setShippingDraft(valores);
    setCheckingOut(true);
    try {
      const order = await enviarPedido(cart, discountRate ? COUPON_CODE : null, envio);
      setCart([]);
      setDiscountRate(0);
      setShippingDraft(null);
      setPurchase({ order, error: null, loading: false, checkedId: order.id });
      setNotice(null);
      reloadOrders();
      setCatalogAttempt((n) => n + 1); // refresca el stock
      go('compra-exitosa', order.id);
    } catch (error) {
      // 401 = la sesión venció y no se pudo renovar: App ya muestra el login.
      if (error.response?.status === 401) return;
      setPurchase({ order: null, error: mensajeDeError(error), loading: false, checkedId: null });
      go('compra-fallida');
    } finally {
      setCheckingOut(false);
    }
  };

  const addAdminProduct = async (product) => {
    try {
      const created = await crearProducto(product);
      setCatalogProducts((current) => [...current, created]);
      setNotice({ type: 'success', text: 'Producto creado correctamente.' });
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  };

  const updateAdminProduct = async (product) => {
    try {
      const updated = await actualizarProducto(product.id, product);
      setCatalogProducts((current) => current.map((item) => item.id === updated.id ? updated : item));
      setNotice({ type: 'success', text: 'Producto actualizado correctamente.' });
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  };

  const deleteAdminProduct = async (productId) => {
    try {
      await eliminarProducto(productId);
      setCatalogProducts((current) => current.filter((item) => item.id !== productId));
      setNotice({ type: 'success', text: 'Producto eliminado correctamente.' });
    } catch (error) {
      showError(error);
    }
  };

  const changeOrderStatus = async (orderId, status) => {
    try {
      const updated = await cambiarEstadoPedido(orderId, status);
      setOrders((current) => ({ ...current, list: current.list.map((item) => item.id === updated.id ? updated : item) }));
      setNotice({ type: 'success', text: `Pedido N° ${updated.id} actualizado.` });
      // Si se canceló, el stock volvió al catálogo.
      if (status === 'CANCELADO') setCatalogAttempt((n) => n + 1);
    } catch (error) {
      showError(error);
    }
  };

  const updateStock = async (productId, stock) => {
    try {
      const updated = await actualizarStock(productId, stock);
      setCatalogProducts((current) => current.map((item) => item.id === updated.id ? updated : item));
      setNotice({ type: 'success', text: `Stock de ${updated.name} actualizado a ${updated.stock}.` });
    } catch (error) {
      showError(error);
    }
  };

  const addAdminUser = async (newUser) => {
    try {
      const created = await crearUsuario(newUser);
      setAdminUsers((current) => [...current, created]);
      setNotice({ type: 'success', text: 'Usuario creado correctamente.' });
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  };

  const updateAdminUser = async (updatedUser) => {
    try {
      const updated = await actualizarUsuario(updatedUser.id, updatedUser);
      setAdminUsers((current) => current.map((item) => item.id === updated.id ? updated : item));
      setNotice({ type: 'success', text: 'Usuario actualizado correctamente.' });
      return true;
    } catch (error) {
      showError(error);
      return false;
    }
  };

  const deleteAdminUser = async (userId) => {
    try {
      await eliminarUsuario(userId);
      setAdminUsers((current) => current.filter((item) => item.id !== userId));
      setNotice({ type: 'success', text: 'Usuario eliminado correctamente.' });
    } catch (error) {
      showError(error);
    }
  };

  const catalogStatus = { loading: catalogLoading, error: catalogError, retry: () => setCatalogAttempt((n) => n + 1) };

  // Cada <Route> va envuelta en RutaProtegida, que aplica los permisos por rol.
  const proteger = (vista, elemento) => (
    <RutaProtegida vista={vista} user={user} verificando={verifyingSession} onLogin={login} onNavigate={navigate}>
      {elemento}
    </RutaProtegida>
  );
  const pagina = (contenido) => <section className="container page-section">{contenido}</section>;
  const productoActual = catalogProducts.find((p) => p.id === detailId);
  const ordenExitosa = purchase.order && purchase.order.id === routeId ? purchase.order : null;

  const rutas = (
    <Routes>
      <Route path={RUTAS.home} element={proteger('home', <HomePage products={catalogProducts} status={catalogStatus} onNavigate={navigate} onAdd={addProduct} onOpen={openProduct} />)} />
      <Route path={RUTAS.catalog} element={proteger('catalog', pagina(<CatalogStatus loading={catalogLoading} error={catalogError} onRetry={catalogStatus.retry}><ProductGrid products={catalogProducts} onAdd={addProduct} onOpen={openProduct} /></CatalogStatus>))} />
      <Route path={RUTAS.producto} element={proteger('producto', pagina(<CatalogStatus loading={catalogLoading} error={catalogError} onRetry={catalogStatus.retry}>{productoActual ? <ProductDetail product={productoActual} products={catalogProducts} onAdd={addProduct} onNavigate={navigate} onOpen={openProduct} /> : <div className="empty-state text-center" role="alert">No encontramos ese producto. <button type="button" className="text-button" onClick={() => navigate('catalog')}>Ver catálogo</button></div>}</CatalogStatus>))} />
      <Route path={RUTAS.cart} element={proteger('cart', pagina(<CartView items={cart} discountRate={discountRate} processing={checkingOut} onRemove={removeProduct} onApplyCoupon={applyCoupon} onCheckout={goToCheckout} onNavigate={navigate} />))} />
      <Route path={RUTAS.checkout} element={proteger('checkout', pagina(<Checkout key={user?.email ?? 'anonimo'} user={user} items={cart} discountRate={discountRate} processing={checkingOut} initialValues={datosInicialesEnvio(user, shippingDraft)} onPay={pay} onNavigate={navigate} />))} />
      <Route path={RUTAS['compra-exitosa']} element={proteger('compra-exitosa', pagina(<PurchaseSuccess order={ordenExitosa} loading={!ordenExitosa && purchase.checkedId !== routeId} onViewReceipt={(number) => openReceipt(number, 'pedidos')} onNavigate={navigate} />))} />
      <Route path={RUTAS['compra-fallida']} element={proteger('compra-fallida', pagina(<PurchaseFailure reason={purchase.error} onRetry={() => navigate('checkout')} onNavigate={navigate} />))} />
      <Route path={RUTAS.login} element={proteger('login', pagina(<LoginForm onSubmit={login} onNavigate={navigate} />))} />
      <Route path={RUTAS.register} element={proteger('register', pagina(<RegisterForm onSubmit={register} onNavigate={navigate} />))} />
      <Route path={RUTAS.contact} element={proteger('contact', pagina(<ContactForm onSubmit={() => setNotice({ type: 'success', text: 'Mensaje recibido correctamente.' })} />))} />
      <Route path={RUTAS.about} element={proteger('about', <AboutPage />)} />
      <Route path={RUTAS.blog} element={proteger('blog', <BlogPage onOpenBlog={openBlog} />)} />
      <Route path={RUTAS.blogdetalle} element={proteger('blogdetalle', <BlogDetailPage blogId={detailId} onNavigate={navigate} onOpenBlog={openBlog} />)} />
      <Route path={RUTAS.pedidos} element={proteger('pedidos', pagina(<MyOrders orders={orders.list} loading={orders.loading} error={orders.error} onRetry={reloadOrders} onNavigate={navigate} onViewReceipt={(number) => openReceipt(number, 'pedidos')} />))} />
      <Route path={RUTAS.ventas} element={proteger('ventas', pagina(<SalesDashboard user={user} orders={orders.list} products={catalogProducts} loading={orders.loading} error={orders.error} onRetry={() => { reloadOrders(); setCatalogAttempt((n) => n + 1); }} onChangeStatus={changeOrderStatus} onUpdateStock={updateStock} onViewReceipt={(number) => openReceipt(number, 'ventas')} onLoadOrderDetail={obtenerPedido} />))} />
      <Route path={RUTAS.boleta} element={proteger('boleta', pagina(<Receipt receipt={receipt.data} loading={receipt.loading} error={receipt.error} onRetry={() => setReceipt((current) => ({ ...current, attempt: current.attempt + 1 }))} onBack={() => navigate(receiptBack)} backLabel={receiptBack === 'ventas' ? 'Volver a las órdenes' : 'Volver a mis pedidos'} />))} />
      {/* Solo ADMIN. Aunque alguien llegue aquí, la API rechaza (403) cualquier operación sin el rol. */}
      <Route path={RUTAS.admin} element={proteger('admin', <AdminDashboard products={catalogProducts} users={adminUsers} currentUser={user} onNavigate={navigate} onLogout={logout} onAddProduct={addAdminProduct} onUpdateProduct={updateAdminProduct} onDeleteProduct={deleteAdminProduct} onAddUser={addAdminUser} onUpdateUser={updateAdminUser} onDeleteUser={deleteAdminUser} />)} />
      <Route path="*" element={proteger('notfound', <NotFoundPage onNavigate={navigate} />)} />
    </Routes>
  );

  return (
    <div className="app-shell">
      <Navbar cartCount={cartCount} user={user} onNavigate={navigate} onLogout={logout} />
      {notice ? (
        <div className="container notice-container">
          <div className={`alert alert-${notice.type} alert-dismissible fade show`} role="alert">
            {notice.text}
            <button type="button" className="btn-close" aria-label="Cerrar aviso" onClick={() => setNotice(null)} />
          </div>
        </div>
      ) : null}
      <main>{rutas}</main>
      <Footer onNavigate={navigate} showLinks={!esVendedor(user)} />
    </div>
  );
}
