'use client'

import { useState, useEffect, useCallback } from 'react'
import { useRouter, useParams } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { api } from '@/services/api'
import { ArrowLeft, Star, Clock, Heart, Zap, X } from 'lucide-react'

interface GameSession {
  id: number
  game_id: number
  score: number
  level: number
  lives: number
  time_elapsed: number
  accuracy: number
  combo_multiplier: number
  status: string
}

interface Game {
  id: number
  name: string
  game_type: string
  subject: string
  description: string
  base_points: number
  time_limit_seconds: number
}

// Simple Number Ninja Math Game Component
const NumberNinjaGame = ({ 
  onScoreUpdate, 
  onGameComplete, 
  gameConfig
}: { 
  onScoreUpdate: (score: number, accuracy: number, combo: number) => void
  onGameComplete: (finalScore: number, accuracy: number) => void
  gameConfig: any
}) => {
  const [currentProblem, setCurrentProblem] = useState<{question: string, answer: number, options: number[]}>({ question: '', answer: 0, options: [] })
  const [score, setScore] = useState(0)
  const [streak, setStreak] = useState(0)
  const [lives, setLives] = useState(3)
  const [timeLeft, setTimeLeft] = useState(60)
  const [correctAnswers, setCorrectAnswers] = useState(0)
  const [totalQuestions, setTotalQuestions] = useState(0)
  const [gameActive, setGameActive] = useState(true)
  const [comboMultiplier, setComboMultiplier] = useState(1)

  const generateProblem = useCallback(() => {
    const operations = ['+', '-', '*']
    const operation = operations[Math.floor(Math.random() * operations.length)]
    
    let num1, num2, answer, question
    
    switch (operation) {
      case '+':
        num1 = Math.floor(Math.random() * 50) + 1
        num2 = Math.floor(Math.random() * 50) + 1
        answer = num1 + num2
        question = `${num1} + ${num2}`
        break
      case '-':
        num1 = Math.floor(Math.random() * 50) + 25
        num2 = Math.floor(Math.random() * 25) + 1
        answer = num1 - num2
        question = `${num1} - ${num2}`
        break
      case '*':
        num1 = Math.floor(Math.random() * 12) + 1
        num2 = Math.floor(Math.random() * 12) + 1
        answer = num1 * num2
        question = `${num1} × ${num2}`
        break
      default:
        answer = 0
        question = ''
    }

    // Generate multiple choice options
    const options = [answer]
    while (options.length < 4) {
      const wrongAnswer = answer + Math.floor(Math.random() * 20) - 10
      if (wrongAnswer > 0 && !options.includes(wrongAnswer)) {
        options.push(wrongAnswer)
      }
    }
    
    // Shuffle options
    for (let i = options.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1))
      ;[options[i], options[j]] = [options[j], options[i]]
    }

    setCurrentProblem({ question, answer, options })
  }, [])

  useEffect(() => {
    generateProblem()
  }, [generateProblem])

  // Handle keyboard events
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        const confirmed = window.confirm('Are you sure you want to quit the game? Your progress will be lost.')
        if (confirmed) {
          window.location.href = '/games'
        }
      }
    }

    window.addEventListener('keydown', handleKeyPress)
    return () => {
      window.removeEventListener('keydown', handleKeyPress)
    }
  }, [])

  useEffect(() => {
    if (!gameActive) return

    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          setGameActive(false)
          const finalAccuracy = totalQuestions > 0 ? correctAnswers / totalQuestions : 0
          onGameComplete(score, finalAccuracy)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [gameActive, score, correctAnswers, totalQuestions, onGameComplete])

  useEffect(() => {
    // Update parent component with current stats
    const accuracy = totalQuestions > 0 ? correctAnswers / totalQuestions : 0
    onScoreUpdate(score, accuracy, comboMultiplier)
  }, [score, correctAnswers, totalQuestions, comboMultiplier, onScoreUpdate])

  const handleAnswer = (selectedAnswer: number) => {
    if (!gameActive) return

    const isCorrect = selectedAnswer === currentProblem.answer
    setTotalQuestions(prev => prev + 1)

    if (isCorrect) {
      setCorrectAnswers(prev => prev + 1)
      setStreak(prev => prev + 1)
      
      // Calculate score with combo multiplier
      const newCombo = Math.min(Math.floor(streak / 3) + 1, 5)
      setComboMultiplier(newCombo)
      
      const points = 10 * newCombo
      setScore(prev => prev + points)
      
      // Generate new problem
      generateProblem()
    } else {
      setStreak(0)
      setComboMultiplier(1)
      setLives(prev => {
        const newLives = prev - 1
        if (newLives <= 0) {
          setGameActive(false)
          const finalAccuracy = totalQuestions > 0 ? correctAnswers / totalQuestions : 0
          onGameComplete(score, finalAccuracy)
        }
        return newLives
      })
      
      // Still generate new problem if game continues
      if (lives > 1) {
        setTimeout(generateProblem, 1000)
      }
    }
  }

  if (!gameActive) {
    return (
      <div className="text-center p-8">
        <h2 className="text-2xl font-bold mb-4">Game Over!</h2>
        <p className="text-lg mb-2">Final Score: {score}</p>
        <p className="text-md mb-4">
          Accuracy: {totalQuestions > 0 ? Math.round((correctAnswers / totalQuestions) * 100) : 0}%
        </p>
      </div>
    )
  }

  return (
    <div className="max-w-md mx-auto">
      {/* Game Header with Quit Button */}
      <div className="flex justify-between items-center mb-4">
        <h2 className="text-xl font-bold">Number Ninja 🥷</h2>
        <Button 
          variant="outline" 
          size="sm" 
          onClick={() => {
            const confirmed = window.confirm('Are you sure you want to quit the game? Your progress will be lost.')
            if (confirmed) {
              window.location.href = '/games'
            }
          }}
          className="text-red-600 hover:text-red-700"
          type="button"
        >
          <X className="h-4 w-4 mr-1" />
          Quit
        </Button>
      </div>
      
      {/* Game Stats */}
      <div className="flex justify-between items-center mb-6 p-4 bg-white rounded-lg shadow">
        <div className="flex items-center gap-2">
          <Star className="h-5 w-5 text-yellow-500" />
          <span className="font-bold">{score}</span>
        </div>
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-500" />
          <span className="font-bold">{timeLeft}s</span>
        </div>
        <div className="flex items-center gap-2">
          <Heart className="h-5 w-5 text-red-500" />
          <span className="font-bold">{lives}</span>
        </div>
        {comboMultiplier > 1 && (
          <div className="flex items-center gap-2">
            <Zap className="h-5 w-5 text-purple-500" />
            <span className="font-bold">x{comboMultiplier}</span>
          </div>
        )}
      </div>

      {/* Problem */}
      <Card className="mb-6">
        <CardContent className="p-8 text-center">
          <div className="text-4xl font-bold mb-4 text-primary">
            {currentProblem.question} = ?
          </div>
          {streak > 0 && (
            <div className="text-sm text-green-600 mb-2">
              🔥 Streak: {streak}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Answer Options */}
      <div className="grid grid-cols-2 gap-3">
        {currentProblem.options.map((option, index) => (
          <Button
            key={index}
            onClick={() => handleAnswer(option)}
            className="h-16 text-xl font-bold"
            variant="outline"
          >
            {option}
          </Button>
        ))}
      </div>
    </div>
  )
}

export default function GamePlayPage() {
  const router = useRouter()
  const params = useParams()
  const { user } = useAuthStore()
  const [game, setGame] = useState<Game | null>(null)
  const [gameSession, setGameSession] = useState<GameSession | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const gameId = params.gameId as string

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    
    startGame()
  }, [user, gameId, router])

  const startGame = async () => {
    try {
      // Get game details
      const gameResponse = await api.get(`/games/${gameId}`)
      setGame(gameResponse.data)

      // Start game session
      const sessionResponse = await api.post(`/games/${gameId}/play`)
      setGameSession(sessionResponse.data)
    } catch (error: any) {
      console.error('Error starting game:', error)
      setError('Failed to start game')
    } finally {
      setLoading(false)
    }
  }

  const handleScoreUpdate = (score: number, accuracy: number, combo: number) => {
    if (gameSession) {
      setGameSession(prev => prev ? {
        ...prev,
        score,
        accuracy,
        combo_multiplier: combo
      } : null)
    }
  }

  const handleGameComplete = async (finalScore: number, accuracy: number) => {
    if (!gameSession) return

    try {
      const updateData = {
        score: finalScore,
        accuracy: accuracy,
        combo_multiplier: gameSession.combo_multiplier,
        is_completed: true,
        questions_answered: 0,
        questions_correct: Math.round(finalScore / 10),
        points_earned: finalScore
      }

      await api.put(`/games/sessions/${gameSession.id}/complete`, updateData)
      
      // Show completion message briefly, then navigate back
      setTimeout(() => {
        router.push('/games')
      }, 3000)
    } catch (error: any) {
      console.error('Error completing game:', error)
    }
  }

  const handleBackClick = useCallback(() => {
    console.log('Back button clicked')
    
    // Confirm if user wants to leave during active game
    if (gameSession && !gameSession.status?.includes('completed')) {
      const confirmed = window.confirm('Are you sure you want to leave the game? Your progress will be lost.')
      if (!confirmed) {
        console.log('User cancelled navigation')
        return
      }
    }
    
    console.log('Navigating to /games')
    
    // Use window.location for more reliable navigation
    window.location.href = '/games'
  }, [gameSession])

  if (!user) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Loading...</h1>
        </div>
      </div>
    )
  }

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold">Starting game...</h1>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 p-4">
        <div className="container mx-auto max-w-2xl">
          <div className="mb-8 flex items-center gap-4">
            <Button variant="outline" onClick={handleBackClick}>
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Games
            </Button>
          </div>
          <Card>
            <CardContent className="p-8 text-center">
              <h2 className="text-xl font-bold text-red-600 mb-4">Error</h2>
              <p>{error}</p>
            </CardContent>
          </Card>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 p-4">
      <div className="container mx-auto max-w-2xl">
        <div className="mb-6 flex items-center justify-between">
          <div className="flex gap-2">
            <Button 
              variant="outline" 
              onClick={handleBackClick}
              size="lg"
              type="button"
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back to Games
            </Button>
            {/* Direct link fallback */}
            <a 
              href="/games" 
              className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              onClick={(e) => {
                if (gameSession && !gameSession.status?.includes('completed')) {
                  const confirmed = window.confirm('Are you sure you want to leave the game? Your progress will be lost.')
                  if (!confirmed) {
                    e.preventDefault()
                    return
                  }
                }
              }}
            >
              <ArrowLeft className="h-4 w-4 mr-2" />
              Exit Game
            </a>
          </div>
          <div className="text-center">
            <h1 className="text-2xl font-bold text-primary">{game?.name || 'Game'}</h1>
            <p className="text-sm text-gray-600">Press ESC to quit</p>
          </div>
          <div className="w-32"></div> {/* Spacer for centering */}
        </div>

        {game?.game_type === 'number_ninja' ? (
          <NumberNinjaGame
            onScoreUpdate={handleScoreUpdate}
            onGameComplete={handleGameComplete}
            gameConfig={{}}
          />
        ) : (
          <Card>
            <CardHeader>
              <CardTitle>Game Not Available</CardTitle>
              <CardDescription>This game is currently under development</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">
                The {game?.name} game will be available soon!
              </p>
              <Button onClick={handleBackClick}>
                Back to Games
              </Button>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  )
}