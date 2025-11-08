import puppeteer from 'puppeteer';
import dotenv from 'dotenv';
import readline from 'readline';

// Load environment variables
dotenv.config();

const DPORT_URL = 'https://www.dpwc.com.pe/Account/LogOn';
const USERNAME = process.env.DPORT_USERNAME;
const PASSWORD = process.env.DPORT_PASSWORD;

// Function to prompt for user input
function promptUser(question) {
  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout
  });

  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      rl.close();
      resolve(answer.trim());
    });
  });
}

async function loginToDPORT(DOCUMENTO) {
  console.log('🚀 Starting DPORT scraper...');
  
  // Validate credentials
  if (!USERNAME || !PASSWORD) {
    throw new Error('❌ Missing credentials! Please set DPORT_USERNAME and DPORT_PASSWORD in .env file');
  }
  
  console.log(`🔍 Searching for DOCUMENTO: ${DOCUMENTO}`);

  // Launch browser with visible window
  const browser = await puppeteer.launch({
    headless: false, // Show browser window for debugging
    defaultViewport: null,
    args: ['--start-maximized']
  });

  try {
    const page = await browser.newPage();
    
    console.log(`📍 Navigating to ${DPORT_URL}...`);
    await page.goto(DPORT_URL, { waitUntil: 'networkidle2' });
    
    console.log('⏳ Waiting for login form to load...');
    // Wait for the form elements to be present
    await page.waitForSelector('#UserName', { timeout: 10000 });
    await page.waitForSelector('#Password', { timeout: 10000 });
    
    console.log('✍️ Filling in credentials...');
    // Fill in the username field
    await page.type('#UserName', USERNAME, { delay: 100 });
    
    // Fill in the password field
    await page.type('#Password', PASSWORD, { delay: 100 });
    
    console.log('🔐 Submitting login form...');
    // Look for the submit button and click it
    const submitButton = await page.$('button[type="submit"]');
    
    if (submitButton) {
      // Wait for navigation after clicking login
      await Promise.all([
        page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 }),
        submitButton.click()
      ]);
      
      console.log('✅ Login submitted successfully!');
      console.log(`📍 Current URL: ${page.url()}`);
      
      // Check if login was successful by verifying we're not still on the login page
      const currentUrl = page.url();
      if (currentUrl.includes('LogOn')) {
        console.log('⚠️ Still on login page - login may have failed. Please check credentials or CAPTCHA.');
        return;
      }
      
      console.log('🎉 Successfully logged in!');
      
      // Step 2: Select topology and continue (if needed)
      console.log('\n📍 Step 2: Checking for topology selector...');
      const topologySelector = await page.$('#cbToplogy');
      
      if (topologySelector) {
        console.log('📍 Topology selector found, selecting location...');
        
        // Select "LOGISTICS CALLAO - ARGENTINA" (value: 10020)
        await page.select('#cbToplogy', '10020');
        console.log('✅ Selected: LOGISTICS CALLAO - ARGENTINA');
        
        // Wait a bit for any dynamic updates
        await new Promise(resolve => setTimeout(resolve, 500));
        
        // Click the "Continuar" button
        console.log('🔐 Clicking Continuar button...');
        const continueButton = await page.$('a#continueTop.btn-success-lt');
        
        if (continueButton) {
          await Promise.all([
            page.waitForNavigation({ waitUntil: 'networkidle2', timeout: 30000 }),
            continueButton.click()
          ]);
          
          console.log('✅ Clicked Continuar successfully!');
          console.log(`📍 Current URL: ${page.url()}`);
        } else {
          console.log('❌ Could not find Continuar button');
        }
      } else {
        console.log('⚠️ Topology selector not found - already on main dashboard');
      }
      
      // Step 3: Click on "Servicios" menu
      console.log('\n📍 Step 3: Opening Servicios menu...');
      await page.waitForSelector('a[href="#Servicios"][data-toggle="collapse"]', { timeout: 10000 });
      
      const serviciosMenu = await page.$('a[href="#Servicios"][data-toggle="collapse"]');
      if (serviciosMenu) {
        await serviciosMenu.click();
        console.log('✅ Clicked Servicios menu');
        
        // Wait for dropdown to expand
        await new Promise(resolve => setTimeout(resolve, 1500));
        
        // Step 4: Click on "Registro Servicio Integral Logístico"
        console.log('📍 Step 4: Clicking Registro Servicio Integral Logístico...');
        
        // Use JavaScript click instead of Puppeteer click for more reliability
        const clicked = await page.evaluate(() => {
          const element = document.querySelector('a[onclick*="RequestDocumentIntegralSearchView"]');
          if (element) {
            element.click();
            return true;
          }
          return false;
        });
        
        if (clicked) {
          console.log('✅ Clicked Registro Servicio Integral Logístico');
          
          // Wait for content to load
          await new Promise(resolve => setTimeout(resolve, 3000));
          console.log(`📍 Current URL: ${page.url()}`);
          
          // Step 5: Search for DOCUMENTO
          console.log('\n📍 Step 5: Searching for DOCUMENTO...');
          await page.waitForSelector('#edcoacBLMaster', { timeout: 10000 });
          
          // Clear and type in the search field
          await page.click('#edcoacBLMaster', { clickCount: 3 }); // Select all
          await page.type('#edcoacBLMaster', DOCUMENTO, { delay: 100 });
          console.log(`✅ Entered DOCUMENTO: ${DOCUMENTO}`);
          
          // Click the search button
          console.log('📍 Clicking Buscar button...');
          const searchButtonClicked = await page.evaluate(() => {
            const button = document.querySelector('button[data-bind*="bto_searchRequestBkIntegralClick"]');
            if (button) {
              button.click();
              return true;
            }
            return false;
          });
          
          if (searchButtonClicked) {
            console.log('✅ Clicked Buscar button');
            
            // Wait for results to load
            console.log('⏳ Waiting for search results...');
            await new Promise(resolve => setTimeout(resolve, 3000));
            
            // Extract CREATORNAME value
            console.log('📍 Step 6: Extracting CREATORNAME...');
            const creatorName = await page.evaluate(() => {
              const label = document.querySelector('label[data-bind="text: CREATORNAME"]');
              return label ? label.textContent : null;
            });
            
            if (creatorName) {
              console.log(`\n✅ CREATORNAME found: ${creatorName}`);
              console.log('\n📊 === RESULT ===');
              console.log(`   DOCUMENTO: ${DOCUMENTO}`);
              console.log(`   CREATORNAME: ${creatorName}`);
              console.log('================\n');
            } else {
              console.log('⚠️ CREATORNAME not found in results');
            }
          } else {
            console.log('❌ Could not find Buscar button');
          }
        } else {
          console.log('❌ Could not find Registro Servicio Integral Logístico option');
        }
      } else {
        console.log('❌ Could not find Servicios menu');
      }
      
      // Keep browser open for manual inspection
      console.log('\n🔍 Browser will remain open for inspection. Close it manually when done.');
      
    } else {
      console.log('❌ Could not find submit button');
    }
    
  } catch (error) {
    console.error('❌ Error during scraping:', error.message);
    await browser.close();
    throw error;
  }
  
  // Note: Browser is kept open for manual inspection
  // Uncomment the line below to auto-close:
  // await browser.close();
}

// Main function to run the scraper
async function main() {
  console.log('╔═══════════════════════════════════════════╗');
  console.log('║     DPORT Web Scraper - Version 1.0      ║');
  console.log('╚═══════════════════════════════════════════╝\n');
  
  // Prompt for DOCUMENTO code
  const documento = await promptUser('📝 Ingrese el código DOCUMENTO a buscar: ');
  
  if (!documento) {
    console.error('❌ Error: Debe ingresar un código DOCUMENTO válido');
    process.exit(1);
  }
  
  console.log(`\n✅ Código ingresado: ${documento}\n`);
  
  // Run the scraper with the provided DOCUMENTO
  await loginToDPORT(documento);
}

// Run the main function
main().catch(error => {
  console.error('Fatal error:', error);
  process.exit(1);
});

