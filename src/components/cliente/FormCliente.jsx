import { useState, useEffect } from 'react'
import { Form, Button, Alert } from 'react-bootstrap'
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
  const [errores, setErrores] = useState({})
  const [validated, setValidated] = useState(false)
  const [enviando, setEnviando] = useState(false)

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
    
    // Limpiar error del campo cuando el usuario escribe
    if (errores[name]) {
      setErrores(prev => ({
        ...prev,
        [name]: null
      }))
    }
  }

  const validarFormulario = () => {
    const nuevosErrores = {}

    // Validar nombre de usuario
    if (!formData.nombreUsuario.trim()) {
      nuevosErrores.nombreUsuario = 'El nombre del solicitante es obligatorio'
    } else if (formData.nombreUsuario.trim().length < 3) {
      nuevosErrores.nombreUsuario = 'El nombre debe tener al menos 3 caracteres'
    } else if (formData.nombreUsuario.trim().length > 100) {
      nuevosErrores.nombreUsuario = 'El nombre no puede exceder 100 caracteres'
    } else if (!/^[a-zA-ZáéíóúÁÉÍÓÚñÑ\s]+$/.test(formData.nombreUsuario.trim())) {
      nuevosErrores.nombreUsuario = 'El nombre solo puede contener letras y espacios'
    }

    // Validar tipo de solicitud
    if (!formData.tipoSolicitud) {
      nuevosErrores.tipoSolicitud = 'Debe seleccionar un tipo de solicitud'
    }

    // Validar nivel de prioridad
    if (!formData.nivelPrioridad) {
      nuevosErrores.nivelPrioridad = 'Debe seleccionar un nivel de urgencia'
    }

    // Validar descripción
    if (!formData.descripcion.trim()) {
      nuevosErrores.descripcion = 'La descripción es obligatoria'
    } else if (formData.descripcion.trim().length < 10) {
      nuevosErrores.descripcion = 'La descripción debe tener al menos 10 caracteres'
    } else if (formData.descripcion.trim().length > 500) {
      nuevosErrores.descripcion = 'La descripción no puede exceder 500 caracteres'
    }

    // Validar usuario soporte
    if (!formData.usuarioSoporte) {
      nuevosErrores.usuarioSoporte = 'Debe seleccionar un desarrollador'
    }

    setErrores(nuevosErrores)
    return Object.keys(nuevosErrores).length === 0
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setValidated(true)
    
    // Validar formulario
    if (!validarFormulario()) {
      return
    }
    
    setEnviando(true)
    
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
        alert('✅ Solicitud creada exitosamente')
        // Limpiar el formulario
        setFormData({
          nombreUsuario: '',
          tipoSolicitud: '',
          descripcion: '',
          nivelPrioridad: '',
          usuarioSoporte: ''
        })
        setValidated(false)
        setErrores({})
      } else {
        alert('❌ ' + (data.message || 'Error al crear la solicitud'))
      }
    } catch (error) {
      console.error('Error al enviar la solicitud:', error)
      alert('❌ No se pudo conectar con el servidor. Verifique su conexión.')
    } finally {
      setEnviando(false)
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
          <Form noValidate validated={validated} onSubmit={handleSubmit}>
            {Object.keys(errores).length > 0 && (
              <Alert variant="danger" className="mb-4">
                <Alert.Heading>⚠️ Errores en el formulario</Alert.Heading>
                <ul className="mb-0">
                  {Object.values(errores).map((error, index) => (
                    <li key={index}>{error}</li>
                  ))}
                </ul>
              </Alert>
            )}

            <div className="form-row-two-cols mb-3">
              <Form.Group controlId="nombreUsuario">
                <Form.Label>Nombre del Solicitante <span className="text-danger">*</span></Form.Label>
                <Form.Control
                  type="text"
                  placeholder="Ej: Juan Pérez"
                  name="nombreUsuario"
                  value={formData.nombreUsuario}
                  onChange={handleChange}
                  isInvalid={!!errores.nombreUsuario}
                  required
                  maxLength={100}
                />
                <Form.Control.Feedback type="invalid">
                  {errores.nombreUsuario}
                </Form.Control.Feedback>
                <Form.Text className="text-muted">
                  Mínimo 3 caracteres, máximo 100
                </Form.Text>
              </Form.Group>

              <Form.Group controlId="tipoSolicitud">
                <Form.Label>Tipo de Solicitud <span className="text-danger">*</span></Form.Label>
                <Form.Select
                  name="tipoSolicitud"
                  value={formData.tipoSolicitud}
                  onChange={handleChange}
                  isInvalid={!!errores.tipoSolicitud}
                  required
                >
                  <option value="">Seleccione un tipo</option>
                  <option value="consulta">Consulta</option>
                  <option value="bug">Reporte de Bug</option>
                  <option value="feature">Nueva Funcionalidad</option>
                  <option value="soporte">Soporte Técnico</option>
                  <option value="mejora">Mejora</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errores.tipoSolicitud}
                </Form.Control.Feedback>
              </Form.Group>
            </div>

            <div className="form-row-two-cols mb-3">
              <Form.Group controlId="nivelPrioridad">
                <Form.Label>Nivel de Urgencia/Prioridad <span className="text-danger">*</span></Form.Label>
                <Form.Select
                  name="nivelPrioridad"
                  value={formData.nivelPrioridad}
                  onChange={handleChange}
                  isInvalid={!!errores.nivelPrioridad}
                  required
                >
                  <option value="">Seleccione la urgencia</option>
                  <option value="baja">🟢 Baja - No afecta operaciones (Consultas, mejoras futuras)</option>
                  <option value="media">🟡 Media - Impacto moderado (Bugs menores, mejoras)</option>
                  <option value="alta">🟠 Alta - Afecta funcionalidad importante (Bugs críticos)</option>
                  <option value="critica">🔴 Crítica - Sistema inoperativo (Emergencia, producción caída)</option>
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errores.nivelPrioridad}
                </Form.Control.Feedback>
              </Form.Group>

              <Form.Group controlId="usuarioSoporte">
                <Form.Label>Desarrollador Asignado <span className="text-danger">*</span></Form.Label>
                <Form.Select
                  name="usuarioSoporte"
                  value={formData.usuarioSoporte}
                  onChange={handleChange}
                  isInvalid={!!errores.usuarioSoporte}
                  required
                >
                  <option value="">Seleccione un desarrollador</option>
                  {usuariosSoporte.map((usuario) => (
                    <option key={usuario.id} value={usuario.id}>
                      {usuario.nombre_completo || `${usuario.nombre} ${usuario.apellido}`}
                    </option>
                  ))}
                </Form.Select>
                <Form.Control.Feedback type="invalid">
                  {errores.usuarioSoporte}
                </Form.Control.Feedback>
              </Form.Group>
            </div>

            <Form.Group className="mb-4" controlId="descripcion">
              <Form.Label>Descripción <span className="text-danger">*</span></Form.Label>
              <Form.Control
                as="textarea"
                rows={4}
                placeholder="Describa detalladamente su requerimiento o incidencia..."
                name="descripcion"
                value={formData.descripcion}
                onChange={handleChange}
                isInvalid={!!errores.descripcion}
                required
                maxLength={500}
              />
              <Form.Control.Feedback type="invalid">
                {errores.descripcion}
              </Form.Control.Feedback>
              <Form.Text className="text-muted">
                Mínimo 10 caracteres, máximo 500. Caracteres restantes: {500 - formData.descripcion.length}
              </Form.Text>
            </Form.Group>

            <div className="d-flex gap-2 align-items-center">
              <Button 
                type="submit" 
                className="btn-submit-cliente"
                disabled={enviando}
              >
                {enviando ? (
                  <>
                    <span className="spinner-border spinner-border-sm me-2" role="status" aria-hidden="true"></span>
                    Enviando...
                  </>
                ) : (
                  <>
                    📨 Enviar Solicitud
                  </>
                )}
              </Button>
              {Object.keys(errores).length > 0 && (
                <span className="text-danger">
                  ⚠️ Corrija los errores antes de enviar
                </span>
              )}
            </div>
          </Form>
        </div>
      </div>
    </div>
  )
}

export default FormCliente
