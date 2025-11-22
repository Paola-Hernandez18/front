import { useState } from 'react'
import { Form, Button } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import '../styles/Login.css'

const Login = () => {
  const navigate = useNavigate()
  const [formData, setFormData] = useState({
    username: '',
    password: ''
  })
  const [showPassword, setShowPassword] = useState(false)

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    console.log('=== INICIO DEL SUBMIT ===')
    console.log('1. Datos del formulario (formData):', formData)
    
    // Probemos diferentes variaciones del payload
    const payloadOptions = [
      { nombre: formData.username, contraseña: formData.password },
      { nombre: formData.username, password: formData.password },
      { username: formData.username, password: formData.password },
      { user: formData.username, password: formData.password }
    ]
    
    console.log('2. Opciones de payload a probar:', payloadOptions)
    
    // Usemos la primera opción por defecto
    const payload = payloadOptions[0]
    
    console.log('3. Payload seleccionado:', payload)
    console.log('4. Payload como JSON:', JSON.stringify(payload))
    
    try {
      console.log('5. Enviando petición a: http://localhost:3000/api/login')
      
      const response = await fetch('http://localhost:3000/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload)
      })

      console.log('6. Respuesta recibida - Status:', response.status)
      console.log('7. Respuesta recibida - OK:', response.ok)
      console.log('8. Headers de la respuesta:', Object.fromEntries(response.headers.entries()))
      
      const data = await response.json()
      console.log('9. Datos de la respuesta:', data)

      if (response.ok) {
        console.log('✅ Login exitoso:', data)
        
        // Guardar datos del usuario en localStorage
        localStorage.setItem('user', JSON.stringify(data))
        localStorage.setItem('token', data.token || '')
        
        // Obtener el rol del usuario (puede venir en diferentes formatos)
        const userData = data.data || data
        const rolId = userData.rol_id || userData.rol_numero || userData.rol || userData.role
        
        console.log('Datos del usuario:', userData)
        console.log('Rol detectado:', rolId)
        
        // Redirigir según el rol
        if (rolId === 1 || rolId === '1') {
          console.log('Redirigiendo a página de cliente (rol 1)')
          navigate('/init')
        } else if (rolId === 2 || rolId === '2') {
          console.log('Redirigiendo a página de administrador (rol 2)')
          navigate('/admin')
        } else {
          console.log('Rol desconocido:', rolId, ', redirigiendo a dashboard por defecto')
          navigate('/dashboard')
        }
      } else {
        console.error('❌ Error en login:', data.message || 'Error desconocido')
        alert(data.message || 'Usuario o contraseña incorrectos')
      }
    } catch (error) {
      console.error('❌ Error al conectar con el servidor:', error)
      alert('No se pudo conectar con el servidor')
    }
    
    console.log('=== FIN DEL SUBMIT ===')
  }

  return (
    <div className="login-container">
      <div className="login-card">
        <div className="login-header">
          <h2>Sistema de Gestión</h2>
          <p>Empresa de Desarrollo de Software</p>
        </div>
        
        <Form onSubmit={handleSubmit} className="login-form">
                  <div className="form-group-custom">
                    <Form.Label>Usuario</Form.Label>
                    <Form.Control
                      type="text"
                      placeholder="Ingresa tu usuario"
                      name="username"
                      value={formData.username}
                      onChange={handleChange}
                      className="form-control-custom"
                      required
                    />
                  </div>

                  <div className="form-group-custom">
                    <Form.Label>Contraseña</Form.Label>
                    <div className="position-relative">
                      <Form.Control
                        type={showPassword ? "text" : "password"}
                        placeholder="Ingresa tu contraseña"
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        className="form-control-custom"
                        required
                      />
                      <span 
                        className="input-icon" 
                        onClick={() => setShowPassword(!showPassword)}
                        style={{ cursor: 'pointer' }}
                      >
                        {showPassword ? '👁️' : '👁️‍🗨️'}
                      </span>
                    </div>
                  </div>

                  <div className="d-grid mt-4">
                    <Button type="submit" className="btn-login">
                      Iniciar Sesión
                    </Button>
                  </div>

          <div className="login-footer">
            <p>¿Olvidaste tu contraseña? <a href="#">Recuperar</a></p>
          </div>
        </Form>
      </div>
    </div>
  )
}

export default Login
