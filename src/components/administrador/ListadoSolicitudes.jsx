import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Badge, Form, Row, Col, Button, Modal } from 'react-bootstrap'
import '../../styles/ListadoSolicitudes.css'

const ListadoSolicitudes = () => {
  const [solicitudes, setSolicitudes] = useState([])
  const [solicitudesFiltradas, setSolicitudesFiltradas] = useState([])
  const [loading, setLoading] = useState(true)
  const [filtros, setFiltros] = useState({
    cliente: '',
    estado: '',
    fecha: ''
  })
  const [modalGestion, setModalGestion] = useState(false)
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null)
  const [usuariosSoporte, setUsuariosSoporte] = useState([])
  const [formEdicion, setFormEdicion] = useState({
    nombre_usuario: '',
    tipo_solicitud: '',
    nivel_prioridad: '',
    descripcion: '',
    estado: '',
    usuario_soporte_id: '',
    respuesta: '',
    comentario: ''
  })

  useEffect(() => {
    cargarSolicitudes()
    cargarUsuariosSoporte()
  }, [])

  useEffect(() => {
    aplicarFiltros()
  }, [filtros, solicitudes])

  const cargarSolicitudes = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/solicitudes')
      const data = await response.json()
      console.log('Solicitudes cargadas:', data)

      if (response.ok) {
        let todasSolicitudes = []
        
        if (data.success && data.data) {
          todasSolicitudes = data.data
        } else if (Array.isArray(data)) {
          todasSolicitudes = data
        }

        setSolicitudes(todasSolicitudes)
        setSolicitudesFiltradas(todasSolicitudes)
      }
    } catch (error) {
      console.error('Error al cargar solicitudes:', error)
    } finally {
      setLoading(false)
    }
  }

  const cargarUsuariosSoporte = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/usuarios/rol/2')
      const data = await response.json()
      
      if (response.ok) {
        if (data.success && data.data) {
          setUsuariosSoporte(Array.isArray(data.data) ? data.data : [])
        } else if (Array.isArray(data)) {
          setUsuariosSoporte(data)
        }
      }
    } catch (error) {
      console.error('Error al cargar usuarios soporte:', error)
    }
  }

  const aplicarFiltros = () => {
    let resultado = [...solicitudes]

    // Filtro por cliente
    if (filtros.cliente) {
      resultado = resultado.filter(solicitud =>
        solicitud.nombre_usuario?.toLowerCase().includes(filtros.cliente.toLowerCase())
      )
    }

    // Filtro por estado
    if (filtros.estado) {
      resultado = resultado.filter(solicitud =>
        solicitud.estado === filtros.estado
      )
    }

    // Filtro por fecha
    if (filtros.fecha) {
      resultado = resultado.filter(solicitud => {
        const fechaSolicitud = new Date(solicitud.created_at).toISOString().split('T')[0]
        return fechaSolicitud === filtros.fecha
      })
    }

    setSolicitudesFiltradas(resultado)
  }

  const handleFiltroChange = (e) => {
    const { name, value } = e.target
    setFiltros(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const limpiarFiltros = () => {
    setFiltros({
      cliente: '',
      estado: '',
      fecha: ''
    })
  }

  const abrirModalGestion = (solicitud) => {
    setSolicitudSeleccionada(solicitud)
    setFormEdicion({
      nombre_usuario: solicitud.nombre_usuario || '',
      tipo_solicitud: solicitud.tipo_solicitud || '',
      nivel_prioridad: solicitud.nivel_prioridad || '',
      descripcion: solicitud.descripcion || '',
      estado: solicitud.estado || '',
      usuario_soporte_id: solicitud.usuario_soporte_id || '',
      respuesta: solicitud.respuesta || '',
      comentario: solicitud.comentario || ''
    })
    setModalGestion(true)
  }

  const cerrarModalGestion = () => {
    setModalGestion(false)
    setSolicitudSeleccionada(null)
    setFormEdicion({
      nombre_usuario: '',
      tipo_solicitud: '',
      nivel_prioridad: '',
      descripcion: '',
      estado: '',
      usuario_soporte_id: '',
      respuesta: '',
      comentario: ''
    })
  }

  const handleChangeEdicion = (e) => {
    const { name, value } = e.target
    setFormEdicion(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmitEdicion = async (e) => {
    e.preventDefault()
    
    try {
      const response = await fetch(`http://localhost:3000/api/solicitudes/${solicitudSeleccionada.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(formEdicion)
      })

      const data = await response.json()

      if (response.ok) {
        alert('Solicitud actualizada exitosamente')
        cerrarModalGestion()
        cargarSolicitudes()
      } else {
        alert(data.message || 'Error al actualizar la solicitud')
      }
    } catch (error) {
      console.error('Error al actualizar solicitud:', error)
      alert('No se pudo conectar con el servidor')
    }
  }

  const eliminarSolicitud = async (id) => {
    if (!window.confirm('¿Estás seguro de que deseas eliminar esta solicitud? Esta acción no se puede deshacer.')) {
      return
    }

    try {
      const response = await fetch(`http://localhost:3000/api/solicitudes/${id}`, {
        method: 'DELETE'
      })

      const data = await response.json()

      if (response.ok) {
        alert('Solicitud eliminada exitosamente')
        cargarSolicitudes()
      } else {
        alert(data.message || 'Error al eliminar la solicitud')
      }
    } catch (error) {
      console.error('Error al eliminar solicitud:', error)
      alert('No se pudo conectar con el servidor')
    }
  }

  const getEstadoBadge = (estado) => {
    const badges = {
      'pendiente': 'warning',
      'en-espera': 'info',
      'en_proceso': 'primary',
      'en-proceso': 'primary',
      'finalizada': 'success'
    }
    return badges[estado] || 'secondary'
  }

  const getPrioridadBadge = (prioridad) => {
    const badges = {
      'baja': 'success',
      'media': 'info',
      'alta': 'warning',
      'critica': 'danger'
    }
    return badges[prioridad] || 'secondary'
  }

  if (loading) {
    return <div className="text-center p-5">Cargando solicitudes...</div>
  }

  return (
    <div className="listado-solicitudes-container">
      <div className="listado-solicitudes-header">
        <h2>Gestión de Tickets</h2>
        <p>Administra todos los requerimientos e incidencias del sistema</p>
      </div>

      {/* Filtros */}
      <div className="filtros-container">
        <Row className="g-3 mb-4">
          <Col md={3}>
            <Form.Group>
              <Form.Label>Buscar por Cliente</Form.Label>
              <Form.Control
                type="text"
                name="cliente"
                placeholder="Nombre del cliente..."
                value={filtros.cliente}
                onChange={handleFiltroChange}
              />
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label>Estado</Form.Label>
              <Form.Select
                name="estado"
                value={filtros.estado}
                onChange={handleFiltroChange}
              >
                <option value="">Todos los estados</option>
                <option value="pendiente">Pendiente</option>
                <option value="en-espera">En Espera</option>
                <option value="en_proceso">En Proceso</option>
                <option value="finalizada">Finalizada</option>
              </Form.Select>
            </Form.Group>
          </Col>
          <Col md={3}>
            <Form.Group>
              <Form.Label>Fecha</Form.Label>
              <Form.Control
                type="date"
                name="fecha"
                value={filtros.fecha}
                onChange={handleFiltroChange}
              />
            </Form.Group>
          </Col>
          <Col md={3} className="d-flex align-items-end">
            <button className="btn-limpiar-filtros" onClick={limpiarFiltros}>
              Limpiar Filtros
            </button>
          </Col>
        </Row>
      </div>

      {/* Contador de resultados */}
      <div className="resultados-info">
        <p>Mostrando <strong>{solicitudesFiltradas.length}</strong> de <strong>{solicitudes.length}</strong> solicitudes</p>
      </div>

      {/* Tabla */}
      {solicitudesFiltradas.length === 0 ? (
        <div className="alert alert-info text-center">
          No se encontraron solicitudes con los filtros aplicados
        </div>
      ) : (
        <div className="tabla-container">
          <table className="tabla-solicitudes">
            <thead>
              <tr>
                <th>ID</th>
                <th>Cliente</th>
                <th>Tipo</th>
                <th>Prioridad</th>
                <th>Descripción</th>
                <th>Estado</th>
                <th>Desarrollador</th>
                <th>Fecha Creación</th>
                <th>Acciones</th>
              </tr>
            </thead>
            <tbody>
              {solicitudesFiltradas.map((solicitud) => (
                <tr key={solicitud.id}>
                  <td>{solicitud.id}</td>
                  <td>{solicitud.nombre_usuario || 'N/A'}</td>
                  <td className="tipo-celda">{solicitud.tipo_solicitud || 'N/A'}</td>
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
                  <td>{solicitud.nombre_soporte || 'Sin asignar'}</td>
                  <td>{solicitud.created_at ? new Date(solicitud.created_at).toLocaleString() : 'N/A'}</td>
                  <td>
                    <div className="acciones-cell">
                      <Button 
                        variant="warning" 
                        size="sm"
                        onClick={() => abrirModalGestion(solicitud)}
                        className="me-2"
                      >
                        ✏️ Editar
                      </Button>
                      <Button 
                        variant="danger" 
                        size="sm"
                        onClick={() => eliminarSolicitud(solicitud.id)}
                      >
                        🗑️ Eliminar
                      </Button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal de gestión */}
      {modalGestion && createPortal(
        <Modal 
          show={modalGestion} 
          onHide={cerrarModalGestion} 
          size="lg" 
          centered
          backdrop="static"
          keyboard={true}
          enforceFocus={false}
        >
          <Modal.Header closeButton>
            <Modal.Title>Gestionar Solicitud #{solicitudSeleccionada?.id}</Modal.Title>
          </Modal.Header>
          <Modal.Body>
            {solicitudSeleccionada && (
              <Form onSubmit={handleSubmitEdicion}>
                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Nombre Usuario</Form.Label>
                      <Form.Control
                        type="text"
                        name="nombre_usuario"
                        value={formEdicion.nombre_usuario}
                        onChange={handleChangeEdicion}
                        required
                      />
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Tipo de Solicitud</Form.Label>
                      <Form.Select
                        name="tipo_solicitud"
                        value={formEdicion.tipo_solicitud}
                        onChange={handleChangeEdicion}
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
                  </Col>
                </Row>

                <Row className="mb-3">
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Nivel de Urgencia/Prioridad</Form.Label>
                      <Form.Select
                        name="nivel_prioridad"
                        value={formEdicion.nivel_prioridad}
                        onChange={handleChangeEdicion}
                        required
                      >
                        <option value="">Seleccione la urgencia</option>
                        <option value="baja">🟢 Baja - No afecta operaciones</option>
                        <option value="media">🟡 Media - Impacto moderado</option>
                        <option value="alta">🟠 Alta - Afecta funcionalidad importante</option>
                        <option value="critica">🔴 Crítica - Sistema inoperativo</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                  <Col md={6}>
                    <Form.Group>
                      <Form.Label>Estado</Form.Label>
                      <Form.Select
                        name="estado"
                        value={formEdicion.estado}
                        onChange={handleChangeEdicion}
                        required
                      >
                        <option value="pendiente">Pendiente</option>
                        <option value="en-espera">En Espera</option>
                        <option value="en_proceso">En Proceso</option>
                        <option value="finalizada">Finalizada</option>
                      </Form.Select>
                    </Form.Group>
                  </Col>
                </Row>

                <Form.Group className="mb-3">
                  <Form.Label>Desarrollador Asignado</Form.Label>
                  <Form.Select
                    name="usuario_soporte_id"
                    value={formEdicion.usuario_soporte_id}
                    onChange={handleChangeEdicion}
                  >
                    <option value="">Sin asignar</option>
                    {usuariosSoporte.map((usuario) => (
                      <option key={usuario.id} value={usuario.id}>
                        {usuario.nombre_completo || `${usuario.nombre} ${usuario.apellido}`}
                      </option>
                    ))}
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Descripción</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="descripcion"
                    value={formEdicion.descripcion}
                    onChange={handleChangeEdicion}
                    required
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Respuesta</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="respuesta"
                    value={formEdicion.respuesta}
                    onChange={handleChangeEdicion}
                    placeholder="Respuesta del soporte"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Comentario</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={2}
                    name="comentario"
                    value={formEdicion.comentario}
                    onChange={handleChangeEdicion}
                    placeholder="Comentario adicional"
                  />
                </Form.Group>

                <div className="d-flex gap-2 justify-content-end">
                  <Button variant="secondary" onClick={cerrarModalGestion}>
                    Cancelar
                  </Button>
                  <Button variant="primary" type="submit">
                    Guardar Cambios
                  </Button>
                </div>
              </Form>
            )}
          </Modal.Body>
        </Modal>,
        document.body
      )}
    </div>
  )
}

export default ListadoSolicitudes
