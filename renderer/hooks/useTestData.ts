import { useEffect } from 'react';
import { useAppStore } from '@/stores/app-store';
import { CodeGeneration } from '@/types';

export function useTestData() {
  const { addRun, addStep, addLog, addFileChange, addCodeGeneration, updateCodeGeneration } =
    useAppStore();

  useEffect(() => {
    // Добавляем тестовый run
    const testRun = {
      id: 'test-run-1',
      name: 'Create React Component',
      status: 'running' as const,
      repo: 'my-react-app',
      agentName: 'CodeAgent',
      createdAt: new Date().toISOString(),
    };
    addRun(testRun);

    // Добавляем тестовые шаги
    setTimeout(() => {
      addStep({
        id: 'step-1',
        runId: 'test-run-1',
        title: 'Analyze requirements',
        type: 'analysis',
        status: 'done',
        sequence: 1,
      });
    }, 1000);

    setTimeout(() => {
      addStep({
        id: 'step-2',
        runId: 'test-run-1',
        title: 'Create component file',
        type: 'file_creation',
        status: 'running',
        sequence: 2,
      });
    }, 2000);

    // Добавляем тестовые логи
    setTimeout(() => {
      addLog({
        id: 'log-1',
        runId: 'test-run-1',
        stepId: 'step-1',
        level: 'info',
        text: 'Analyzing requirements for React component...',
        at: new Date().toISOString(),
      });
    }, 1500);

    setTimeout(() => {
      addLog({
        id: 'log-2',
        runId: 'test-run-1',
        stepId: 'step-1',
        level: 'info',
        text: 'Requirements analyzed successfully. Creating component file...',
        at: new Date().toISOString(),
      });
    }, 2500);

    // Добавляем тестовое изменение файла
    setTimeout(() => {
      addFileChange({
        id: 'change-1',
        stepId: 'step-2',
        runId: 'test-run-1',
        filePath: 'src/components/Button.tsx',
        fileName: 'Button.tsx',
        changeType: 'create',
        status: 'pending',
        at: new Date().toISOString(),
      });
    }, 3000);

    // Добавляем тестовую генерацию кода
    setTimeout(() => {
      const codeGen: CodeGeneration = {
        id: 'gen-1',
        stepId: 'step-2',
        runId: 'test-run-1',
        filePath: 'src/components/Button.tsx',
        fileName: 'Button.tsx',
        content: `import React from 'react';

interface ButtonProps {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary' | 'outline';
  size?: 'sm' | 'md' | 'lg';
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}

export function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
}: ButtonProps) {
  const baseClasses = 'inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50 disabled:pointer-events-none';
  
  const variantClasses = {
    primary: 'bg-primary text-primary-foreground hover:bg-primary/90',
    secondary: 'bg-secondary text-secondary-foreground hover:bg-secondary/80',
    outline: 'border border-input bg-background hover:bg-accent hover:text-accent-foreground',
  };
  
  const sizeClasses = {
    sm: 'h-9 px-3 text-sm',
    md: 'h-10 px-4 py-2',
    lg: 'h-11 px-8',
  };
  
  const classes = \`\${baseClasses} \${variantClasses[variant]} \${sizeClasses[size]} \${className}\`;
  
  return (
    <button
      className={classes}
      onClick={onClick}
      disabled={disabled}
    >
      {children}
    </button>
  );
}`,
        isGenerating: true,
        progress: 0,
        status: 'applying',
        at: new Date().toISOString(),
      };
      addCodeGeneration(codeGen);

      // Симулируем процесс генерации кода
      let progress = 0;
      const interval = setInterval(() => {
        progress += 10;
        if (progress <= 100) {
          updateCodeGeneration({
            ...codeGen,
            progress,
            content: codeGen.content.slice(
              0,
              Math.floor((codeGen.content.length * progress) / 100)
            ),
          });
        } else {
          updateCodeGeneration({
            ...codeGen,
            isGenerating: false,
            progress: 100,
            status: 'completed',
          });
          clearInterval(interval);
        }
      }, 200);
    }, 3500);

    // Добавляем еще один файл
    setTimeout(() => {
      addFileChange({
        id: 'change-2',
        stepId: 'step-2',
        runId: 'test-run-1',
        filePath: 'src/components/Button.test.tsx',
        fileName: 'Button.test.tsx',
        changeType: 'create',
        status: 'pending',
        at: new Date().toISOString(),
      });
    }, 4000);

    setTimeout(() => {
      const testGen: CodeGeneration = {
        id: 'gen-2',
        stepId: 'step-2',
        runId: 'test-run-1',
        filePath: 'src/components/Button.test.tsx',
        fileName: 'Button.test.tsx',
        content: `import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { Button } from './Button';

describe('Button', () => {
  it('renders with default props', () => {
    render(<Button>Click me</Button>);
    expect(screen.getByRole('button', { name: 'Click me' })).toBeInTheDocument();
  });

  it('applies variant classes correctly', () => {
    render(<Button variant="secondary">Secondary</Button>);
    const button = screen.getByRole('button');
    expect(button).toHaveClass('bg-secondary');
  });

  it('handles click events', () => {
    const handleClick = jest.fn();
    render(<Button onClick={handleClick}>Click me</Button>);
    
    fireEvent.click(screen.getByRole('button'));
    expect(handleClick).toHaveBeenCalledTimes(1);
  });

  it('can be disabled', () => {
    render(<Button disabled>Disabled</Button>);
    expect(screen.getByRole('button')).toBeDisabled();
  });
});`,
        isGenerating: true,
        progress: 0,
        status: 'applying',
        at: new Date().toISOString(),
      };
      addCodeGeneration(testGen);

      // Симулируем процесс генерации тестов
      let progress = 0;
      const interval = setInterval(() => {
        progress += 15;
        if (progress <= 100) {
          updateCodeGeneration({
            ...testGen,
            progress,
            content: testGen.content.slice(
              0,
              Math.floor((testGen.content.length * progress) / 100)
            ),
          });
        } else {
          updateCodeGeneration({
            ...testGen,
            isGenerating: false,
            progress: 100,
            status: 'completed',
          });
          clearInterval(interval);
        }
      }, 150);
    }, 4500);
  }, [addRun, addStep, addLog, addFileChange, addCodeGeneration, updateCodeGeneration]);
}
