#!/usr/bin/env node

/**
 * Playwright MCP Server
 * 
 * This server enables Model Context Protocol (MCP) integration with Playwright
 * for automated browser testing, web scraping, and interaction testing.
 * 
 * Usage:
 *   node testing/playwright-mcp-server.js
 * 
 * MCP Tools Available:
 *   - browser_install: Install Playwright browsers
 *   - browser_navigate: Navigate to a URL
 *   - browser_screenshot: Take screenshots
 *   - browser_click: Click elements
 *   - browser_fill: Fill form fields
 *   - browser_evaluate: Execute JavaScript
 *   - browser_test: Run Playwright tests
 */

const { chromium, firefox, webkit } = require('playwright');
const express = require('express');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.MCP_PORT || 3001;
let browser = null;
let context = null;
let page = null;

/**
 * Initialize browser
 */
async function initBrowser(browserType = 'chromium') {
  try {
    const browserMap = {
      chromium,
      firefox,
      webkit
    };

    const Browser = browserMap[browserType] || chromium;
    
    browser = await Browser.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    context = await browser.newContext({
      viewport: { width: 1920, height: 1080 },
      userAgent: 'MCP-Playwright-Agent/1.0'
    });

    page = await context.newPage();
    
    return { success: true, message: `Browser ${browserType} initialized` };
  } catch (error) {
    return { success: false, error: error.message };
  }
}

/**
 * MCP Tool: browser_install
 */
app.post('/mcp/browser_install', async (req, res) => {
  try {
    const { execSync } = require('child_process');
    execSync('npx playwright install', { stdio: 'inherit' });
    res.json({ success: true, message: 'Browsers installed successfully' });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * MCP Tool: browser_navigate
 */
app.post('/mcp/browser_navigate', async (req, res) => {
  try {
    const { url } = req.body;
    if (!url) {
      return res.status(400).json({ success: false, error: 'URL is required' });
    }

    if (!browser) {
      await initBrowser();
    }

    await page.goto(url, { waitUntil: 'networkidle' });
    const title = await page.title();
    
    res.json({ 
      success: true, 
      title,
      url: page.url()
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * MCP Tool: browser_screenshot
 */
app.post('/mcp/browser_screenshot', async (req, res) => {
  try {
    if (!page) {
      return res.status(400).json({ success: false, error: 'No page open' });
    }

    const { fullPage = false, path } = req.body;
    const screenshot = await page.screenshot({ 
      fullPage,
      path: path || undefined
    });

    res.json({ 
      success: true, 
      screenshot: screenshot.toString('base64'),
      format: 'base64'
    });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * MCP Tool: browser_click
 */
app.post('/mcp/browser_click', async (req, res) => {
  try {
    if (!page) {
      return res.status(400).json({ success: false, error: 'No page open' });
    }

    const { selector, button = 'left', clickCount = 1 } = req.body;
    if (!selector) {
      return res.status(400).json({ success: false, error: 'Selector is required' });
    }

    await page.click(selector, { button, clickCount });
    
    res.json({ success: true, message: `Clicked ${selector}` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * MCP Tool: browser_fill
 */
app.post('/mcp/browser_fill', async (req, res) => {
  try {
    if (!page) {
      return res.status(400).json({ success: false, error: 'No page open' });
    }

    const { selector, value } = req.body;
    if (!selector || value === undefined) {
      return res.status(400).json({ success: false, error: 'Selector and value are required' });
    }

    await page.fill(selector, value);
    
    res.json({ success: true, message: `Filled ${selector} with ${value}` });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * MCP Tool: browser_evaluate
 */
app.post('/mcp/browser_evaluate', async (req, res) => {
  try {
    if (!page) {
      return res.status(400).json({ success: false, error: 'No page open' });
    }

    const { script } = req.body;
    if (!script) {
      return res.status(400).json({ success: false, error: 'Script is required' });
    }

    const result = await page.evaluate(script);
    
    res.json({ success: true, result });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * MCP Tool: browser_test
 */
app.post('/mcp/browser_test', async (req, res) => {
  try {
    const { testFile, testName } = req.body;
    
    const { execSync } = require('child_process');
    const command = testFile 
      ? `npx playwright test ${testFile}`
      : `npx playwright test --grep "${testName}"`;
    
    const output = execSync(command, { 
      encoding: 'utf-8',
      cwd: process.cwd()
    });
    
    res.json({ success: true, output });
  } catch (error) {
    res.status(500).json({ 
      success: false, 
      error: error.message,
      output: error.stdout || ''
    });
  }
});

/**
 * MCP Tool: browser_get_content
 */
app.post('/mcp/browser_get_content', async (req, res) => {
  try {
    if (!page) {
      return res.status(400).json({ success: false, error: 'No page open' });
    }

    const { selector } = req.body;
    let content;

    if (selector) {
      content = await page.textContent(selector);
    } else {
      content = await page.content();
    }
    
    res.json({ success: true, content });
  } catch (error) {
    res.status(500).json({ success: false, error: error.message });
  }
});

/**
 * Health check
 */
app.get('/mcp/health', (req, res) => {
  res.json({ 
    status: 'ok',
    browser: browser ? 'initialized' : 'not initialized',
    page: page ? 'open' : 'closed'
  });
});

/**
 * List available tools
 */
app.get('/mcp/tools', (req, res) => {
  res.json({
    tools: [
      'browser_install',
      'browser_navigate',
      'browser_screenshot',
      'browser_click',
      'browser_fill',
      'browser_evaluate',
      'browser_test',
      'browser_get_content'
    ]
  });
});

/**
 * Cleanup on shutdown
 */
process.on('SIGINT', async () => {
  if (browser) {
    await browser.close();
  }
  process.exit(0);
});

/**
 * Start server
 */
app.listen(PORT, () => {
  console.log(`🚀 Playwright MCP Server running on http://localhost:${PORT}`);
  console.log(`📋 Available tools: http://localhost:${PORT}/mcp/tools`);
  console.log(`❤️  Health check: http://localhost:${PORT}/mcp/health`);
});

module.exports = app;

