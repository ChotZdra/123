const path = require('node:path');
const fs = require('node:fs');
const { spawn } = require('node:child_process');
const waitOn = require('wait-on');
const { chromium } = require('playwright');

const PORT = process.env.PORT || '4173';

async function run() {
  let server;
  let browser;

  try {
    server = spawn('npx', ['serve', '.', '-l', PORT], {
      stdio: 'inherit',
      shell: process.platform === 'win32'
    });

    await waitOn({
      resources: [`tcp:127.0.0.1:${PORT}`],
      timeout: 30000
    });

    browser = await chromium.launch({ headless: true });
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

    await page.goto(`http://localhost:${PORT}`, { waitUntil: 'networkidle' });
    await page.waitForTimeout(1000);

    const preferredDir = '/artifacts';
    const fallbackDir = path.resolve(__dirname, 'artifacts');

    let outputDir = preferredDir;
    try {
      fs.mkdirSync(preferredDir, { recursive: true });
      fs.accessSync(preferredDir, fs.constants.W_OK);
    } catch {
      outputDir = fallbackDir;
      fs.mkdirSync(outputDir, { recursive: true });
    }

    const outputPath = path.join(outputDir, 'screenshot.png');
    await page.screenshot({ path: outputPath, fullPage: true });
    console.log(`Скриншот успешно сохранён: ${outputPath}`);
  } catch (error) {
    console.error('Ошибка при создании скриншота:', error);
    process.exitCode = 1;
  } finally {
    if (browser) {
      await browser.close();
    }
    if (server && !server.killed) {
      server.kill('SIGTERM');
    }
  }
}

run();
