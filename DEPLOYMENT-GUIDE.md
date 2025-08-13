# 🚀 Руководство по развертыванию для тестирования Puter.js

## Проблема

Puter.js не работает на localhost (http://localhost:3000) по следующим причинам:
- Требует HTTPS соединение
- Работает только на реальных доменах
- Блокируется браузером на локальных адресах

## Решения

### 1. 🆕 Развертывание на Vercel (Рекомендуется)

#### Быстрое развертывание:
1. **Создайте аккаунт на [Vercel](https://vercel.com)**
2. **Подключите GitHub репозиторий:**
   ```bash
   # Убедитесь, что код закоммичен в Git
   git add .
   git commit -m "Add Puter.js integration"
   git push origin main
   ```
3. **На Vercel:**
   - Нажмите "New Project"
   - Выберите ваш репозиторий
   - Нажмите "Deploy"
   - Получите HTTPS URL (например: `https://jobswipe-ai.vercel.app`)

#### Преимущества Vercel:
- ✅ Бесплатно для личных проектов
- ✅ Автоматический HTTPS
- ✅ Быстрое развертывание
- ✅ Интеграция с GitHub

### 2. 🌐 Развертывание на Netlify

1. **Создайте аккаунт на [Netlify](https://netlify.com)**
2. **Подключите репозиторий аналогично Vercel**
3. **Получите HTTPS URL**

### 3. 🔒 Локальный HTTPS с ngrok

Если хотите тестировать локально:

```bash
# Установите ngrok
npm install -g ngrok

# Запустите приложение
npm run dev

# В другом терминале создайте HTTPS туннель
ngrok http 3000

# Получите HTTPS URL (например: https://abc123.ngrok.io)
```

### 4. 🖥️ Локальный HTTPS сервер

```bash
# Создайте SSL сертификаты
openssl req -x509 -out localhost.crt -keyout localhost.key \
  -newkey rsa:2048 -nodes -sha256 \
  -subj '/CN=localhost' -extensions EXT -config <( \
   printf "[dn]\nCN=localhost\n[req]\ndistinguished_name = dn\n[EXT]\nsubjectAltName=DNS:localhost\nkeyUsage=digitalSignature\nextendedKeyUsage=serverAuth")

# Запустите с HTTPS
HTTPS=true SSL_CRT_FILE=localhost.crt SSL_KEY_FILE=localhost.key npm run dev
```

## Тестирование Puter.js

### После развертывания на production:

1. **Откройте ваше приложение по HTTPS URL**
2. **Увидите компонент аутентификации Puter.js**
3. **Нажмите "Войти / Зарегистрироваться"**
4. **Создайте аккаунт или войдите**
5. **Используйте все AI функции**

### Что должно работать:

- ✅ Puter.js скрипт загружается
- ✅ Аутентификация работает
- ✅ AI генератор резюме доступен
- ✅ Анализ файлов работает
- ✅ Нет ошибок в консоли

## Структура проекта для развертывания

Убедитесь, что у вас есть:

```
✅ package.json с правильными скриптами
✅ next.config.mjs
✅ app/layout.tsx с Puter.js скриптом
✅ components/puter-auth.tsx
✅ hooks/use-puter.ts
✅ components/puter-provider.tsx
```

## Переменные окружения

Для production может понадобиться:

```env
# .env.local
NEXT_PUBLIC_PUTER_URL=https://js.puter.com/v1/puter.js
NEXT_PUBLIC_APP_URL=https://your-domain.vercel.app
```

## Отладка

### Если Puter.js не работает на production:

1. **Проверьте консоль браузера**
2. **Убедитесь, что скрипт загружается**
3. **Проверьте HTTPS соединение**
4. **Попробуйте другой браузер**

### Логи для проверки:

```javascript
// В консоли браузера должно быть:
✅ Puter.js загружен и доступен
✅ Аутентификация работает
✅ AI API доступен
```

## Альтернативы для разработки

Если не хотите развертывать на production:

1. **Используйте ngrok для локального HTTPS**
2. **Настройте локальный HTTPS сервер**
3. **Тестируйте только UI компоненты без Puter.js**
4. **Используйте мок-данные для разработки**

## Заключение

Для полноценного тестирования Puter.js **обязательно разверните приложение на production** (Vercel/Netlify). Это займет 5-10 минут и даст вам полностью рабочую версию с аутентификацией и AI функциями.

---

**🚀 Готово к развертыванию?** Следуйте инструкциям выше и получите работающее приложение с Puter.js!
