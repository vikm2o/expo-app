import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { api } from '@/services/api'

interface User {
  id: number
  username: string
  email: string
  full_name: string
  role: 'student' | 'parent' | 'teacher' | 'admin'
  avatar_url?: string
  grade_level?: number
}

interface AuthState {
  user: User | null
  token: string | null
  isLoading: boolean
  login: (username: string, password: string) => Promise<void>
  register: (data: any) => Promise<void>
  logout: () => void
  updateUser: (user: User) => void
}

export const useAuthStore = create<AuthState>()(
  persist(
    (set) => ({
      user: null,
      token: null,
      isLoading: false,

      login: async (username: string, password: string) => {
        set({ isLoading: true })
        try {
          // FastAPI OAuth2PasswordRequestForm expects form data, not JSON
          const formData = new URLSearchParams()
          formData.append('username', username)
          formData.append('password', password)
          
          const response = await api.post('/auth/login', formData, {
            headers: {
              'Content-Type': 'application/x-www-form-urlencoded',
            },
          })
          
          const { access_token, refresh_token, token_type } = response.data
          
          if (typeof window !== 'undefined') {
            localStorage.setItem('token', access_token)
            localStorage.setItem('refresh_token', refresh_token)
          }
          api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
          
          // For now, we'll create a basic user object from the token
          // TODO: Add proper user endpoint to backend
          const basicUser = {
            id: 1,
            username: username,
            email: username.includes('@') ? username : `${username}@example.com`,
            full_name: username,
            role: 'student' as const,
          }
          
          set({ token: access_token, user: basicUser, isLoading: false })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      register: async (data: any) => {
        set({ isLoading: true })
        try {
          const response = await api.post('/auth/register', data)
          const { access_token, user } = response.data
          
          localStorage.setItem('token', access_token)
          api.defaults.headers.common['Authorization'] = `Bearer ${access_token}`
          
          set({ token: access_token, user, isLoading: false })
        } catch (error) {
          set({ isLoading: false })
          throw error
        }
      },

      logout: () => {
        localStorage.removeItem('token')
        delete api.defaults.headers.common['Authorization']
        set({ user: null, token: null })
      },

      updateUser: (user: User) => set({ user }),
    }),
    {
      name: 'auth-storage',
      partialize: (state) => ({ user: state.user, token: state.token }),
    }
  )
)