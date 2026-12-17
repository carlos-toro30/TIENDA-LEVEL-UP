// Convierte cualquier error de axios en un mensaje que se puede mostrar.
//
// axios RECHAZA la promesa cuando el servidor responde 4xx o 5xx, así que todos
// los errores llegan al catch. Hay tres casos:
export function mensajeDeError(error) {
  // 1. El servidor respondió con un código de error (400, 401, 403, 404, 409…).
  //    Nuestra API siempre manda { status, mensaje, campos }.
  if (error.response) {
    const { mensaje, campos } = error.response.data ?? {}
    const detalle = campos ? Object.values(campos).join(' · ') : ''
    if (mensaje && detalle) return `${mensaje}: ${detalle}`
    return mensaje ?? `El servidor respondió con el error ${error.response.status}.`
  }

  // 2. La petición salió, pero no volvió nada: API apagada, URL incorrecta,
  //    tiempo agotado o CORS.
  if (error.request) {
    return 'No hay conexión con el servidor. Revisa que la API de Spring Boot esté corriendo.'
  }

  // 3. El error ocurrió antes de enviar la petición.
  return error.message
}
