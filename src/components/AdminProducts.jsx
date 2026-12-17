import { useState } from 'react';
import { Campo } from './Campo';
import { validarEntero, validarLargoMaximo, validarNombre, validarPrecio, validarSeleccion } from '../utils/validaciones';
import { useFormulario } from '../utils/useFormulario';

const CATEGORIAS_BASE = ['Consolas', 'Periféricos', 'Componentes', 'Accesorios'];
const emptyProduct = { name: '', description: '', category: '', price: '', stock: 10, image: '' };

// Reglas del enunciado: nombre requerido (máx. 100), descripción opcional (máx. 500),
// precio requerido ≥ 0 (admite decimales), stock entero ≥ 0, categoría requerida (select).
const validar = (v) => ({
  name: validarNombre(v.name, 100, 'El nombre'),
  description: validarLargoMaximo(v.description, 500, 'La descripción'),
  category: validarSeleccion(v.category, 'Selecciona una categoría.'),
  price: validarPrecio(v.price),
  stock: validarEntero(v.stock, 'El stock'),
});

function ProductForm({ product, categorias, onSave, onCancel }) {
  const { valores, errores, cambiar, salir, enviar } = useFormulario(product || emptyProduct, validar);
  const opciones = [{ valor: '', texto: '-- Seleccione la categoría --' }, ...categorias.map((c) => ({ valor: c, texto: c }))];
  const guardar = (form) => onSave({ ...form, price: Number(form.price), stock: Number(form.stock), image: form.image || `https://placehold.co/640x420/111827/39ff14?text=${encodeURIComponent(form.name)}` });
  return <form className="admin-form" onSubmit={enviar(guardar)} noValidate>
    <h3>{product ? 'Editar producto' : 'Registrar producto'}</h3>
    <Campo id="product-name" name="name" label="Nombre del producto" valor={valores.name} error={errores.name} maxLength={100} requerido alCambiar={cambiar} alSalir={salir} />
    <Campo id="product-description" name="description" tipo="textarea" label="Descripción (opcional)" valor={valores.description} error={errores.description} ayuda={`${valores.description.length}/500 caracteres`} maxLength={500} alCambiar={cambiar} alSalir={salir} />
    <Campo id="product-category" name="category" tipo="select" label="Categoría" valor={valores.category} error={errores.category} opciones={opciones} requerido alCambiar={cambiar} alSalir={salir} />
    <Campo id="product-price" name="price" tipo="number" label="Precio" valor={valores.price} error={errores.price} min="0" step="any" requerido alCambiar={cambiar} alSalir={salir} />
    <Campo id="product-stock" name="stock" tipo="number" label="Stock" valor={valores.stock} error={errores.stock} min="0" step="1" requerido alCambiar={cambiar} alSalir={salir} />
    <Campo id="product-image" name="image" label="Imagen (URL, opcional)" valor={valores.image} autoComplete="off" alCambiar={cambiar} alSalir={salir} />
    <div className="admin-form-actions"><button className="admin-primary" type="submit">{product ? 'Guardar cambios' : 'Registrar producto'}</button><button type="button" onClick={onCancel}>Cancelar</button></div>
  </form>;
}

export function AdminProducts({ products, mode, onAdd, onUpdate, onDelete, onModeChange }) {
  const [editingProduct, setEditingProduct] = useState(null);
  const categorias = [...new Set([...CATEGORIAS_BASE, ...products.map((p) => p.category).filter(Boolean)])];
  const confirmDelete = (product) => {
    if (window.confirm(`¿Eliminar «${product.name}» del catálogo? Esta acción no se puede deshacer.`)) onDelete(product.id);
  };
  if (mode === 'new') return <section className="admin-management"><h2>Nuevo producto</h2><p>Registra un producto en el catálogo.</p><ProductForm categorias={categorias} onSave={async (product) => { if (await onAdd(product)) onModeChange('list'); }} onCancel={() => onModeChange('list')} /></section>;
  if (editingProduct) return <section className="admin-management"><h2>Editar producto</h2><p>Modifica la información del producto seleccionado.</p><ProductForm product={editingProduct} categorias={categorias} onSave={async (product) => { if (await onUpdate(product)) setEditingProduct(null); }} onCancel={() => setEditingProduct(null)} /></section>;
  return <section className="admin-management"><div className="management-heading"><div><h2>{mode === 'edit' ? 'Editar productos' : 'Mostrar productos'}</h2><p>{mode === 'edit' ? 'Selecciona un producto para editarlo.' : 'Productos registrados en la tienda.'}</p></div><button className="admin-primary" type="button" onClick={() => onModeChange('new')}>Nuevo producto</button></div><div className="admin-table-wrap"><table className="admin-table"><thead><tr><th>Producto</th><th>Categoría</th><th>Precio</th><th>Stock</th><th>{mode === 'edit' ? 'Acciones' : 'Estado'}</th></tr></thead><tbody>{products.map((product) => <tr key={product.id}><td>{product.name}</td><td>{product.category}</td><td>${product.price.toLocaleString('es-CL')}</td><td>{product.stock}</td><td>{mode === 'edit' ? <><button type="button" onClick={() => setEditingProduct(product)}>Editar</button><button type="button" onClick={() => confirmDelete(product)}>Eliminar</button></> : <span className="admin-status">Publicado</span>}</td></tr>)}</tbody></table></div></section>;
}
