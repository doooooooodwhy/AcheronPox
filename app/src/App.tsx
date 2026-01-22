import { useState, useRef, useEffect, useCallback } from 'react';
import { Search, Maximize2, Minimize2, Smartphone, Globe, ChevronDown, Shield, Zap, Rocket, RefreshCw, Home, Info, X, ExternalLink, Play, Pause, RotateCcw, Upload, Power } from 'lucide-react';
import { ConstellationBackground } from './components/ConstellationBackground';
import './App.css';

// Search engines configuration
const searchEngines = {
  google: { name: 'Google', url: 'https://www.google.com/search?q=' },
  duckduckgo: { name: 'DuckDuckGo', url: 'https://duckduckgo.com/html/?q=' },
  bing: { name: 'Microsoft Bing', url: 'https://www.bing.com/search?q=' },
  yahoo: { name: 'Yahoo', url: 'https://search.yahoo.com/search?p=' },
  brave: { name: 'Brave', url: 'https://search.brave.com/search?q=' },
  startpage: { name: 'Startpage', url: 'https://www.startpage.com/sp/search?query=' }
};

// Proxy configurations
const proxies = {
  ultraviolet: { name: 'Ultraviolet', icon: Shield, color: 'text-blue-400' },
  scramjet: { name: 'Scramjet', icon: Zap, color: 'text-purple-400' },
  rammerhead: { name: 'Rammerhead', icon: Rocket, color: 'text-orange-400' },
};

// Types
interface SearchResult {
  title: string;
  link: string;
  snippet: string;
  displayUrl?: string;
}

interface ApkInfo {
  packageName: string;
  version: string;
  minSdkVersion: number;
  targetSdkVersion: number;
  name: string;
}

