import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom'
import LoginPage from './pages/LoginPage'
import Init from './pages/Init'
import Soporte from './pages/Soporte'
import Administrador from './pages/Administrador'
import { ProtectedRoute, PublicRoute } from './utils/ProtectedRoute'
import './styles/App.css'

function App() {
  return (
    <Router>
      <Routes>
        <Route path="/" element={<Navigate to="/login" replace />} />
        
        {/* Ruta pública - Login */}
        <Route 
          path="/login" 
          element={
            <PublicRoute>
              <LoginPage />
            </PublicRoute>
          } 
        />
        
        {/* Rutas protegidas - Solo para usuarios con rol 1 (cliente) */}
        <Route 
          path="/init" 
          element={
            <ProtectedRoute requiredRole={1}>
              <Init />
            </ProtectedRoute>
          } 
        />
        
        {/* Rutas protegidas - Solo para usuarios con rol 2 (soporte) */}
        <Route 
          path="/admin" 
          element={
            <ProtectedRoute requiredRole={2}>
              <Soporte />
            </ProtectedRoute>
          } 
        />
        
        {/* Rutas protegidas - Solo para usuarios con rol 3 (administrador) o cualquier rol autenticado */}
        <Route 
          path="/dashboard" 
          element={
            <ProtectedRoute>
              <Administrador />
            </ProtectedRoute>
          } 
        />
      </Routes>
    </Router>
  )
}

export default App
