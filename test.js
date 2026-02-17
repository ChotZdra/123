const fs = require('node:fs');
const path = require('node:path');
const { JSDOM } = require('jsdom');

function validateHtml(filePath) {
  const html = fs.readFileSync(filePath, 'utf8');
  const dom = new JSDOM(html);
  const { document } = dom.window;

  if (!document.querySelector('html')) {
    throw new Error('Отсутствует тег <html>.');
  }
  if (!document.querySelector('head')) {
    throw new Error('Отсутствует тег <head>.');
  }
  if (!document.querySelector('body')) {
    throw new Error('Отсутствует тег <body>.');
  }

  const title = document.querySelector('title')?.textContent?.trim();
  if (!title) {
    throw new Error('Пустой или отсутствующий <title>.');
  }

  return {
    title,
    h1: document.querySelector('h1')?.textContent?.trim() || 'N/A'
  };
}

try {
  const indexPath = path.join(__dirname, 'index.html');
  const result = validateHtml(indexPath);
  console.log('HTML-валидация успешно пройдена.');
  console.log(`Title: ${result.title}`);
  console.log(`H1: ${result.h1}`);
  process.exit(0);
} catch (error) {
  console.error('Ошибка теста:', error.message);
  process.exit(1);
}
