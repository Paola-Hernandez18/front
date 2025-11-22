import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Card, Badge, Spinner, Alert, Toast, ToastContainer, Button, Modal, Form, Row, Col } from 'react-bootstrap'
import '../../styles/HistorialSolicitudes.css'

const HistorialSolicitudes = () => {
  const [solicitudes, setSolicitudes] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [notificaciones, setNotificaciones] = useState([])
  const [modalRespuesta, setModalRespuesta] = useState(false)
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null)

  useEffect(() => {
    fetchSolicitudes()
    // Verificar respuestas cada 30 segundos
    const interval = setInterval(() => {
      verificarNuevasRespuestas()
    }, 30000)
    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (solicitudes.length > 0) {
      verificarNuevasRespuestas()
    }
  }, [solicitudes])

  const fetchSolicitudes = async () => {
    try {
      setLoading(true)
      const response = await fetch('http://localhost:3000/api/solicitudes')
      const data = await response.json()

      if (response.ok) {
        const nuevasSolicitudes = data.data || data
        setSolicitudes(nuevasSolicitudes)
      } else {
        setError(data.message || 'Error al cargar las solicitudes')
      }
    } catch (error) {
      console.error('Error al obtener solicitudes:', error)
      setError('No se pudo conectar con el servidor')
    } finally {
      setLoading(false)
    }
  }

  const verificarNuevasRespuestas = () => {
    const solicitudesConRespuesta = solicitudes.filter(s => 
      s.respuesta && s.respuesta.trim() !== ''
    )
    
    const notificacionesVistas = JSON.parse(localStorage.getItem('notificacionesVistas') || '[]')
    
    const nuevasNotificaciones = solicitudesConRespuesta.filter(s => 
      !notificacionesVistas.includes(s.id)
    )

    if (nuevasNotificaciones.length > 0) {
      setNotificaciones(nuevasNotificaciones.map(s => ({
        id: s.id,
        mensaje: `Tu solicitud #${s.id} tiene una nueva respuesta`,
        solicitud: s
      })))
    }
  }

  const cerrarNotificacion = (id) => {
    setNotificaciones(prev => prev.filter(n => n.id !== id))
    
    const notificacionesVistas = JSON.parse(localStorage.getItem('notificacionesVistas') || '[]')
    notificacionesVistas.push(id)
    localStorage.setItem('notificacionesVistas', JSON.stringify(notificacionesVistas))
  }

  const abrirModalRespuesta = (solicitud) => {
    setSolicitudSeleccionada(solicitud)
    setModalRespuesta(true)
    // Marcar como vista la notificación al abrir el modal
    const notificacionesVistas = JSON.parse(localStorage.getItem('notificacionesVistas') || '[]')
    if (!notificacionesVistas.includes(solicitud.id)) {
      notificacionesVistas.push(solicitud.id)
      localStorage.setItem('notificacionesVistas', JSON.stringify(notificacionesVistas))
    }
  }

  const cerrarModalRespuesta = () => {
    setModalRespuesta(false)
    setSolicitudSeleccionada(null)
  }

  const getEstadoBadge = (estado) => {
    const estados = {
      'pendiente': 'primary',
      'en-espera': 'warning',
      'en-proceso': 'info',
      'finalizada': 'success'
    }
    return estados[estado] || 'secondary'
  }

  const getPrioridadBadge = (prioridad) => {
    const prioridades = {
      'baja': 'secondary',
      'media': 'info',
      'alta': 'warning',
      'critica': 'danger'
    }
    return prioridades[prioridad] || 'secondary'
  }

  if (loading) {
    return (
      <div className="historial-container">
        <div className="text-center py-5">
          <Spinner animation="border" variant="primary" />
          <p className="mt-3">Cargando solicitudes...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="historial-container">
        <Alert variant="danger">{error}</Alert>
      </div>
    )
  }

  return (
    <div className="historial-container">
      <div className="historial-header">
        <h2>Historial de Solicitudes</h2>
        <p>Visualiza todas las solicitudes registradas</p>
      </div>

      {solicitudes.length === 0 ? (
        <Alert variant="info">No hay solicitudes registradas</Alert>
      ) : (
        <div className="tabla-container">
          <table className="tabla-solicitudes">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nombre Usuario</th>
                <th>Tipo Solicitud</th>
                <th>Nivel Prioridad</th>
                <th>Descripción</th>
                <th>Estado</th>
                <th>Respuesta</th>
                <th>Fecha Creación</th>
              </tr>
            </thead>
            <tbody>
              {solicitudes.map((solicitud) => (
                <tr key={solicitud.id}>
                  <td>{solicitud.id}</td>
                  <td>{solicitud.nombre_usuario || 'N/A'}</td>
                  <td>{solicitud.tipo_solicitud || 'N/A'}</td>
                  <td>
                    <Badge bg={getPrioridadBadge(solicitud.nivel_prioridad)}>
                      {solicitud.nivel_prioridad || 'N/A'}
                    </Badge>
                  </td>
                  <td className="descripcion-celda">{solicitud.descripcion || 'Sin descripción'}</td>
                  <td>
                    <Badge bg={getEstadoBadge(solicitud.estado)}>
                      {solicitud.estado || 'N/A'}
                    </Badge>
                  </td>
                  <td className="respuesta-celda">
                    {solicitud.respuesta && solicitud.respuesta.trim() !== '' ? (
                      <Button 
                        variant="primary" 
                        size="sm"
                        onClick={() => abrirModalRespuesta(solicitud)}
                      >
                        📝 Ver Respuesta
                      </Button>
                    ) : (
                      <Badge bg="secondary">Sin respuesta</Badge>
                    )}
                  </td>
                  <td>{solicitud.created_at ? new Date(solicitud.created_at).toLocaleString() : 'N/A'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal de Respuesta */}
      {modalRespuesta && solicitudSeleccionada && createPortal(
        <Modal
          show={modalRespuesta}
          onHide={cerrarModalRespuesta}
          size="lg"
          centered
          backdrop="static"
          keyboard={true}
          enforceFocus={false}
          container={document.body}
        >
          <Modal.Header closeButton className="bg-primary text-white">
            <Modal.Title>
              📝 Respuesta de Solicitud #{solicitudSeleccionada.id}
            </Modal.Title>
          </Modal.Header>
          <Modal.Body>
            <div className="detalle-solicitud-container">
              {/* Información de la Solicitud */}
              <div className="seccion-info mb-4">
                <h5 className="seccion-titulo">📋 Información de la Solicitud</h5>
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label><strong>Tipo de Solicitud:</strong></Form.Label>
                      <p className="form-control-plaintext">{solicitudSeleccionada.tipo_solicitud || 'N/A'}</p>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label><strong>Estado:</strong></Form.Label>
                      <p className="form-control-plaintext">
                        <Badge bg={getEstadoBadge(solicitudSeleccionada.estado)}>
                          {solicitudSeleccionada.estado || 'N/A'}
                        </Badge>
                      </p>
                    </Form.Group>
                  </Col>
                </Row>
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label><strong>Urgencia:</strong></Form.Label>
                      <p className="form-control-plaintext">
                        <Badge bg={getPrioridadBadge(solicitudSeleccionada.nivel_prioridad)}>
                          {solicitudSeleccionada.nivel_prioridad || 'N/A'}
                        </Badge>
                      </p>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label><strong>Fecha de Creación:</strong></Form.Label>
                      <p className="form-control-plaintext">
                        {solicitudSeleccionada.created_at ? new Date(solicitudSeleccionada.created_at).toLocaleString() : 'N/A'}
                      </p>
                    </Form.Group>
                  </Col>
                </Row>
                <Form.Group>
                  <Form.Label><strong>Tu Descripción:</strong></Form.Label>
                  <p className="form-control-plaintext descripcion-texto">
                    {solicitudSeleccionada.descripcion || 'Sin descripción'}
                  </p>
                </Form.Group>
              </div>

              {/* Respuesta del Desarrollador */}
              <div className="seccion-respuesta">
                <h5 className="seccion-titulo">✅ Respuesta del Desarrollador</h5>
                <div className="respuesta-box">
                  <Form.Group className="mb-3">
                    <Form.Label><strong>💬 Respuesta:</strong></Form.Label>
                    <div className="respuesta-contenido">
                      {solicitudSeleccionada.respuesta || 'Sin respuesta'}
                    </div>
                  </Form.Group>
                  
                  {solicitudSeleccionada.comentario && solicitudSeleccionada.comentario.trim() !== '' && (
                    <Form.Group>
                      <Form.Label><strong>📝 Comentario Adicional:</strong></Form.Label>
                      <div className="comentario-contenido">
                        {solicitudSeleccionada.comentario}
                      </div>
                    </Form.Group>
                  )}
                </div>
              </div>
            </div>
          </Modal.Body>
          <Modal.Footer>
            <Button variant="secondary" onClick={cerrarModalRespuesta}>
              Cerrar
            </Button>
          </Modal.Footer>
        </Modal>,
        document.body
      )}

      {/* Notificaciones de respuestas */}
      <ToastContainer position="top-end" className="p-3" style={{ zIndex: 9999 }}>
        {notificaciones.map((notif) => (
          <Toast 
            key={notif.id} 
            onClose={() => cerrarNotificacion(notif.id)}
            show={true}
            delay={15000}
            autohide
            bg="success"
          >
            <Toast.Header>
              <strong className="me-auto">✅ Nueva Respuesta Recibida</strong>
              <small>ahora</small>
            </Toast.Header>
            <Toast.Body className="text-white">
              <div>
                <strong>Solicitud #{notif.id}</strong> - {notif.solicitud.tipo_solicitud}
                <br />
                <small>⚡ Urgencia: {notif.solicitud.nivel_prioridad}</small>
                <br />
                <Button 
                  variant="light" 
                  size="sm" 
                  className="mt-2"
                  onClick={() => {
                    cerrarNotificacion(notif.id)
                    abrirModalRespuesta(notif.solicitud)
                  }}
                >
                  Ver Respuesta 👉
                </Button>
              </div>
            </Toast.Body>
          </Toast>
        ))}
      </ToastContainer>
    </div>
  )
}

export default HistorialSolicitudes
