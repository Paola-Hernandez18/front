# Sistema de Gestión de Tickets - Empresa de Desarrollo de Software

Sistema completo de gestión de tickets para empresas de desarrollo de software, con roles diferenciados (Cliente, Desarrollador, Administrador) y sistema de notificaciones en tiempo real.

---

## 📋 Tabla de Contenidos

- [Características](#características)
- [Tecnologías Utilizadas](#tecnologías-utilizadas)
- [Requisitos Previos](#requisitos-previos)
- [Instalación](#instalación)
- [Configuración](#configuración)
- [Cómo Probar la Aplicación](#cómo-probar-la-aplicación)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Roles y Funcionalidades](#roles-y-funcionalidades)
- [API Endpoints](#api-endpoints)

---

## ✨ Características

### 🎯 Sistema Multi-Rol
- **Cliente (Rol 1)**: Crear tickets, consultar historial, recibir notificaciones de respuestas
- **Desarrollador (Rol 2)**: Gestionar tickets asignados, actualizar estado y responder
- **Administrador (Rol 3+)**: Panel completo con CRUD, dashboard estadístico y gráficas interactivas

### 🔔 Notificaciones Inteligentes
- Sistema de notificaciones Toast al iniciar sesión
- Badge de contador en tiempo real
- Persistencia de notificaciones vistas en localStorage
- Verificación automática cada 30 segundos

### 📊 Dashboard Analítico
- Gráficas interactivas (Barras, Pastel, Líneas)
- Filtros por: Estado, Urgencia, Asignación
- Estadísticas en tiempo real
- Cards con métricas visuales

### 🎨 Gestión de Urgencia
- 🟢 **Baja**: Sin impacto en operaciones
- 🟡 **Media**: Impacto moderado
- 🟠 **Alta**: Afecta funcionalidad importante
- 🔴 **Crítica**: Sistema inoperativo (Emergencia)

### 🎫 Tipos de Tickets
- Consulta
- Reporte de Bug
- Nueva Funcionalidad
- Soporte Técnico
- Mejora

---

## 🛠️ Tecnologías Utilizadas

### Frontend
- **React 18.3.1** - Librería de componentes
- **Vite 6.0.7** - Build tool y dev server
- **React Router DOM 7.0.2** - Navegación y rutas protegidas
- **React Bootstrap 2.10.10** - Componentes UI
- **Bootstrap 5.3.8** - Framework CSS
- **Recharts 2.15.0** - Gráficas interactivas
- **ESLint 9** - Linter de código

### Backend (Requerido)
- Node.js + Express
- Base de datos SQL (MySQL/PostgreSQL)
- API REST en `http://localhost:3000/api`

---

## 📦 Requisitos Previos

Antes de comenzar, asegúrate de tener instalado:

- **Node.js** (versión 16 o superior)
- **npm** o **yarn**
- **Backend API** funcionando en `http://localhost:3000`
- Navegador web moderno (Chrome, Firefox, Edge)

---

## 🚀 Instalación

### 1. Clonar el repositorio

```bash
git clone <url-del-repositorio>
cd front
```

### 2. Instalar dependencias

```bash
npm install
```

Esto instalará todas las dependencias necesarias:
- react
- react-dom
- react-router-dom
- react-bootstrap
- bootstrap
- recharts

### 3. Verificar configuración

Asegúrate de que el archivo de configuración apunte al backend correcto. Las URL del API están en:
- `src/components/Login.jsx`
- `src/components/cliente/FormCliente.jsx`
- `src/components/cliente/HistorialSolicitudes.jsx`
- `src/components/soporte/SolicitudesAsignadas.jsx`
- `src/components/administrador/ListadoSolicitudes.jsx`
- `src/components/administrador/Dashboard.jsx`

URL por defecto: `http://localhost:3000/api`

---

## ⚙️ Configuración

### Variables de Entorno (Opcional)

Puedes crear un archivo `.env` en la raíz del proyecto:

```env
VITE_API_URL=http://localhost:3000/api
```

### Estructura de la Base de Datos

El backend debe tener las siguientes tablas:

**Tabla: usuarios**
- id
- nombre
- apellido
- nombre_completo
- contraseña
- rol_id / rol_numero
- rol_descripcion

**Tabla: solicitudes**
- id
- nombre_usuario
- tipo_solicitud
- nivel_prioridad
- descripcion
- estado
- usuario_soporte_id
- respuesta
- comentario
- created_at
- updated_at

---

## 🧪 Cómo Probar la Aplicación

### Paso 1: Iniciar el Backend

Asegúrate de que el servidor backend esté corriendo en `http://localhost:3000`

### Paso 2: Iniciar el Frontend

```bash
npm run dev
```

El servidor de desarrollo se iniciará en `http://localhost:3001` (o el puerto disponible)

### Paso 3: Acceder a la Aplicación

Abre tu navegador en: `http://localhost:3001`

### Paso 4: Probar los Diferentes Roles

#### 🧑 Como Cliente (Rol 1)
1. Inicia sesión con un usuario de rol 1
2. Crea una nueva solicitud desde "Nueva Solicitud"
3. Consulta el historial en "Mis Solicitudes"
4. Verifica las notificaciones cuando haya respuestas

#### 👨‍💻 Como Desarrollador (Rol 2)
1. Inicia sesión con un usuario de rol 2
2. Accede a "Mis Tickets Asignados"
3. Gestiona tickets: actualiza estado, agrega respuesta
4. Guarda los cambios

#### 👨‍💼 Como Administrador (Rol 3+)
1. Inicia sesión con un usuario de rol 3 o superior
2. **Gestión de Tickets**:
   - Ver todos los tickets
   - Filtrar por cliente, estado, fecha
   - Editar cualquier ticket
   - Eliminar tickets
   - Asignar desarrolladores
3. **Dashboard**:
   - Ver estadísticas generales
   - Filtrar gráficas por: Estado, Urgencia, Asignación
   - Cambiar tipo de gráfica: Barras, Pastel, Líneas
   - Analizar métricas del proyecto

### Paso 5: Probar Funcionalidades Clave

#### ✅ Crear Ticket con Urgencia
1. Como cliente, crea un ticket
2. Selecciona tipo: "Reporte de Bug"
3. Selecciona urgencia: "🔴 Crítica - Sistema inoperativo"
4. Asigna un desarrollador
5. Envía la solicitud

#### ✅ Responder Ticket
1. Como desarrollador, abre el ticket asignado
2. Cambia el estado a "En Proceso"
3. Agrega una respuesta detallada
4. Agrega un comentario adicional (opcional)
5. Guarda los cambios

#### ✅ Verificar Notificaciones
1. Cierra sesión como cliente
2. Inicia sesión nuevamente
3. Verifica el **badge rojo** en "Mis Solicitudes" (muestra cantidad de respuestas nuevas)
4. Verifica la **notificación Toast** en la parte superior
5. Haz clic en "Ver Respuesta Completa"
6. En el historial, haz clic en "📝 Ver Respuesta" para ver el modal completo

#### ✅ Dashboard y Gráficas
1. Como administrador, accede a "Dashboard"
2. Prueba los **filtros**:
   - Estado de Tickets
   - Nivel de Urgencia
   - Asignación
3. Prueba los **tipos de gráfica**:
   - 📊 Barras
   - 🥧 Pastel
   - 📈 Líneas
4. Verifica que las estadísticas sean correctas

### Paso 6: Verificar Rutas Protegidas

1. Sin iniciar sesión, intenta acceder a: `http://localhost:3001/init`
   - Debe redirigir a `/login`
2. Inicia sesión como cliente (rol 1)
3. Intenta acceder a: `http://localhost:3001/admin`
   - Debe redirigir a `/init` (tu panel correcto)
4. Inicia sesión como desarrollador (rol 2)
5. Intenta acceder a: `http://localhost:3001/init`
   - Debe redirigir a `/admin` (tu panel correcto)

---

## 📁 Estructura del Proyecto

```
front/
├── public/                 # Archivos estáticos
├── src/
│   ├── components/
│   │   ├── administrador/
│   │   │   ├── Dashboard.jsx
│   │   │   └── ListadoSolicitudes.jsx
│   │   ├── cliente/
│   │   │   ├── FormCliente.jsx
│   │   │   └── HistorialSolicitudes.jsx
│   │   ├── soporte/
│   │   │   └── SolicitudesAsignadas.jsx
│   │   └── Login.jsx
│   ├── pages/
│   │   ├── Administrador.jsx
│   │   ├── Init.jsx
│   │   └── Soporte.jsx
│   ├── styles/            # Archivos CSS
│   ├── utils/
│   │   └── ProtectedRoute.jsx
│   ├── App.jsx
│   └── main.jsx
├── .github/
│   └── copilot-instructions.md
├── package.json
├── vite.config.js
└── README.md
```

---

## 👥 Roles y Funcionalidades

### 🧑 Cliente (Rol 1)
**Ruta:** `/init`

**Funcionalidades:**
- ✍️ Crear nuevos tickets
- 📊 Ver historial de tickets propios
- 🔔 Recibir notificaciones de respuestas
- 📝 Ver respuestas en modal detallado
- 🚪 Cerrar sesión

---

### 👨‍💻 Desarrollador (Rol 2)
**Ruta:** `/admin`

**Funcionalidades:**
- 📋 Ver tickets asignados
- ✏️ Actualizar estado de tickets
- 💬 Agregar respuestas
- 📝 Agregar comentarios
- 🔄 Cambiar prioridad
- 🚪 Cerrar sesión

---

### 👨‍💼 Administrador (Rol 3+)
**Ruta:** `/dashboard`

**Funcionalidades:**
- 📊 Dashboard con gráficas interactivas
- 📋 Gestión completa de tickets (CRUD)
- 🔍 Filtros avanzados (cliente, estado, fecha)
- ✏️ Editar cualquier ticket
- 🗑️ Eliminar tickets
- 👤 Asignar/reasignar desarrolladores
- 📈 Análisis de métricas
- 🚪 Cerrar sesión

---

## 🌐 API Endpoints

El frontend consume los siguientes endpoints del backend:

### Autenticación
- `POST /api/login` - Iniciar sesión

### Solicitudes
- `GET /api/solicitudes` - Obtener todas las solicitudes
- `POST /api/solicitudes` - Crear nueva solicitud
- `PUT /api/solicitudes/:id` - Actualizar solicitud
- `DELETE /api/solicitudes/:id` - Eliminar solicitud

### Usuarios
- `GET /api/usuarios/rol/2` - Obtener usuarios con rol de desarrollador

---

## 🏗️ Comandos de Desarrollo

### Desarrollo
```bash
npm run dev
```
Inicia el servidor de desarrollo con hot-reload en `http://localhost:3001`

### Build de Producción
```bash
npm run build
```
Genera los archivos optimizados en el directorio `dist/`

### Vista Previa de Producción
```bash
npm run preview
```
Previsualiza la build de producción localmente

### Linting
```bash
npm run lint
```
Ejecuta ESLint para verificar el código

---

## 🎨 Paleta de Colores

### Estados
- **Pendiente**: `#f093fb` (Rosa)
- **En Espera**: `#4facfe` (Azul)
- **En Proceso**: `#43e97b` (Verde)
- **Finalizada**: `#fa709a` (Rosa claro)

### Urgencias
- **Baja**: `#fee140` (Amarillo)
- **Media**: `#4facfe` (Azul)
- **Alta**: `#f5576c` (Naranja)
- **Crítica**: `#ff0844` (Rojo)

---

## 🔒 Seguridad

- Rutas protegidas con `ProtectedRoute`
- Validación de roles en el frontend
- LocalStorage para persistencia de sesión
- Redirección automática según rol

---

## 📝 Notas Importantes

1. **Backend requerido**: Este frontend necesita un backend API funcional
2. **CORS**: El backend debe permitir peticiones desde `http://localhost:3001`
3. **LocalStorage**: Los datos de sesión se guardan en localStorage
4. **Notificaciones**: Las notificaciones vistas se persisten en localStorage
5. **Gráficas**: Las gráficas se actualizan automáticamente al cargar datos

---

## 🐛 Solución de Problemas

### Error: "Cannot connect to server"
- Verifica que el backend esté corriendo en `http://localhost:3000`
- Verifica que CORS esté configurado correctamente

### No aparecen notificaciones
- Limpia el localStorage: `localStorage.clear()`
- Recarga la página

### Gráficas no se muestran
- Verifica que recharts esté instalado: `npm install recharts`
- Revisa la consola del navegador para errores

### Rutas protegidas no funcionan
- Verifica que el usuario esté en localStorage
- Verifica que el rol esté correctamente almacenado

---

## 📄 Licencia

Este proyecto es parte de una prueba técnica.

---

## 👨‍💻 Autor

Desarrollado como prueba técnica para empresa de desarrollo de software.

---

## 🙏 Agradecimientos

- React Team
- Vite Team
- Recharts
- React Bootstrap
- Bootstrap
