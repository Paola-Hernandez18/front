import { useState } from 'react'
import { Modal } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import SolicitudesAsignadas from '../components/soporte/SolicitudesAsignadas'
import '../styles/Soporte.css'

const Soporte = () => {
  const [modalAbierto, setModalAbierto] = useState(false)
  const navigate = useNavigate()

  const abrirModal = () => {
    setModalAbierto(true)
  }

  const cerrarModal = () => {
    setModalAbierto(false)
  }

  const cerrarSesion = () => {
    // Limpiar datos del usuario
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    
    // Redirigir al login
    navigate('/login')
  }

  return (
    <div className="soporte-container">
      <button className="btn-cerrar-sesion" onClick={cerrarSesion}>
        <span className="logout-icon">🚪</span>
        Cerrar Sesión
      </button>

      <div className="soporte-content-wrapper">
        <h1 className="soporte-titulo">Panel de Desarrollo</h1>
        
        <div className="soporte-botones">
          <button
            className="btn-nav-soporte"
            onClick={abrirModal}
          >
            <span className="btn-icon-soporte">📋</span>
            <h3 className="btn-nav-title-soporte">Mis Tickets Asignados</h3>
            <p className="btn-nav-description-soporte">Gestiona los requerimientos e incidencias asignados</p>
          </button>
        </div>
      </div>

      <Modal 
        show={modalAbierto} 
        onHide={cerrarModal}
        fullscreen={true}
      >
        <Modal.Body style={{ padding: 0, position: 'relative', height: '100vh', overflow: 'auto' }}>
          <button className="soporte-modal-close" onClick={cerrarModal}>
            ✕
          </button>
          <SolicitudesAsignadas />
        </Modal.Body>
      </Modal>
    </div>
  )
}

export default Soporte
