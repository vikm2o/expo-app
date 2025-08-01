#!/bin/bash

echo "🚀 Setting up EduQuest with Next.js..."

# Create Next.js app
npx create-next-app@latest eduquest-nextjs \
  --typescript \
  --tailwind \
  --app \
  --src-dir \
  --import-alias "@/*" \
  --no-git

cd eduquest-nextjs

# Install dependencies
npm install axios react-hook-form @hookform/resolvers yup zustand react-icons

# Create basic structure
mkdir -p src/components src/services src/hooks src/types

# Create API service
cat > src/services/api.ts << 'EOF'
import axios from 'axios';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000/api/v1';

export const api = axios.create({
  baseURL: API_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

export const authService = {
  login: async (username: string, password: string) => {
    const response = await api.post('/auth/login', { username, password });
    return response.data;
  },
  register: async (data: any) => {
    const response = await api.post('/auth/register', data);
    return response.data;
  },
};
EOF

echo "✅ Next.js app created!"
echo "📁 Navigate to: cd eduquest-nextjs"
echo "🎨 Start development: npm run dev"
echo "🌐 Open http://localhost:3000"