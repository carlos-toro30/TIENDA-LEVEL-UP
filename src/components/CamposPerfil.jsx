import { Campo } from './Campo';
import { comunas, regiones } from '../data/zonas';

// Campos de perfil (RUN, nombre, apellidos, correo, fecha, región/comuna y
// dirección). Los usa el registro de la tienda y el "nuevo usuario" del
// administrador. Al cambiar la región se reinicia y filtra la lista de comunas.
export function CamposPerfil({ prefijo, formulario }) {
  const { valores, errores, cambiar, salir, setValores } = formulario;
  const comunasDeLaRegion = comunas.filter((c) => String(c.id_region) === String(valores.region));
  const comunDe = (valor, mensaje) => [{ valor: '', texto: mensaje }, ...valor];

  const cambiarRegion = (evento) => {
    cambiar(evento);
    setValores((actual) => ({ ...actual, comuna: '' }));
  };

  return (
    <>
      <Campo id={`${prefijo}-run`} name="run" label="RUN" valor={valores.run} error={errores.run} requerido
        ayuda="Sin puntos ni guion. Ej: 19011022K" autoComplete="off" maxLength={9} alCambiar={cambiar} alSalir={salir} />
      <Campo id={`${prefijo}-name`} name="name" label="Nombre" valor={valores.name} error={errores.name} requerido
        autoComplete="given-name" maxLength={50} alCambiar={cambiar} alSalir={salir} />
      <Campo id={`${prefijo}-lastname`} name="lastName" label="Apellidos" valor={valores.lastName} error={errores.lastName} requerido
        autoComplete="family-name" maxLength={100} alCambiar={cambiar} alSalir={salir} />
      <Campo id={`${prefijo}-email`} name="email" tipo="email" label="Correo electrónico" valor={valores.email} error={errores.email} requerido
        ayuda="Solo @duoc.cl, @profesor.duoc.cl, @gmail.com o @levelup.cl" autoComplete="email" maxLength={100}
        sugerencias={['@gmail.com', '@duoc.cl', '@profesor.duoc.cl'].map((d) => `${(valores.email || '').split('@')[0]}${d}`).filter((s) => !s.startsWith('@'))}
        alCambiar={cambiar} alSalir={salir} />
      <Campo id={`${prefijo}-birth`} name="birthDate" tipo="date" label="Fecha de nacimiento (opcional)" valor={valores.birthDate} error={errores.birthDate}
        autoComplete="bday" alCambiar={cambiar} alSalir={salir} />
      <div className="row g-3">
        <div className="col-12 col-md-6">
          <Campo id={`${prefijo}-region`} name="region" tipo="select" label="Región" valor={valores.region} error={errores.region} requerido
            autoComplete="address-level1" opciones={comunDe(regiones.map((r) => ({ valor: String(r.id), texto: r.nombre })), '-- Seleccione la región --')}
            alCambiar={cambiarRegion} alSalir={salir} />
        </div>
        <div className="col-12 col-md-6">
          <Campo id={`${prefijo}-comuna`} name="comuna" tipo="select" label="Comuna" valor={valores.comuna} error={errores.comuna} requerido
            autoComplete="address-level2" disabled={!valores.region}
            opciones={comunDe(comunasDeLaRegion.map((c) => ({ valor: String(c.id), texto: c.nombre })), '-- Seleccione la comuna --')}
            alCambiar={cambiar} alSalir={salir} />
        </div>
      </div>
      <Campo id={`${prefijo}-address`} name="address" label="Dirección" valor={valores.address} error={errores.address} requerido
        autoComplete="street-address" maxLength={300} alCambiar={cambiar} alSalir={salir} />
    </>
  );
}
