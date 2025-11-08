import express from 'express';
import cors from 'cors';
import { scrapeDPORT, closeSession, resetSession, getInitializationStatus, preInitialize } from './scraper-module.js';

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'DPORT Scraper API is running' });
});

// Get initialization status endpoint
app.get('/api/init-status', (req, res) => {
  const status = getInitializationStatus();
  res.json(status);
});

// Pre-initialize session endpoint
app.post('/api/pre-initialize', async (req, res) => {
  try {
    console.log('🚀 Pre-initialization requested...');
    const result = await preInitialize();
    res.json(result);
  } catch (error) {
    console.error('❌ Error during pre-initialization:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Scraper endpoint (optimized with session persistence)
app.post('/api/scrape', async (req, res) => {
  try {
    const { documento } = req.body;
    
    if (!documento || documento.trim() === '') {
      return res.status(400).json({ 
        success: false, 
        error: 'Documento is required' 
      });
    }
    
    const startTime = Date.now();
    console.log(`\n🔍 API Request: Scraping documento ${documento}`);
    
    // Execute the scraper (uses persistent session)
    const result = await scrapeDPORT(documento.trim());
    
    const duration = ((Date.now() - startTime) / 1000).toFixed(2);
    console.log(`✅ API Response: Success for ${documento} (${duration}s)\n`);
    
    res.json(result);
    
  } catch (error) {
    console.error('❌ API Error:', error.message);
    
    res.status(500).json({ 
      success: false, 
      error: error.message || 'An error occurred during scraping'
    });
  }
});

// Reset session endpoint (useful for debugging)
app.post('/api/reset-session', async (req, res) => {
  try {
    console.log('🔄 Resetting session...');
    await resetSession();
    res.json({ success: true, message: 'Session reset successfully' });
  } catch (error) {
    console.error('❌ Error resetting session:', error.message);
    res.status(500).json({ success: false, error: error.message });
  }
});

// Graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await closeSession();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  console.log('\n🛑 Shutting down gracefully...');
  await closeSession();
  process.exit(0);
});

// Start server
app.listen(PORT, () => {
  console.log('╔═══════════════════════════════════════════════╗');
  console.log('║     DPORT Scraper API Server Running         ║');
  console.log('║         With Session Persistence 🚀          ║');
  console.log('╚═══════════════════════════════════════════════╝');
  console.log(`\n🚀 Server listening on http://localhost:${PORT}`);
  console.log(`📡 API endpoint: http://localhost:${PORT}/api/scrape`);
  console.log(`🔄 Reset session: http://localhost:${PORT}/api/reset-session`);
  console.log(`\n💡 Session optimization:`);
  console.log(`   - First search: ~30-40s (login + navigation + search)`);
  console.log(`   - Following searches: ~3-5s (search only)`);
  console.log(`\n`);
});

