import { useEffect, useRef } from 'react';

interface CodeHighlighterProps {
  code: string;
  language: string;
  className?: string;
}

export function CodeHighlighter({ code, language, className = '' }: CodeHighlighterProps) {
  const codeRef = useRef<HTMLElement>(null);

  // Простая подсветка синтаксиса без Prism.js
  const highlightCode = (code: string, lang: string) => {
    if (lang === 'typescript' || lang === 'tsx' || lang === 'ts') {
      return code
        .replace(
          /\b(import|export|from|const|let|var|function|interface|type|class|return|if|else|for|while|switch|case|default|break|continue)\b/g,
          '<span class="keyword">$1</span>'
        )
        .replace(
          /\b(React|useState|useEffect|useRef|useCallback|useMemo|useContext)\b/g,
          '<span class="hook">$1</span>'
        )
        .replace(
          /\b(string|number|boolean|any|void|null|undefined)\b/g,
          '<span class="type">$1</span>'
        )
        .replace(/"([^"]*)"/g, '<span class="string">"$1"</span>')
        .replace(/'([^']*)'/g, '<span class="string">\'$1\'</span>')
        .replace(/\b(\d+)\b/g, '<span class="number">$1</span>')
        .replace(/\/\/(.*)$/gm, '<span class="comment">//$1</span>')
        .replace(/\/\*([\s\S]*?)\*\//g, '<span class="comment">/*$1*/</span>');
    }

    if (lang === 'json') {
      return code
        .replace(/"([^"]*)":/g, '<span class="property">"$1"</span>:')
        .replace(/"([^"]*)"/g, '<span class="string">"$1"</span>')
        .replace(/\b(true|false|null)\b/g, '<span class="literal">$1</span>')
        .replace(/\b(\d+)\b/g, '<span class="number">$1</span>');
    }

    return code;
  };

  return (
    <pre className={`${className} bg-background text-foreground font-mono text-sm leading-relaxed`}>
      <code ref={codeRef} dangerouslySetInnerHTML={{ __html: highlightCode(code, language) }} />
    </pre>
  );
}
