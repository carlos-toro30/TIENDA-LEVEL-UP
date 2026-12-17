import { useState } from 'react';
import { Campo } from './Campo';
import { CamposPerfil } from './CamposPerfil';
import { PERFIL_VACIO, validarCorreo, validarNombre, validarPassword, validarPerfil, validarSeleccion } from '../utils/validaciones';
import { useFormulario } from '../utils/useFormulario';

const ROLES = [
  { valor: 'CLIENTE', texto: 'Cliente' },
  { valor: 'VENDEDOR', texto: 'Vendedor' },
  { valor: 'ADMIN', texto: 'Administrador' },
];

function Acciones({ editando, onCancel }) {
  return <div className="admin-form-actions"><button className="admin-primary" type="submit">{editando ? 'Guardar cambios' : 'Registrar usuario'}</button><button type="button" onClick={onCancel}>Cancelar</button></div>;
}

// Nuevo usuario: mismos datos que el registro de la tienda (RUN, región y comuna, dirección…) más el rol.
function NuevoUsuarioForm({ onSave, onCancel }) {
  const formulario = useFormulario(
    { ...PERFIL_VACIO, password: '', role: 'CLIENTE' },
    (v) => ({ ...validarPerfil(v), password: validarPassword(v.password), role: validarSeleccion(v.role, 'Selecciona un tipo de usuario.') }),
  );
  const { valores, errores, cambiar, salir, enviar } = formulario;
  const guardar = (v) => onSave({ name: `${v.name} ${v.lastName}`.trim(), email: v.email, password: v.password, role: v.role });
  return <form className="admin-form" onSubmit={enviar(guardar)} noValidate>
    <h3>Registrar usuario</h3>
    <CamposPerfil prefijo="admin-user" formulario={formulario} />
    <Campo id="admin-user-password" name="password" tipo="password" label="Contraseña" valor={valores.password} error={errores.password} ayuda="Entre 4 y 10 caracteres." autoComplete="new-password" maxLength={10} requerido alCambiar={cambiar} alSalir={salir} />
    <Campo id="admin-user-role" name="role" tipo="select" label="Tipo de usuario" valor={valores.role} error={errores.role} opciones={ROLES} alCambiar={cambiar} alSalir={salir} />
    <Acciones onCancel={onCancel} />
  </form>;
}

function EditarUsuarioForm({ user, isSelf, onSave, onCancel }) {
  const { valores, errores, cambiar, salir, enviar } = useFormulario(
    user,
    (v) => ({ name: validarNombre(v.name, 100, 'El nombre'), email: validarCorreo(v.email), password: v.password ? validarPassword(v.password) : '' }),
  );
  return <form className="admin-form" onSubmit={enviar(onSave)} noValidate>
    <h3>Editar usuario</h3>
    <Campo id="admin-edit-name" name="name" label="Nombre completo" valor={valores.name} error={errores.name} autoComplete="name" maxLength={100} requerido alCambiar={cambiar} alSalir={salir} />
    <Campo id="admin-edit-email" name="email" tipo="email" label="Correo electrónico" valor={valores.email} error={errores.email} autoComplete="email" maxLength={100} requerido alCambiar={cambiar} alSalir={salir} />
    <Campo id="admin-edit-password" name="password" tipo="password" label="Contraseña" valor={valores.password} error={errores.password} ayuda="Déjala vacía para conservar la actual (4 a 10 caracteres)." autoComplete="new-password" maxLength={10} alCambiar={cambiar} alSalir={salir} />
    <Campo id="admin-edit-role" name="role" tipo="select" label="Tipo de usuario" valor={valores.role} opciones={ROLES} disabled={isSelf} title={isSelf ? 'No puedes cambiar tu propio rol' : undefined} alCambiar={cambiar} alSalir={salir} />
    <Acciones editando onCancel={onCancel} />
  </form>;
}

export function AdminUsers({ users, currentUser, mode, onAdd, onUpdate, onDelete, onModeChange }) {
  const [editingUser, setEditingUser] = useState(null);
  const isSelf = (user) => Boolean(currentUser) && user.email?.toLowerCase() === currentUser.email?.toLowerCase();
  const confirmDelete = (user) => {
    if (window.confirm(`¿Eliminar al usuario «${user.name}» (${user.email})? Esta acción no se puede deshacer.`)) onDelete(user.id);
  };
  if (mode === 'new') return <section className="admin-management"><h2>Nuevo usuario</h2><p>Registra un usuario en el sistema.</p><NuevoUsuarioForm onSave={async (user) => { if (await onAdd(user)) onModeChange('list'); }} onCancel={() => onModeChange('list')} /></section>;
  if (editingUser) return <section className="admin-management"><h2>Editar usuario</h2><p>Modifica la información del usuario seleccionado.</p><EditarUsuarioForm user={editingUser} isSelf={isSelf(editingUser)} onSave={async (user) => { if (await onUpdate(user)) setEditingUser(null); }} onCancel={() => setEditingUser(null)} /></section>;
  return <section className="admin-management"><div className="management-heading"><div><h2>{mode === 'edit' ? 'Editar usuarios' : 'Mostrar usuarios'}</h2><p>{mode === 'edit' ? 'Selecciona un usuario para editarlo.' : 'Usuarios registrados en la tienda.'}</p></div><button className="admin-primary" type="button" onClick={() => onModeChange('new')}>Nuevo usuario</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Nombre</th><th>Correo</th><th>Rol</th><th>{mode === 'edit' ? 'Acciones' : 'Estado'}</th></tr></thead><tbody>{users.map((user) => <tr key={user.id || user.email}><td>{user.name}</td><td>{user.email}</td><td>{user.role}</td><td>{mode === 'edit' ? <><button type="button" onClick={() => setEditingUser({ ...user, password: '' })}>Editar</button>{isSelf(user) ? null : <button type="button" onClick={() => confirmDelete(user)}>Eliminar</button>}</> : <span className="admin-status">Activo</span>}</td></tr>)}</tbody></table></div></section>;
}
