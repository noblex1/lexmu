import { chromium } from 'playwright-core';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';
import { readFileSync } from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

async function generateIcons() {
  console.log('🎨 Generating app icons...');
  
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
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }
    body {
      width: 512px;
      height: 512px;
      display: flex;
      align-items: center;
      justify-content: center;
      background: white;
      position: relative;
      overflow: hidden;
    }
    .logo-container {
      width: 100%;
      height: 100%;
      display: flex;
      align-items: center;
      justify-content: center;
      background: white;
    }
    .logo-container img {
      width: 85%;
      height: 85%;
      object-fit: contain;
    }
  </style>
</head>
<body>
  <div class="logo-container">
    <img src="${crestDataUrl}" alt="Lex Mundus & Cencla">
  </div>
</body>
</html>
`;
  
  let browser;
  try {
    browser = await chromium.launch({
      executablePath: process.env.PLAYWRIGHT_CHROMIUM_EXECUTABLE_PATH
    });
  } catch (error) {
    console.error('❌ Could not launch browser.');
    process.exit(1);
  }

  const page = await browser.newPage({
    viewport: { width: 512, height: 512 }
  });

  await page.setContent(html);
  await page.waitForTimeout(500);

  // Generate 512x512 icon
  await page.screenshot({
    path: join(__dirname, '..', 'public', 'icon-512.png'),
    type: 'png'
  });

  // Generate apple-touch-icon (180x180)
  await page.setViewportSize({ width: 180, height: 180 });
  await page.screenshot({
    path: join(__dirname, '..', 'public', 'apple-touch-icon.png'),
    type: 'png'
  });

  // Generate favicon (32x32)
  await page.setViewportSize({ width: 32, height: 32 });
  await page.screenshot({
    path: join(__dirname, '..', 'public', 'favicon-32.png'),
    type: 'png'
  });

  await browser.close();

  console.log('✅ Icons generated successfully!');
  console.log('   - icon-512.png');
  console.log('   - apple-touch-icon.png');
  console.log('   - favicon-32.png');
}

generateIcons().catch(console.error);
