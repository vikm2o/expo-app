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
import { ArrowLeft, Star, Gift, Coins, TrendingUp, Calendar } from 'lucide-react'

interface UserPoints {
  total_earned: number
  total_spent: number
  current_balance: number
  weekly_earned: number
  monthly_earned: number
}

interface DigitalReward {
  id: number
  name: string
  description: string
  category: string
  points_cost: number
  content_type: string
  content_url: string
  is_active: boolean
  min_level: number
  times_redeemed: number
}

interface Redemption {
  id: number
  redemption_type: string
  points_spent: number
  status: string
  created_at: string
  digital_reward?: DigitalReward
}

interface PointsHistory {
  id: number
  transaction_type: string
  points: number
  balance_after: number
  description: string
  created_at: string
}

export default function RewardsPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [userPoints, setUserPoints] = useState<UserPoints | null>(null)
  const [digitalRewards, setDigitalRewards] = useState<DigitalReward[]>([])
  const [redemptions, setRedemptions] = useState<Redemption[]>([])
  const [pointsHistory, setPointsHistory] = useState<PointsHistory[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
      return
    }
    fetchRewardsData()
  }, [user, router])

  const fetchRewardsData = async () => {
    try {
      const [pointsRes, rewardsRes, redemptionsRes, historyRes] = await Promise.all([
        api.get('/points/me'),
        api.get('/rewards/digital'),
        api.get('/redemptions/me'),
        api.get('/points/history')
      ])

      setUserPoints(pointsRes.data)
      setDigitalRewards(rewardsRes.data)
      setRedemptions(redemptionsRes.data)
      setPointsHistory(historyRes.data)
    } catch (error: any) {
      console.error('Error fetching rewards data:', error)
      setError('Failed to load rewards data')
    } finally {
      setLoading(false)
    }
  }

  const redeemReward = async (rewardId: number) => {
    try {
      await api.post(`/rewards/${rewardId}/redeem`)
      setSuccess('Reward redeemed successfully!')
      fetchRewardsData() // Refresh data
    } catch (error: any) {
      console.error('Error redeeming reward:', error)
      setError(error.response?.data?.detail || 'Failed to redeem reward')
    }
  }

  const getCategoryColor = (category: string) => {
    const colors: { [key: string]: string } = {
      avatar: 'bg-blue-100 text-blue-800',
      theme: 'bg-purple-100 text-purple-800',
      power_up: 'bg-green-100 text-green-800',
      badge: 'bg-yellow-100 text-yellow-800',
      accessory: 'bg-pink-100 text-pink-800'
    }
    return colors[category] || 'bg-gray-100 text-gray-800'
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

  const getTransactionIcon = (type: string) => {
    if (type.includes('earned')) return <TrendingUp className="h-4 w-4 text-green-600" />
    if (type.includes('redeemed')) return <Gift className="h-4 w-4 text-red-600" />
    return <Coins className="h-4 w-4 text-gray-600" />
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
          <h1 className="text-2xl font-bold">Loading rewards...</h1>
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
            <h1 className="text-3xl font-bold text-primary">Points & Rewards 🏆</h1>
            <p className="text-gray-600">Manage your points and claim amazing rewards</p>
          </div>
        </div>

        {/* Points Overview */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Coins className="h-5 w-5 text-yellow-600" />
                <div>
                  <p className="text-sm text-gray-600">Current Balance</p>
                  <p className="text-2xl font-bold">{userPoints?.current_balance || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5 text-green-600" />
                <div>
                  <p className="text-sm text-gray-600">Total Earned</p>
                  <p className="text-2xl font-bold">{userPoints?.total_earned || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-blue-600" />
                <div>
                  <p className="text-sm text-gray-600">This Week</p>
                  <p className="text-2xl font-bold">{userPoints?.weekly_earned || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="flex items-center gap-2">
                <Gift className="h-5 w-5 text-purple-600" />
                <div>
                  <p className="text-sm text-gray-600">Total Spent</p>
                  <p className="text-2xl font-bold">{userPoints?.total_spent || 0}</p>
                </div>
              </div>
            </CardContent>
          </Card>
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

        <Tabs defaultValue="rewards" className="w-full">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="rewards">Available Rewards</TabsTrigger>
            <TabsTrigger value="history">Points History</TabsTrigger>
            <TabsTrigger value="redemptions">My Redemptions</TabsTrigger>
          </TabsList>

          <TabsContent value="rewards" className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {digitalRewards.length === 0 ? (
                <div className="col-span-full text-center py-12">
                  <h2 className="text-xl font-semibold text-gray-600 mb-2">No rewards available</h2>
                  <p className="text-gray-500">Check back later for new rewards!</p>
                </div>
              ) : (
                digitalRewards.map((reward) => (
                  <Card key={reward.id} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-3">
                      <div className="flex justify-between items-start mb-2">
                        <CardTitle className="text-lg">{reward.name}</CardTitle>
                        <Badge className={getCategoryColor(reward.category)}>
                          {reward.category}
                        </Badge>
                      </div>
                      <CardDescription className="text-sm">
                        {reward.description}
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-3">
                        <div className="flex justify-between items-center">
                          <div className="flex items-center gap-1 text-lg font-semibold text-yellow-600">
                            <Star className="h-5 w-5 fill-current" />
                            {reward.points_cost} points
                          </div>
                          <p className="text-sm text-gray-500">
                            Redeemed {reward.times_redeemed} times
                          </p>
                        </div>
                        
                        <Button 
                          onClick={() => redeemReward(reward.id)}
                          className="w-full"
                          disabled={!userPoints || userPoints.current_balance < reward.points_cost}
                        >
                          {!userPoints || userPoints.current_balance < reward.points_cost 
                            ? 'Insufficient Points' 
                            : 'Redeem Now'
                          }
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))
              )}
            </div>
          </TabsContent>

          <TabsContent value="history" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>Points History</CardTitle>
                <CardDescription>Your recent point transactions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {pointsHistory.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No transaction history</p>
                  ) : (
                    pointsHistory.slice(0, 10).map((transaction) => (
                      <div key={transaction.id} className="flex justify-between items-center p-3 border rounded">
                        <div className="flex items-center gap-3">
                          {getTransactionIcon(transaction.transaction_type)}
                          <div>
                            <p className="font-medium">{transaction.description || transaction.transaction_type}</p>
                            <p className="text-sm text-gray-500">{formatDate(transaction.created_at)}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className={`font-semibold ${transaction.points > 0 ? 'text-green-600' : 'text-red-600'}`}>
                            {transaction.points > 0 ? '+' : ''}{transaction.points}
                          </p>
                          <p className="text-sm text-gray-500">Balance: {transaction.balance_after}</p>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="redemptions" className="space-y-4">
            <Card>
              <CardHeader>
                <CardTitle>My Redemptions</CardTitle>
                <CardDescription>Your reward redemption history</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  {redemptions.length === 0 ? (
                    <p className="text-gray-500 text-center py-4">No redemptions yet</p>
                  ) : (
                    redemptions.map((redemption) => (
                      <div key={redemption.id} className="flex justify-between items-center p-3 border rounded">
                        <div>
                          <p className="font-medium">
                            {redemption.digital_reward?.name || `${redemption.redemption_type} Redemption`}
                          </p>
                          <p className="text-sm text-gray-500">{formatDate(redemption.created_at)}</p>
                        </div>
                        <div className="text-right">
                          <Badge className={getStatusColor(redemption.status)}>
                            {redemption.status.replace('_', ' ')}
                          </Badge>
                          <p className="text-sm text-gray-500 mt-1">
                            {redemption.points_spent} points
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