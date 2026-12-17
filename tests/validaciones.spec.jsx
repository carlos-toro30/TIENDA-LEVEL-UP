import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { ContactForm } from '../src/components/ContactForm';
import { LoginForm } from '../src/components/LoginForm';
import { RegisterForm } from '../src/components/RegisterForm';
import {
  calcularDigitoVerificador, sugerenciaCorreo, validarComentario, validarCorreo, validarEntero,
  validarFechaNacimiento, validarPassword, validarPerfil, validarPrecio, validarRun,
} from '../src/utils/validaciones';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('Reglas de validación del enunciado', () => {
  it('acepta solo correos @duoc.cl, @profesor.duoc.cl, @gmail.com (y el de la tienda)', () => {
    expect(validarCorreo('ana@duoc.cl')).toBe('');
    expect(validarCorreo('ana@profesor.duoc.cl')).toBe('');
    expect(validarCorreo('ana@gmail.com')).toBe('');
    expect(validarCorreo('ana@hotmail.com')).toContain('Solo se permiten');
    expect(validarCorreo('sin-arroba')).toContain('correo válido');
  });

  it('el correo es requerido y admite máximo 100 caracteres', () => {
    expect(validarCorreo('')).toContain('correo');
    expect(validarCorreo(`${'a'.repeat(95)}@gmail.com`)).toContain('100');
  });

  it('en contacto el correo es opcional', () => {
    expect(validarCorreo('', { requerido: false })).toBe('');
  });

  it('la contraseña debe tener entre 4 y 10 caracteres', () => {
    expect(validarPassword('')).toContain('contraseña');
    expect(validarPassword('abc')).toContain('entre 4 y 10');
    expect(validarPassword('abcd')).toBe('');
    expect(validarPassword('abcdefghij')).toBe('');
    expect(validarPassword('abcdefghijk')).toContain('entre 4 y 10');
  });

  it('valida el RUN sin puntos ni guion con su dígito verificador', () => {
    expect(calcularDigitoVerificador('19011022')).toBe('2');
    expect(validarRun('190110222')).toBe('');
    expect(validarRun('19011022K')).toContain('dígito verificador'); // el ejemplo del enunciado solo muestra el formato
    expect(validarRun('111111111')).toBe('');
    expect(validarRun('11111111K')).toContain('dígito verificador');
    expect(validarRun('11.111.111-1')).toContain('sin puntos');
    expect(validarRun('')).toContain('RUN');
    expect(validarRun('12345')).toContain('7 a 9');
  });

  it('el comentario es requerido y admite máximo 500 caracteres', () => {
    expect(validarComentario('')).toContain('comentario');
    expect(validarComentario('a'.repeat(501))).toContain('500');
    expect(validarComentario('Hola, tengo una consulta')).toBe('');
  });

  it('el precio admite decimales y 0 (FREE), pero no negativos; el stock es entero', () => {
    expect(validarPrecio('0')).toBe('');
    expect(validarPrecio('19990.5')).toBe('');
    expect(validarPrecio('-1')).toContain('negativo');
    expect(validarPrecio('')).toContain('precio');
    expect(validarEntero('3', 'El stock')).toBe('');
    expect(validarEntero('3.5', 'El stock')).toContain('entero');
    expect(validarEntero('', 'El stock crítico', { requerido: false })).toBe('');
  });

  it('la fecha de nacimiento es opcional y no puede ser futura', () => {
    expect(validarFechaNacimiento('')).toBe('');
    expect(validarFechaNacimiento('1999-05-20')).toBe('');
    expect(validarFechaNacimiento('2999-01-01')).toContain('futura');
  });

  it('el perfil exige región y comuna, y limita nombre y apellidos', () => {
    const errores = validarPerfil({ run: '', name: 'a'.repeat(51), lastName: '', email: '', birthDate: '', region: '', comuna: '', address: '' });
    expect(errores.name).toContain('50');
    expect(errores.lastName).toContain('obligatorio');
    expect(errores.region).toContain('región');
    expect(errores.comuna).toContain('comuna');
  });

  it('sugiere el dominio correcto mientras el usuario escribe', () => {
    expect(sugerenciaCorreo('ana@gma')).toContain('@gmail.com');
    expect(sugerenciaCorreo('ana@gmail.com')).toBe('');
  });
});

