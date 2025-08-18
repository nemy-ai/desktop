import { useState, useEffect, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Play,
  Square,
  Code,
  Terminal,
  Maximize2,
  Minimize2,
  FileText,
  Settings,
} from 'lucide-react';

interface TerminalFile {
  id: string;
  name: string;
  path: string;
  content: string;
  language: string;
  isGenerating: boolean;
  progress: number;
  status: 'pending' | 'generating' | 'completed' | 'failed';
}

export function TerminalCodeEditor() {
  console.log('TerminalCodeEditor component rendered');

  const [isRunning, setIsRunning] = useState(false);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [currentTypingIndex, setCurrentTypingIndex] = useState(0);
  const [displayedContent, setDisplayedContent] = useState('');
  const [cursorVisible, setCursorVisible] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const terminalRef = useRef<HTMLDivElement>(null);

  // Демонстрационные файлы
  const files: TerminalFile[] = [
    {
      id: '1',
      name: 'App.tsx',
      path: 'src/App.tsx',
      content: `import React, { useState } from 'react';
import './App.css';

interface AppProps {
  title?: string;
}

function App({ title = 'My React App' }: AppProps) {
  const [count, setCount] = useState(0);

  const handleIncrement = () => {
    setCount(prev => prev + 1);
  };

  const handleDecrement = () => {
    setCount(prev => prev - 1);
  };

  return (
    <div className="App">
      <header className="App-header">
        <h1>{title}</h1>
        <p>Welcome to your new React application!</p>
        
        <div className="counter-section">
          <h2>Counter: {count}</h2>
          <div className="button-group">
            <button onClick={handleDecrement} className="btn btn-secondary">
              Decrease
            </button>
            <button onClick={handleIncrement} className="btn btn-primary">
              Increase
            </button>
          </div>
        </div>
        
        <div className="features">
          <h3>Features:</h3>
          <ul>
            <li>✅ TypeScript support</li>
            <li>✅ Modern React hooks</li>
            <li>✅ Responsive design</li>
            <li>✅ Component-based architecture</li>
          </ul>
        </div>
      </header>
    </div>
  );
}

export default App;`,
      language: 'typescript',
      isGenerating: true,
      progress: 0,
      status: 'generating',
    },
    {
      id: '2',
      name: 'package.json',
      path: 'package.json',
      content: `{
  "name": "my-react-app",
  "version": "1.0.0",
  "description": "A modern React application",
  "main": "index.js",
  "scripts": {
    "start": "react-scripts start",
    "build": "react-scripts build",
    "test": "react-scripts test",
    "eject": "react-scripts eject"
  },
  "dependencies": {
    "react": "^18.2.0",
    "react-dom": "^18.2.0",
    "react-scripts": "5.0.1",
    "typescript": "^4.9.5",
    "@types/react": "^18.0.28",
    "@types/react-dom": "^18.0.11"
  },
  "devDependencies": {
    "@testing-library/jest-dom": "^5.16.5",
    "@testing-library/react": "^13.4.0",
    "@testing-library/user-event": "^14.4.3"
  },
  "browserslist": {
    "production": [
      ">0.2%",
      "not dead",
      "not op_mini all"
    ],
    "development": [
      "last 1 chrome version",
      "last 1 firefox version",
      "last 1 safari version"
    ]
  }
}`,
      language: 'json',
      isGenerating: false,
      progress: 100,
      status: 'completed',
    },
    {
      id: '3',
      name: 'App.css',
      path: 'src/App.css',
      content: `.App {
  text-align: center;
  min-height: 100vh;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  color: white;
}

.App-header {
  padding: 2rem;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
}

.App-header h1 {
  font-size: 3rem;
  margin-bottom: 1rem;
  text-shadow: 2px 2px 4px rgba(0,0,0,0.3);
}

.App-header p {
  font-size: 1.2rem;
  margin-bottom: 2rem;
  opacity: 0.9;
}

.counter-section {
  background: rgba(255,255,255,0.1);
  padding: 2rem;
  border-radius: 1rem;
  backdrop-filter: blur(10px);
  margin-bottom: 2rem;
}

.counter-section h2 {
  font-size: 2rem;
  margin-bottom: 1rem;
}

.button-group {
  display: flex;
  gap: 1rem;
  justify-content: center;
}

.btn {
  padding: 0.75rem 1.5rem;
  border: none;
  border-radius: 0.5rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.3s ease;
}

.btn-primary {
  background: #3b82f6;
  color: white;
}

.btn-primary:hover {
  background: #2563eb;
  transform: translateY(-2px);
}

.btn-secondary {
  background: #6b7280;
  color: white;
}

.btn-secondary:hover {
  background: #4b5563;
  transform: translateY(-2px);
}

.features {
  background: rgba(255,255,255,0.1);
  padding: 2rem;
  border-radius: 1rem;
  backdrop-filter: blur(10px);
}

.features h3 {
  font-size: 1.5rem;
  margin-bottom: 1rem;
}

.features ul {
  list-style: none;
  padding: 0;
}

.features li {
  font-size: 1.1rem;
  margin: 0.5rem 0;
  opacity: 0.9;
}`,
      language: 'css',
      isGenerating: false,
      progress: 100,
      status: 'completed',
    },
  ];

  // Симуляция печати кода
  useEffect(() => {
    if (isRunning && files[currentFileIndex].isGenerating) {
      const interval = setInterval(() => {
        setCurrentTypingIndex((prev) => {
          if (prev >= files[currentFileIndex].content.length) {
            clearInterval(interval);
            return prev;
          }
          return prev + 1;
        });
      }, 20); // Быстрая печать как в Cursor

      return () => clearInterval(interval);
    }
  }, [isRunning, currentFileIndex, files]);

  // Обновляем отображаемый контент
  useEffect(() => {
    setDisplayedContent(files[currentFileIndex].content.slice(0, currentTypingIndex));
  }, [currentTypingIndex, currentFileIndex, files]);

  // Мигающий курсор
  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setCursorVisible((prev) => !prev);
    }, 500);
    return () => clearInterval(cursorInterval);
  }, []);

  // Автоскролл к курсору
  useEffect(() => {
    if (cursorRef.current && terminalRef.current) {
      cursorRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [currentTypingIndex]);

  const startDemo = () => {
    setIsRunning(true);
    setCurrentFileIndex(0);
    setCurrentTypingIndex(0);
  };

  const stopDemo = () => {
    setIsRunning(false);
    setCurrentTypingIndex(0);
  };

  const nextFile = () => {
    if (currentFileIndex < files.length - 1) {
      setCurrentFileIndex(currentFileIndex + 1);
      setCurrentTypingIndex(0);
    }
  };

  const prevFile = () => {
    if (currentFileIndex > 0) {
      setCurrentFileIndex(currentFileIndex - 1);
      setCurrentTypingIndex(0);
    }
  };

  const getFileIcon = (name: string) => {
    const ext = name.split('.').pop()?.toLowerCase();
    switch (ext) {
      case 'tsx':
      case 'ts':
        return <Code className="h-4 w-4 text-blue-500" />;
      case 'json':
        return <Settings className="h-4 w-4 text-green-500" />;
      case 'css':
        return <FileText className="h-4 w-4 text-purple-500" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'completed':
        return 'text-green-500';
      case 'generating':
        return 'text-blue-500';
      case 'pending':
        return 'text-yellow-500';
      case 'failed':
        return 'text-red-500';
      default:
        return 'text-gray-500';
    }
  };

  return (
    <div
      className={`h-screen bg-black text-green-400 font-mono flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
    >
      {/* Terminal Header */}
      <div className="bg-gray-900 border-b border-gray-700 p-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Terminal className="h-5 w-5 text-green-400" />
            <span className="text-green-400 font-bold">Cursor Terminal</span>
          </div>

          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-gray-800 text-green-400 border-green-400">
              {files[currentFileIndex].language.toUpperCase()}
            </Badge>
            <span className="text-gray-400">|</span>
            <span className="text-gray-400">{files[currentFileIndex].path}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          {!isRunning ? (
            <Button
              onClick={startDemo}
              className="bg-green-600 hover:bg-green-700 text-white border-0"
            >
              <Play className="h-4 w-4 mr-2" />
              Start
            </Button>
          ) : (
            <>
              <Button onClick={stopDemo} variant="destructive" className="border-0">
                <Square className="h-4 w-4 mr-2" />
                Stop
              </Button>
              <Button
                onClick={prevFile}
                variant="outline"
                className="border-gray-600 text-gray-300"
              >
                ← Prev
              </Button>
              <Button
                onClick={nextFile}
                variant="outline"
                className="border-gray-600 text-gray-300"
              >
                Next →
              </Button>
            </>
          )}

          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsFullscreen(!isFullscreen)}
            className="text-gray-400 hover:text-white"
          >
            {isFullscreen ? <Minimize2 className="h-4 w-4" /> : <Maximize2 className="h-4 w-4" />}
          </Button>
        </div>
      </div>

      {/* File Navigation */}
      <div className="bg-gray-900 border-b border-gray-700 p-2 flex items-center space-x-2 overflow-x-auto">
        {files.map((file, index) => (
          <button
            key={file.id}
            onClick={() => {
              setCurrentFileIndex(index);
              setCurrentTypingIndex(0);
            }}
            className={`flex items-center space-x-2 px-3 py-1 rounded text-sm transition-colors ${
              currentFileIndex === index
                ? 'bg-green-600 text-white'
                : 'bg-gray-800 text-gray-300 hover:bg-gray-700'
            }`}
          >
            {getFileIcon(file.name)}
            <span>{file.name}</span>
            <div className={`w-2 h-2 rounded-full ${getStatusColor(file.status)}`} />
          </button>
        ))}
      </div>

      {/* Terminal Content */}
      <div className="flex-1 overflow-hidden bg-black p-4">
        <div ref={terminalRef} className="h-full overflow-auto">
          {/* Terminal Prompt */}
          <div className="text-green-400 mb-4">
            <span className="text-yellow-400">$</span>
            <span className="text-blue-400"> cursor</span>
            <span className="text-gray-500"> --file</span>
            <span className="text-white"> {files[currentFileIndex].path}</span>
          </div>

          {/* File Content */}
          <div className="bg-gray-900 border border-gray-700 rounded p-4 mb-4">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                {getFileIcon(files[currentFileIndex].name)}
                <span className="text-white font-semibold">{files[currentFileIndex].name}</span>
                <Badge
                  variant="outline"
                  className={`${getStatusColor(files[currentFileIndex].status)} border-current`}
                >
                  {files[currentFileIndex].status}
                </Badge>
              </div>

              {files[currentFileIndex].isGenerating && (
                <div className="flex items-center space-x-2 text-blue-400">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                  <span className="text-sm">Generating...</span>
                </div>
              )}
            </div>

            {/* Code Content */}
            <pre className="text-sm leading-relaxed overflow-x-auto">
              <code className="text-gray-300">
                {displayedContent}
                {isRunning && files[currentFileIndex].isGenerating && (
                  <span
                    ref={cursorRef}
                    className={`inline-block w-0.5 h-4 bg-green-400 ml-0.5 ${
                      cursorVisible ? 'opacity-100' : 'opacity-0'
                    } transition-opacity duration-100`}
                  />
                )}
              </code>
            </pre>
          </div>

          {/* Terminal Status */}
          <div className="text-green-400">
            <span className="text-yellow-400">$</span>
            <span className="text-blue-400"> status</span>
            <span className="text-white"> --progress</span>
            <span className="text-gray-500">
              {' '}
              {Math.round((currentTypingIndex / files[currentFileIndex].content.length) * 100)}%
            </span>
          </div>
        </div>
      </div>

      {/* Terminal Footer */}
      <div className="bg-gray-900 border-t border-gray-700 p-2 flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center space-x-4">
          <span>
            File: {currentFileIndex + 1}/{files.length}
          </span>
          <span>
            Chars: {currentTypingIndex}/{files[currentFileIndex].content.length}
          </span>
          <span>Language: {files[currentFileIndex].language.toUpperCase()}</span>
        </div>

        <div className="flex items-center space-x-4">
          <span>Cursor Terminal v1.0</span>
          <span>Ready</span>
        </div>
      </div>
    </div>
  );
}
