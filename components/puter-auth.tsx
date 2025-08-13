"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"
import { User, LogIn, LogOut, Loader2, AlertCircle, Globe } from "lucide-react"
import { usePuterContext } from "@/components/puter-provider"

interface PuterAuthProps {
  onAuthChange: (isAuthenticated: boolean, user: any) => void
}

export function PuterAuth({ onAuthChange }: PuterAuthProps) {
  const [isAuthenticated, setIsAuthenticated] = useState(false)
  const [user, setUser] = useState<any>(null)
  const [isLoading, setIsLoading] = useState(false)
  const { toast } = useToast()
  const { puter, error, isLoading: puterLoading } = usePuterContext()

  useEffect(() => {
    // Проверяем статус аутентификации при загрузке
    checkAuthStatus()
  }, [])

  const checkAuthStatus = async () => {
    try {
      // Проверяем, есть ли активная сессия Puter
      if (typeof window !== 'undefined' && (window as any).puter) {
        const puter = (window as any).puter
        
        try {
          const authStatus = await puter.auth.getStatus()
          
          if (authStatus && authStatus.authenticated) {
            setIsAuthenticated(true)
            setUser(authStatus.user || authStatus)
            onAuthChange(true, authStatus.user || authStatus)
          } else {
            setIsAuthenticated(false)
            setUser(null)
            onAuthChange(false, null)
          }
        } catch (error) {
          // Если getStatus не работает, пробуем другой способ
          console.log("getStatus не работает, проверяем другим способом")
          setIsAuthenticated(false)
          setUser(null)
          onAuthChange(false, null)
        }
      }
    } catch (error) {
      console.error("Ошибка при проверке статуса аутентификации:", error)
      setIsAuthenticated(false)
      setUser(null)
      onAuthChange(false, null)
    }
  }

  const handleSignIn = async () => {
    setIsLoading(true)
    try {
      if (typeof window !== 'undefined' && (window as any).puter) {
        const puter = (window as any).puter
        
        // Вызываем метод входа в систему
        const authResult = await puter.auth.signIn()
        
        if (authResult && (authResult.authenticated || authResult.user)) {
          setIsAuthenticated(true)
          setUser(authResult.user || authResult)
          onAuthChange(true, authResult.user || authResult)
          
          toast({
            title: "Успешный вход",
            description: `Добро пожаловать, ${(authResult.user || authResult).username || 'пользователь'}!`,
          })
        } else {
          throw new Error("Не удалось получить данные пользователя")
        }
      } else {
        toast({
          title: "Ошибка",
          description: "Puter.js не загружен. Попробуйте обновить страницу.",
          variant: "destructive",
        })
      }
    } catch (error) {
      console.error("Ошибка при входе:", error)
      toast({
        title: "Ошибка входа",
        description: "Не удалось войти в систему. Попробуйте еще раз.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  const handleSignOut = async () => {
    setIsLoading(true)
    try {
      if (typeof window !== 'undefined' && (window as any).puter) {
        const puter = (window as any).puter
        
        // Выход из системы
        await puter.auth.signOut()
        
        setIsAuthenticated(false)
        setUser(null)
        onAuthChange(false, null)
        
        toast({
          title: "Выход выполнен",
          description: "Вы успешно вышли из системы.",
        })
      }
    } catch (error) {
      console.error("Ошибка при выходе:", error)
      toast({
        title: "Ошибка выхода",
        description: "Не удалось выйти из системы.",
        variant: "destructive",
      })
    } finally {
      setIsLoading(false)
    }
  }

  // Показываем ошибку, если Puter.js не работает
  if (error) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-amber-600">
            <AlertCircle className="h-5 w-5" />
            Ограниченная функциональность
          </CardTitle>
          <CardDescription>
            Puter.js недоступен на localhost
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="p-3 bg-amber-50 dark:bg-amber-950/20 rounded-lg">
            <p className="text-sm text-amber-800 dark:text-amber-200">
              <strong>Причина:</strong> {error}
            </p>
          </div>
          
          <div className="text-sm text-muted-foreground space-y-2">
            <p>Для полного тестирования Puter.js:</p>
            <ul className="list-disc list-inside space-y-1 ml-2">
              <li>Разверните приложение на Vercel/Netlify</li>
              <li>Или используйте ngrok для HTTPS туннеля</li>
              <li>Или настройте локальный HTTPS сервер</li>
            </ul>
          </div>

          <div className="flex gap-2">
            <Button 
              onClick={() => window.open('https://vercel.com', '_blank')}
              variant="outline"
              size="sm"
              className="flex-1"
            >
              <Globe className="h-4 w-4 mr-2" />
              Deploy на Vercel
            </Button>
          </div>
        </CardContent>
      </Card>
    )
  }

  if (isAuthenticated) {
    return (
      <Card className="w-full max-w-md mx-auto">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <User className="h-5 w-5" />
            Профиль пользователя
          </CardTitle>
          <CardDescription>
            Вы вошли в систему как {user?.username || 'пользователь'}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="text-sm">
            <p><strong>Имя пользователя:</strong> {user?.username || 'Не указано'}</p>
            <p><strong>Email:</strong> {user?.email || 'Не указано'}</p>
            <p><strong>Дата регистрации:</strong> {user?.created_at ? new Date(user.created_at).toLocaleDateString('ru-RU') : 'Не указано'}</p>
          </div>
          
          <Button 
            onClick={handleSignOut} 
            disabled={isLoading}
            variant="outline"
            className="w-full"
          >
            {isLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Выход...
              </>
            ) : (
              <>
                <LogOut className="h-4 w-4 mr-2" />
                Выйти из системы
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    )
  }

  return (
    <Card className="w-full max-w-md mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <LogIn className="h-5 w-5" />
          Вход в систему
        </CardTitle>
        <CardDescription>
          Войдите в систему или зарегистрируйтесь для использования всех возможностей приложения
        </CardDescription>
      </CardHeader>
      <CardContent>
        <Button 
          onClick={handleSignIn} 
          disabled={isLoading || puterLoading || !puter}
          className="w-full"
        >
          {isLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Вход...
            </>
          ) : puterLoading ? (
            <>
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              Загрузка Puter.js...
            </>
          ) : (
            <>
              <LogIn className="h-4 w-4 mr-2" />
              Войти / Зарегистрироваться
            </>
          )}
        </Button>
        
        <p className="text-xs text-muted-foreground mt-3 text-center">
          При первом входе будет создан новый аккаунт. 
          Вы сможете использовать нейросеть без ограничений.
        </p>
      </CardContent>
    </Card>
  )
}
