import { useState, useEffect, useRef } from 'react';
import Editor from '@monaco-editor/react';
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
  Save,
  Download,
  Eye,
  EyeOff,
  Loader2,
} from 'lucide-react';

interface CodeFile {
  id: string;
  name: string;
  path: string;
  content: string;
  language: string;
  isGenerating: boolean;
  progress: number;
  status: 'pending' | 'generating' | 'completed' | 'failed';
}

export function IntegratedCodeEditor() {
  const [isRunning, setIsRunning] = useState(false);
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [currentTypingIndex, setCurrentTypingIndex] = useState(0);
  const [displayedContent, setDisplayedContent] = useState('');
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [showDemo, setShowDemo] = useState(true);
  const [editorContent, setEditorContent] = useState('');
  const [isMonacoLoading, setIsMonacoLoading] = useState(true);
  const [monacoError, setMonacoError] = useState(false);
  const editorRef = useRef<any>(null);

  // Демонстрационные файлы
  const files: CodeFile[] = [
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

  // Инициализация контента редактора
  useEffect(() => {
    setEditorContent(files[currentFileIndex].content);
    setDisplayedContent('');
    setCurrentTypingIndex(0);
  }, [currentFileIndex]);

  // Симуляция печати кода в демо режиме
  useEffect(() => {
    if (isRunning && showDemo && files[currentFileIndex].isGenerating) {
      const interval = setInterval(() => {
        setCurrentTypingIndex((prev) => {
          if (prev >= files[currentFileIndex].content.length) {
            clearInterval(interval);
            return prev;
          }
          return prev + 1;
        });
      }, 20);

      return () => clearInterval(interval);
    }
  }, [isRunning, currentFileIndex, files, showDemo]);

  // Обновляем отображаемый контент для демо
  useEffect(() => {
    if (showDemo) {
      setDisplayedContent(files[currentFileIndex].content.slice(0, currentTypingIndex));
    }
  }, [currentTypingIndex, currentFileIndex, files, showDemo]);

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

  const handleEditorChange = (value: string | undefined) => {
    if (value !== undefined) {
      setEditorContent(value);
    }
  };

  const saveFile = () => {
    // Здесь можно добавить логику сохранения файла
    console.log('Saving file:', files[currentFileIndex].path, editorContent);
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

  const getMonacoLanguage = (language: string) => {
    switch (language) {
      case 'typescript':
        return 'typescript';
      case 'json':
        return 'json';
      case 'css':
        return 'css';
      default:
        return 'plaintext';
    }
  };

  const handleEditorDidMount = (editor: any) => {
    try {
      editorRef.current = editor;
      setIsMonacoLoading(false);
    } catch (error) {
      console.error('Monaco Editor mount error:', error);
      setMonacoError(true);
      setIsMonacoLoading(false);
    }
  };

  const handleEditorWillMount = () => {
    setIsMonacoLoading(true);

    // Таймаут для Monaco Editor - если не загрузится за 10 секунд, показываем fallback
    setTimeout(() => {
      if (isMonacoLoading) {
        console.warn('Monaco Editor loading timeout, showing fallback');
        setMonacoError(true);
        setIsMonacoLoading(false);
      }
    }, 10000);
  };

  const handleEditorError = () => {
    setMonacoError(true);
    setIsMonacoLoading(false);
  };

  // Fallback компонент для случая, когда Monaco не загрузился
  const FallbackEditor = () => (
    <div className="h-full bg-gray-900 p-4">
      <div className="bg-gray-800 border border-gray-700 rounded p-4 h-full">
        <div className="flex items-center justify-between mb-3">
          <span className="text-gray-300 font-semibold">Simple Text Editor</span>
          <Badge variant="outline" className="text-yellow-400 border-yellow-400">
            Fallback Mode
          </Badge>
        </div>
        <textarea
          value={editorContent}
          onChange={(e) => setEditorContent(e.target.value)}
          className="w-full h-full bg-gray-900 text-gray-100 border border-gray-700 rounded p-3 font-mono text-sm resize-none focus:outline-none focus:border-blue-500"
          placeholder="Start typing your code here..."
        />
      </div>
    </div>
  );

  // Loading компонент
  const LoadingEditor = () => (
    <div className="h-full bg-gray-900 flex items-center justify-center">
      <div className="text-center">
        <Loader2 className="h-8 w-8 text-blue-400 animate-spin mx-auto mb-4" />
        <p className="text-gray-300">Loading Monaco Editor...</p>
        <p className="text-gray-500 text-sm mt-2">Please wait while the editor initializes</p>
      </div>
    </div>
  );

  return (
    <div
      className={`h-screen bg-gray-900 text-white flex flex-col ${isFullscreen ? 'fixed inset-0 z-50' : ''}`}
    >
      {/* Header */}
      <div className="bg-gray-800 border-b border-gray-700 p-3 flex items-center justify-between">
        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <Code className="h-5 w-5 text-blue-400" />
            <span className="text-blue-400 font-bold">Integrated Code Editor</span>
          </div>

          <div className="flex items-center space-x-2">
            <Badge variant="outline" className="bg-gray-700 text-blue-400 border-blue-400">
              {files[currentFileIndex].language.toUpperCase()}
            </Badge>
            <span className="text-gray-400">|</span>
            <span className="text-gray-400">{files[currentFileIndex].path}</span>
          </div>
        </div>

        <div className="flex items-center space-x-2">
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setShowDemo(!showDemo)}
            className="text-gray-300 hover:text-white"
          >
            {showDemo ? <EyeOff className="h-4 w-4 mr-2" /> : <Eye className="h-4 w-4 mr-2" />}
            {showDemo ? 'Hide Demo' : 'Show Demo'}
          </Button>

          {!isRunning ? (
            <Button
              onClick={startDemo}
              className="bg-green-600 hover:bg-green-700 text-white border-0"
              disabled={!showDemo}
            >
              <Play className="h-4 w-4 mr-2" />
              Start Demo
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
            onClick={saveFile}
            variant="outline"
            className="border-green-600 text-green-400 hover:bg-green-600 hover:text-white"
          >
            <Save className="h-4 w-4 mr-2" />
            Save
          </Button>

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
      <div className="bg-gray-800 border-b border-gray-700 p-2 flex items-center space-x-2 overflow-x-auto">
        {files.map((file, index) => (
          <button
            key={file.id}
            onClick={() => {
              setCurrentFileIndex(index);
              setCurrentTypingIndex(0);
            }}
            className={`flex items-center space-x-2 px-3 py-1 rounded text-sm transition-colors ${
              currentFileIndex === index
                ? 'bg-blue-600 text-white'
                : 'bg-gray-700 text-gray-300 hover:bg-gray-600'
            }`}
          >
            {getFileIcon(file.name)}
            <span>{file.name}</span>
            <div className={`w-2 h-2 rounded-full ${getStatusColor(file.status)}`} />
          </button>
        ))}
      </div>

      {/* Editor Content */}
      <div className="flex-1 overflow-hidden">
        {showDemo && isRunning && files[currentFileIndex].isGenerating ? (
          // Демо режим - показываем печатающийся код
          <div className="h-full bg-black p-4 overflow-auto">
            <div className="text-green-400 mb-4">
              <span className="text-yellow-400">$</span>
              <span className="text-blue-400"> cursor</span>
              <span className="text-gray-500"> --demo</span>
              <span className="text-white"> {files[currentFileIndex].path}</span>
            </div>

            <div className="bg-gray-900 border border-gray-700 rounded p-4">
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

                <div className="flex items-center space-x-2 text-blue-400">
                  <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse" />
                  <span className="text-sm">Generating...</span>
                </div>
              </div>

              <pre className="text-sm leading-relaxed overflow-x-auto">
                <code className="text-gray-300">
                  {displayedContent}
                  <span className="inline-block w-0.5 h-4 bg-green-400 ml-0.5 animate-pulse" />
                </code>
              </pre>
            </div>
          </div>
        ) : (
          // Редактор режим - Monaco Editor или fallback
          <>
            {isMonacoLoading && !monacoError ? (
              <LoadingEditor />
            ) : monacoError ? (
              <FallbackEditor />
            ) : (
              <Editor
                height="100%"
                defaultLanguage={getMonacoLanguage(files[currentFileIndex].language)}
                value={editorContent}
                onChange={handleEditorChange}
                theme="vs-dark"
                options={{
                  minimap: { enabled: true },
                  fontSize: 14,
                  lineNumbers: 'on',
                  roundedSelection: false,
                  scrollBeyondLastLine: false,
                  automaticLayout: true,
                  wordWrap: 'on',
                  suggestOnTriggerCharacters: true,
                  quickSuggestions: true,
                }}
                onMount={handleEditorDidMount}
                beforeMount={handleEditorWillMount}
                loading={<LoadingEditor />}
              />
            )}
          </>
        )}
      </div>

      {/* Footer */}
      <div className="bg-gray-800 border-t border-gray-700 p-2 flex items-center justify-between text-xs text-gray-400">
        <div className="flex items-center space-x-4">
          <span>
            File: {currentFileIndex + 1}/{files.length}
          </span>
          <span>Language: {files[currentFileIndex].language.toUpperCase()}</span>
          {showDemo && isRunning && (
            <span>
              Progress:{' '}
              {Math.round((currentTypingIndex / files[currentFileIndex].content.length) * 100)}%
            </span>
          )}
        </div>

        <div className="flex items-center space-x-4">
          <span>{monacoError ? 'Fallback Editor' : 'Monaco Editor'}</span>
          <span>Ready</span>
        </div>
      </div>
    </div>
  );
}
