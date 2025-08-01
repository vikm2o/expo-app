# EduQuest Next.js Frontend

A modern, responsive web application for the EduQuest gamified learning platform.

## Features

- 🎯 **Modern UI**: Built with Next.js 14, TypeScript, and Tailwind CSS
- 🔐 **Authentication**: Secure login/register with JWT tokens
- 📱 **Responsive**: Works perfectly on desktop, tablet, and mobile
- 🎮 **Interactive**: Gamified learning experience with points and rewards
- 👨‍👩‍👧‍👦 **Multi-Role**: Support for students, parents, and teachers
- ⚡ **Fast**: Optimized performance with Next.js features

## Tech Stack

- **Framework**: Next.js 14.2.4 with App Router & Turbopack
- **Language**: TypeScript 5.5.2
- **Styling**: Tailwind CSS 3.4.4 + Radix UI
- **State Management**: Zustand 4.5.2
- **Forms**: React Hook Form 7.52.0 + Yup validation
- **API Client**: Axios 1.7.2
- **Icons**: Lucide React 0.395.0 + Heroicons 2.1.1
- **Animations**: Framer Motion 11.2.10

## Quick Start

### Development

```bash
# Install dependencies
npm install

# Start development server
npm run dev

# Open http://localhost:3000
```

### Production

```bash
# Build the application
npm run build

# Start production server
npm start
```

### Docker

```bash
# Build and run with Docker
docker-compose up -d --build frontend
```

## Project Structure

```
src/
├── app/                 # Next.js app router pages
│   ├── auth/           # Authentication pages
│   ├── dashboard/      # Main dashboard
│   └── globals.css     # Global styles
├── components/         # Reusable UI components
│   └── ui/            # Base UI components
├── lib/               # Utility functions
├── services/          # API services
├── store/             # State management
└── types/             # TypeScript definitions
```

## Environment Variables

Create a `.env.local` file:

```env
NEXT_PUBLIC_API_URL=http://localhost:8000/api/v1
NEXT_PUBLIC_APP_NAME=EduQuest
```

## API Integration

The app connects to the FastAPI backend at `http://localhost:8000/api/v1`. Make sure the backend is running before starting the frontend.

### Available Endpoints

- `POST /auth/login` - User login
- `POST /auth/register` - User registration
- `GET /users/me` - Get current user
- `GET /games` - List available games
- `POST /homework` - Submit homework

## User Roles

### Student Dashboard
- Daily challenges and streaks
- Homework submission
- Game library
- Points and rewards
- Progress tracking

### Parent Dashboard
- Child progress monitoring
- Spending approval
- Activity reports
- Communication with teachers

### Teacher Dashboard
- Student management
- Assignment creation
- Progress analytics
- Parent communication

## Deployment

### Vercel (Recommended)
```bash
npm install -g vercel
vercel
```

### Docker Production
```bash
docker build -t eduquest-frontend .
docker run -p 3000:3000 eduquest-frontend
```

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

MIT License - see LICENSE file for details