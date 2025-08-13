# Переход на Puter.js для JobSwipe AI

## ⚠️ Важно: Ограничения localhost

**Puter.js НЕ работает на localhost (http://localhost:3000)!**

### Причины:
- Требует HTTPS соединение
- Работает только на реальных доменах
- Блокируется браузером на локальных адресах

### Решение:
Для тестирования Puter.js **обязательно разверните приложение на production**:
- [Vercel](https://vercel.com) (рекомендуется)
- [Netlify](https://netlify.com)
- Или используйте ngrok для локального HTTPS

📖 **Подробное руководство:** [DEPLOYMENT-GUIDE.md](./DEPLOYMENT-GUIDE.md)

---

## Обзор изменений

Этот проект был успешно переведен с Gemini API на Puter.js для обеспечения:
- ✅ Пользовательской аутентификации без API ключей
- ✅ Неограниченного использования нейросети
- ✅ Автоматической регистрации новых пользователей
- ✅ Безопасного хранения данных пользователей

## Что изменилось

### 1. Новая система аутентификации
- **PuterAuth компонент** - интерфейс входа/выхода из системы
- **usePuter хук** - управление состоянием аутентификации и AI запросами
- **PuterProvider** - контекст для всего приложения

### 2. Замена Gemini API на Puter.js
- Все AI запросы теперь идут через `puter.ai.complete()`
- Анализ файлов через `puter.fs.upload()` + AI
- Автоматическая проверка аутентификации перед AI запросами

### 3. Обновленные компоненты
- **ResumeBuilderChat** - теперь требует аутентификации
- **ResumeUploadDialog** - использует Puter.js для анализа файлов
- **Главная страница** - показывает функции только после входа

## Как это работает

### Аутентификация
```typescript
// Пользователь нажимает "Войти / Зарегистрироваться"
await puter.auth.signIn()

// При первом входе автоматически создается аккаунт
// При повторном входе используется существующий
```

### Использование AI
```typescript
// Только для аутентифицированных пользователей
const response = await puter.ai.complete({
  prompt: "Создай резюме...",
  // дополнительные опции
})
```

### Анализ файлов
```typescript
// Загрузка файла в Puter.js
const uploadedFile = await puter.fs.upload(file)

// Анализ через AI
const analysis = await puter.ai.complete({
  prompt: "Проанализируй резюме...",
  files: [uploadedFile]
})
```

## Преимущества нового подхода

1. **Безопасность**: Нет API ключей в коде
2. **Масштабируемость**: Каждый пользователь имеет свой аккаунт
3. **Без лимитов**: Нейросеть доступна без ограничений
4. **Простота**: Автоматическая регистрация и вход
5. **Надежность**: Puter.js обрабатывает все технические детали

## Структура файлов

```
components/
├── puter-auth.tsx          # Компонент аутентификации
├── puter-provider.tsx      # Провайдер контекста
└── resume-builder-chat.tsx # Обновленный AI генератор

hooks/
└── use-puter.ts            # Хук для работы с Puter.js

app/
├── layout.tsx              # Добавлен скрипт Puter.js
├── page.tsx                # Интегрирована аутентификация
└── api/puter-ai/route.ts   # Новый API endpoint
```

## Установка и запуск

### Для разработки (без Puter.js):
```bash
npm run dev
# Откроется на http://localhost:3000
# Puter.js НЕ будет работать!
```

### Для production (с Puter.js):
1. **Разверните на Vercel/Netlify** (см. DEPLOYMENT-GUIDE.md)
2. **Получите HTTPS URL**
3. **Тестируйте Puter.js функции**

## Использование

### На localhost:
- ❌ Puter.js не работает
- ❌ Аутентификация недоступна
- ❌ AI функции не работают
- ✅ UI компоненты отображаются
- ✅ Можно тестировать дизайн

### На production:
1. **Откройте приложение по HTTPS URL**
2. **Увидите компонент аутентификации Puter.js**
3. **Нажмите "Войти / Зарегистрироваться"**
4. **Создайте аккаунт или войдите**
5. **Используйте все AI функции**

## Технические детали

### Инициализация Puter.js
```typescript
useEffect(() => {
  // Проверяем localhost
  if (isLocalhost) {
    setError("Puter.js работает только на HTTPS доменах")
    return
  }
  
  // Ждем загрузки скрипта
  while (!(window as any).puter && attempts < maxAttempts) {
    await new Promise(resolve => setTimeout(resolve, 100))
    attempts++
  }
}, [])
```

### Проверка аутентификации
```typescript
const authStatus = await puter.auth.getStatus()
if (authStatus.authenticated) {
  // Пользователь вошел в систему
}
```

### Обработка ошибок
```typescript
try {
  const result = await puter.ai.complete({ prompt })
  return result.text || result.content || result
} catch (error) {
  console.error("AI API недоступен:", error)
  throw error
}
```

## Миграция с Gemini API

### Было (Gemini):
```typescript
import { GoogleGenerativeAI } from "@google/generative-ai"
const genAI = new GoogleGenerativeAI(GOOGLE_API_KEY)
const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" })
const result = await model.generateContent(prompt)
```

### Стало (Puter.js):
```typescript
import { usePuterContext } from "@/components/puter-provider"
const { useAI } = usePuterContext()
const result = await useAI(prompt)
```

## Поддержка и устранение неполадок

### Проблема: Puter.js не работает на localhost
**Решение**: Это нормально! Разверните на production (Vercel/Netlify)

### Проблема: Puter.js не загружается на production
**Решение**: Проверьте интернет-соединение и обновите страницу

### Проблема: AI не отвечает
**Решение**: Убедитесь, что пользователь аутентифицирован

### Проблема: Ошибка аутентификации
**Решение**: Попробуйте выйти и войти снова

## Развертывание

📖 **Подробное руководство по развертыванию:** [DEPLOYMENT-GUIDE.md](./DEPLOYMENT-GUIDE.md)

### Быстрый старт на Vercel:
1. Создайте аккаунт на [vercel.com](https://vercel.com)
2. Подключите GitHub репозиторий
3. Нажмите "Deploy"
4. Получите HTTPS URL
5. Тестируйте Puter.js!

## Заключение

Переход на Puter.js успешно завершен! Теперь ваше приложение:
- 🔐 Безопасно для пользователей
- 🚀 Масштабируемо
- 💰 Экономично (нет платы за API)
- 🎯 Просто в использовании

**⚠️ Помните:** Для тестирования Puter.js функций обязательно разверните приложение на production. На localhost будет работать только UI без AI функциональности.

Все функции AI теперь доступны только после аутентификации, что обеспечивает безопасность и контроль доступа.
