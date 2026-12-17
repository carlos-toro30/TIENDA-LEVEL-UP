import { useState } from 'react';

// Hook de formulario con validación en tiempo real.
//   · inicial:  valores iniciales { campo: valor }
//   · validar:  (valores) => { campo: 'mensaje' }  (solo campos con error)
// Un error se muestra cuando el usuario ya tocó el campo (al salir de él o al
// escribir) o cuando intentó enviar el formulario. Mientras escribe, el mensaje
// aparece o desaparece solo ("validación en tiempo real").
export function useFormulario(inicial, validar) {
  const [valores, setValores] = useState(inicial);
  const [tocados, setTocados] = useState({});
  const [enviado, setEnviado] = useState(false);

  const todos = validar(valores);
  const errores = {};
  Object.keys(todos).forEach((campo) => {
    if (todos[campo] && (enviado || tocados[campo])) errores[campo] = todos[campo];
  });

  const cambiar = (evento) => {
    const { name, value } = evento.target;
    setValores((actual) => ({ ...actual, [name]: value }));
    setTocados((actual) => ({ ...actual, [name]: true }));
  };

  const salir = (evento) => {
    const { name } = evento.target;
    setTocados((actual) => ({ ...actual, [name]: true }));
  };

  // Devuelve el manejador del submit: solo llama a alEnviar si no hay errores.
  const enviar = (alEnviar) => (evento) => {
    evento.preventDefault();
    setEnviado(true);
    if (!Object.values(todos).some(Boolean)) alEnviar(valores);
  };

  const reiniciar = () => {
    setValores(inicial);
    setTocados({});
    setEnviado(false);
  };

  return { valores, errores, cambiar, salir, enviar, reiniciar, setValores };
}
