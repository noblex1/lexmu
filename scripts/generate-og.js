import { chromium } from 'playwright-core';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function generateOGImage() {
  console.log('🎨 Generating Open Graph image...');
  
  // Read the crest logo and convert to base64
  const crestPath = join(__dirname, '..', 'src', 'assets', 'site', 'crest-ink.png');
  const crestBuffer = readFileSync(crestPath);
  const crestBase64 = crestBuffer.toString('base64');
  const crestDataUrl = `data:image/png;base64,${crestBase64}`;
  
  const html = `
<!DOCTYPE html>
<html>
<head>
  <meta charset="UTF-8">
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500&display=swap');
    
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      width: 1200px;
      height: 630px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      background: #ffffff;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif;
      position: relative;
      overflow: hidden;
    }
    .pattern {
      position: absolute;
      inset: 0;
      opacity: 0.025;
      background-image: 
        repeating-linear-gradient(45deg, #101612 0px, #101612 2px, transparent 2px, transparent 12px);
    }
    .content {
      position: relative;
      z-index: 1;
      text-align: center;
      padding: 60px;
    }
    .logo-container {
      width: 200px;
      height: 200px;
      margin: 0 auto 50px;
      background: #f9f9f4;
      border-radius: 28px;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 25px 70px rgba(16, 22, 18, 0.12);
      border: 1px solid rgba(16, 22, 18, 0.06);
    }
    .logo-container img {
      width: 140px;
      height: 140px;
      object-fit: contain;
    }
    h1 {
      font-size: 68px;
      font-weight: 400;
      color: #101612;
      letter-spacing: -0.035em;
      margin-bottom: 24px;
      line-height: 1.05;
    }
    p {
      font-size: 34px;
      color: #5f655e;
      font-weight: 300;
      letter-spacing: -0.015em;
      line-height: 1.3;
    }
    .accent {
      position: absolute;
      bottom: 0;
      left: 0;
      right: 0;
      height: 10px;
      background: linear-gradient(90deg, #c3a16b 0%, #a54b2a 100%);
    }
    .corner-accent {
      position: absolute;
      top: 40px;
      right: 40px;
      width: 80px;
      height: 80px;
      border-radius: 50%;
      background: radial-gradient(circle, rgba(195, 161, 107, 0.15) 0%, transparent 70%);
    }
  </style>
</head>
<body>
  <div class="pattern"></div>
  <div class="corner-accent"></div>
  <div class="content">
    <div class="logo-container">
      <img src="${crestDataUrl}" alt="Lex Mundus & Cencla">
    </div>
    <h1>Lex Mundus & Cencla</h1>
    <p>International Commercial Law Firm</p>
  </div>
  <div class="accent"></div>
</body>
</html>
`;
  
  let browser;
  try {
    // Try to launch chromium
    browser = await chromium.launch({
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    });
  } catch (error) {
    console.error('❌ Could not launch browser. Please install Chromium:');
    console.error('   Run: npx playwright install chromium');
    process.exit(1);
  }

  const page = await browser.newPage({
    viewport: { width: 1200, height: 630 }
  });

  await page.setContent(html);
  await page.waitForTimeout(1000); // Wait for fonts and image to load

  const outputPath = join(__dirname, '..', 'public', 'og-default.jpg');
  await page.screenshot({
    path: outputPath,
    type: 'jpeg',
    quality: 90
  });

  await browser.close();

  console.log('✅ Open Graph image generated successfully!');
  console.log(`   Saved to: ${outputPath}`);
}

generateOGImage().catch(console.error);
