import { Navigate } from 'react-router-dom'

// Componente para proteger rutas que requieren autenticación
export const ProtectedRoute = ({ children, requiredRole = null }) => {
  const userDataString = localStorage.getItem('user')
  
  if (!userDataString) {
    // No hay usuario logueado, redirigir a login
    return <Navigate to="/login" replace />
  }

  try {
    const userData = JSON.parse(userDataString)
    
    // Verificar que existan datos de usuario
    if (!userData || !userData.data) {
      localStorage.removeItem('user')
      localStorage.removeItem('token')
      return <Navigate to="/login" replace />
    }

    // Si se requiere un rol específico, verificarlo
    if (requiredRole !== null) {
      const userRole = userData.data.rol_numero || userData.data.rol_id
      
      if (userRole !== requiredRole) {
        // Usuario no tiene el rol requerido, redirigir según su rol
        if (userRole === 1) {
          return <Navigate to="/init" replace />
        } else if (userRole === 2) {
          return <Navigate to="/admin" replace />
        } else {
          return <Navigate to="/login" replace />
        }
      }
    }

    // Usuario autenticado y con rol correcto (si se requería)
    return children

  } catch (error) {
    // Error al parsear datos, limpiar y redirigir
    console.error('Error al validar usuario:', error)
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    return <Navigate to="/login" replace />
  }
}

// Componente para proteger la ruta de login (si ya está logueado, redirigir a su panel)
export const PublicRoute = ({ children }) => {
  const userDataString = localStorage.getItem('user')
  
  if (userDataString) {
    try {
      const userData = JSON.parse(userDataString)
      
      if (userData && userData.data) {
        const userRole = userData.data.rol_numero || userData.data.rol_id
        
        // Redirigir según el rol
        if (userRole === 1) {
          return <Navigate to="/init" replace />
        } else if (userRole === 2) {
          return <Navigate to="/admin" replace />
        }
      }
    } catch (error) {
      // Si hay error, limpiar y mostrar login
      localStorage.removeItem('user')
      localStorage.removeItem('token')
    }
  }

  return children
}
