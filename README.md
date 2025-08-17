# Agent Console - Desktop Application

Кроссплатформенное Electron приложение для мониторинга автономных агентов в реальном времени.

## ✨ Новые возможности

### 🎯 Отображение процесса написания кода в реальном времени

- **Live Code Editor**: Наблюдайте за тем, как агент пишет код в реальном времени, как в Cursor
- **File Changes Panel**: Отслеживайте все изменения файлов с детальной информацией
- **Syntax Highlighting**: Подсветка синтаксиса для TypeScript, JavaScript, JSON, Diff и других языков
- **Progress Tracking**: Отображение прогресса генерации кода с анимацией печати

### 🔍 Трехпанельный интерфейс

1. **Левая панель**: Timeline шагов выполнения
2. **Центральная панель**: Изменения файлов (основной фокус)
3. **Правая панель**: Логи и детали

### 📁 Управление файлами

- Создание, модификация и удаление файлов
- Отображение diff изменений
- Полноэкранный режим для редактирования кода
- Копирование кода в буфер обмена

## 🚀 Запуск

### Требования

- Node.js 18+
- npm или yarn

### Установка

```bash
npm install
```

### Разработка

```bash
npm run dev
```

Приложение запустится на порту 5176 (http://localhost:5176)

### Сборка

```bash
npm run build
npm run pack
```

## 🏗️ Архитектура

### Frontend (React + TypeScript)

- **Components**: Модульная архитектура с переиспользуемыми компонентами
- **Stores**: Zustand для управления состоянием
- **UI**: Radix UI + Tailwind CSS для современного дизайна
- **Code Highlighting**: Prism.js для подсветки синтаксиса

### Backend (Electron)

- **Main Process**: Управление окнами и IPC
- **Renderer Process**: React приложение
- **Preload**: Безопасные API для взаимодействия с системой

### Типы данных

```typescript
interface FileChange {
  id: string;
  stepId: string;
  runId: string;
  filePath: string;
  fileName: string;
  changeType: 'create' | 'modify' | 'delete';
  content?: string;
  diff?: string;
  at: string;
  status: 'pending' | 'applying' | 'completed' | 'failed';
}

interface CodeGeneration {
  id: string;
  stepId: string;
  runId: string;
  filePath: string;
  fileName: string;
  content: string;
  isGenerating: boolean;
  progress: number;
  at: string;
  status: 'pending' | 'applying' | 'completed' | 'failed';
}
```

## 🎨 UI/UX Особенности

### Темная/светлая тема

- Автоматическое переключение в зависимости от системных настроек
- Плавные переходы между темами

### Адаптивный дизайн

- Оптимизировано для различных размеров экрана
- Мобильная навигация с боковой панелью

### Анимации

- Плавные переходы между состояниями
- Анимация печати кода
- Индикаторы прогресса

## 🔧 Конфигурация

### Настройки приложения

```typescript
interface Settings {
  baseUrl: string; // API сервер
  wsUrl: string; // WebSocket URL
  bearerToken: string; // Токен аутентификации
  theme: 'system' | 'dark' | 'light';
  language: string;
}
```

### WebSocket события

- `run_started` - Запуск агента
- `step_planned` - Планирование шага
- `step_started` - Начало выполнения шага
- `step_output` - Вывод шага
- `step_finished` - Завершение шага
- `run_finished` - Завершение работы агента

## 📱 Поддерживаемые платформы

- **macOS**: 10.15+ (Catalina)
- **Windows**: 10/11
- **Linux**: Ubuntu 18.04+, Debian 10+, CentOS 7+

## 🤝 Разработка

### Структура проекта

```
agent/
├── main/                 # Electron main process
├── renderer/            # React приложение
│   ├── components/      # UI компоненты
│   ├── hooks/          # React hooks
│   ├── stores/         # Zustand stores
│   └── src/            # Основной код
├── shared/             # Общие типы и утилиты
└── dist/               # Собранное приложение
```

### Команды разработки

```bash
npm run typecheck       # Проверка типов TypeScript
npm run lint           # ESLint проверка
npm run format         # Prettier форматирование
```

## 🚨 Известные проблемы

- При первом запуске может потребоваться перезапуск для корректной работы Prism.js
- В режиме разработки могут появляться предупреждения о безопасности Electron

## 📄 Лицензия

MIT License

## 🤝 Вклад в проект

1. Fork репозитория
2. Создайте feature branch (`git checkout -b feature/amazing-feature`)
3. Commit изменения (`git commit -m 'Add amazing feature'`)
4. Push в branch (`git push origin feature/amazing-feature`)
5. Откройте Pull Request

---

**Создано с ❤️ для сообщества разработчиков AI агентов**
