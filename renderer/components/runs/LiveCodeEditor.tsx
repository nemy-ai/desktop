import { useState, useEffect, useRef } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { CodeGeneration } from '@/types';
import { CodeHighlighter } from '@/components/ui/code-highlighter';
import { Code, Play, CheckCircle, Clock, AlertCircle, Copy, ExternalLink } from 'lucide-react';

interface LiveCodeEditorProps {
  generation: CodeGeneration;
}

export function LiveCodeEditor({ generation }: LiveCodeEditorProps) {
  const [displayedContent, setDisplayedContent] = useState('');
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isTyping, setIsTyping] = useState(false);
  const [cursorVisible, setCursorVisible] = useState(true);
  const cursorRef = useRef<HTMLSpanElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);

  // Симуляция печати кода
  useEffect(() => {
    if (generation.isGenerating && !isTyping) {
      setIsTyping(true);
      setCurrentIndex(0);
      setDisplayedContent('');

      const typeInterval = setInterval(() => {
        setCurrentIndex((prev) => {
          if (prev >= generation.content.length) {
            setIsTyping(false);
            clearInterval(typeInterval);
            return prev;
          }
          return prev + 1;
        });
      }, 50); // Скорость печати

      return () => clearInterval(typeInterval);
    }
  }, [generation.isGenerating, generation.content, isTyping]);

  // Обновляем отображаемый контент
  useEffect(() => {
    setDisplayedContent(generation.content.slice(0, currentIndex));
  }, [currentIndex, generation.content]);

  // Мигающий курсор
  useEffect(() => {
    const cursorInterval = setInterval(() => {
      setCursorVisible((prev) => !prev);
    }, 500);
    return () => clearInterval(cursorInterval);
  }, []);

  // Автоскролл к курсору
  useEffect(() => {
    if (cursorRef.current && scrollRef.current) {
      cursorRef.current.scrollIntoView({
        behavior: 'smooth',
        block: 'nearest',
        inline: 'nearest',
      });
    }
  }, [currentIndex]);

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'applying':
        return <Play className="h-4 w-4 text-blue-500 animate-pulse" />;
      case 'pending':
        return <Clock className="h-4 w-4 text-yellow-500" />;
      case 'failed':
        return <AlertCircle className="h-4 w-4 text-red-500" />;
      default:
        return <Clock className="h-4 w-4" />;
    }
  };

  const getStatusVariant = (status: string) => {
    switch (status) {
      case 'completed':
        return 'success';
      case 'applying':
        return 'running';
      case 'pending':
        return 'secondary';
      case 'failed':
        return 'destructive';
      default:
        return 'secondary';
    }
  };

  const copyToClipboard = () => {
    navigator.clipboard.writeText(generation.content);
  };

  const openInEditor = () => {
    // Здесь можно добавить логику для открытия файла в редакторе
    console.log('Opening file:', generation.filePath);
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <Code className="h-4 w-4" />
            <CardTitle className="text-sm font-mono">{generation.fileName}</CardTitle>
            <span className="text-xs text-muted-foreground font-mono">{generation.filePath}</span>
          </div>
          <div className="flex items-center space-x-2">
            <Badge variant={getStatusVariant(generation.status)}>{generation.status}</Badge>
            {getStatusIcon(generation.status)}
            {generation.isGenerating && (
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-blue-500 rounded-full animate-pulse" />
                <span className="text-xs text-blue-500">{generation.progress}%</span>
              </div>
            )}
          </div>
        </div>
      </CardHeader>

      <CardContent className="flex-1 p-0">
        <div className="flex items-center justify-between px-4 py-2 border-b border-border bg-muted/50">
          <div className="flex items-center space-x-2 text-xs text-muted-foreground">
            <span>TypeScript</span>
            <span>•</span>
            <span>{generation.content.length} characters</span>
            {generation.isGenerating && (
              <>
                <span>•</span>
                <span>Generating...</span>
              </>
            )}
          </div>
          <div className="flex items-center space-x-1">
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2"
              onClick={copyToClipboard}
              title="Copy to clipboard"
            >
              <Copy className="h-3 w-3" />
            </Button>
            <Button
              variant="ghost"
              size="sm"
              className="h-6 px-2"
              onClick={openInEditor}
              title="Open in editor"
            >
              <ExternalLink className="h-3 w-3" />
            </Button>
          </div>
        </div>

        <ScrollArea className="flex-1 h-full" ref={scrollRef}>
          <div className="p-4 font-mono text-sm leading-relaxed">
            <CodeHighlighter
              code={displayedContent}
              language="typescript"
              className="whitespace-pre-wrap break-words"
            />
            {generation.isGenerating && (
              <span
                ref={cursorRef}
                className={`inline-block w-0.5 h-4 bg-blue-500 ml-0.5 ${
                  cursorVisible ? 'opacity-100' : 'opacity-0'
                } transition-opacity duration-100`}
              />
            )}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
