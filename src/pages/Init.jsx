import { useState, useEffect } from 'react'
import { Modal, Toast, ToastContainer, Button, Badge } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import FormCliente from '../components/cliente/FormCliente'
import HistorialSolicitudes from '../components/cliente/HistorialSolicitudes'
import '../styles/Init.css'

const Init = () => {
  const [modalAbierto, setModalAbierto] = useState(false)
  const [contenidoModal, setContenidoModal] = useState(null)
  const [notificacionesInicio, setNotificacionesInicio] = useState([])
  const [contadorRespuestas, setContadorRespuestas] = useState(0)
  const navigate = useNavigate()

  useEffect(() => {
    verificarRespuestasAlIniciar()
  }, [])

  const verificarRespuestasAlIniciar = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/solicitudes')
      const data = await response.json()

      if (response.ok) {
        const solicitudes = data.data || data
        const solicitudesConRespuesta = solicitudes.filter(s => 
          s.respuesta && s.respuesta.trim() !== ''
        )
        
        const notificacionesVistas = JSON.parse(localStorage.getItem('notificacionesVistas') || '[]')
        const respuestasNuevas = solicitudesConRespuesta.filter(s => 
          !notificacionesVistas.includes(s.id)
        )

        if (respuestasNuevas.length > 0) {
          setContadorRespuestas(respuestasNuevas.length)
          setNotificacionesInicio(respuestasNuevas.map(s => ({
            id: s.id,
            tipo: s.tipo_solicitud,
            urgencia: s.nivel_prioridad,
            estado: s.estado,
            fecha: s.created_at
          })))
        }
      }
    } catch (error) {
      console.error('Error al verificar respuestas:', error)
    }
  }

  const cerrarNotificacionInicio = (id) => {
    setNotificacionesInicio(prev => prev.filter(n => n.id !== id))
    setContadorRespuestas(prev => prev - 1)
    
    const notificacionesVistas = JSON.parse(localStorage.getItem('notificacionesVistas') || '[]')
    notificacionesVistas.push(id)
    localStorage.setItem('notificacionesVistas', JSON.stringify(notificacionesVistas))
  }

  const verHistorialDesdeNotificacion = (id) => {
    cerrarNotificacionInicio(id)
    abrirModal('historial')
  }

  const abrirModal = (tipo) => {
    setContenidoModal(tipo)
    setModalAbierto(true)
  }

  const cerrarModal = () => {
    setModalAbierto(false)
    setContenidoModal(null)
  }

  const cerrarSesion = () => {
    // Limpiar datos del usuario
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    
    // Redirigir al login
    navigate('/login')
  }

  return (
    <div className="init-container">
      <button className="btn-cerrar-sesion" onClick={cerrarSesion}>
        <span className="logout-icon">🚪</span>
        Cerrar Sesión
      </button>

      <div className="init-content-wrapper">
        <h1 className="init-titulo">Panel de Solicitudes</h1>
        
        <div className="init-botones">
          <button
            className="btn-nav"
            onClick={() => abrirModal('crear')}
          >
            <span className="btn-icon">✍️</span>
            <h3 className="btn-nav-title">Nueva Solicitud</h3>
            <p className="btn-nav-description">Registra un requerimiento o incidencia</p>
          </button>
          
          <button
            className="btn-nav"
            onClick={() => abrirModal('historial')}
          >
            {contadorRespuestas > 0 && (
              <Badge bg="danger" className="notificacion-badge">
                {contadorRespuestas}
              </Badge>
            )}
            <span className="btn-icon">📊</span>
            <h3 className="btn-nav-title">Mis Solicitudes</h3>
            <p className="btn-nav-description">Consulta el estado de tus requerimientos</p>
          </button>
        </div>
      </div>

      {/* Notificaciones al iniciar sesión */}
      <ToastContainer position="top-center" className="p-3" style={{ zIndex: 9999, marginTop: '60px' }}>
        {notificacionesInicio.map((notif) => (
          <Toast 
            key={notif.id} 
            onClose={() => cerrarNotificacionInicio(notif.id)}
            show={true}
            bg="info"
            style={{ minWidth: '350px' }}
          >
            <Toast.Header>
              <strong className="me-auto">🔔 Respuesta Recibida</strong>
              <small>nueva</small>
            </Toast.Header>
            <Toast.Body className="text-white">
              <div style={{ fontSize: '1rem' }}>
                <strong style={{ fontSize: '1.1rem' }}>Solicitud #{notif.id}</strong>
                <br />
                📋 <strong>Tipo:</strong> {notif.tipo}
                <br />
                ⚡ <strong>Urgencia:</strong> {notif.urgencia}
                <br />
                <Badge bg="success" className="mt-2">{notif.estado}</Badge>
                <br />
                <Button 
                  variant="light" 
                  size="sm" 
                  className="mt-3 w-100"
                  onClick={() => verHistorialDesdeNotificacion(notif.id)}
                >
                  📄 Ver Respuesta Completa
                </Button>
              </div>
            </Toast.Body>
          </Toast>
        ))}
      </ToastContainer>

      <Modal 
        show={modalAbierto} 
        onHide={cerrarModal}
        fullscreen={true}
      >
        <Modal.Body style={{ padding: 0, position: 'relative', height: '100vh', overflow: 'auto' }}>
          <button className="init-modal-close" onClick={cerrarModal}>
            ✕
          </button>
          {contenidoModal === 'crear' ? <FormCliente /> : <HistorialSolicitudes />}
        </Modal.Body>
      </Modal>
    </div>
  )
}

export default Init
