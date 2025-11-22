// Servicio para manejar las peticiones de autenticación

const API_URL = 'http://localhost:3000/api'

export const loginService = {
  // Función para hacer login
  login: async (username, password) => {
    try {
      // Probamos diferentes formatos
      const payloadVariants = [
        { nombre: username, contraseña: password },
        { nombre: username, password: password },
        { username: username, password: password },
        { user: username, pass: password }
      ]

      console.log('Probando diferentes formatos de payload...')

      // Por ahora usamos el primero
      const payload = payloadVariants[0]

      const response = await fetch(`${API_URL}/login`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      })

      const data = await response.json()

      if (response.ok) {
        return { success: true, data }
      } else {
        return { success: false, message: data.message || 'Error en el login' }
      }
    } catch (error) {
      return { success: false, message: 'Error de conexión con el servidor' }
    }
  }
}
