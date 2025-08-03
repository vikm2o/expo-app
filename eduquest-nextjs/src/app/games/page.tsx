'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { api } from '@/services/api'
import { ArrowLeft, Play, Star, Clock, Target } from 'lucide-react'

interface Game {
  id: number
  name: string
  game_type: string
  subject: string
  description: string
  min_grade: number
  max_grade: number
  base_points: number
  time_limit_seconds: number
  thumbnail_url: string
  difficulty_range: {
    min: number
    max: number
  }
}

export default function GamesPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [games, setGames] = useState<Game[]>([])
  const [filteredGames, setFilteredGames] = useState<Game[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedSubject, setSelectedSubject] = useState('all')

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    fetchGames()
  }, [user, router])

  useEffect(() => {
    filterGames()
  }, [games, searchTerm, selectedSubject])

  const fetchGames = async () => {
    try {
      const response = await api.get('/games')
      setGames(response.data)
    } catch (error: any) {
      console.error('Error fetching games:', error)
      setError('Failed to load games')
    } finally {
      setLoading(false)
    }
  }

  const filterGames = () => {
    let filtered = games

    if (searchTerm) {
      filtered = filtered.filter(
        game =>
          game.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          game.description.toLowerCase().includes(searchTerm.toLowerCase())
      )
    }

    if (selectedSubject !== 'all') {
      filtered = filtered.filter(game => game.subject === selectedSubject)
    }

    setFilteredGames(filtered)
  }

  const playGame = (gameId: number) => {
    router.push(`/games/${gameId}/play`)
  }

  const getSubjectColor = (subject: string) => {
    const colors: { [key: string]: string } = {
      math: 'bg-blue-100 text-blue-800',
      language_arts: 'bg-green-100 text-green-800',
      science: 'bg-purple-100 text-purple-800',
      social_studies: 'bg-orange-100 text-orange-800',
      foreign_language: 'bg-pink-100 text-pink-800'
    }
    return colors[subject] || 'bg-gray-100 text-gray-800'
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    return minutes > 0 ? `${minutes}m` : `${seconds}s`
  }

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
          <h1 className="text-2xl font-bold">Loading games...</h1>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 p-4">
      <div className="container mx-auto max-w-6xl">
        <div className="mb-8 flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-primary">Educational Games 🎮</h1>
            <p className="text-gray-600">Play fun games and earn points while learning!</p>
            <p className="text-sm text-blue-600 mt-1">✨ Number Ninja is ready to play! More games coming soon.</p>
          </div>
        </div>

        {/* Filters */}
        <div className="mb-6 flex flex-col sm:flex-row gap-4">
          <div className="flex-1">
            <Input
              placeholder="Search games..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
            />
          </div>
          <div className="flex gap-2 flex-wrap">
            <Button
              variant={selectedSubject === 'all' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedSubject('all')}
            >
              All Subjects
            </Button>
            <Button
              variant={selectedSubject === 'math' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedSubject('math')}
            >
              Math
            </Button>
            <Button
              variant={selectedSubject === 'language_arts' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedSubject('language_arts')}
            >
              Language Arts
            </Button>
            <Button
              variant={selectedSubject === 'science' ? 'default' : 'outline'}
              size="sm"
              onClick={() => setSelectedSubject('science')}
            >
              Science
            </Button>
          </div>
        </div>

        {error && (
          <div className="mb-6 p-4 bg-red-100 border border-red-400 text-red-700 rounded">
            {error}
          </div>
        )}

        {/* Games Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredGames.length === 0 ? (
            <div className="col-span-full text-center py-12">
              <h2 className="text-xl font-semibold text-gray-600 mb-2">No games found</h2>
              <p className="text-gray-500">Try adjusting your search or filters</p>
            </div>
          ) : (
            filteredGames.map((game) => (
              <Card key={game.id} className="hover:shadow-lg transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex justify-between items-start mb-2">
                    <CardTitle className="text-lg">{game.name}</CardTitle>
                    <Badge className={getSubjectColor(game.subject)}>
                      {game.subject.replace('_', ' ')}
                    </Badge>
                  </div>
                  <CardDescription className="text-sm">
                    {game.description}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex justify-between text-sm text-gray-600">
                      <div className="flex items-center gap-1">
                        <Target className="h-4 w-4" />
                        Grades {game.min_grade}-{game.max_grade}
                      </div>
                      <div className="flex items-center gap-1">
                        <Clock className="h-4 w-4" />
                        {formatTime(game.time_limit_seconds)}
                      </div>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1 text-sm text-yellow-600">
                        <Star className="h-4 w-4 fill-current" />
                        {game.base_points} points
                      </div>
                      <div className="flex items-center gap-2">
                        {game.game_type === 'number_ninja' ? (
                          <Badge variant="outline" className="text-green-600 border-green-600">
                            Ready to Play
                          </Badge>
                        ) : (
                          <Badge variant="outline" className="text-orange-600 border-orange-600">
                            Coming Soon
                          </Badge>
                        )}
                        <Button 
                          onClick={() => playGame(game.id)}
                          size="sm"
                          className="flex items-center gap-1"
                          disabled={game.game_type !== 'number_ninja'}
                        >
                          <Play className="h-4 w-4" />
                          {game.game_type === 'number_ninja' ? 'Play Now' : 'Preview'}
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </div>
  )
}