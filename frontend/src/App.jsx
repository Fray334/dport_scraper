import { useState, useEffect } from 'react';
import './App.css';

function App() {
  const [documento, setDocumento] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  
  // Initialization states
  const [initStatus, setInitStatus] = useState('not_started');
  const [initProgress, setInitProgress] = useState(0);
  const [isReady, setIsReady] = useState(false);

  // Pre-initialize session when component mounts
  useEffect(() => {
    const initializeSession = async () => {
      try {
        // Start pre-initialization
        const response = await fetch('http://localhost:3001/api/pre-initialize', {
          method: 'POST',
        });
        
        if (!response.ok) {
          throw new Error('Failed to start initialization');
        }

        // Start polling for status updates
        const pollInterval = setInterval(async () => {
          try {
            const statusResponse = await fetch('http://localhost:3001/api/init-status');
            const statusData = await statusResponse.json();
            
            setInitStatus(statusData.status);
            setInitProgress(statusData.progress);
            setIsReady(statusData.isReady);

            // Stop polling when ready or error
            if (statusData.status === 'ready' || statusData.status === 'error') {
              clearInterval(pollInterval);
            }
          } catch (err) {
            console.error('Error checking status:', err);
          }
        }, 1000); // Poll every second

        // Cleanup interval on unmount
        return () => clearInterval(pollInterval);
      } catch (err) {
        console.error('Error initializing:', err);
        setError('Error al inicializar el sistema. Recarga la página.');
        setInitStatus('error');
      }
    };

    initializeSession();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!documento.trim()) {
      setError('Por favor ingrese un código de documento');
      return;
    }

    setLoading(true);
    setError(null);
    setResult(null);

    try {
      const response = await fetch('http://localhost:3001/api/scrape', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ documento: documento.trim() }),
      });

      const data = await response.json();

      if (data.success) {
        setResult(data);
      } else {
        setError(data.error || 'Error al buscar el documento');
      }
    } catch (err) {
      setError('Error de conexión. Asegúrese de que el servidor esté ejecutándose.');
      console.error('Error:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleReset = () => {
    setDocumento('');
    setResult(null);
    setError(null);
  };

  const getInitMessage = () => {
    switch (initStatus) {
      case 'not_started':
        return 'Iniciando sistema...';
      case 'initializing':
        if (initProgress < 20) return 'Abriendo navegador...';
        if (initProgress < 45) return 'Iniciando sesión...';
        if (initProgress < 65) return 'Seleccionando ubicación...';
        if (initProgress < 80) return 'Navegando al módulo...';
        if (initProgress < 100) return 'Preparando búsqueda...';
        return 'Casi listo...';
      case 'ready':
        return '¡Sistema listo! Puedes empezar a buscar';
      case 'error':
        return 'Error al inicializar';
      default:
        return 'Iniciando...';
    }
  };

  return (
    <div className="app">
      <div className="container">
        <header className="header">
          <h1>🚢 DPORT Scraper</h1>
          <p>Sistema de búsqueda de documentos</p>
        </header>

        <div className="card">
          {/* Initialization Progress Bar */}
          {!isReady && initStatus !== 'error' && (
            <div className="init-container">
              <div className="init-header">
                <h3>🔄 {getInitMessage()}</h3>
                <span className="init-percentage">{initProgress}%</span>
              </div>
              <div className="progress-bar">
                <div 
                  className="progress-fill"
                  style={{ width: `${initProgress}%` }}
                ></div>
              </div>
              <p className="init-message">
                Estamos preparando el sistema para ti. Esto solo toma 30-40 segundos la primera vez.
              </p>
            </div>
          )}

          {/* Ready Indicator */}
          {isReady && (
            <div className="ready-indicator">
              <span className="ready-icon">✅</span>
              <span className="ready-text">Sistema listo para búsquedas</span>
            </div>
          )}

          {/* Search Form */}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="documento">Código de Documento</label>
              <input
                id="documento"
                type="text"
                value={documento}
                onChange={(e) => setDocumento(e.target.value.toUpperCase())}
                placeholder="Ej: ECGYE25007741"
                disabled={!isReady || loading}
                className="input"
                autoFocus={isReady}
              />
              {!isReady && (
                <small className="input-hint">
                  ⏳ Espera a que el sistema esté listo para ingresar el código
                </small>
              )}
            </div>

            <div className="button-group">
              <button 
                type="submit" 
                disabled={!isReady || loading || !documento.trim()}
                className="btn btn-primary"
              >
                {loading ? (
                  <>
                    <span className="spinner"></span>
                    Buscando... (3-5s)
                  </>
                ) : (
                  <>
                    <span>🔍</span>
                    Buscar
                  </>
                )}
              </button>

              {(result || error) && (
                <button 
                  type="button" 
                  onClick={handleReset}
                  className="btn btn-secondary"
                  disabled={loading}
                >
                  Nueva búsqueda
                </button>
              )}
            </div>
          </form>

          {error && (
            <div className="alert alert-error">
              <strong>❌ Error:</strong> {error}
            </div>
          )}

          {result && (
            <div className="result-card">
              <div className="result-header">
                <h2>✅ Resultado Encontrado</h2>
              </div>
              <div className="result-body">
                <div className="result-item">
                  <span className="result-label">Documento:</span>
                  <span className="result-value">{result.documento}</span>
                </div>
                <div className="result-item highlight">
                  <span className="result-label">Creator Name:</span>
                  <span className="result-value">{result.creatorName}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <footer className="footer">
          <p>Powered by Puppeteer + Express + React</p>
          {isReady && (
            <p className="footer-speed">⚡ Búsquedas optimizadas: 3-5 segundos</p>
          )}
        </footer>
      </div>
    </div>
  );
}

export default App;
