import { useState, useRef, useCallback } from 'react';
import { Upload, Smartphone, RotateCcw, Home, Settings, Play, Pause, Square } from 'lucide-react';

interface ApkEmulatorProps {
  isActive: boolean;
  onClose: () => void;
}

export function ApkEmulator({ isActive, onClose }: ApkEmulatorProps) {
  const [apkFile, setApkFile] = useState<File | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [apkName, setApkName] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.name.endsWith('.apk')) {
      setApkFile(file);
      setApkName(file.name);
      setIsRunning(true);
    } else {
      alert('Please select a valid APK file');
    }
  }, []);

  const handleUploadClick = () => {
    fileInputRef.current?.click();
  };

  const toggleEmulation = () => {
    setIsRunning(!isRunning);
  };

  const resetEmulator = () => {
    setApkFile(null);
    setIsRunning(false);
    setApkName('');
  };

  if (!isActive) return null;

  return (
    <div className="w-full h-full flex flex-col bg-acheron-grey-900">
      {/* Android Status Bar */}
      <div className="h-8 bg-acheron-grey-800 flex items-center justify-between px-4 text-xs text-white">
        <div className="flex items-center gap-2">
          <div className="w-4 h-4 rounded-full bg-acheron-pastel-red animate-pulse" />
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
            
            <button
              onClick={handleUploadClick}
              className="apk-upload-btn flex items-center gap-2"
            >
              <Upload className="w-5 h-5" />
              Load APK File
            </button>
            
            <input
              ref={fileInputRef}
              type="file"
              accept=".apk"
              onChange={handleFileSelect}
              className="apk-file-input"
            />
            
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
                    {apkName.replace('.apk', '')}
                  </div>
                  <div className="text-xs text-acheron-grey-400">Running</div>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button
                  onClick={toggleEmulation}
                  className="control-btn"
                >
                  {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                </button>
                <button
                  onClick={resetEmulator}
                  className="control-btn"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* App Content Area */}
            <div className="flex-1 relative bg-acheron-grey-900 flex items-center justify-center">
              {isRunning ? (
                <div className="text-center">
                  <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-gradient-to-br from-acheron-pastel-red to-acheron-red-600 flex items-center justify-center animate-pulse">
                    <Play className="w-12 h-12 text-white" />
                  </div>
                  <h3 className="text-xl font-semibold text-white mb-2">
                    {apkName.replace('.apk', '')}
                  </h3>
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
                  <div className="w-24 h-24 mx-auto mb-6 rounded-2xl bg-acheron-grey-700 flex items-center justify-center">
                    <Pause className="w-12 h-12 text-acheron-grey-400" />
                  </div>
                  <h3 className="text-xl font-semibold text-acheron-grey-400 mb-2">
                    Paused
                  </h3>
                  <button
                    onClick={toggleEmulation}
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
                <Square className="w-5 h-5 text-white" />
              </button>
              <button className="w-12 h-12 rounded-full bg-acheron-grey-700 flex items-center justify-center hover:bg-acheron-grey-600 transition-colors">
                <Home className="w-6 h-6 text-white" />
              </button>
              <button className="w-10 h-10 rounded-full bg-acheron-grey-700 flex items-center justify-center hover:bg-acheron-grey-600 transition-colors">
                <Settings className="w-5 h-5 text-white" />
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
          onClick={onClose}
          className="control-btn"
        >
          Close Emulator
        </button>
      </div>
    </div>
  );
}
