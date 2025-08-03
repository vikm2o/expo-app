'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'

export default function DashboardPage() {
  const router = useRouter()
  const { user, logout } = useAuthStore()

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    }
  }, [user, router])

  const handleLogout = () => {
    logout()
    router.push('/auth/login')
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

  return (
    <div className="min-h-screen bg-gradient-to-br from-primary-50 to-primary-100 p-4">
      <div className="container mx-auto max-w-4xl">
        <div className="mb-8 flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-primary">Welcome to EduQuest! 🎯</h1>
            <p className="text-gray-600">Hello, {user.full_name}!</p>
          </div>
          <Button onClick={handleLogout} variant="outline">
            Logout
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Profile Info</CardTitle>
              <CardDescription>Your account details</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                <p><strong>Name:</strong> {user.full_name}</p>
                <p><strong>Email:</strong> {user.email}</p>
                <p><strong>Username:</strong> {user.username}</p>
                <p><strong>Role:</strong> <span className="capitalize bg-primary-100 px-2 py-1 rounded text-primary-800">{user.role}</span></p>
                {user.grade_level && (
                  <p><strong>Grade:</strong> {user.grade_level}</p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>🎮 Games</CardTitle>
              <CardDescription>Play educational games</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Explore fun learning games</p>
              <Button className="w-full" onClick={() => router.push('/games')}>Browse Games</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>📚 Homework</CardTitle>
              <CardDescription>Submit your assignments</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Upload and analyze homework</p>
              <Button className="w-full" onClick={() => router.push('/homework')}>Submit Homework</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>🏆 Points & Rewards</CardTitle>
              <CardDescription>Your achievements</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">View points and claim rewards</p>
              <Button className="w-full" onClick={() => router.push('/rewards')}>View Rewards</Button>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>📊 Progress</CardTitle>
              <CardDescription>Track your learning</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">See your learning progress</p>
              <Button className="w-full">View Progress</Button>
            </CardContent>
          </Card>

          {user.role === 'parent' && (
            <Card>
              <CardHeader>
                <CardTitle>👨‍👩‍👧‍👦 Parent Dashboard</CardTitle>
                <CardDescription>Monitor your children</CardDescription>
              </CardHeader>
              <CardContent>
                <p className="text-gray-600 mb-4">View children's progress and approve rewards</p>
                <Button className="w-full" onClick={() => router.push('/parent')}>Parent Dashboard</Button>
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle>⚙️ Settings</CardTitle>
              <CardDescription>Manage your account</CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-gray-600 mb-4">Update your preferences</p>
              <Button className="w-full">Settings</Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}