describe('Formularios: validación en tiempo real y autocompletado', () => {
  let host;
  let root;
  const render = (element) => act(() => root.render(element));
  const escribir = (selector, value) => {
    const input = host.querySelector(selector);
    const setter = Object.getOwnPropertyDescriptor(input.constructor.prototype, 'value').set;
    act(() => {
      setter.call(input, value);
      input.dispatchEvent(new Event(input.tagName === 'SELECT' ? 'change' : 'input', { bubbles: true }));
    });
  };
  const enviar = () => act(() => host.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));

  beforeEach(() => {
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
  });

  it('muestra el error del correo mientras se escribe, sin enviar el formulario', () => {
    render(<LoginForm onSubmit={() => {}} onNavigate={() => {}} />);
    expect(host.querySelector('.invalid-feedback')).toBeNull();
    escribir('#login-email', 'ana@hotmail.com');
    expect(host.querySelector('#login-email-error').textContent).toContain('Solo se permiten');
    escribir('#login-email', 'ana@gmail.com');
    expect(host.querySelector('#login-email-error')).toBeNull();
  });

  it('no envía el login si la contraseña tiene más de 10 caracteres', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<LoginForm onSubmit={onSubmit} onNavigate={() => {}} />);
    escribir('#login-email', 'ana@gmail.com');
    escribir('#login-password', 'demasiado-larga');
    enviar();
    expect(onSubmit).not.toHaveBeenCalled();
    expect(host.querySelector('#login-password-error').textContent).toContain('entre 4 y 10');
  });

  it('los campos tienen label asociado y atributos de autocompletado', () => {
    render(<LoginForm onSubmit={() => {}} onNavigate={() => {}} />);
    expect(host.querySelector('label[for="login-email"]')).not.toBeNull();
    expect(host.querySelector('#login-email').getAttribute('autocomplete')).toBe('email');
    expect(host.querySelector('#login-password').getAttribute('autocomplete')).toBe('current-password');
    expect(host.querySelector('#login-email').getAttribute('maxlength')).toBe('100');
  });

  it('al cambiar la región se actualizan las comunas disponibles', () => {
    render(<RegisterForm onSubmit={() => {}} onNavigate={() => {}} />);
    const comunasInicial = host.querySelectorAll('#register-comuna option').length;
    expect(comunasInicial).toBe(1);
    escribir('#register-region', '1000');
    const comunasRm = host.querySelectorAll('#register-comuna option').length;
    expect(comunasRm).toBeGreaterThan(10);
    escribir('#register-comuna', '1001');
    escribir('#register-region', '2000');
    expect(host.querySelector('#register-comuna').value).toBe('');
  });

  it('el registro rechaza un RUN con dígito verificador incorrecto', () => {
    render(<RegisterForm onSubmit={() => {}} onNavigate={() => {}} />);
    escribir('#register-run', '11111111K');
    expect(host.querySelector('#register-run-error').textContent).toContain('dígito verificador');
  });

  it('el contacto exige nombre y comentario, y deja el correo opcional', () => {
    const onSubmit = jasmine.createSpy('onSubmit');
    render(<ContactForm onSubmit={onSubmit} />);
    enviar();
    expect(host.querySelectorAll('.invalid-feedback').length).toBe(2);
    escribir('#contact-name', 'Ana Pérez');
    escribir('#contact-message', 'Quiero consultar por el stock de una consola.');
    enviar();
    expect(onSubmit).toHaveBeenCalledWith({ name: 'Ana Pérez', email: '', message: 'Quiero consultar por el stock de una consola.' });
    expect(host.querySelector('[role="status"]').textContent).toContain('Mensaje enviado');
  });

  it('el contacto muestra el contador del comentario (máx. 500)', () => {
    render(<ContactForm onSubmit={() => {}} />);
    escribir('#contact-message', 'Hola');
    expect(host.textContent).toContain('4/500');
    expect(host.querySelector('#contact-message').getAttribute('maxlength')).toBe('500');
  });
});
