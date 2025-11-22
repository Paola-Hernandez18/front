import { useState, useEffect } from 'react'
import { Card, Row, Col, Form, ButtonGroup, Button } from 'react-bootstrap'
import { BarChart, Bar, PieChart, Pie, LineChart, Line, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from 'recharts'
import '../../styles/Dashboard.css'

const Dashboard = () => {
  const [estadisticas, setEstadisticas] = useState({
    total: 0,
    porEstado: {
      pendiente: 0,
      en_espera: 0,
      en_proceso: 0,
      finalizada: 0
    },
    porPrioridad: {
      baja: 0,
      media: 0,
      alta: 0,
      critica: 0
    },
    asignadas: 0,
    sinAsignar: 0
  })
  const [loading, setLoading] = useState(true)
  const [tipoGrafica, setTipoGrafica] = useState('estado')
  const [estiloGrafica, setEstiloGrafica] = useState('barras')

  useEffect(() => {
    cargarEstadisticas()
  }, [])

  const cargarEstadisticas = async () => {
    try {
      const response = await fetch('http://localhost:3000/api/solicitudes')
      const data = await response.json()

      if (response.ok) {
        let solicitudes = []
        
        if (data.success && data.data) {
          solicitudes = data.data
        } else if (Array.isArray(data)) {
          solicitudes = data
        }

        // Calcular estadísticas
        const stats = {
          total: solicitudes.length,
          porEstado: {
            pendiente: solicitudes.filter(s => s.estado === 'pendiente').length,
            en_espera: solicitudes.filter(s => s.estado === 'en-espera' || s.estado === 'en_espera').length,
            en_proceso: solicitudes.filter(s => s.estado === 'en-proceso' || s.estado === 'en_proceso').length,
            finalizada: solicitudes.filter(s => s.estado === 'finalizada').length
          },
          porPrioridad: {
            baja: solicitudes.filter(s => s.nivel_prioridad === 'baja').length,
            media: solicitudes.filter(s => s.nivel_prioridad === 'media').length,
            alta: solicitudes.filter(s => s.nivel_prioridad === 'alta').length,
            critica: solicitudes.filter(s => s.nivel_prioridad === 'critica').length
          },
          asignadas: solicitudes.filter(s => s.usuario_soporte_id != null).length,
          sinAsignar: solicitudes.filter(s => s.usuario_soporte_id == null).length
        }

        setEstadisticas(stats)
      }
    } catch (error) {
      console.error('Error al cargar estadísticas:', error)
    } finally {
      setLoading(false)
    }
  }

  // Preparar datos para gráficas - Colores corporativos neutros
  const datosEstado = [
    { nombre: 'Pendientes', valor: estadisticas.porEstado.pendiente, color: '#95a5a6' },
    { nombre: 'En Espera', valor: estadisticas.porEstado.en_espera, color: '#5dade2' },
    { nombre: 'En Proceso', valor: estadisticas.porEstado.en_proceso, color: '#1abc9c' },
    { nombre: 'Finalizadas', valor: estadisticas.porEstado.finalizada, color: '#27ae60' }
  ]

  const datosPrioridad = [
    { nombre: 'Baja', valor: estadisticas.porPrioridad.baja, color: '#7f8c8d' },
    { nombre: 'Media', valor: estadisticas.porPrioridad.media, color: '#3498db' },
    { nombre: 'Alta', valor: estadisticas.porPrioridad.alta, color: '#e67e22' },
    { nombre: 'Crítica', valor: estadisticas.porPrioridad.critica, color: '#e74c3c' }
  ]

  const datosAsignacion = [
    { nombre: 'Asignadas', valor: estadisticas.asignadas, color: '#16a085' },
    { nombre: 'Sin Asignar', valor: estadisticas.sinAsignar, color: '#bdc3c7' }
  ]

  const obtenerDatosGrafica = () => {
    switch(tipoGrafica) {
      case 'estado':
        return datosEstado
      case 'prioridad':
        return datosPrioridad
      case 'asignacion':
        return datosAsignacion
      default:
        return datosEstado
    }
  }

  const renderGrafica = () => {
    const datos = obtenerDatosGrafica()

    if (estiloGrafica === 'barras') {
      return (
        <ResponsiveContainer width="100%" height={400}>
          <BarChart data={datos}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="nombre" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Bar dataKey="valor" name="Cantidad">
              {datos.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      )
    } else if (estiloGrafica === 'pastel') {
      return (
        <ResponsiveContainer width="100%" height={400}>
          <PieChart>
            <Pie
              data={datos}
              cx="50%"
              cy="50%"
              labelLine={true}
              label={({ nombre, valor, percent }) => `${nombre}: ${valor} (${(percent * 100).toFixed(0)}%)`}
              outerRadius={120}
              fill="#8884d8"
              dataKey="valor"
            >
              {datos.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      )
    } else {
      return (
        <ResponsiveContainer width="100%" height={400}>
          <LineChart data={datos}>
            <CartesianGrid strokeDasharray="3 3" />
            <XAxis dataKey="nombre" />
            <YAxis />
            <Tooltip />
            <Legend />
            <Line type="monotone" dataKey="valor" name="Cantidad" stroke="#8884d8" strokeWidth={3} />
          </LineChart>
        </ResponsiveContainer>
      )
    }
  }

  if (loading) {
    return <div className="text-center p-5">Cargando estadísticas...</div>
  }

  return (
    <div className="dashboard-container">
      <div className="dashboard-header">
        <h2>Dashboard Ejecutivo</h2>
        <p>Sistema de Gestión de Tickets - Análisis y Métricas</p>
      </div>

      {/* Total de solicitudes */}
      <Row className="mb-4">
        <Col md={12}>
          <Card className="stat-card stat-card-total">
            <Card.Body className="text-center">
              <h3 className="stat-title">Total de Tickets</h3>
              <h1 className="stat-number">{estadisticas.total}</h1>
            </Card.Body>
          </Card>
        </Col>
      </Row>

      {/* Sección de Gráficas Interactivas */}
      <div className="dashboard-section graficas-section">
        <h4 className="section-title">📊 Análisis Gráfico</h4>
        <Card className="grafica-card">
          <Card.Body>
            {/* Controles de filtrado */}
            <div className="controles-grafica">
              <Row className="mb-3">
                <Col md={6}>
                  <Form.Group>
                    <Form.Label><strong>Filtrar por:</strong></Form.Label>
                    <Form.Select 
                      value={tipoGrafica} 
                      onChange={(e) => setTipoGrafica(e.target.value)}
                      className="select-filtro"
                    >
                      <option value="estado">Estado de Tickets</option>
                      <option value="prioridad">Nivel de Urgencia</option>
                      <option value="asignacion">Asignación</option>
                    </Form.Select>
                  </Form.Group>
                </Col>
                <Col md={6}>
                  <Form.Group>
                    <Form.Label><strong>Tipo de Gráfica:</strong></Form.Label>
                    <ButtonGroup className="w-100">
                      <Button 
                        variant={estiloGrafica === 'barras' ? 'primary' : 'outline-primary'}
                        onClick={() => setEstiloGrafica('barras')}
                      >
                        📊 Barras
                      </Button>
                      <Button 
                        variant={estiloGrafica === 'pastel' ? 'primary' : 'outline-primary'}
                        onClick={() => setEstiloGrafica('pastel')}
                      >
                        🥧 Pastel
                      </Button>
                      <Button 
                        variant={estiloGrafica === 'lineas' ? 'primary' : 'outline-primary'}
                        onClick={() => setEstiloGrafica('lineas')}
                      >
                        📈 Líneas
                      </Button>
                    </ButtonGroup>
                  </Form.Group>
                </Col>
              </Row>
            </div>

            {/* Renderizar gráfica */}
            <div className="grafica-contenedor">
              {renderGrafica()}
            </div>

            {/* Resumen de datos */}
            <div className="resumen-datos mt-3">
              <Row>
                {obtenerDatosGrafica().map((dato, index) => (
                  <Col key={index} md={3} sm={6} className="mb-2">
                    <div className="dato-item" style={{ borderLeft: `4px solid ${dato.color}` }}>
                      <strong>{dato.nombre}:</strong> {dato.valor}
                    </div>
                  </Col>
                ))}
              </Row>
            </div>
          </Card.Body>
        </Card>
      </div>

      {/* Entradas por Estado */}
      <div className="dashboard-section">
        <h4 className="section-title">📥 Entradas por Estado</h4>
        <Card className="metrics-container">
          <Card.Body>
            <Row className="g-3">
              <Col md={3} sm={6}>
                <div className="metric-item metric-pendiente">
                  <div className="metric-header">
                    <span className="metric-icon">📋</span>
                    <span className="metric-badge">Pendientes</span>
                  </div>
                  <div className="metric-body">
                    <h2 className="metric-number">{estadisticas.porEstado.pendiente}</h2>
                    <p className="metric-label">Tickets en espera de asignación</p>
                  </div>
                  <div className="metric-footer">
                    <div className="metric-bar" style={{ width: `${estadisticas.total > 0 ? (estadisticas.porEstado.pendiente / estadisticas.total * 100) : 0}%`, background: '#95a5a6' }}></div>
                  </div>
                </div>
              </Col>
              <Col md={3} sm={6}>
                <div className="metric-item metric-espera">
                  <div className="metric-header">
                    <span className="metric-icon">⏸️</span>
                    <span className="metric-badge">En Espera</span>
                  </div>
                  <div className="metric-body">
                    <h2 className="metric-number">{estadisticas.porEstado.en_espera}</h2>
                    <p className="metric-label">Pausados temporalmente</p>
                  </div>
                  <div className="metric-footer">
                    <div className="metric-bar" style={{ width: `${estadisticas.total > 0 ? (estadisticas.porEstado.en_espera / estadisticas.total * 100) : 0}%`, background: '#5dade2' }}></div>
                  </div>
                </div>
              </Col>
              <Col md={3} sm={6}>
                <div className="metric-item metric-proceso">
                  <div className="metric-header">
                    <span className="metric-icon">⚙️</span>
                    <span className="metric-badge">En Proceso</span>
                  </div>
                  <div className="metric-body">
                    <h2 className="metric-number">{estadisticas.porEstado.en_proceso}</h2>
                    <p className="metric-label">Tickets en desarrollo</p>
                  </div>
                  <div className="metric-footer">
                    <div className="metric-bar" style={{ width: `${estadisticas.total > 0 ? (estadisticas.porEstado.en_proceso / estadisticas.total * 100) : 0}%`, background: '#1abc9c' }}></div>
                  </div>
                </div>
              </Col>
              <Col md={3} sm={6}>
                <div className="metric-item metric-finalizada">
                  <div className="metric-header">
                    <span className="metric-icon">✓</span>
                    <span className="metric-badge">Finalizadas</span>
                  </div>
                  <div className="metric-body">
                    <h2 className="metric-number">{estadisticas.porEstado.finalizada}</h2>
                    <p className="metric-label">Tickets completados</p>
                  </div>
                  <div className="metric-footer">
                    <div className="metric-bar" style={{ width: `${estadisticas.total > 0 ? (estadisticas.porEstado.finalizada / estadisticas.total * 100) : 0}%`, background: '#27ae60' }}></div>
                  </div>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </div>

      {/* Entradas por Urgencia */}
      <div className="dashboard-section">
        <h4 className="section-title">⚡ Entradas por Nivel de Urgencia</h4>
        <Card className="metrics-container">
          <Card.Body>
            <Row className="g-3">
              <Col md={3} sm={6}>
                <div className="metric-item metric-urgencia-baja">
                  <div className="metric-header">
                    <span className="metric-icon priority-low">●</span>
                    <span className="metric-badge">Baja</span>
                  </div>
                  <div className="metric-body">
                    <h2 className="metric-number">{estadisticas.porPrioridad.baja}</h2>
                    <p className="metric-label">Sin impacto operativo</p>
                    <div className="priority-indicator low"></div>
                  </div>
                  <div className="metric-footer">
                    <span className="metric-percentage">
                      {estadisticas.total > 0 ? Math.round((estadisticas.porPrioridad.baja / estadisticas.total) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </Col>
              <Col md={3} sm={6}>
                <div className="metric-item metric-urgencia-media">
                  <div className="metric-header">
                    <span className="metric-icon priority-medium">●</span>
                    <span className="metric-badge">Media</span>
                  </div>
                  <div className="metric-body">
                    <h2 className="metric-number">{estadisticas.porPrioridad.media}</h2>
                    <p className="metric-label">Impacto moderado</p>
                    <div className="priority-indicator medium"></div>
                  </div>
                  <div className="metric-footer">
                    <span className="metric-percentage">
                      {estadisticas.total > 0 ? Math.round((estadisticas.porPrioridad.media / estadisticas.total) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </Col>
              <Col md={3} sm={6}>
                <div className="metric-item metric-urgencia-alta">
                  <div className="metric-header">
                    <span className="metric-icon priority-high">●</span>
                    <span className="metric-badge">Alta</span>
                  </div>
                  <div className="metric-body">
                    <h2 className="metric-number">{estadisticas.porPrioridad.alta}</h2>
                    <p className="metric-label">Afecta funcionalidad</p>
                    <div className="priority-indicator high"></div>
                  </div>
                  <div className="metric-footer">
                    <span className="metric-percentage">
                      {estadisticas.total > 0 ? Math.round((estadisticas.porPrioridad.alta / estadisticas.total) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </Col>
              <Col md={3} sm={6}>
                <div className="metric-item metric-urgencia-critica">
                  <div className="metric-header">
                    <span className="metric-icon priority-critical">●</span>
                    <span className="metric-badge">Crítica</span>
                  </div>
                  <div className="metric-body">
                    <h2 className="metric-number">{estadisticas.porPrioridad.critica}</h2>
                    <p className="metric-label">Emergencia - Requiere atención inmediata</p>
                    <div className="priority-indicator critical"></div>
                  </div>
                  <div className="metric-footer">
                    <span className="metric-percentage">
                      {estadisticas.total > 0 ? Math.round((estadisticas.porPrioridad.critica / estadisticas.total) * 100) : 0}%
                    </span>
                  </div>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </div>

      {/* Asignación de Entradas */}
      <div className="dashboard-section">
        <h4 className="section-title">👥 Distribución de Entradas</h4>
        <Card className="metrics-container assignment-container">
          <Card.Body>
            <Row className="align-items-stretch">
              <Col md={5}>
                <div className="assignment-card assigned">
                  <div className="assignment-icon">
                    <span>✓</span>
                  </div>
                  <div className="assignment-details">
                    <h3 className="assignment-title">Entradas Asignadas</h3>
                    <h1 className="assignment-number">{estadisticas.asignadas}</h1>
                    <p className="assignment-description">Tickets con desarrollador asignado</p>
                    <div className="assignment-percentage">
                      <div className="percentage-bar">
                        <div 
                          className="percentage-fill assigned-fill" 
                          style={{ width: `${estadisticas.total > 0 ? Math.round((estadisticas.asignadas / estadisticas.total) * 100) : 0}%` }}
                        ></div>
                      </div>
                      <span className="percentage-text">
                        {estadisticas.total > 0 ? Math.round((estadisticas.asignadas / estadisticas.total) * 100) : 0}% del total
                      </span>
                    </div>
                  </div>
                </div>
              </Col>
              <Col md={2} className="d-flex align-items-center justify-content-center">
                <div className="assignment-divider">
                  <div className="divider-line"></div>
                  <span className="divider-icon">⚖️</span>
                  <div className="divider-line"></div>
                </div>
              </Col>
              <Col md={5}>
                <div className="assignment-card unassigned">
                  <div className="assignment-icon">
                    <span>!</span>
                  </div>
                  <div className="assignment-details">
                    <h3 className="assignment-title">Entradas Sin Asignar</h3>
                    <h1 className="assignment-number">{estadisticas.sinAsignar}</h1>
                    <p className="assignment-description">Tickets pendientes de asignación</p>
                    <div className="assignment-percentage">
                      <div className="percentage-bar">
                        <div 
                          className="percentage-fill unassigned-fill" 
                          style={{ width: `${estadisticas.total > 0 ? Math.round((estadisticas.sinAsignar / estadisticas.total) * 100) : 0}%` }}
                        ></div>
                      </div>
                      <span className="percentage-text">
                        {estadisticas.total > 0 ? Math.round((estadisticas.sinAsignar / estadisticas.total) * 100) : 0}% del total
                      </span>
                    </div>
                  </div>
                </div>
              </Col>
            </Row>
          </Card.Body>
        </Card>
      </div>
    </div>
  )
}

export default Dashboard