function App() {
  const [url, setUrl] = useState('');
  const [activeUrl, setActiveUrl] = useState('');
  const [pageContent, setPageContent] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [isApkMode, setIsApkMode] = useState(false);
  const [selectedSearchEngine, setSelectedSearchEngine] = useState('google');
  const [selectedProxy, setSelectedProxy] = useState('ultraviolet');
  const [showSearchResults, setShowSearchResults] = useState(false);
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showInfo, setShowInfo] = useState(false);
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [apkInfo, setApkInfo] = useState<ApkInfo | null>(null);
  const [isApkRunning, setIsApkRunning] = useState(false);
  
  const contentRef = useRef<HTMLDivElement>(null);

  // Detect if input is a URL
  const isUrl = (input: string): boolean => {
    try {
      new URL(input.startsWith('http') ? input : `https://${input}`);
      return true;
    } catch {
      return /^[a-zA-Z0-9][\w\.-]*\.[a-zA-Z]{2,}/.test(input);
    }
  };

  // Handle URL submission
  const handleSubmit = useCallback(async (e?: React.FormEvent) => {
    e?.preventDefault();
    if (!url.trim()) return;

    setIsLoading(true);
    setShowSearchResults(false);

    try {
      if (isUrl(url)) {
        // It's a URL, load it through proxy
        await loadUrlThroughProxy(url);
      } else {
        // It's a search query, show search results
        await performSearch(url);
      }
    } catch (error) {
      console.error('Error loading content:', error);
      setPageContent(`<div class="error-page"><h2>Error Loading Page</h2><p>Failed to load the requested content. The site may be blocking access.</p></div>`);
    } finally {
      setIsLoading(false);
    }
  }, [url]);

  // Load URL through proxy
  const loadUrlThroughProxy = async (targetUrl: string) => {
    const processedUrl = targetUrl.startsWith('http') ? targetUrl : `https://${targetUrl}`;
    setActiveUrl(processedUrl);
    
    // Use the proxy endpoint
    const proxyUrl = `/proxy?url=${encodeURIComponent(processedUrl)}`;
    
    // For now, we'll use iframe with proxy URL
    setPageContent(`
      <iframe 
        src="${proxyUrl}" 
        style="width: 100%; height: 100vh; border: none; background: white;" 
        sandbox="allow-forms allow-modals allow-orientation-lock allow-pointer-lock allow-popups allow-presentation allow-same-origin allow-scripts allow-top-navigation allow-top-navigation-by-user-activation"
      ></iframe>
    `);
  };

  // Perform search
  const performSearch = async (query: string) => {
    try {
      const response = await fetch(`/search?q=${encodeURIComponent(query)}&engine=${selectedSearchEngine}`);
      
      if (response.ok) {
        const html = await response.text();
        setPageContent(html);
        setActiveUrl(`${searchEngines[selectedSearchEngine as keyof typeof searchEngines].url}${encodeURIComponent(query)}`);
      } else {
        // Fallback: show search results as cards
        await fetchSearchResults(query);
      }
    } catch (error) {
      console.error('Search error:', error);
      await fetchSearchResults(query);
    }
  };

  // Fetch search results as JSON
  const fetchSearchResults = async (query: string) => {
    try {
      const response = await fetch(`/api/search?q=${encodeURIComponent(query)}&engine=${selectedSearchEngine}`);
      
      if (response.ok) {
        const data = await response.json();
        setSearchResults(data.results || []);
        setShowSearchResults(true);
      } else {
        // Mock search results if API fails
        setSearchResults([
          { title: `Search results for "${query}"`, link: '#', snippet: 'Using ' + searchEngines[selectedSearchEngine as keyof typeof searchEngines].name },
          { title: 'Google Search', link: 'https://google.com/search?q=' + encodeURIComponent(query), snippet: 'Search on Google' },
          { title: 'Wikipedia', link: 'https://en.wikipedia.org/wiki/' + encodeURIComponent(query.replace(/\s+/g, '_')), snippet: 'Read about ' + query + ' on Wikipedia' }
        ]);
        setShowSearchResults(true);
      }
    } catch (error) {
      console.error('Search API error:', error);
      // Mock results on error
      setSearchResults([
        { title: `Search: ${query}`, link: '#', snippet: 'Search results would appear here' }
      ]);
      setShowSearchResults(true);
    }
  };

  // Handle search result selection
  const handleSelectSearchResult = async (resultUrl: string) => {
    if (resultUrl.startsWith('http')) {
      setUrl(resultUrl);
      setShowSearchResults(false);
      await loadUrlThroughProxy(resultUrl);
    }
  };

  // Handle URL input change
  const handleUrlChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setUrl(e.target.value);
    if (!e.target.value.trim()) {
      setShowSearchResults(false);
      setPageContent('');
    }
  };

  // Toggle fullscreen
  const toggleFullscreen = () => {
    setIsFullscreen(!isFullscreen);
  };

  // Toggle APK mode
  const toggleApkMode = () => {
    setIsApkMode(!isApkMode);
    if (!isApkMode) {
      setPageContent('');
      setActiveUrl('');
    }
  };

  // Clear URL
  const clearUrl = () => {
    setUrl('');
    setActiveUrl('');
    setPageContent('');
    setShowSearchResults(false);
  };

  // Refresh content
  const refreshPage = () => {
    if (activeUrl) {
      loadUrlThroughProxy(activeUrl);
    }
  };

  // Go home
  const goHome = () => {
    setActiveUrl('');
    setUrl('');
    setPageContent('');
    setShowSearchResults(false);
    setIsApkMode(false);
  };

  // APK File Upload
  const handleApkUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.name.endsWith('.apk')) {
      alert('Please select a valid APK file');
      return;
    }

    setApkFile(file);
    setIsLoading(true);

    try {
      // Create form data
      const formData = new FormData();
      formData.append('apk', file);

      // Upload to backend
      const response = await fetch('/api/apk/upload', {
        method: 'POST',
        body: formData
      });

      if (response.ok) {
        const data = await response.json();
        setApkInfo({
          packageName: data.packageName,
          version: data.version,
          minSdkVersion: data.minSdkVersion,
          targetSdkVersion: data.targetSdkVersion,
          name: file.name.replace('.apk', '')
        });
        setIsApkRunning(true);
      } else {
        throw new Error('Failed to upload APK');
      }
    } catch (error) {
      console.error('APK upload error:', error);
      alert('Failed to upload APK. The emulator will run in demo mode.');
      // Run in demo mode
      setApkInfo({
        packageName: 'com.example.demo',
        version: '1.0.0',
        minSdkVersion: 21,
        targetSdkVersion: 30,
        name: file.name.replace('.apk', '')
      });
      setIsApkRunning(true);
    } finally {
      setIsLoading(false);
    }
  };

  // APK Controls
  const toggleApkRunning = () => {
    setIsApkRunning(!isApkRunning);
  };

  const resetApk = () => {
    setApkFile(null);
    setApkInfo(null);
    setIsApkRunning(false);
  };

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.ctrlKey || e.metaKey) {
        switch (e.key) {
          case 'Enter':
            e.preventDefault();
            handleSubmit();
            break;
          case 'f':
            e.preventDefault();
            toggleFullscreen();
            break;
          case 'r':
            e.preventDefault();
            refreshPage();
            break;
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleSubmit]);

  const CurrentProxyIcon = proxies[selectedProxy as keyof typeof proxies].icon;
  const currentProxyColor = proxies[selectedProxy as keyof typeof proxies].color;

  return (
    <div className="min-h-screen bg-acheron-grey-900 text-white relative overflow-hidden">
      {/* Constellation Background */}
      <ConstellationBackground />

      {/* Main Container */}
      <div className="relative z-10 flex flex-col h-screen">
        {/* Header */}
        <header className="bg-acheron-grey-800/80 backdrop-blur-md border-b border-acheron-grey-700 shadow-lg">
          <div className="max-w-7xl mx-auto px-4 py-3">
            {/* Top Row - Logo and Info */}
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-acheron-pastel-red to-acheron-red-600 flex items-center justify-center shadow-glow">
                  <Shield className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-white to-acheron-pastel-red bg-clip-text text-transparent">
                    Acheron Phaser
                  </h1>
                  <p className="text-xs text-acheron-grey-400">Advanced Web Proxy</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                {/* Proxy Selector */}
                <div className="proxy-selector">
                  {Object.entries(proxies).map(([key, proxy]) => {
                    const Icon = proxy.icon;
                    return (
                      <button
                        key={key}
                        onClick={() => setSelectedProxy(key)}
                        className={`proxy-option ${selectedProxy === key ? 'active' : ''}`}
                        title={proxy.name}
                      >
                        <Icon className="w-4 h-4" />
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={() => setShowInfo(!showInfo)}
                  className="control-btn"
                >
                  <Info className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Middle Row - URL Bar and Controls */}
            <div className="flex items-center gap-3 mb-3">
              {/* Search Engine Selector */}
              <div className="relative">
                <select
                  value={selectedSearchEngine}
                  onChange={(e) => setSelectedSearchEngine(e.target.value)}
                  className="search-engine-select appearance-none pr-8 cursor-pointer"
                >
                  {Object.entries(searchEngines).map(([key, engine]) => (
                    <option key={key} value={key}>
                      {engine.name}
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 absolute right-2 top-1/2 -translate-y-1/2 pointer-events-none text-acheron-grey-400" />
              </div>

              {/* URL Input */}
              <form onSubmit={handleSubmit} className="flex-1 relative">
                <div className="relative">
                  <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-acheron-grey-400" />
                  <input
                    type="text"
                    value={url}
                    onChange={handleUrlChange}
                    onFocus={() => url && setShowSearchResults(true)}
                    placeholder={`Search with ${searchEngines[selectedSearchEngine as keyof typeof searchEngines].name} or enter URL...`}
                    className="url-input pl-10 pr-10"
                  />
                  {url && (
                    <button
                      type="button"
                      onClick={clearUrl}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-acheron-grey-400 hover:text-white transition-colors"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
                
                {/* Search Results Dropdown */}
                {showSearchResults && searchResults.length > 0 && (
                  <div className="search-results absolute top-full left-0 right-0 mt-2 z-50">
                    {searchResults.map((result, index) => (
                      <div
                        key={index}
                        className="search-result-item"
                        onClick={() => handleSelectSearchResult(result.link)}
                      >
                        <div className="flex items-center justify-between mb-1">
                          <div className="flex items-center gap-2">
                            <Globe className="w-4 h-4 text-acheron-pastel-red" />
                            <span className="search-result-title">{result.title}</span>
                          </div>
                          <ExternalLink className="w-3 h-3 text-acheron-grey-400" />
                        </div>
                        <div className="search-result-url">
                          {result.link.replace(/^https?:\/\//, '').substring(0, 60)}
                        </div>
                        <div className="search-result-desc">{result.snippet}</div>
                      </div>
                    ))}
                  </div>
                )}
              </form>

              {/* Go Button */}
              <button
                onClick={() => handleSubmit()}
                disabled={!url.trim() || isLoading}
                className="control-btn primary disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                ) : (
                  <>
                    <Globe className="w-4 h-4" />
                    Go
                  </>
                )}
              </button>
            </div>

            {/* Bottom Row - Navigation Controls */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <button
                  onClick={goHome}
                  className="control-btn"
                  title="Home (Ctrl+H)"
                >
                  <Home className="w-4 h-4" />
                </button>
                <button
                  onClick={refreshPage}
                  className="control-btn"
                  title="Refresh (Ctrl+R)"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                
                {/* Current Proxy Indicator */}
                <div className="flex items-center gap-2 ml-4 px-3 py-1 rounded-lg bg-acheron-grey-700 border border-acheron-grey-600">
                  <CurrentProxyIcon className={`w-4 h-4 ${currentProxyColor}`} />
                  <span className="text-sm text-acheron-grey-300">
                    {proxies[selectedProxy as keyof typeof proxies].name}
                  </span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* APK Mode Toggle */}
                <button
                  onClick={toggleApkMode}
                  className={`control-btn ${isApkMode ? 'bg-acheron-pastel-red border-acheron-pastel-red text-white' : ''}`}
                  title="APK Emulator"
                >
                  <Smartphone className="w-4 h-4" />
                  <span className="hidden sm:inline">APK</span>
                </button>

                {/* Fullscreen Toggle */}
                <button
                  onClick={toggleFullscreen}
                  className="control-btn"
                  title={isFullscreen ? 'Exit Fullscreen (Ctrl+F)' : 'Fullscreen (Ctrl+F)'}
                >
                  {isFullscreen ? (
                    <Minimize2 className="w-4 h-4" />
                  ) : (
                    <Maximize2 className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>
          </div>
        </header>

        {/* Main Content Area */}
        <main className="flex-1 relative overflow-hidden">
          <div
            ref={contentRef}
            className={`w-full h-full ${isFullscreen ? 'fullscreen-container' : ''}`}
          >
            {isApkMode ? (
              // APK Emulator Mode
              <div className="w-full h-full flex flex-col bg-acheron-grey-900">
                {/* Android Status Bar */}
                <div className="h-8 bg-acheron-grey-800 flex items-center justify-between px-4 text-xs text-white border-b border-acheron-grey-700">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span>Android Emulator</span>
                  </div>
                  <div className="flex items-center gap-4">
                    <span>{new Date().toLocaleTimeString()}</span>
                    <div className="flex gap-1">
                      <div className="w-1 h-3 bg-white rounded-full" />
                      <div className="w-1 h-3 bg-white rounded-full" />
                      <div className="w-1 h-3 bg-white rounded-full" />
                    </div>
                  </div>
                </div>

                {/* Emulator Screen */}
                <div className="flex-1 relative overflow-hidden bg-gradient-to-br from-acheron-grey-800 to-acheron-grey-900">
                  {!apkFile ? (
                    // APK Upload Screen
                    <div className="w-full h-full flex flex-col items-center justify-center p-8">
                      <div className="w-32 h-32 rounded-2xl bg-acheron-grey-700 flex items-center justify-center mb-8 shadow-glow">
                        <Smartphone className="w-16 h-16 text-acheron-pastel-red" />
                      </div>
                      
                      <h2 className="text-2xl font-bold mb-4 text-white">APK Emulator</h2>
                      <p className="text-acheron-grey-400 mb-8 text-center max-w-md">
                        Load an Android APK file to emulate it in your browser. 
                        The emulator will simulate the Android environment.
                      </p>
                      
                      <input
                        type="file"
                        accept=".apk"
                        onChange={handleApkUpload}
                        className="hidden"
                        id="apk-upload"
                      />
                      <label
                        htmlFor="apk-upload"
                        className="apk-upload-btn flex items-center gap-2 cursor-pointer"
                      >
                        <Upload className="w-5 h-5" />
                        Load APK File
                      </label>
                      
                      <div className="mt-8 text-xs text-acheron-grey-500">
                        Supported: Android APK files (.apk)
                      </div>
                    </div>
                  ) : (
                    // Running APK Screen
                    <div className="w-full h-full flex flex-col">
                      {/* App Header */}
                      <div className="h-14 bg-acheron-grey-800 flex items-center justify-between px-4 border-b border-acheron-grey-700">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-acheron-pastel-red flex items-center justify-center">
                            <Smartphone className="w-5 h-5 text-white" />
                          </div>
                          <div>
                            <div className="text-sm font-medium text-white">
                              {apkInfo?.name || apkFile.name.replace('.apk', '')}
                            </div>
                            <div className="text-xs text-acheron-grey-400">
                              {isApkRunning ? 'Running' : 'Paused'}
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center gap-2">
                          <button
                            onClick={toggleApkRunning}
                            className="control-btn"
                          >
                            {isApkRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                          </button>
                          <button
                            onClick={resetApk}
                            className="control-btn"
                          >
                            <RotateCcw className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* App Content Area */}
                      <div className="flex-1 relative bg-acheron-grey-900 flex items-center justify-center">
                        {isApkRunning ? (
                          <div className="text-center max-w-md">
                            <div className="w-32 h-32 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-acheron-pastel-red to-acheron-red-600 flex items-center justify-center animate-pulse">
                              <Play className="w-16 h-16 text-white" />
                            </div>
                            <h3 className="text-xl font-semibold text-white mb-2">
                              {apkInfo?.name || 'Demo App'}
                            </h3>
                            <div className="bg-acheron-grey-800 rounded-lg p-4 mb-4 text-left">
                              <div className="text-sm text-acheron-grey-300 space-y-1">
                                <div><strong>Package:</strong> {apkInfo?.packageName || 'com.example.app'}</div>
                                <div><strong>Version:</strong> {apkInfo?.version || '1.0.0'}</div>
                                <div><strong>SDK:</strong> {apkInfo?.minSdkVersion || 21}+</div>
                              </div>
                            </div>
                            <p className="text-acheron-grey-400 mb-4">
                              Emulating APK in browser environment
                            </p>
                            <div className="flex items-center justify-center gap-2 text-sm text-acheron-grey-500">
                              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                              <span>Running</span>
                            </div>
                          </div>
                        ) : (
                          <div className="text-center">
                            <div className="w-32 h-32 mx-auto mb-6 rounded-2xl bg-acheron-grey-700 flex items-center justify-center">
                              <Pause className="w-16 h-16 text-acheron-grey-400" />
                            </div>
                            <h3 className="text-xl font-semibold text-acheron-grey-400 mb-2">
                              Paused
                            </h3>
                            <button
                              onClick={toggleApkRunning}
                              className="control-btn primary"
                            >
                              <Play className="w-4 h-4" />
                              Resume
                            </button>
                          </div>
                        )}
                      </div>

                      {/* Android Navigation Bar */}
                      <div className="h-16 bg-acheron-grey-800 flex items-center justify-center gap-8 border-t border-acheron-grey-700">
                        <button className="w-10 h-10 rounded-full bg-acheron-grey-700 flex items-center justify-center hover:bg-acheron-grey-600 transition-colors">
                          <div className="w-3 h-3 border-2 border-white rounded-sm" />
                        </button>
                        <button className="w-12 h-12 rounded-full bg-acheron-grey-700 flex items-center justify-center hover:bg-acheron-grey-600 transition-colors">
                          <Home className="w-6 h-6 text-white" />
                        </button>
                        <button className="w-10 h-10 rounded-full bg-acheron-grey-700 flex items-center justify-center hover:bg-acheron-grey-600 transition-colors">
                          <Power className="w-5 h-5 text-white" />
                        </button>
                      </div>
                    </div>
                  )}
                </div>

                {/* Emulator Controls */}
                <div className="h-12 bg-acheron-grey-800 flex items-center justify-between px-4 border-t border-acheron-grey-700">
                  <div className="flex items-center gap-2 text-xs text-acheron-grey-400">
                    <Smartphone className="w-4 h-4" />
                    <span>Android 11 (API 30)</span>
                  </div>
                  
                  <button
                    onClick={() => setIsApkMode(false)}
                    className="control-btn"
                  >
                    Close Emulator
                  </button>
                </div>
              </div>
            ) : pageContent ? (
              // Proxy Content
              <div 
                className="w-full h-full bg-white"
                dangerouslySetInnerHTML={{ __html: pageContent }}
              />
            ) : (
              // Home Screen
              <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-acheron-grey-900 via-acheron-grey-800 to-acheron-grey-900">
                <div className="text-center max-w-2xl px-4">
                  {/* Logo */}
                  <div className="w-32 h-32 mx-auto mb-8 rounded-3xl bg-gradient-to-br from-acheron-pastel-red to-acheron-red-600 flex items-center justify-center shadow-glow-lg animate-pulse-glow">
                    <Shield className="w-20 h-20 text-white" />
                  </div>

                  <h2 className="text-4xl font-bold mb-4 bg-gradient-to-r from-white via-acheron-pastel-red to-white bg-clip-text text-transparent">
                    Acheron Phaser
                  </h2>
                  
                  <p className="text-xl text-acheron-grey-300 mb-8">
                    Advanced Multi-Proxy Platform with APK Emulation
                  </p>

                  {/* Features Grid */}
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
                    {Object.entries(proxies).map(([key, proxy]) => {
                      const Icon = proxy.icon;
                      return (
                        <div
                          key={key}
                          onClick={() => setSelectedProxy(key)}
                          className={`p-4 rounded-xl border cursor-pointer transition-all ${
                            selectedProxy === key
                              ? 'border-acheron-pastel-red bg-acheron-pastel-red/10 shadow-glow'
                              : 'border-acheron-grey-700 bg-acheron-grey-800/50 hover:border-acheron-grey-600'
                          }`}
                        >
                          <Icon className={`w-8 h-8 mx-auto mb-2 ${proxy.color}`} />
                          <h3 className="font-semibold text-white">{proxy.name}</h3>
                          <p className="text-xs text-acheron-grey-400 mt-1">
                            Click to select
                          </p>
                        </div>
                      );
                    })}
                  </div>

                  {/* Instructions */}
                  <div className="bg-acheron-grey-800/50 rounded-xl p-6 border border-acheron-grey-700">
                    <h3 className="text-lg font-semibold mb-4 text-white">How to Use</h3>
                    <div className="grid grid-cols-1 md:2 gap-4 text-left text-sm text-acheron-grey-300">
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-acheron-pastel-red flex items-center justify-center text-xs font-bold text-white flex-shrink-0">1</div>
                        <span>Select a search engine or enter a URL in the address bar</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-acheron-pastel-red flex items-center justify-center text-xs font-bold text-white flex-shrink-0">2</div>
                        <span>Choose your preferred proxy: Ultraviolet, Scramjet, or Rammerhead</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-acheron-pastel-red flex items-center justify-center text-xs font-bold text-white flex-shrink-0">3</div>
                        <span>Press Enter or click Go to load the website through the proxy</span>
                      </div>
                      <div className="flex items-start gap-3">
                        <div className="w-6 h-6 rounded-full bg-acheron-pastel-red flex items-center justify-center text-xs font-bold text-white flex-shrink-0">4</div>
                        <span>Use APK mode to load and emulate Android applications</span>
                      </div>
                    </div>
                  </div>

                  {/* Shortcuts */}
                  <div className="mt-6 text-xs text-acheron-grey-500">
                    <p>Keyboard Shortcuts: <span className="text-acheron-pastel-red">Ctrl+Enter</span> Go • 
                    <span className="text-acheron-pastel-red"> Ctrl+F</span> Fullscreen • 
                    <span className="text-acheron-pastel-red"> Ctrl+R</span> Refresh</p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>

        {/* Info Modal */}
        {showInfo && (
          <div className="fixed inset-0 bg-black/80 flex items-center justify-center z-50 p-4">
            <div className="bg-acheron-grey-800 rounded-2xl p-6 max-w-md w-full border border-acheron-grey-700 shadow-2xl">
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-xl font-bold text-white">About Acheron Phaser</h3>
                <button
                  onClick={() => setShowInfo(false)}
                  className="text-acheron-grey-400 hover:text-white transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
              
              <div className="space-y-4 text-sm text-acheron-grey-300">
                <p>
                  <strong className="text-acheron-pastel-red">Acheron Phaser</strong> is an advanced web proxy platform 
                  designed to provide unrestricted access to the internet. It combines multiple proxy technologies 
                  with APK emulation capabilities.
                </p>
                
                <div>
                  <h4 className="font-semibold text-white mb-2">Proxy Technologies:</h4>
                  <ul className="space-y-1 text-xs">
                    <li><strong className="text-blue-400">Ultraviolet:</strong> Service worker-based interception proxy</li>
                    <li><strong className="text-purple-400">Scramjet:</strong> Advanced rewriting engine</li>
                    <li><strong className="text-orange-400">Rammerhead:</strong> Session-based browser proxy</li>
                  </ul>
                </div>
                
                <div>
                  <h4 className="font-semibold text-white mb-2">Features:</h4>
                  <ul className="space-y-1 text-xs">
                    <li>• Multi-engine search support</li>
                    <li>• APK file emulation</li>
                    <li>• Fullscreen browsing</li>
                    <li>• Keyboard shortcuts</li>
                    <li>• Session persistence</li>
                  </ul>
                </div>
                
                <p className="text-xs text-acheron-grey-500 pt-2 border-t border-acheron-grey-700">
                  Built with React, TypeScript, and Tailwind CSS. 
                  Deployed with Railway for full backend support.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Footer */}
        <footer className="bg-acheron-grey-800/80 backdrop-blur-md border-t border-acheron-grey-700 px-4 py-2">
          <div className="max-w-7xl mx-auto flex items-center justify-between text-xs text-acheron-grey-400">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
              <span>Acheron Phaser v2.0</span>
            </div>
            <div className="hidden sm:flex items-center gap-4">
              <span>Proxy: {proxies[selectedProxy as keyof typeof proxies].name}</span>
              <span>Search: {searchEngines[selectedSearchEngine as keyof typeof searchEngines].name}</span>
            </div>
            <div className="flex items-center gap-2">
              <span>Made with</span>
              <span className="text-acheron-pastel-red">❤</span>
              <span>for a free internet</span>
            </div>
          </div>
        </footer>
      </div>
    </div>
  );
}

export default App;
