# Очистка Gemini API зависимостей

## Удаленные файлы

Следующие файлы были удалены, так как они использовали Gemini API:

- `app/api/resume/parse/route.ts` - парсинг резюме через Gemini
- `app/api/resume/download-pdf/route.ts` - генерация PDF через Gemini  
- `app/api/professions/generate/route.ts` - генерация профессий через Gemini
- `app/api/news/generate/route.ts` - генерация новостей через Gemini
- `app/api/generate-job-analysis/route.ts` - анализ вакансий через Gemini

## Удаленные зависимости

Можно удалить следующие npm пакеты, если они больше не используются:

```bash
npm uninstall @google/generative-ai
```

## Обновленные файлы

### constants/constants.ts
- Удален `GOOGLE_API_KEY`
- Добавлена конфигурация для Puter.js

### app/layout.tsx
- Добавлен скрипт Puter.js: `https://js.puter.com/v1/puter.js`

### app/page.tsx
- Интегрирована аутентификация Puter.js
- Основные функции доступны только после входа

### components/
- `puter-auth.tsx` - новый компонент аутентификации
- `puter-provider.tsx` - провайдер контекста
- `resume-builder-chat.tsx` - обновлен для использования Puter.js
- `resume-upload-dialog.tsx` - обновлен для использования Puter.js

### hooks/
- `use-puter.ts` - новый хук для работы с Puter.js

## Проверка

После очистки убедитесь, что:

1. ✅ Приложение запускается без ошибок
2. ✅ Puter.js скрипт загружается
3. ✅ Аутентификация работает
4. ✅ AI функции доступны после входа
5. ✅ Нет ошибок в консоли браузера

## Если что-то не работает

1. Проверьте, что скрипт Puter.js загружается
2. Убедитесь, что пользователь аутентифицирован
3. Проверьте консоль браузера на ошибки
4. Используйте компонент `PuterTest` для диагностики
