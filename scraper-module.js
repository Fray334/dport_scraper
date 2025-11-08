import puppeteer from 'puppeteer';
import dotenv from 'dotenv';

// Load environment variables
dotenv.config();

const DPORT_URL = 'https://www.dpwc.com.pe/Account/LogOn';
const USERNAME = process.env.DPORT_USERNAME;
const PASSWORD = process.env.DPORT_PASSWORD;

// Global browser and page instances (session persistence)
let browser = null;
let page = null;
let isInitialized = false;
let initializationProgress = 0;
let initializationStatus = 'not_started'; // not_started, initializing, ready, error

/**
 * Initializes the browser session and navigates to the search module
 * This only needs to be done once
 */
async function initializeSession() {
  console.log('🔄 Initializing DPORT session...');
  initializationStatus = 'initializing';
  initializationProgress = 0;
  
  try {
    // Validate credentials
    if (!USERNAME || !PASSWORD) {
      throw new Error('Missing credentials! Please set DPORT_USERNAME and DPORT_PASSWORD in .env file');
    }

    // Launch browser in headless mode for API
    initializationProgress = 5;
    browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    page = await browser.newPage();
    initializationProgress = 10;
    
    // Step 1: Login
    console.log('📍 Navigating to login page...');
    await page.goto(DPORT_URL, { waitUntil: 'networkidle2' });
    initializationProgress = 20;
    
    await page.waitForSelector('#UserName', { timeout: 10000 });
    await page.waitForSelector('#Password', { timeout: 10000 });
    initializationProgress = 25;
    
    await page.type('#UserName', USERNAME, { delay: 100 });
    await page.type('#Password', PASSWORD, { delay: 100 });
    initializationProgress = 30;
    
    const submitButton = await page.$('button[type="submit"]');
    
    if (!submitButton) {
      throw new Error('Submit button not found');
    }
    
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 }),
      submitButton.click()
    ]);
    initializationProgress = 45;
    
    console.log('✅ Login successful');
    
    // Check if still on login page
    const currentUrl = page.url();
    if (currentUrl.includes('LogOn')) {
      throw new Error('Login failed - still on login page');
    }
    
    // Step 2: Handle topology selector (if present)
    const topologySelector = await page.$('#cbToplogy');
    
    if (topologySelector) {
      console.log('📍 Selecting topology...');
      await page.select('#cbToplogy', '10020');
      initializationProgress = 55;
      
      const continueButton = await page.$('a#continueTop.btn-success-lt');
      
      if (continueButton) {
        await Promise.all([
          page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 }),
          continueButton.click()
        ]);
      }
      initializationProgress = 65;
    } else {
      initializationProgress = 65;
    }
    
    // Step 3: Navigate to Servicios menu
    console.log('📍 Opening Servicios menu...');
    await page.waitForSelector('a[href="#Servicios"][data-toggle="collapse"]', { timeout: 10000 });
    initializationProgress = 70;
    
    const serviciosMenu = await page.$('a[href="#Servicios"][data-toggle="collapse"]');
    if (!serviciosMenu) {
      throw new Error('Servicios menu not found');
    }
    
    await serviciosMenu.click();
    await new Promise(resolve => setTimeout(resolve, 1500));
    initializationProgress = 80;
    
    // Step 4: Click on Registro Servicio Integral Logístico
    console.log('📍 Clicking Registro Servicio Integral Logístico...');
    const clicked = await page.evaluate(() => {
      const element = document.querySelector('a[onclick*="RequestDocumentIntegralSearchView"]');
      if (element) {
        element.click();
        return true;
      }
      return false;
    });
    
    if (!clicked) {
      throw new Error('Could not find Registro Servicio Integral Logístico option');
    }
    
    await new Promise(resolve => setTimeout(resolve, 3000));
    initializationProgress = 90;
    
    // Wait for search input to be ready
    await page.waitForSelector('#edcoacBLMaster', { timeout: 10000 });
    initializationProgress = 100;
    
    isInitialized = true;
    initializationStatus = 'ready';
    console.log('✅ Session initialized successfully!');
  } catch (error) {
    initializationStatus = 'error';
    initializationProgress = 0;
    isInitialized = false;
    throw error;
  }
}

/**
 * Searches for a document in the already initialized session
 * @param {string} documento - The document code to search for
 * @returns {Promise<Object>} - Object with documento and creatorName
 */
async function searchDocument(documento) {
  console.log(`🔍 Searching for DOCUMENTO: ${documento}`);
  
  try {
    // Clear the search field and enter new document code
    await page.click('#edcoacBLMaster', { clickCount: 3 });
    await page.type('#edcoacBLMaster', documento, { delay: 50 });
    
    // Click search button
    const searchButtonClicked = await page.evaluate(() => {
      const button = document.querySelector('button[data-bind*="bto_searchRequestBkIntegralClick"]');
      if (button) {
        button.click();
        return true;
      }
      return false;
    });
    
    if (!searchButtonClicked) {
      throw new Error('Search button not found');
    }
    
    // Wait for results
    await new Promise(resolve => setTimeout(resolve, 2500));
    
    // Extract CREATORNAME
    const creatorName = await page.evaluate(() => {
      const label = document.querySelector('label[data-bind="text: CREATORNAME"]');
      return label ? label.textContent : null;
    });
    
    if (!creatorName) {
      throw new Error('CREATORNAME not found in results');
    }
    
    console.log(`✅ CREATORNAME found: ${creatorName}`);
    
    return {
      documento: documento,
      creatorName: creatorName,
      success: true
    };
    
  } catch (error) {
    console.error('❌ Error during search:', error.message);
    throw error;
  }
}

/**
 * Main function that manages the session and executes searches
 * @param {string} documento - The document code to search for
 * @returns {Promise<Object>} - Object with documento and creatorName
 */
export async function scrapeDPORT(documento) {
  try {
    // Initialize session if not already initialized
    if (!isInitialized) {
      await initializeSession();
    }
    
    // Perform the search (fast operation)
    const result = await searchDocument(documento);
    return result;
    
  } catch (error) {
    console.error('❌ Error in scrapeDPORT:', error.message);
    
    // If there's an error, reset the session
    if (browser) {
      await browser.close();
      browser = null;
      page = null;
      isInitialized = false;
    }
    
    throw error;
  }
}

/**
 * Closes the browser session and cleans up resources
 * Call this when shutting down the server
 */
export async function closeSession() {
  if (browser) {
    console.log('🔒 Closing browser session...');
    await browser.close();
    browser = null;
    page = null;
    isInitialized = false;
    console.log('✅ Session closed');
  }
}

/**
 * Resets the session (useful if something goes wrong)
 */
export async function resetSession() {
  await closeSession();
  initializationProgress = 0;
  initializationStatus = 'not_started';
  console.log('🔄 Session reset. Next search will reinitialize.');
}

/**
 * Gets the current initialization status
 * @returns {Object} - Status object with progress and state
 */
export function getInitializationStatus() {
  return {
    status: initializationStatus,
    progress: initializationProgress,
    isReady: isInitialized
  };
}

/**
 * Pre-initializes the session (can be called when server starts or on first request)
 */
export async function preInitialize() {
  if (!isInitialized && initializationStatus !== 'initializing') {
    console.log('🚀 Pre-initializing session...');
    try {
      await initializeSession();
      return { success: true, message: 'Session pre-initialized successfully' };
    } catch (error) {
      console.error('❌ Pre-initialization failed:', error.message);
      return { success: false, error: error.message };
    }
  }
  return { success: true, message: 'Session already initialized or initializing' };
}
