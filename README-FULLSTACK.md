# DPORT Web Scraper - Full Stack Application

Sistema completo de scraping para DPORT con interfaz web React + Vite y API backend Express.

## 🎯 Características

### Frontend (React + Vite)
- ✅ Interfaz moderna y responsiva
- ✅ **Auto-inicialización con barra de progreso** 🎯
- ✅ Formulario de búsqueda intuitivo
- ✅ Visualización de resultados en tiempo real
- ✅ Manejo de estados de carga y errores
- ✅ Diseño atractivo con gradientes
- ✅ Feedback visual en tiempo real

### Backend (Express + Puppeteer)
- ✅ API RESTful
- ✅ Scraping automatizado con Puppeteer
- ✅ **Persistencia de sesión (85-90% más rápido)** 🚀
- ✅ CORS habilitado
- ✅ Manejo robusto de errores
- ✅ Logging detallado con métricas de tiempo

### Scraper
- ✅ Login automático a DPORT
- ✅ Selección de topología (LOGISTICS CALLAO - ARGENTINA)
- ✅ Navegación automática al módulo correcto
- ✅ **Sesión persistente** - Login solo una vez
- ✅ Búsqueda por código DOCUMENTO
- ✅ Extracción de CREATORNAME

### ⚡ Rendimiento & UX
- **Auto-inicialización:** Sistema se prepara automáticamente al cargar
- **Barra de progreso:** Feedback visual durante inicialización (30-40s)
- **Primera búsqueda:** 3-5 segundos (sistema ya está listo) 🚀
- **Búsquedas siguientes:** 3-5 segundos (solo búsqueda) ⚡
- **Mejora total:** 90% más rápido desde que ingresas el documento

## 📋 Requisitos

- Node.js (versión 18 o superior)
- npm
- Credenciales de acceso a DPORT

## 🚀 Instalación

### 1. Instalar dependencias del backend

```bash
npm install
```

### 2. Instalar dependencias del frontend

```bash
cd frontend
npm install
cd ..
```

### 3. Configurar credenciales

Crear archivo `.env` en la raíz del proyecto:

```env
DPORT_USERNAME=tu_usuario
DPORT_PASSWORD=tu_contraseña
```

## 🎮 Uso

### Opción 1: Ejecutar Frontend + Backend (Recomendado)

#### Terminal 1 - Backend:
```bash
npm run server
```

El servidor backend estará disponible en `http://localhost:3001`

#### Terminal 2 - Frontend:
```bash
npm run frontend
```

El frontend estará disponible en `http://localhost:5173`

### Opción 2: Solo Backend (API)

```bash
npm start
```

Luego puedes hacer peticiones POST a `http://localhost:3001/api/scrape`:

```bash
curl -X POST http://localhost:3001/api/scrape \
  -H "Content-Type: application/json" \
  -d '{"documento":"ECGYE25007741"}'
```

### Opción 3: CLI Original

Para usar el scraper en modo CLI (entrada interactiva por terminal):

```bash
npm run cli
```

## 📡 API Endpoints

### Health Check
```
GET /api/health
```

Respuesta:
```json
{
  "status": "ok",
  "message": "DPORT Scraper API is running"
}
```

### Scrape Document (Con Persistencia de Sesión)
```
POST /api/scrape
```

Body:
```json
{
  "documento": "ECGYE25007741"
}
```

Respuesta exitosa:
```json
{
  "success": true,
  "documento": "ECGYE25007741",
  "creatorName": "aglasinovich"
}
```

Respuesta de error:
```json
{
  "success": false,
  "error": "Mensaje de error"
}
```

### Reset Session
```
POST /api/reset-session
```

Reinicia la sesión del navegador (útil si hay problemas).

Respuesta:
```json
{
  "success": true,
  "message": "Session reset successfully"
}
```

## 🖥️ Estructura del Proyecto

```
dport-scraper/
├── frontend/               # Aplicación React + Vite
│   ├── src/
│   │   ├── App.jsx        # Componente principal
│   │   ├── App.css        # Estilos
│   │   └── index.css      # Estilos globales
│   ├── package.json
│   └── vite.config.js
├── server.js              # Servidor Express (API)
├── scraper-module.js      # Módulo de scraping (programático)
├── scraper.js             # Scraper CLI (interactivo)
├── package.json           # Dependencias del backend
├── .env                   # Credenciales (crear manualmente)
├── .gitignore
└── README-FULLSTACK.md    # Este archivo
```

## 🎨 Capturas de Pantalla

### Formulario de Búsqueda
![Formulario](docs/screenshot-form.png)

### Resultados
![Resultados](docs/screenshot-results.png)

## 🔧 Configuración Avanzada

### Cambiar Puerto del Backend

Editar `.env`:
```env
PORT=3001
```

### Cambiar Puerto del Frontend

Editar `frontend/vite.config.js`:
```javascript
export default defineConfig({
  server: {
    port: 5173
  }
})
```

### Modo Headless del Scraper

En `scraper-module.js`, cambiar:
```javascript
const browser = await puppeteer.launch({
  headless: true,  // true para headless, false para ver el navegador
  // ...
});
```

## 🐛 Solución de Problemas

### Error de CORS

Asegúrate de que el backend esté ejecutándose en el puerto correcto (3001) y que CORS esté habilitado.

### Error de Conexión en Frontend

Verifica que:
1. El backend esté ejecutándose (`npm run server`)
2. La URL en `App.jsx` sea correcta (`http://localhost:3001`)

### Error de Credenciales

Verifica que el archivo `.env` exista en la raíz del proyecto con las credenciales correctas.

### Timeout en el Scraper

Si el scraper tarda mucho o hace timeout, puede ser por:
- Conexión lenta a internet
- El sitio web está lento
- Aumentar los timeouts en `scraper-module.js`

## 📝 Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `npm start` | Inicia el servidor backend |
| `npm run server` | Inicia el servidor backend |
| `npm run frontend` | Inicia el frontend (Vite dev server) |
| `npm run cli` | Ejecuta el scraper en modo CLI |
| `npm run dev` | Alias para `npm run server` |

## 🔐 Seguridad

- ⚠️ **NUNCA** subas el archivo `.env` a repositorios públicos
- ⚠️ Las credenciales se almacenan solo localmente
- ⚠️ El archivo `.gitignore` está configurado para proteger información sensible
- ⚠️ Usa HTTPS en producción

## 📄 Licencia

ISC

## 🤝 Contribuciones

Este proyecto es de uso interno. Para mejoras o reportar problemas, contacta al equipo de desarrollo.

## 📞 Soporte

Para soporte técnico o consultas, contacta al administrador del sistema.

---

## 📖 Documentación Adicional

- [AUTO-INIT.md](AUTO-INIT.md) - **⭐ Auto-inicialización con barra de progreso**
- [OPTIMIZATION.md](OPTIMIZATION.md) - Detalles técnicos de la optimización de sesión
- [QUICKSTART.md](QUICKSTART.md) - Guía de inicio rápido
- [README.md](README.md) - Documentación del scraper CLI original

---

**Versión:** 2.1.0  
**Última actualización:** 2025  
**Features:**
- ✅ Persistencia de sesión (85-90% más rápido)
- ✅ Auto-inicialización con barra de progreso (UX mejorada) 🚀
- ✅ Sistema listo cuando tú lo estás ⚡

