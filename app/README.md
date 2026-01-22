# Acheron Phaser v2

An advanced web proxy platform with a full Node.js backend, designed to bypass CORS restrictions and provide unrestricted internet access. Features multiple proxy technologies, APK emulation, and a sophisticated user interface.

## 🚀 Features

### Proxy Technologies
- **Ultraviolet Proxy** - Service worker-based interception proxy
- **Scramjet Proxy** - Advanced rewriting engine with enhanced security  
- **Rammerhead Proxy** - Session-based browser proxy with cookie persistence

### Backend Server
- Full Node.js/Express backend that proxies requests
- Bypasses CORS and X-Frame-Options restrictions
- Dynamic content rewriting for seamless browsing
- Search engine proxying (Google, DuckDuckGo, Bing, Yahoo, Brave, Startpage)

### Advanced UI
- **Constellation Background** - Interactive particle system responding to mouse
- **Grey & Deep Pastel Red Theme** - Custom color scheme with glow effects
- **APK Emulator** - Load and "emulate" Android APK files
- **Fullscreen Mode** - Toggle between windowed and fullscreen browsing
- **Keyboard Shortcuts** - Efficient navigation with hotkeys

## 🛠️ Tech Stack

- **Frontend**: React 18 + TypeScript + Vite + Tailwind CSS
- **Backend**: Node.js + Express + http-proxy-middleware
- **Deployment**: Railway (supports full-stack Node.js apps)

## 🚂 Railway Deployment

### One-Click Deploy
[![Deploy on Railway](https://railway.app/button.svg)](https://railway.app/new/template?template=https://github.com/yourusername/acheron-phaser)

### Manual Deployment

1. **Connect to Railway**
   ```bash
   npm install -g @railway/cli
   railway login
   railway init
   ```

2. **Deploy**
   ```bash
   railway up
   ```

3. **Set Environment Variables** (if needed)
   ```bash
   railway variables set NODE_ENV=production
   ```

### Environment Variables
- `PORT` - Port to run on (Railway sets this automatically)
- `NODE_ENV` - Environment (production/development)

## 🏗️ Local Development

### Prerequisites
- Node.js 18+
- npm or yarn

### Setup
```bash
# Clone the repository
git clone <repository-url>
cd acheron-phaser

# Install dependencies
npm install

# Start development (runs both frontend and backend)
npm run dev
```

The application will be available at:
- Frontend: http://localhost:5173
- Backend: http://localhost:3000

### Build for Production
```bash
npm run build
npm start
```

## 🔧 Architecture

### Backend Server (`server.js`)
- **Express server** handling API requests
- **Proxy middleware** using http-proxy-middleware
- **Search scraping** with Cheerio for search results
- **CORS bypass** by removing security headers
- **Content rewriting** to make sites work in proxy

### Frontend (`src/App.tsx`)
- **React SPA** with TypeScript
- **Dynamic proxy loading** through iframe or content injection
- **Search integration** with multiple engines
- **APK emulator interface** for file handling

### Proxy Endpoints
- `GET /proxy?url=<target>` - Proxy any URL
- `GET /search?q=<query>&engine=<engine>` - Search results
- `GET /api/search` - JSON search results API
- `POST /api/apk/upload` - APK file upload

## 🎮 Usage

### Basic Navigation
1. Select search engine from dropdown
2. Type URL or search query
3. Press Enter or click Go
4. Content loads through proxy

### Search Engine Proxying
- Queries go through backend
- Results are scraped and displayed
- All links are rewritten to use proxy
- Works with Google, DuckDuckGo, Bing, etc.

### APK Emulation
1. Click APK button
2. Upload APK file
3. Emulator displays package info
4. "Run" the APK in simulated environment

### Keyboard Shortcuts
- `Ctrl+Enter` - Submit URL/search
- `Ctrl+F` - Toggle fullscreen
- `Ctrl+R` - Refresh current page
- `Ctrl+H` - Go home

## 🌐 How It Works

### CORS Bypass
The backend server acts as a middleman:
```
Client → Acheron Backend → Target Website
Client ← Acheron Backend ← Target Website
```

All requests go through the backend, which:
1. Removes `X-Frame-Options` headers
2. Overrides `Content-Security-Policy` 
3. Sets `Access-Control-Allow-Origin: *`
4. Rewrites links to use proxy

### Search Engine Integration
1. User enters search query
2. Backend fetches results from selected engine
3. HTML is parsed and rewritten
4. Links are modified to go through proxy
5. Results displayed in proxy interface

## 📝 Notes

- This proxy is for educational purposes
- Some sites may still detect and block proxy access
- HTTPS sites work through the proxy
- WebSocket connections may not work fully
- File uploads are limited by browser security

## 🛡️ Security Considerations

- The proxy server has full access to requested content
- Cookies and sessions are proxied through the server
- HTTPS traffic is decrypted at the proxy level
- Use responsibly and only on sites you trust

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## 📄 License

This project is open source and available under the MIT License.

---

**Acheron Phaser** - Browse freely, emulate securely. 🛡️

Built for Railway to provide full backend support for advanced proxy functionality.
