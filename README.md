# DPORT Web Scraper

Web scraper automatizado para el portal DPORT usando Node.js y Puppeteer.

## Características

- ✅ Entrada dinámica del código DOCUMENTO a buscar
- ✅ Automatiza el inicio de sesión en https://www.dpwc.com.pe/Account/LogOn
- ✅ Selección automática de topología (LOGISTICS CALLAO - ARGENTINA)
- ✅ Navegación automática al módulo de Registro Servicio Integral Logístico
- ✅ Búsqueda automática por código DOCUMENTO
- ✅ Extracción del valor CREATORNAME
- ✅ Credenciales cargadas desde archivo `.env` (seguro)
- ✅ Navegador visible para depuración
- ✅ Manejo de errores robusto

## Requisitos

- Node.js (versión 18 o superior recomendada)
- npm o yarn

## Instalación

1. **Clonar o descargar el proyecto**

2. **Instalar dependencias:**

```bash
npm install
```

3. **Configurar credenciales:**

Crear un archivo `.env` en la raíz del proyecto con el siguiente contenido:

```env
DPORT_USERNAME=tu_usuario
DPORT_PASSWORD=tu_contraseña
```

**IMPORTANTE:** El archivo `.env` está incluido en `.gitignore` para proteger tus credenciales.

## Uso

### Ejecutar el scraper:

```bash
npm start
```

o

```bash
node scraper.js
```

Al ejecutar el scraper, se te solicitará ingresar el código DOCUMENTO a buscar:

```
╔═══════════════════════════════════════════╗
║     DPORT Web Scraper - Version 1.0      ║
╚═══════════════════════════════════════════╝

📝 Ingrese el código DOCUMENTO a buscar: ECGYE25007741

✅ Código ingresado: ECGYE25007741
```

El scraper entonces:
- Iniciará sesión automáticamente
- Navegará al módulo de Registro Servicio Integral Logístico
- Buscará el documento especificado
- Extraerá y mostrará el CREATORNAME

## Funcionamiento

El script realiza los siguientes pasos:

1. ✅ Solicita el código DOCUMENTO a buscar (entrada dinámica)
2. ✅ Carga las credenciales desde el archivo `.env`
3. ✅ Abre un navegador Chrome/Chromium (visible)
4. ✅ Navega a la página de login de DPORT
5. ✅ Completa los campos de usuario y contraseña
6. ✅ Envía el formulario de inicio de sesión
7. ✅ Selecciona la topología "LOGISTICS CALLAO - ARGENTINA" (si es necesario)
8. ✅ Navega al menú Servicios → Registro Servicio Integral Logístico
9. ✅ Busca el código DOCUMENTO ingresado
10. ✅ Extrae el valor de CREATORNAME del resultado
11. ⏸️ Mantiene el navegador abierto para inspección manual

## Resultado

Al completar exitosamente, el scraper mostrará:

```
✅ CREATORNAME found: aglasinovich

📊 === RESULT ===
   DOCUMENTO: ECGYE25007741
   CREATORNAME: aglasinovich
================
```

## Personalización

### Cambiar el código DOCUMENTO por defecto (opcional)

Puedes agregar una variable de entorno en `.env` para tener un valor predeterminado:

```env
DPORT_DOCUMENTO=ECGYE25007741
```

Luego modifica el scraper para usarlo cuando no se ingrese nada:

```javascript
const documento = await promptUser('📝 Ingrese el código DOCUMENTO a buscar: ') || process.env.DPORT_DOCUMENTO;
```

### Agregar más datos a extraer

Para extraer más información del resultado, busca el comentario en `scraper.js`:

```javascript
// Extract CREATORNAME value
```

Y agrega más selectores según necesites.

### Modo headless

Para ejecutar sin ventana visible (modo producción), modifica en `scraper.js`:

```javascript
const browser = await puppeteer.launch({
  headless: true,  // Cambiar a true
  // ...
});
```

### Auto-cerrar navegador

Por defecto, el navegador permanece abierto para inspección. Para cerrarlo automáticamente, descomenta al final de `scraper.js`:

```javascript
await browser.close();
```

## Estructura del Proyecto

```
dport-scraper/
├── scraper.js          # Script principal
├── package.json        # Dependencias y configuración
├── .env               # Credenciales (no versionado)
├── .gitignore         # Archivos ignorados por git
└── README.md          # Este archivo
```

## Solución de Problemas

### Error: Missing credentials

Asegúrate de que el archivo `.env` existe y contiene las variables:
- `DPORT_USERNAME`
- `DPORT_PASSWORD`

### Error: Timeout waiting for selector

La página puede tardar en cargar. Ajusta los timeouts en el código si es necesario.

### Login falla silenciosamente

Verifica que las credenciales sean correctas. El script mostrará una advertencia si permanece en la página de login después de enviar el formulario.

## Seguridad

- ⚠️ **NUNCA** subas el archivo `.env` a repositorios públicos
- ⚠️ Las credenciales se cargan desde variables de entorno
- ⚠️ El archivo `.gitignore` está configurado para proteger información sensible

## Licencia

ISC

## Notas

Este scraper está configurado para ejecutarse con el navegador visible (`headless: false`) para facilitar la depuración y verificación del proceso de login.

