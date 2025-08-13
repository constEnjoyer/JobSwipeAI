import { useState, useEffect, useCallback } from 'react'

interface PuterUser {
  username: string
  email?: string
  created_at?: string
  id?: string
}

interface PuterAuthStatus {
  authenticated: boolean
  user?: PuterUser
}

export function usePuter() {
  const [puter, setPuter] = useState<any>(null)
  const [authStatus, setAuthStatus] = useState<PuterAuthStatus>({ authenticated: false })
  const [isLoading, setIsLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Инициализация Puter.js
  useEffect(() => {
    const initPuter = async () => {
      try {
        if (typeof window !== 'undefined') {
          // Проверяем, находимся ли мы на localhost
          const isLocalhost = window.location.hostname === 'localhost' || 
                             window.location.hostname === '127.0.0.1' ||
                             window.location.hostname.includes('localhost')
          
          if (isLocalhost) {
            console.log("⚠️ Работаем на localhost - Puter.js может не загрузиться")
            setError("Puter.js работает только на HTTPS доменах. Для тестирования используйте production версию.")
            setIsLoading(false)
            return
          }

          // Ждем загрузки Puter.js
          let attempts = 0
          const maxAttempts = 50 // 5 секунд максимум
          
          while (!(window as any).puter && attempts < maxAttempts) {
            await new Promise(resolve => setTimeout(resolve, 100))
            attempts++
          }
          
          if ((window as any).puter) {
            const puterInstance = (window as any).puter
            setPuter(puterInstance)
            setError(null)
            
            // Проверяем статус аутентификации
            try {
              const status = await puterInstance.auth.getStatus()
              if (status && status.authenticated) {
                setAuthStatus(status)
              } else {
                setAuthStatus({ authenticated: false })
              }
            } catch (error) {
              console.log("Пользователь не аутентифицирован или getStatus не работает")
              setAuthStatus({ authenticated: false })
            }
          } else {
            console.error("Puter.js не загружен после 5 секунд ожидания")
            setError("Puter.js не загрузился. Проверьте интернет-соединение и обновите страницу.")
          }
        }
      } catch (error) {
        console.error("Ошибка инициализации Puter.js:", error)
        setError("Ошибка инициализации Puter.js")
      } finally {
        setIsLoading(false)
      }
    }

    initPuter()
  }, [])

  // Вход в систему
  const signIn = useCallback(async (): Promise<PuterAuthStatus> => {
    if (!puter) {
      throw new Error("Puter.js не инициализирован")
    }

    try {
      const result = await puter.auth.signIn()
      
      if (result && (result.authenticated || result.user)) {
        const authStatus = {
          authenticated: true,
          user: result.user || result
        }
        setAuthStatus(authStatus)
        setError(null)
        return authStatus
      } else {
        throw new Error("Не удалось получить данные аутентификации")
      }
    } catch (error) {
      console.error("Ошибка входа:", error)
      throw error
    }
  }, [puter])

  // Выход из системы
  const signOut = useCallback(async (): Promise<void> => {
    if (!puter) {
      throw new Error("Puter.js не инициализирован")
    }

    try {
      await puter.auth.signOut()
      setAuthStatus({ authenticated: false })
      setError(null)
    } catch (error) {
      console.error("Ошибка выхода:", error)
      throw error
    }
  }, [puter])

  // Проверка статуса аутентификации
  const checkAuthStatus = useCallback(async (): Promise<PuterAuthStatus> => {
    if (!puter) {
      throw new Error("Puter.js не инициализирован")
    }

    try {
      const status = await puter.auth.getStatus()
      if (status && status.authenticated) {
        setAuthStatus(status)
        return status
      } else {
        const newStatus = { authenticated: false }
        setAuthStatus(newStatus)
        return newStatus
      }
    } catch (error) {
      console.error("Ошибка проверки статуса:", error)
      const newStatus = { authenticated: false }
      setAuthStatus(newStatus)
      return newStatus
    }
  }, [puter])

  // Использование AI через Puter.js
  const useAI = useCallback(async (prompt: string, options?: any): Promise<string> => {
    if (!puter) {
      throw new Error("Puter.js не инициализирован")
    }

    if (!authStatus.authenticated) {
      throw new Error("Необходима аутентификация для использования AI")
    }

    try {
      // Используем Puter.js AI API
      let response
      
      if (puter.ai && puter.ai.complete) {
        response = await puter.ai.complete({
          prompt,
          ...options
        })
      } else if (puter.ai && puter.ai.chat) {
        // Альтернативный способ через chat API
        response = await puter.ai.chat({
          messages: [{ role: 'user', content: prompt }],
          ...options
        })
      } else {
        throw new Error("AI API недоступен в Puter.js")
      }
      
      // Обрабатываем различные форматы ответа
      if (typeof response === 'string') {
        return response
      } else if (response && response.text) {
        return response.text
      } else if (response && response.content) {
        return response.content
      } else if (response && response.message) {
        return response.message
      } else if (response && response.choices && response.choices[0]) {
        return response.choices[0].message?.content || response.choices[0].text || JSON.stringify(response)
      } else {
        return JSON.stringify(response)
      }
    } catch (error) {
      console.error("Ошибка использования AI:", error)
      throw error
    }
  }, [puter, authStatus.authenticated])

  // Анализ файлов через Puter.js
  const analyzeFile = useCallback(async (file: File, prompt: string): Promise<string> => {
    if (!puter) {
      throw new Error("Puter.js не инициализирован")
    }

    if (!authStatus.authenticated) {
      throw new Error("Необходима аутентификация для анализа файлов")
    }

    try {
      let uploadedFile
      
      // Загружаем файл в Puter.js
      if (puter.fs && puter.fs.upload) {
        uploadedFile = await puter.fs.upload(file)
      } else if (puter.upload) {
        uploadedFile = await puter.upload(file)
      } else {
        throw new Error("File upload API недоступен в Puter.js")
      }
      
      // Анализируем файл с помощью AI
      const analysisPrompt = `${prompt}\n\nФайл: ${uploadedFile.name || file.name}`
      
      if (puter.ai && puter.ai.complete) {
        const response = await puter.ai.complete({
          prompt: analysisPrompt,
          files: [uploadedFile]
        })
        
        if (typeof response === 'string') {
          return response
        } else if (response && response.text) {
          return response.text
        } else if (response && response.content) {
          return response.content
        } else {
          return JSON.stringify(response)
        }
      } else {
        // Fallback: анализируем без файла
        return await useAI(analysisPrompt)
      }
    } catch (error) {
      console.error("Ошибка анализа файла:", error)
      throw error
    }
  }, [puter, authStatus.authenticated, useAI])

  return {
    puter,
    authStatus,
    isLoading,
    error,
    signIn,
    signOut,
    checkAuthStatus,
    useAI,
    analyzeFile,
    isAuthenticated: authStatus.authenticated,
    user: authStatus.user
  }
}
