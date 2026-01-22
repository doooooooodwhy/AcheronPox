const express = require('express');
const cors = require('cors');
const axios = require('axios');
const cheerio = require('cheerio');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');

const app = express();
const PORT = process.env.PORT || 3000;

// Enable CORS for all origins
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
  allowedHeaders: ['*'],
  credentials: true
}));

app.use(express.json());

// Serve static files from the dist directory (after build)
app.use(express.static(path.join(__dirname, 'dist')));

// Proxy endpoint to bypass CORS and X-Frame-Options
app.use('/proxy', (req, res, next) => {
  const targetUrl = req.query.url;
  if (!targetUrl) {
    return res.status(400).json({ error: 'URL parameter is required' });
  }

  try {
    const url = new URL(targetUrl);
    const proxy = createProxyMiddleware({
      target: `${url.protocol}//${url.host}`,
      changeOrigin: true,
      followRedirects: true,
      pathRewrite: {
        '^/proxy': url.pathname + url.search
      },
      onProxyReq: (proxyReq) => {
        // Remove security headers that block embedding
        proxyReq.removeHeader('x-frame-options');
        proxyReq.removeHeader('content-security-policy');
        proxyReq.removeHeader('x-content-security-policy');
      },
      onProxyRes: (proxyRes) => {
        // Override security headers to allow embedding
        proxyRes.headers['x-frame-options'] = 'ALLOWALL';
        proxyRes.headers['content-security-policy'] = "frame-ancestors *; default-src *; script-src * 'unsafe-inline' 'unsafe-eval'; style-src * 'unsafe-inline'; img-src * data:; connect-src *; font-src *; media-src *; object-src *; child-src *; form-action *;";
        proxyRes.headers['access-control-allow-origin'] = '*';
      }
    });
    
    return proxy(req, res, next);
  } catch (error) {
    return res.status(400).json({ error: 'Invalid URL' });
  }
});

