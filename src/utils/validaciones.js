// Reglas de validación del enunciado (Anexo 1). Cada función recibe el valor
// del campo y devuelve un mensaje de error, o '' si el valor es válido.
// Así se pueden probar sin abrir el navegador y usar en todos los formularios.

// Dominios permitidos por el cliente. "levelup.cl" es el dominio de la tienda
// (usuarios de prueba de la API); el enunciado permite agregar reglas propias.
export const DOMINIOS_PERMITIDOS = ['duoc.cl', 'profesor.duoc.cl', 'gmail.com', 'levelup.cl'];

const FORMATO_CORREO = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validarRequerido(valor, mensaje = 'Este campo es obligatorio.') {
  return String(valor ?? '').trim() ? '' : mensaje;
}

export function validarLargoMaximo(valor, max, etiqueta = 'Este campo') {
  return String(valor ?? '').length > max ? `${etiqueta} admite como máximo ${max} caracteres.` : '';
}

// Correo: requerido (salvo opcional), máximo 100 caracteres y solo los dominios permitidos.
export function validarCorreo(valor, { requerido = true } = {}) {
  const correo = String(valor ?? '').trim().toLowerCase();
  if (!correo) return requerido ? 'Ingresa tu correo electrónico.' : '';
  if (correo.length > 100) return 'El correo admite como máximo 100 caracteres.';
  if (!FORMATO_CORREO.test(correo)) return 'Escribe un correo válido, por ejemplo nombre@gmail.com.';
  const dominio = correo.split('@')[1];
  if (!DOMINIOS_PERMITIDOS.includes(dominio)) {
    return 'Solo se permiten correos @duoc.cl, @profesor.duoc.cl, @gmail.com o @levelup.cl.';
  }
  return '';
}

// Contraseña: requerida, entre 4 y 10 caracteres.
export function validarPassword(valor) {
  const texto = String(valor ?? '');
  if (!texto) return 'Ingresa tu contraseña.';
  if (texto.length < 4 || texto.length > 10) return 'La contraseña debe tener entre 4 y 10 caracteres.';
  return '';
}

export function validarConfirmacion(password, confirmacion) {
  if (!confirmacion) return 'Confirma tu contraseña.';
  return password === confirmacion ? '' : 'Las contraseñas no coinciden.';
}

// RUN sin puntos ni guion (ej: 19011022K): 7 a 9 caracteres y dígito verificador correcto (módulo 11).
export function calcularDigitoVerificador(cuerpo) {
  let suma = 0;
  let factor = 2;
  for (let i = cuerpo.length - 1; i >= 0; i -= 1) {
    suma += Number(cuerpo[i]) * factor;
    factor = factor === 7 ? 2 : factor + 1;
  }
  const resto = 11 - (suma % 11);
  if (resto === 11) return '0';
  if (resto === 10) return 'K';
  return String(resto);
}

export function validarRun(valor) {
  const run = String(valor ?? '').trim().toUpperCase();
  if (!run) return 'Ingresa tu RUN.';
  if (!/^\d{6,8}[0-9K]$/.test(run)) return 'El RUN va sin puntos ni guion, de 7 a 9 caracteres. Ej: 19011022K.';
  const cuerpo = run.slice(0, -1);
  return calcularDigitoVerificador(cuerpo) === run.slice(-1) ? '' : 'El RUN no es válido: revisa el dígito verificador.';
}

export function validarNombre(valor, max = 50, etiqueta = 'El nombre') {
  return validarRequerido(valor, `${etiqueta} es obligatorio.`) || validarLargoMaximo(valor, max, etiqueta);
}

export function validarDireccion(valor) {
  return validarRequerido(valor, 'Ingresa tu dirección.') || validarLargoMaximo(valor, 300, 'La dirección');
}

export function validarSeleccion(valor, mensaje) {
  return valor ? '' : mensaje;
}

