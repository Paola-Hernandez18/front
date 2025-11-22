import { useState, useEffect } from 'react'
import { Form, Button } from 'react-bootstrap'
import '../../styles/FormCliente.css'

const FormCliente = () => {
  const [formData, setFormData] = useState({
    nombreUsuario: '',
    tipoSolicitud: '',
    descripcion: '',
    nivelPrioridad: '',
    usuarioSoporte: ''
  })

  const [usuariosSoporte, setUsuariosSoporte] = useState([])

  useEffect(() => {
    // Cargar usuarios con rol 2 (soporte)
    const cargarUsuariosSoporte = async () => {
      try {
        console.log('Intentando cargar usuarios de soporte...')
        const response = await fetch('http://localhost:3000/api/usuarios/rol/2')
        console.log('Response status:', response.status)
        
        const data = await response.json()
        console.log('Data recibida:', data)
        
        if (response.ok) {
          // Verificar diferentes estructuras de respuesta posibles
          if (data.success && data.data) {
            console.log('Usuarios encontrados en data.data:', data.data)
            setUsuariosSoporte(Array.isArray(data.data) ? data.data : [])
          } else if (Array.isArray(data)) {
            console.log('Usuarios encontrados directamente en data:', data)
            setUsuariosSoporte(data)
          } else {
            console.log('Estructura de datos no reconocida')
            setUsuariosSoporte([])
          }
        } else {
          console.error('Error en la respuesta:', data)
        }
      } catch (error) {
        console.error('Error al cargar usuarios de soporte:', error)
      }
    }

    cargarUsuariosSoporte()
  }, [])

  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prevState => ({
      ...prevState,
      [name]: value
    }))
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    
    // Preparar datos con los nombres que espera el backend
    const dataToSend = {
      nombre_usuario: formData.nombreUsuario,
      tipo_solicitud: formData.tipoSolicitud,
      nivel_prioridad: formData.nivelPrioridad,
      descripcion: formData.descripcion,
      usuario_soporte: formData.usuarioSoporte,
      estado: 'pendiente' // Estado por defecto
    }
    
    console.log('Enviando datos:', dataToSend)
    
    try {
      const response = await fetch('http://localhost:3000/api/solicitudes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(dataToSend)
      })

      const data = await response.json()
      console.log('Respuesta del servidor:', data)

      if (response.ok) {
        alert('Solicitud creada exitosamente')
        // Limpiar el formulario
        setFormData({
          nombreUsuario: '',
          tipoSolicitud: '',
          descripcion: '',
          nivelPrioridad: '',
          usuarioSoporte: ''
        })
      } else {
        alert(data.message || 'Error al crear la solicitud')
      }
    } catch (error) {
      console.error('Error al enviar la solicitud:', error)
      alert('No se pudo conectar con el servidor')
    }
  }

  return (
    <div className="form-cliente-container">
      <div className="form-cliente-card">
        <div className="form-cliente-header">
          <h3>Nueva Solicitud de Desarrollo</h3>
          <p>Registre su requerimiento o incidencia</p>
        </div>
        
        <div className="form-cliente-body">
          <Form onSubmit={handleSubmit}>
            <div className="form-row-two-cols mb-3">
              <Form.Group controlId="nombreUsuario">
                <Form.Label>Nombre del Solicitante</Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Ingrese el nombre de usuario"
                  name="nombreUsuario"
                  value={formData.nombreUsuario}
                  onChange={handleChange}
                  required
                />
              </Form.Group>

              <Form.Group controlId="tipoSolicitud">
                <Form.Label>Tipo de Solicitud</Form.Label>
                <Form.Select
                  name="tipoSolicitud"
                  value={formData.tipoSolicitud}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccione un tipo</option>
                  <option value="consulta">Consulta</option>
                  <option value="bug">Reporte de Bug</option>
                  <option value="feature">Nueva Funcionalidad</option>
                  <option value="soporte">Soporte Técnico</option>
                  <option value="mejora">Mejora</option>
                </Form.Select>
              </Form.Group>
            </div>

            <div className="form-row-two-cols mb-3">
              <Form.Group controlId="nivelPrioridad">
                <Form.Label>Nivel de Urgencia/Prioridad</Form.Label>
                <Form.Select
                  name="nivelPrioridad"
                  value={formData.nivelPrioridad}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccione la urgencia</option>
                  <option value="baja">🟢 Baja - No afecta operaciones (Consultas, mejoras futuras)</option>
                  <option value="media">🟡 Media - Impacto moderado (Bugs menores, mejoras)</option>
                  <option value="alta">🟠 Alta - Afecta funcionalidad importante (Bugs críticos)</option>
                  <option value="critica">🔴 Crítica - Sistema inoperativo (Emergencia, producción caída)</option>
                </Form.Select>
              </Form.Group>

              <Form.Group controlId="usuarioSoporte">
                <Form.Label>Usuario Soporte</Form.Label>
                <Form.Select
                  name="usuarioSoporte"
                  value={formData.usuarioSoporte}
                  onChange={handleChange}
                  required
                >
                  <option value="">Seleccione un usuario</option>
                  {usuariosSoporte.map((usuario) => (
                    <option key={usuario.id} value={usuario.id}>
                      {usuario.nombre_completo || `${usuario.nombre} ${usuario.apellido}`}
                    </option>
                  ))}
                </Form.Select>
              </Form.Group>
            </div>

            <Form.Group className="mb-4" controlId="descripcion">
              <Form.Label>Descripción</Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Ingrese la descripción de la solicitud"
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                required
              />
            </Form.Group>

            <Button type="submit" className="btn-submit-cliente">
              Enviar Solicitud
            </Button>
          </Form>
        </div>
      </div>
    </div>
  )
}

export default FormCliente
