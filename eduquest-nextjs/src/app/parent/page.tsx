'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs'
import { api } from '@/services/api'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, User, Star, Clock, CheckCircle, XCircle, AlertCircle } from 'lucide-react'

interface Child {
  id: number
  username: string
  full_name: string
  email: string
  grade_level: number
  avatar_url?: string
}

interface ChildPoints {
  user_id: number
  total_earned: number
  total_spent: number
  current_balance: number
  weekly_earned: number
  monthly_earned: number
}

interface PendingRedemption {
  id: number
  user_id: number
  points_spent: number
  status: string
  created_at: string
  digital_reward?: {
    name: string
    description: string
    category: string
  }
  user?: {
    full_name: string
  }
}

interface GameSession {
  id: number
  user_id: number
  score: number
  accuracy: number
  time_elapsed: number
  completed_at: string
  game: {
    name: string
    subject: string
  }
  user?: {
    full_name: string
  }
}

export default function ParentDashboardPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [children, setChildren] = useState<Child[]>([])
  const [childrenPoints, setChildrenPoints] = useState<{ [key: number]: ChildPoints }>({})
  const [pendingRedemptions, setPendingRedemptions] = useState<PendingRedemption[]>([])
  const [recentActivity, setRecentActivity] = useState<GameSession[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    
    if (user.role !== 'parent') {
      router.push('/dashboard')
      return
    }
    
    fetchParentData()
  }, [user, router])

  const fetchParentData = async () => {
    try {
      // Fetch children, points, and pending redemptions
      const [childrenRes, redemptionsRes, activityRes] = await Promise.all([
        api.get('/parent/children'),
        api.get('/parent/pending-redemptions'),
        api.get('/parent/children-activity')
      ])

      setChildren(childrenRes.data)
      setPendingRedemptions(redemptionsRes.data)
      setRecentActivity(activityRes.data)

      // Fetch points for each child
      const pointsPromises = childrenRes.data.map((child: Child) =>
        api.get(`/parent/children/${child.id}/points`)
      )
      const pointsResults = await Promise.all(pointsPromises)
      
      const pointsMap: { [key: number]: ChildPoints } = {}
      pointsResults.forEach((result, index) => {
        pointsMap[childrenRes.data[index].id] = result.data
      })
      setChildrenPoints(pointsMap)
      
    } catch (error: any) {
      console.error('Error fetching parent data:', error)
      setError('Failed to load parent dashboard data')
    } finally {
      setLoading(false)
    }
  }

  const handleRedemptionAction = async (redemptionId: number, action: 'approve' | 'reject', reason?: string) => {
    try {
      await api.post(`/redemptions/${redemptionId}/${action}`, {
        reason: reason
      })
      setSuccess(`Redemption ${action}d successfully!`)
      fetchParentData() // Refresh data
    } catch (error: any) {
      console.error(`Error ${action}ing redemption:`, error)
      setError(error.response?.data?.detail || `Failed to ${action} redemption`)
    }
  }

  const getStatusColor = (status: string) => {
    const colors: { [key: string]: string } = {
      pending_approval: 'bg-yellow-100 text-yellow-800',
      approved: 'bg-green-100 text-green-800',
      rejected: 'bg-red-100 text-red-800',
      completed: 'bg-blue-100 text-blue-800'
    }
    return colors[status] || 'bg-gray-100 text-gray-800'
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString()
  }

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60)
    const remainingSeconds = seconds % 60
    return `${minutes}:${remainingSeconds.toString().padStart(2, '0')}`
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
          <h1 className="text-2xl font-bold">Loading parent dashboard...</h1>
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
            <h1 className="text-3xl font-bold text-primary">Parent Dashboard 👨‍👩‍👧‍👦</h1>
            <p className="text-gray-600">Monitor your children's learning progress and manage rewards</p>
          </div>
        </div>

        {error && (
          <Alert variant="destructive" className="mb-6">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {success && (
          <Alert className="mb-6">
            <AlertDescription>{success}</AlertDescription>
          </Alert>
        )}

        {/* Children Overview */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 mb-8">
          {children.map((child) => {
            const points = childrenPoints[child.id]
            return (
              <Card key={child.id}>
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                      <User className="h-6 w-6 text-primary" />
                    </div>
                    <div>
                      <CardTitle className="text-lg">{child.full_name}</CardTitle>
                      <CardDescription>Grade {child.grade_level}</CardDescription>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <div className="flex justify-between text-sm">
                      <span>Current Points:</span>
                      <span className="font-semibold text-yellow-600">
                        {points?.current_balance || 0}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>This Week:</span>
                      <span className="font-semibold text-green-600">
                        +{points?.weekly_earned || 0}
                      </span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span>Total Earned:</span>
                      <span className="font-semibold">
                        {points?.total_earned || 0}
                      </span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )
          })}
        </div>

        <Tabs defaultValue="redemptions" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="redemptions">Pending Approvals</TabsTrigger>
            <TabsTrigger value="activity">Recent Activity</TabsTrigger>
          </TabsList>

          <TabsContent value="redemptions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Reward Redemption Requests</CardTitle>
                <CardDescription>
                  Review and approve your children's reward requests
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {pendingRedemptions.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No pending redemptions</p>
                  ) : (
                    pendingRedemptions.map((redemption) => (
                      <div key={redemption.id} className="border rounded-lg p-4">
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className="font-semibold">
                              {redemption.digital_reward?.name || 'Cash Redemption'}
                            </h3>
                            <p className="text-sm text-gray-600">
                              Requested by {redemption.user?.full_name}
                            </p>
                            <p className="text-sm text-gray-500">
                              {formatDate(redemption.created_at)}
                            </p>
                          </div>
                          <div className="text-right">
                            <Badge className={getStatusColor(redemption.status)}>
                              {redemption.status.replace('_', ' ')}
                            </Badge>
                            <p className="text-sm font-semibold text-yellow-600 mt-1">
                              {redemption.points_spent} points
                            </p>
                          </div>
                        </div>
                        
                        {redemption.digital_reward && (
                          <p className="text-sm mb-3">
                            {redemption.digital_reward.description}
                          </p>
                        )}
                        
                        {redemption.status === 'pending_approval' && (
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              onClick={() => handleRedemptionAction(redemption.id, 'approve')}
                              className="flex items-center gap-1"
                            >
                              <CheckCircle className="h-4 w-4" />
                              Approve
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => handleRedemptionAction(redemption.id, 'reject', 'Parent declined')}
                              className="flex items-center gap-1"
                            >
                              <XCircle className="h-4 w-4" />
                              Reject
                            </Button>
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="activity" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Recent Game Activity</CardTitle>
                <CardDescription>Your children's recent game sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {recentActivity.length === 0 ? (
                    <p className="text-gray-500 text-center py-8">No recent activity</p>
                  ) : (
                    recentActivity.map((session) => (
                      <div key={session.id} className="flex justify-between items-center p-3 border rounded">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <Star className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <p className="font-medium">{session.game.name}</p>
                            <p className="text-sm text-gray-600">
                              {session.user?.full_name} • {session.game.subject}
                            </p>
                            <p className="text-xs text-gray-500">
                              {formatDate(session.completed_at)}
                            </p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold">{session.score} points</p>
                          <p className="text-sm text-gray-500">
                            {Math.round(session.accuracy * 100)}% accuracy
                          </p>
                          <p className="text-xs text-gray-500 flex items-center gap-1">
                            <Clock className="h-3 w-3" />
                            {formatTime(session.time_elapsed)}
                          </p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}