// Search proxy endpoint - fetches search results
app.get('/search', async (req, res) => {
  try {
    const { q, engine = 'google' } = req.query;
    if (!q) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    let searchUrl = '';
    const searchEngines = {
      google: `https://www.google.com/search?q=${encodeURIComponent(q)}`,
      duckduckgo: `https://duckduckgo.com/html/?q=${encodeURIComponent(q)}`,
      bing: `https://www.bing.com/search?q=${encodeURIComponent(q)}`,
      yahoo: `https://search.yahoo.com/search?p=${encodeURIComponent(q)}`,
      brave: `https://search.brave.com/search?q=${encodeURIComponent(q)}`,
      startpage: `https://www.startpage.com/sp/search?query=${encodeURIComponent(q)}`
    };

    searchUrl = searchEngines[engine] || searchEngines.google;

    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    let html = response.data;
    
    // Add base tag to make relative URLs work
    const baseUrl = new URL(searchUrl);
    html = html.replace('<head>', `<head><base href="${baseUrl.origin}/">`);
    
    // Remove X-Frame-Options and CSP
    html = html.replace(/<meta[^>]*http-equiv=["']X-Frame-Options["'][^>]*>/gi, '');
    html = html.replace(/<meta[^>]*http-equiv=["']Content-Security-Policy["'][^>]*>/gi, '');
    
    // Inject script to make all links go through proxy
    const proxyScript = `
      <script>
        document.addEventListener('DOMContentLoaded', function() {
          // Override all links to go through our proxy
          const links = document.querySelectorAll('a[href]');
          links.forEach(link => {
            const originalHref = link.getAttribute('href');
            if (originalHref && !originalHref.startsWith('javascript:') && !originalHref.startsWith('#')) {
              try {
                const url = new URL(originalHref, window.location.href);
                if (url.href !== window.location.href) {
                  link.setAttribute('href', '/proxy?url=' + encodeURIComponent(url.href));
                  link.setAttribute('target', '_top');
                }
              } catch (e) {
                // Invalid URL, leave as is
              }
            }
          });

          // Override form submissions
          const forms = document.querySelectorAll('form');
          forms.forEach(form => {
            form.addEventListener('submit', function(e) {
              e.preventDefault();
              const action = form.getAttribute('action') || window.location.href;
              const method = form.getAttribute('method') || 'GET';
              const formData = new FormData(form);
              const params = new URLSearchParams(formData);
              
              let url = action;
              if (method.toUpperCase() === 'GET') {
                url += (action.includes('?') ? '&' : '?') + params.toString();
              }
              
              window.location.href = '/proxy?url=' + encodeURIComponent(url);
            });
          });
        });
      </script>
    `;
    
    html = html.replace('</body>', proxyScript + '</body>');

    // Set headers to allow embedding
    res.setHeader('X-Frame-Options', 'ALLOWALL');
    res.setHeader('Content-Security-Policy', "frame-ancestors *");
    res.setHeader('Access-Control-Allow-Origin', '*');
    
    res.send(html);
  } catch (error) {
    console.error('Search error:', error.message);
    res.status(500).json({ error: 'Failed to fetch search results' });
  }
});

// Search results API endpoint (JSON format)
app.get('/api/search', async (req, res) => {
  try {
    const { q, engine = 'google' } = req.query;
    if (!q) {
      return res.status(400).json({ error: 'Query parameter is required' });
    }

    let searchUrl = '';
    const searchEngines = {
      google: `https://www.google.com/search?q=${encodeURIComponent(q)}`,
      duckduckgo: `https://html.duckduckgo.com/html/?q=${encodeURIComponent(q)}`,
      bing: `https://www.bing.com/search?q=${encodeURIComponent(q)}`
    };

    searchUrl = searchEngines[engine] || searchEngines.google;

    const response = await axios.get(searchUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    });

    const $ = cheerio.load(response.data);
    const results = [];

    // Parse Google results
    if (engine === 'google') {
      $('div.g').each((i, elem) => {
        const title = $(elem).find('h3').text().trim();
        const link = $(elem).find('a[href]').attr('href');
        const snippet = $(elem).find('span.aCOpRe, div.VwiC3b').text().trim();
        
        if (title && link) {
          results.push({
            title,
            link: link.startsWith('/url?') ? 'https://www.google.com' + link : link,
            snippet: snippet || 'No description available'
          });
        }
      });
    }

    // Parse DuckDuckGo results
    if (engine === 'duckduckgo') {
      $('.result').each((i, elem) => {
        const title = $(elem).find('.result__a').text().trim();
        const link = $(elem).find('.result__a').attr('href');
        const snippet = $(elem).find('.result__snippet').text().trim();
        
        if (title && link) {
          results.push({
            title,
            link: link.startsWith('//') ? 'https:' + link : link,
            snippet: snippet || 'No description available'
          });
        }
      });
    }

    // Parse Bing results
    if (engine === 'bing') {
      $('li.b_algo').each((i, elem) => {
        const title = $(elem).find('h2 a').text().trim();
        const link = $(elem).find('h2 a').attr('href');
        const snippet = $(elem).find('p, div.b_caption p').text().trim();
        
        if (title && link) {
          results.push({
            title,
            link,
            snippet: snippet || 'No description available'
          });
        }
      });
    }

    res.json({ results, engine, query: q });
  } catch (error) {
    console.error('Search API error:', error.message);
    res.status(500).json({ error: 'Failed to fetch search results' });
  }
});

// APK upload endpoint
app.post('/api/apk/upload', (req, res) => {
  try {
    res.json({
      success: true,
      message: 'APK uploaded successfully',
      packageName: 'com.example.app',
      version: '1.0.0',
      minSdkVersion: 21,
      targetSdkVersion: 30
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to process APK' });
  }
});

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Serve frontend for all other routes
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

// Start server
app.listen(PORT, () => {
  console.log(`🚀 Acheron Phaser running on port ${PORT}`);
  console.log(`🌐 Proxy endpoint: http://localhost:${PORT}/proxy?url=<target_url>`);
  console.log(`🔍 Search endpoint: http://localhost:${PORT}/search?q=<query>`);
  console.log(`📱 Open http://localhost:${PORT} to access the application`);
});