// Fecha de nacimiento: opcional, pero si se escribe no puede ser futura.
export function validarFechaNacimiento(valor) {
  if (!valor) return '';
  const fecha = new Date(`${valor}T00:00:00`);
  if (Number.isNaN(fecha.getTime())) return 'Fecha no válida.';
  return fecha > new Date() ? 'La fecha de nacimiento no puede ser futura.' : '';
}

export function validarComentario(valor) {
  return validarRequerido(valor, 'Escribe tu comentario.') || validarLargoMaximo(valor, 500, 'El comentario');
}

// Números del mantenedor de productos.
export function validarPrecio(valor) {
  if (valor === '' || valor === null || valor === undefined) return 'Ingresa el precio.';
  const numero = Number(valor);
  if (Number.isNaN(numero)) return 'El precio debe ser un número.';
  return numero < 0 ? 'El precio no puede ser negativo (0 = producto FREE).' : '';
}

export function validarEntero(valor, etiqueta = 'El valor', { requerido = true } = {}) {
  if (valor === '' || valor === null || valor === undefined) return requerido ? `Ingresa ${etiqueta.toLowerCase()}.` : '';
  const numero = Number(valor);
  if (!Number.isInteger(numero)) return `${etiqueta} debe ser un número entero.`;
  return numero < 0 ? `${etiqueta} no puede ser negativo.` : '';
}

// Teléfono chileno de celular: 9 dígitos que empiezan con 9, con o sin +56.
// Se aceptan espacios (se ignoran). Ej: 912345678 o +56 9 1234 5678.
export function normalizarTelefono(valor) {
  return String(valor ?? '').replace(/\s+/g, '');
}

export function validarTelefono(valor) {
  const telefono = normalizarTelefono(valor);
  if (!telefono) return 'Ingresa un teléfono de contacto.';
  return /^(\+?56)?9\d{8}$/.test(telefono) ? '' : 'Escribe un celular válido, por ejemplo +56 9 1234 5678.';
}

export function validarIndicaciones(valor) {
  return validarLargoMaximo(valor, 200, 'Las indicaciones');
}

// Datos de despacho del checkout.
export function validarEnvio(v) {
  return {
    name: validarNombre(v.name, 50, 'El nombre'),
    lastName: validarNombre(v.lastName, 100, 'Los apellidos'),
    email: validarCorreo(v.email),
    phone: validarTelefono(v.phone),
    region: validarSeleccion(v.region, 'Selecciona una región.'),
    comuna: validarSeleccion(v.comuna, 'Selecciona una comuna.'),
    address: validarDireccion(v.address),
    notes: validarIndicaciones(v.notes),
  };
}

export const ENVIO_VACIO = { name: '', lastName: '', email: '', phone: '', region: '', comuna: '', address: '', notes: '' };

// Sugerencias en tiempo real: ayudan a corregir antes de enviar.
export function sugerenciaCorreo(valor) {
  const correo = String(valor ?? '').trim().toLowerCase();
  if (!correo || !correo.includes('@')) return '';
  const [, dominio = ''] = correo.split('@');
  if (!dominio || DOMINIOS_PERMITIDOS.includes(dominio)) return '';
  const parecido = DOMINIOS_PERMITIDOS.find((d) => d.startsWith(dominio) || (dominio.length > 3 && d.includes(dominio.slice(0, 4))));
  return parecido ? `¿Quisiste decir @${parecido}?` : '';
}

// Datos de perfil compartidos por el registro de la tienda y el "nuevo usuario"
// del administrador (el enunciado dice que son lo mismo).
export function validarPerfil(v) {
  return {
    run: validarRun(v.run),
    name: validarNombre(v.name, 50, 'El nombre'),
    lastName: validarNombre(v.lastName, 100, 'Los apellidos'),
    email: validarCorreo(v.email),
    birthDate: validarFechaNacimiento(v.birthDate),
    region: validarSeleccion(v.region, 'Selecciona una región.'),
    comuna: validarSeleccion(v.comuna, 'Selecciona una comuna.'),
    address: validarDireccion(v.address),
  };
}

export const PERFIL_VACIO = { run: '', name: '', lastName: '', email: '', birthDate: '', region: '', comuna: '', address: '' };
