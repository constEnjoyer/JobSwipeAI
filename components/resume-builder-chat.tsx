"use client"

import type React from "react"
import { useState, useRef, forwardRef, useImperativeHandle } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card"
import { Textarea } from "@/components/ui/textarea"
import { useToast } from "@/hooks/use-toast"
import { usePuterContext } from "@/components/puter-provider"

export interface ResumeBuilderChatRef {
  scrollToChat: () => void
}

interface ResumeBuilderChatProps {
  className?: string
  isOpen?: boolean
  onClose?: () => void
}

export const ResumeBuilderChat = forwardRef<ResumeBuilderChatRef, ResumeBuilderChatProps>(
  ({ className, isOpen, onClose }, ref) => {
    const [userInput, setUserInput] = useState("")
    const [isLoading, setIsLoading] = useState(false)
    const [generatedResume, setGeneratedResume] = useState<string>("")
    const { toast } = useToast()
    const { useAI, isAuthenticated } = usePuterContext()
    const iframeRef = useRef<HTMLIFrameElement>(null)
    const chatRef = useRef<HTMLDivElement>(null)
    const resultRef = useRef<HTMLDivElement>(null)

    useImperativeHandle(ref, () => ({
      scrollToChat: () => {
        if (chatRef.current) {
          chatRef.current.scrollIntoView({
            behavior: "smooth",
            block: "start",
          })
        }
      },
    }))

    const handleSubmit = async (e: React.FormEvent) => {
      e.preventDefault()
      if (!userInput.trim()) {
        toast({
          title: "Ошибка",
          description: "Пожалуйста, введите информацию о себе",
          variant: "destructive",
        })
        return
      }

      if (!isAuthenticated) {
        toast({
          title: "Требуется аутентификация",
          description: "Войдите в систему для использования AI генератора резюме",
          variant: "destructive",
        })
        return
      }

      if (resultRef.current) {
        resultRef.current.scrollIntoView({
          behavior: "smooth",
          block: "start",
        })
      }

      setIsLoading(true)

      try {
        const prompt = `
          Создай профессиональное резюме на основе следующей информации о человеке.
          
          Информация о пользователе:
          ${userInput}
          
          Создай резюме в формате HTML с современным дизайном, включающее:
          - Заголовок с именем
          - Контактную информацию
          - Краткое резюме (summary)
          - Опыт работы
          - Образование
          - Навыки
          - Достижения
          
          Используй современный CSS для стилизации. Резюме должно выглядеть профессионально и быть готовым для печати.
        `

        const response = await useAI(prompt)
        setGeneratedResume(response)
        
        toast({
          title: "Резюме создано",
          description: "AI успешно сгенерировал ваше резюме",
        })
      } catch (error) {
        console.error("Ошибка при создании резюме:", error)
        toast({
          title: "Ошибка",
          description: "Не удалось создать резюме. Попробуйте еще раз.",
          variant: "destructive",
        })
      } finally {
        setIsLoading(false)
      }
    }

    return (
      <>
        {isOpen ? (
          <div ref={chatRef} className={className}>
            <Card className="w-full max-w-sm mx-auto">
              <CardHeader>
                <CardTitle>AI Генератор Резюме</CardTitle>
                <CardDescription>
                  Введите информацию о себе, и ИИ создаст профессиональное резюме. Чем больше информации вы предоставите, тем
                  точнее будет результат.
                </CardDescription>
              </CardHeader>
              <CardContent>
                <form onSubmit={handleSubmit}>
                  <div className="space-y-2">
                    <Textarea
                      placeholder="Расскажите о себе, своем опыте работы, образовании, навыках и т.д."
                      className="min-h-[100px]"
                      value={userInput}
                      onChange={(e) => setUserInput(e.target.value)}
                    />
                  </div>
                  <div className="mt-2">
                    <Button type="submit" disabled={isLoading || !isAuthenticated} className="w-full">
                      {isLoading ? "Создание резюме..." : "Создать резюме"}
                    </Button>
                  </div>
                </form>
              </CardContent>
              <CardFooter className="flex flex-col space-y-2">
                <div className="text-sm text-gray-500">
                  <p>
                    <strong>Совет:</strong> Укажите свое имя, контактные данные, опыт работы, образование и навыки. Если
                    вас недостаточно информации, ИИ дополнит её автоматически.
                  </p>
                </div>
              </CardFooter>
              <div ref={resultRef} className="mt-4">
                {isLoading && (
                  <Card className="w-full">
                    <CardContent className="p-4">
                      <div className="flex flex-col items-center space-y-2">
                        <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-blue-500"></div>
                        <p className="text-sm font-medium">Создание резюме...</p>
                        <p className="text-sm text-gray-500 text-center">
                          ИИ анализирует вашу информацию и создает профессиональное резюме
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                )}
                
                {generatedResume && !isLoading && (
                  <Card className="w-full">
                    <CardContent className="p-4">
                      <div className="space-y-4">
                        <h3 className="text-lg font-semibold">Сгенерированное резюме</h3>
                        <div 
                          className="prose prose-sm max-w-none"
                          dangerouslySetInnerHTML={{ __html: generatedResume }}
                        />
                        <div className="flex gap-2">
                          <Button 
                            onClick={() => {
                              const blob = new Blob([generatedResume], { type: 'text/html' })
                              const url = URL.createObjectURL(blob)
                              const a = document.createElement('a')
                              a.href = url
                              a.download = 'resume.html'
                              a.click()
                              URL.revokeObjectURL(url)
                            }}
                            variant="outline"
                            size="sm"
                          >
                            Скачать HTML
                          </Button>
                          <Button 
                            onClick={() => window.print()}
                            variant="outline"
                            size="sm"
                          >
                            Печать
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </Card>
          </div>
        ) : null}
      </>
    )
  }
)

ResumeBuilderChat.displayName = "ResumeBuilderChat"