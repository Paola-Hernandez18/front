import { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { Badge, Button, Modal, Form } from 'react-bootstrap'
import '../../styles/SolicitudesAsignadas.css'

const SolicitudesAsignadas = () => {
  const [solicitudes, setSolicitudes] = useState([])
  const [loading, setLoading] = useState(true)
  const [modalAccion, setModalAccion] = useState(false)
  const [solicitudSeleccionada, setSolicitudSeleccionada] = useState(null)
  const [accionForm, setAccionForm] = useState({
    estado: '',
    respuesta: '',
    comentario: ''
  })

  useEffect(() => {
    cargarSolicitudesAsignadas()
  }, [])

  const cargarSolicitudesAsignadas = async () => {
    try {
      // Obtener el usuario logueado del localStorage
      const userDataString = localStorage.getItem('user')
      console.log('Usuario logueado (raw):', userDataString)
      
      const userData = JSON.parse(userDataString)
      console.log('Usuario logueado (parsed):', userData)
      
      // El backend retorna el usuario dentro de data.data
      let usuarioId = null
      
      if (userData && userData.data && userData.data.id) {
        usuarioId = userData.data.id
      } else if (userData && userData.id) {
        usuarioId = userData.id
      }
      
      console.log('ID extraído:', usuarioId)
      
      if (!usuarioId) {
        console.error('No se encontró información del usuario')
        return
      }

      console.log('Buscando solicitudes para usuario ID:', usuarioId)

      // Obtener todas las solicitudes
      const response = await fetch('http://localhost:3000/api/solicitudes')
      const data = await response.json()
      console.log('Todas las solicitudes:', data)

      if (response.ok) {
        // Filtrar solicitudes donde usuario_soporte coincida con el ID del usuario logueado
        let todasSolicitudes = []
        
        if (data.success && data.data) {
          todasSolicitudes = data.data
        } else if (Array.isArray(data)) {
          todasSolicitudes = data
        }

        console.log('Total solicitudes:', todasSolicitudes.length)
        
        // El backend retorna usuario_soporte_id en lugar de usuario_soporte
        const solicitudesFiltradas = todasSolicitudes.filter(solicitud => {
          const asignado = solicitud.usuario_soporte_id == usuarioId || solicitud.usuario_soporte == usuarioId
          console.log(`Solicitud ${solicitud.id}: usuario_soporte_id=${solicitud.usuario_soporte_id}, usuario_soporte=${solicitud.usuario_soporte}, usuarioId=${usuarioId}, asignado=${asignado}`)
          return asignado
        })
        
        console.log('Solicitudes asignadas:', solicitudesFiltradas)
        setSolicitudes(solicitudesFiltradas)
      }
    } catch (error) {
      console.error('Error al cargar solicitudes asignadas:', error)
    } finally {
      setLoading(false)
    }
  }

  const getEstadoBadge = (estado) => {
    const badges = {
      'pendiente': 'warning',
      'en-espera': 'info',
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

  const abrirModalAccion = (solicitud) => {
    setSolicitudSeleccionada(solicitud)
    setAccionForm({
      estado: solicitud.estado,
      respuesta: solicitud.respuesta || '',
      comentario: ''
    })
    setModalAccion(true)
  }

  const cerrarModalAccion = () => {
    setModalAccion(false)
    setSolicitudSeleccionada(null)
    setAccionForm({
      estado: '',
      respuesta: '',
      comentario: ''
    })
  }

  const handleChangeAccion = (e) => {
    const { name, value } = e.target
    setAccionForm(prev => ({
      ...prev,
      [name]: value
    }))
  }

  const handleSubmitAccion = async (e) => {
    e.preventDefault()
    
    try {
      const response = await fetch(`http://localhost:3000/api/solicitudes/${solicitudSeleccionada.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          estado: accionForm.estado,
          respuesta: accionForm.respuesta,
          comentario: accionForm.comentario
        })
      })

      const data = await response.json()

      if (response.ok) {
        alert('Solicitud actualizada exitosamente')
        cerrarModalAccion()
        cargarSolicitudesAsignadas() // Recargar la lista
      } else {
        alert(data.message || 'Error al actualizar la solicitud')
      }
    } catch (error) {
      console.error('Error al actualizar solicitud:', error)
      alert('No se pudo conectar con el servidor')
    }
  }

  if (loading) {
    return <div className="text-center p-5">Cargando solicitudes...</div>
  }

  return (
    <div className="solicitudes-asignadas-container">
      <div className="solicitudes-asignadas-header">
        <h2>Tickets Asignados</h2>
        <p>Gestiona los requerimientos e incidencias de desarrollo</p>
      </div>

      {solicitudes.length === 0 ? (
        <div className="alert alert-info text-center">
          No tienes solicitudes asignadas en este momento
        </div>
      ) : (
        <div className="tabla-container">
          <table className="tabla-solicitudes">
            <thead>
              <tr>
                <th>ID</th>
                <th>Usuario</th>
                <th>Tipo</th>
                <th>Prioridad</th>
                <th>Descripción</th>
                <th>Estado</th>
                <th>Fecha</th>
                <th>Acciones</th>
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
                  <td>{solicitud.created_at ? new Date(solicitud.created_at).toLocaleString() : 'N/A'}</td>
                  <td>
                    <Button 
                      variant="primary" 
                      size="sm"
                      onClick={() => abrirModalAccion(solicitud)}
                    >
                      Gestionar
                    </Button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Modal para gestionar solicitud */}
      {modalAccion && createPortal(
        <Modal 
          show={modalAccion} 
          onHide={cerrarModalAccion} 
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
            <div>
              <div className="info-solicitud mb-4">
                <p><strong>Usuario:</strong> {solicitudSeleccionada.nombre_usuario}</p>
                <p><strong>Tipo:</strong> {solicitudSeleccionada.tipo_solicitud}</p>
                <p><strong>Descripción:</strong> {solicitudSeleccionada.descripcion}</p>
                <p>
                  <strong>Prioridad:</strong>{' '}
                  <Badge bg={getPrioridadBadge(solicitudSeleccionada.nivel_prioridad)}>
                    {solicitudSeleccionada.nivel_prioridad}
                  </Badge>
                </p>
              </div>

              <Form onSubmit={handleSubmitAccion}>
                <Form.Group className="mb-3">
                  <Form.Label>Estado de la Solicitud</Form.Label>
                  <Form.Select
                    name="estado"
                    value={accionForm.estado}
                    onChange={handleChangeAccion}
                    required
                  >
                    <option value="pendiente">Pendiente</option>
                    <option value="en-espera">En Espera</option>
                    <option value="en-proceso">En Proceso</option>
                    <option value="finalizada">Finalizada</option>
                  </Form.Select>
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Respuesta</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="respuesta"
                    value={accionForm.respuesta}
                    onChange={handleChangeAccion}
                    placeholder="Ingrese la respuesta a la solicitud"
                  />
                </Form.Group>

                <Form.Group className="mb-3">
                  <Form.Label>Comentario</Form.Label>
                  <Form.Control
                    as="textarea"
                    rows={3}
                    name="comentario"
                    value={accionForm.comentario}
                    onChange={handleChangeAccion}
                    placeholder="Agregue un comentario adicional"
                  />
                </Form.Group>

                <div className="d-flex gap-2 justify-content-end">
                  <Button variant="secondary" onClick={cerrarModalAccion}>
                    Cancelar
                  </Button>
                  <Button variant="primary" type="submit">
                    Guardar Cambios
                  </Button>
                </div>
              </Form>
            </div>
          )}
        </Modal.Body>
      </Modal>,
      document.body
      )}
    </div>
  )
}

export default SolicitudesAsignadas
