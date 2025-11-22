import { useState } from 'react'
import { Modal } from 'react-bootstrap'
import { useNavigate } from 'react-router-dom'
import ListadoSolicitudes from '../components/administrador/ListadoSolicitudes'
import Dashboard from '../components/administrador/Dashboard'
import '../styles/Administrador.css'

const Administrador = () => {
  const [modalSolicitudes, setModalSolicitudes] = useState(false)
  const [modalDashboard, setModalDashboard] = useState(false)
  const navigate = useNavigate()

  const abrirModalSolicitudes = () => {
    setModalSolicitudes(true)
  }

  const cerrarModalSolicitudes = () => {
    setModalSolicitudes(false)
  }

  const abrirModalDashboard = () => {
    setModalDashboard(true)
  }

  const cerrarModalDashboard = () => {
    setModalDashboard(false)
  }

  const cerrarSesion = () => {
    localStorage.removeItem('user')
    localStorage.removeItem('token')
    navigate('/login')
  }

  return (
    <div className="administrador-container">
      <button className="btn-cerrar-sesion" onClick={cerrarSesion}>
        <span className="logout-icon">⏻</span>
        Cerrar Sesión
      </button>

      <div className="administrador-content-wrapper">
        <h1 className="administrador-titulo">Panel de Gestión</h1>
        
        <div className="administrador-botones">
          <button
            className="btn-nav-administrador"
            onClick={abrirModalSolicitudes}
          >
            <span className="btn-icon-administrador">📋</span>
            <h3 className="btn-nav-title-administrador">Gestión de Tickets</h3>
            <p className="btn-nav-description-administrador">Administra todos los requerimientos e incidencias</p>
          </button>

          <button
            className="btn-nav-administrador"
            onClick={abrirModalDashboard}
          >
            <span className="btn-icon-administrador">📊</span>
            <h3 className="btn-nav-title-administrador">Dashboard</h3>
            <p className="btn-nav-description-administrador">Métricas y estado del proyecto</p>
          </button>
        </div>
      </div>

      {/* Modal Solicitudes */}
      <Modal 
        show={modalSolicitudes} 
        onHide={cerrarModalSolicitudes}
        fullscreen={true}
      >
        <Modal.Body style={{ padding: 0, position: 'relative', height: '100vh', overflow: 'auto' }}>
          <button className="administrador-modal-close" onClick={cerrarModalSolicitudes}>
            ✕
          </button>
          <ListadoSolicitudes />
        </Modal.Body>
      </Modal>

      {/* Modal Dashboard */}
      <Modal 
        show={modalDashboard} 
        onHide={cerrarModalDashboard}
        fullscreen={true}
      >
        <Modal.Body style={{ padding: 0, position: 'relative', height: '100vh', overflow: 'auto' }}>
          <button className="administrador-modal-close" onClick={cerrarModalDashboard}>
            ✕
          </button>
          <Dashboard />
        </Modal.Body>
      </Modal>
    </div>
  )
}

export default Administrador
