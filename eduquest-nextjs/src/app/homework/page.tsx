'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { useAuthStore } from '@/store/authStore'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Label } from '@/components/ui/label'
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select'
import { api } from '@/services/api'
import { Alert, AlertDescription } from '@/components/ui/alert'
import { ArrowLeft, Upload, FileText, Image, FileType } from 'lucide-react'

export default function HomeworkPage() {
  const router = useRouter()
  const { user } = useAuthStore()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [homeworkData, setHomeworkData] = useState({
    title: '',
    subject: '',
    topic: '',
    grade_level: user?.grade_level || 5,
    homework_type: 'text',
    raw_text: '',
    file: null as File | null
  })

  useEffect(() => {
    if (!user) {
      router.push('/auth/login')
    }
  }, [user, router])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setError('')
    setSuccess('')

    try {
      const formData = new FormData()
      formData.append('title', homeworkData.title)
      formData.append('subject', homeworkData.subject)
      formData.append('topic', homeworkData.topic)
      formData.append('grade_level', homeworkData.grade_level.toString())
      formData.append('homework_type', homeworkData.homework_type)
      
      if (homeworkData.homework_type === 'text') {
        formData.append('raw_text', homeworkData.raw_text)
      } else if (homeworkData.file) {
        formData.append('file', homeworkData.file)
      }

      const response = await api.post('/homework/submit', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
      })

      setSuccess('Homework submitted successfully! Our AI will analyze it and suggest games.')
      setHomeworkData({
        title: '',
        subject: '',
        topic: '',
        grade_level: user?.grade_level || 5,
        homework_type: 'text',
        raw_text: '',
        file: null
      })
    } catch (error: any) {
      console.error('Homework submission error:', error)
      setError(error.response?.data?.detail || 'Failed to submit homework. Please try again.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setHomeworkData({ ...homeworkData, file })
    }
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
      <div className="container mx-auto max-w-2xl">
        <div className="mb-8 flex items-center gap-4">
          <Button variant="outline" onClick={() => router.push('/dashboard')}>
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Dashboard
          </Button>
          <div>
            <h1 className="text-3xl font-bold text-primary">Submit Homework 📚</h1>
            <p className="text-gray-600">Upload your homework for AI analysis and game suggestions</p>
          </div>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Homework Submission</CardTitle>
            <CardDescription>
              Upload your homework and get personalized game recommendations
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="title">Assignment Title</Label>
                  <Input
                    id="title"
                    value={homeworkData.title}
                    onChange={(e) => setHomeworkData({ ...homeworkData, title: e.target.value })}
                    placeholder="Math Chapter 5 Problems"
                    required
                  />
                </div>
                <div>
                  <Label htmlFor="subject">Subject</Label>
                  <Select
                    value={homeworkData.subject}
                    onValueChange={(value) => setHomeworkData({ ...homeworkData, subject: value })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select subject" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="math">Mathematics</SelectItem>
                      <SelectItem value="language_arts">Language Arts</SelectItem>
                      <SelectItem value="science">Science</SelectItem>
                      <SelectItem value="social_studies">Social Studies</SelectItem>
                      <SelectItem value="foreign_language">Foreign Language</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="topic">Topic (Optional)</Label>
                  <Input
                    id="topic"
                    value={homeworkData.topic}
                    onChange={(e) => setHomeworkData({ ...homeworkData, topic: e.target.value })}
                    placeholder="Addition and Subtraction"
                  />
                </div>
                <div>
                  <Label htmlFor="grade_level">Grade Level</Label>
                  <Select
                    value={homeworkData.grade_level.toString()}
                    onValueChange={(value) => setHomeworkData({ ...homeworkData, grade_level: parseInt(value) })}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select grade" />
                    </SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((grade) => (
                        <SelectItem key={grade} value={grade.toString()}>
                          Grade {grade}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div>
                <Label htmlFor="homework_type">Homework Type</Label>
                <Select
                  value={homeworkData.homework_type}
                  onValueChange={(value) => setHomeworkData({ ...homeworkData, homework_type: value, raw_text: '', file: null })}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="text">
                      <div className="flex items-center gap-2">
                        <FileText className="h-4 w-4" />
                        Text/Problems
                      </div>
                    </SelectItem>
                    <SelectItem value="image">
                      <div className="flex items-center gap-2">
                        <Image className="h-4 w-4" />
                        Image/Photo
                      </div>
                    </SelectItem>
                    <SelectItem value="pdf">
                      <div className="flex items-center gap-2">
                        <FileType className="h-4 w-4" />
                        PDF Document
                      </div>
                    </SelectItem>
                    <SelectItem value="worksheet">
                      <div className="flex items-center gap-2">
                        <Upload className="h-4 w-4" />
                        Worksheet
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {homeworkData.homework_type === 'text' ? (
                <div>
                  <Label htmlFor="raw_text">Homework Content</Label>
                  <Textarea
                    id="raw_text"
                    value={homeworkData.raw_text}
                    onChange={(e) => setHomeworkData({ ...homeworkData, raw_text: e.target.value })}
                    placeholder="Enter your homework problems, questions, or content here..."
                    rows={8}
                    required
                  />
                </div>
              ) : (
                <div>
                  <Label htmlFor="file">Upload File</Label>
                  <Input
                    id="file"
                    type="file"
                    onChange={handleFileChange}
                    accept={
                      homeworkData.homework_type === 'image'
                        ? 'image/*'
                        : homeworkData.homework_type === 'pdf'
                        ? 'application/pdf'
                        : '*/*'
                    }
                    required
                  />
                  {homeworkData.file && (
                    <p className="text-sm text-gray-600 mt-1">
                      Selected: {homeworkData.file.name}
                    </p>
                  )}
                </div>
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}

              {success && (
                <Alert>
                  <AlertDescription>{success}</AlertDescription>
                </Alert>
              )}

              <Button
                type="submit"
                className="w-full"
                disabled={isSubmitting}
              >
                {isSubmitting ? 'Submitting...' : 'Submit Homework'}
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  )
}