"use client"

import { useState, useEffect } from "react"
import { useRouter } from "next/navigation"
import { motion } from "framer-motion"
import { Check, FileText, X, Loader2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import { usePuterContext } from "@/components/puter-provider"
import { useToast } from "@/hooks/use-toast"

interface ResumeUploadDialogProps {
  isOpen: boolean
  onClose: () => void
  fileName: string
  file?: File
}

export function ResumeUploadDialog({ isOpen, onClose, fileName, file }: ResumeUploadDialogProps) {
  const router = useRouter()
  const { toast } = useToast()
  const { analyzeFile, isAuthenticated } = usePuterContext()
  
  const [progress, setProgress] = useState(0)
  const [isUploaded, setIsUploaded] = useState(false)
  const [skills, setSkills] = useState<string[]>([])
  const [isProcessing, setIsProcessing] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [resumeData, setResumeData] = useState<any>(null)

  useEffect(() => {
    if (isOpen && file) {
      processResume(file)
    } else if (!isOpen) {
      // Reset state when dialog closes
      setProgress(0)
      setIsUploaded(false)
      setSkills([])
      setError(null)
      setResumeData(null)
    }
  }, [isOpen, file])

  const processResume = async (file: File) => {
    if (!isAuthenticated) {
      setError("Необходима аутентификация для анализа резюме")
      return
    }

    setIsProcessing(true)
    setError(null)

    // Simulate initial upload progress
    const progressInterval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 70) {
          clearInterval(progressInterval)
          return 70
        }
        return prev + 5
      })
    }, 100)

    try {
      // Анализируем файл через Puter.js
      const prompt = `
        Проанализируй это резюме и извлеки следующую информацию:
        
        - Имя и контактные данные
        - Навыки и технологии
        - Опыт работы
        - Образование
        - Краткое описание
        
        Верни результат в формате JSON:
        {
          "name": "Имя",
          "location": "Локация",
          "skills": ["навык1", "навык2"],
          "experience": "Описание опыта",
          "experienceYears": 5,
          "education": [{"institution": "Университет", "degree": "Степень", "year": "2020"}],
          "summary": "Краткое описание"
        }
      `

      const result = await analyzeFile(file, prompt)
      
      // Парсим JSON результат
      let parsedData
      try {
        // Очищаем результат от markdown
        let cleanResult = result
        if (result.includes('```json')) {
          cleanResult = result.replace(/```json\n?/, '').replace(/\n?```$/, '')
        } else if (result.includes('```')) {
          cleanResult = result.replace(/```\n?/, '').replace(/\n?```$/, '')
        }
        
        parsedData = JSON.parse(cleanResult)
      } catch (parseError) {
        console.error("Ошибка парсинга JSON:", parseError)
        // Создаем fallback данные
        parsedData = {
          name: "Не удалось извлечь",
          location: "Не указано",
          skills: ["Навыки не извлечены"],
          experience: "Опыт не извлечен",
          experienceYears: 0,
          education: [],
          summary: "Описание не извлечено"
        }
      }

      setResumeData(parsedData)
      setSkills(parsedData.skills || [])
      
      // Complete progress
      setProgress(100)
      setIsUploaded(true)
      
      toast({
        title: "Резюме обработано",
        description: "AI успешно проанализировал ваше резюме",
      })

    } catch (error) {
      console.error("Error processing resume:", error)
      setError("Не удалось обработать резюме. Попробуйте еще раз.")
      toast({
        title: "Ошибка",
        description: "Не удалось обработать резюме",
        variant: "destructive",
      })
    } finally {
      setIsProcessing(false)
      clearInterval(progressInterval)
    }
  }

  const handleContinue = () => {
    if (resumeData) {
      // Redirect to profile page with resume data
      router.push(`/profile?resumeData=${encodeURIComponent(JSON.stringify(resumeData))}`)
    }
    onClose()
  }

  if (!isOpen) return null

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 bg-black/50 flex items-center justify-center p-4 z-50"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.95, opacity: 0 }}
        className="bg-background rounded-lg p-6 w-full max-w-md"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-xl font-semibold">Обработка резюме</h2>
          <Button variant="ghost" size="sm" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        {!isAuthenticated ? (
          <div className="text-center py-8">
            <FileText className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">Требуется аутентификация</h3>
            <p className="text-muted-foreground mb-4">
              Войдите в систему для анализа резюме через AI
            </p>
            <Button onClick={onClose} className="w-full">
              Понятно
            </Button>
          </div>
        ) : (
          <>
            {!isUploaded && !error && (
              <div className="space-y-4">
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-blue-500" />
                  <span className="text-sm">{fileName}</span>
                </div>
                
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Прогресс обработки</span>
                    <span>{progress}%</span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-2">
                    <div
                      className="bg-blue-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${progress}%` }}
                    />
                  </div>
                </div>

                {isProcessing && (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    AI анализирует ваше резюме...
                  </div>
                )}
              </div>
            )}

            {error && (
              <div className="text-center py-6">
                <X className="h-12 w-12 mx-auto text-red-500 mb-4" />
                <h3 className="text-lg font-medium text-red-600 mb-2">Ошибка обработки</h3>
                <p className="text-muted-foreground mb-4">{error}</p>
                <Button onClick={onClose} variant="outline">
                  Закрыть
                </Button>
              </div>
            )}

            {isUploaded && resumeData && (
              <div className="space-y-4">
                <div className="flex items-center gap-2 text-green-600">
                  <Check className="h-5 w-5" />
                  <span className="font-medium">Резюме успешно обработано!</span>
                </div>

                <div className="space-y-3">
                  <div>
                    <h4 className="font-medium">{resumeData.name}</h4>
                    <p className="text-sm text-muted-foreground">{resumeData.location}</p>
                  </div>

                  {skills.length > 0 && (
                    <div>
                      <h5 className="text-sm font-medium mb-2">Навыки:</h5>
                      <div className="flex flex-wrap gap-1">
                        {skills.slice(0, 6).map((skill, index) => (
                          <span
                            key={index}
                            className="px-2 py-1 bg-muted rounded text-xs"
                          >
                            {skill}
                          </span>
                        ))}
                        {skills.length > 6 && (
                          <span className="px-2 py-1 bg-muted rounded text-xs">
                            +{skills.length - 6}
                          </span>
                        )}
                      </div>
                    </div>
                  )}

                  {resumeData.experience && (
                    <div>
                      <h5 className="text-sm font-medium mb-1">Опыт:</h5>
                      <p className="text-sm text-muted-foreground">
                        {resumeData.experienceYears || 0} лет
                      </p>
                    </div>
                  )}
                </div>

                <div className="flex gap-2">
                  <Button onClick={handleContinue} className="flex-1">
                    Продолжить
                  </Button>
                  <Button onClick={onClose} variant="outline">
                    Закрыть
                  </Button>
                </div>
              </div>
            )}
          </>
        )}
      </motion.div>
    </motion.div>
  )
}
