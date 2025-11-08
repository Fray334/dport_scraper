# 🚀 Quick Start Guide - DPORT Scraper

## ⚡ Inicio Rápido (2 minutos)

### 1️⃣ Crear archivo `.env`

Crea un archivo llamado `.env` en la raíz del proyecto:

```env
DPORT_USERNAME=fjuarez
DPORT_PASSWORD=Camila41192828@
```

### 2️⃣ Instalar dependencias

```bash
# Backend
npm install

# Frontend
cd frontend
npm install
cd ..
```

### 3️⃣ Iniciar la aplicación

#### Windows (PowerShell):
```powershell
.\start-dev.ps1
```

#### Linux/Mac:
```bash
chmod +x start-dev.sh
./start-dev.sh
```

#### Manual (dos terminales):

**Terminal 1 - Backend:**
```bash
npm run server
```

**Terminal 2 - Frontend:**
```bash
npm run frontend
```

### 4️⃣ Usar la aplicación

1. Abre tu navegador en `http://localhost:5173`
2. Ingresa un código de documento (ej: `ECGYE25007741`)
3. Haz clic en **Buscar**
4. ¡Listo! Verás el resultado con el CREATORNAME

---

## 📝 Ejemplos de Códigos de Prueba

- `ECGYE25007741` → Creator: aglasinovich

---

## 🎯 Arquitectura

```
┌─────────────┐         ┌─────────────┐         ┌─────────────┐
│   React     │ ──────> │   Express   │ ──────> │  Puppeteer  │
│  Frontend   │  HTTP   │   Backend   │         │   Scraper   │
│  :5173      │         │   :3001     │         │   (DPORT)   │
└─────────────┘         └─────────────┘         └─────────────┘
```

---

## 🔧 Solución Rápida de Problemas

### ❌ Error: "Missing credentials"
- Asegúrate de crear el archivo `.env` con las credenciales correctas

### ❌ Error: "Cannot connect to server"
- Verifica que el backend esté corriendo en puerto 3001
- Ejecuta: `npm run server` en una terminal

### ❌ Frontend no carga
- Verifica que el frontend esté corriendo en puerto 5173
- Ejecuta: `npm run frontend` en otra terminal

### ❌ Navegador no abre
- Abre manualmente: `http://localhost:5173`

---

## 📚 Más Información

- Ver [README-FULLSTACK.md](README-FULLSTACK.md) para documentación completa
- Ver [README.md](README.md) para usar el scraper en modo CLI

---

## 🎉 ¡Eso es todo!

Tu aplicación DPORT Scraper está lista para usar.

**Happy Scraping! 🚢**

