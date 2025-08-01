# EduQuest - Gamified Learning Platform

EduQuest is an AI-powered educational platform that transforms homework and learning tasks into engaging 2D and AR games, allowing children to earn redeemable points while learning.

## Project Structure

```
expo-app/
├── backend/                    # FastAPI backend
│   ├── app/
│   │   ├── api/               # API endpoints
│   │   ├── core/              # Configuration and security
│   │   ├── crud/              # Database operations
│   │   ├── db/                # Database setup
│   │   ├── models/            # SQLAlchemy models
│   │   └── schemas/           # Pydantic schemas
│   ├── requirements.txt       # Python dependencies
│   └── run.py                # Development server
├── src/                       # React Native frontend
│   ├── components/            # Reusable components
│   ├── navigation/            # Navigation setup
│   ├── screens/               # App screens
│   ├── services/              # API services
│   ├── store/                 # State management
│   ├── types/                 # TypeScript types
│   └── utils/                 # Utility functions
├── App.tsx                    # Main app component
├── package.json               # Node.js dependencies
└── README.md                  # This file
```

## Features

### Backend (FastAPI)
- ✅ User authentication with JWT tokens
- ✅ PostgreSQL database with comprehensive models
- ✅ Role-based access (Student, Parent, Teacher)
- ✅ Parent-child relationship management
- 🚧 AI-powered homework analysis
- 🚧 Game progress tracking
- 🚧 Reward redemption system

### Frontend (React Native + Expo)
- ✅ Cross-platform mobile app
- ✅ Authentication flow (login/register)
- ✅ Student dashboard with stats and challenges
- ✅ Homework input with camera/text support
- ✅ Game library with search and filters
- ✅ Points and rewards system
- ✅ Parent dashboard for monitoring
- 🚧 AR game integration
- 🚧 Real-time notifications

## Key Features

### For Students
- **Gamified Learning**: Transform homework into interactive games
- **Points System**: Earn points for completing educational challenges
- **Progress Tracking**: Monitor learning progress and achievements
- **Multiple Game Types**: Math, Language Arts, Science, and more

### For Parents
- **Child Monitoring**: Real-time progress tracking
- **Reward Approval**: Manage point redemptions
- **Spending Controls**: Set limits and approve transactions
- **Progress Reports**: Weekly and monthly analytics

### For Teachers
- **Assignment Creation**: Bulk homework assignments
- **Class Analytics**: Track student performance
- **Automated Grading**: AI-powered assessment
- **Curriculum Alignment**: Standards-based content

## Technology Stack

### Backend
- **FastAPI** - Modern Python web framework
- **PostgreSQL** - Relational database
- **SQLAlchemy** - ORM for database operations
- **JWT** - Authentication tokens
- **OpenAI/Anthropic** - AI integration for homework analysis

### Frontend
- **React Native** - Cross-platform mobile development
- **Expo** - Development platform and tools
- **TypeScript** - Type-safe JavaScript
- **React Navigation** - Navigation library
- **React Native Paper** - UI component library

## 🏗️ Docker Services

When using Docker Compose, the following services are available:

| Service | Port | Purpose | Health Check |
|---------|------|---------|--------------|
| **PostgreSQL** | 5432 | Main database | `pg_isready` |
| **Redis** | 6379 | Cache & sessions | `redis-cli ping` |
| **Backend** | 8000 | FastAPI application | `/health` endpoint |
| **Frontend** | 8081 | Expo web interface | HTTP status check |
| **Nginx** | 80 | Reverse proxy (prod) | HTTP status check |
| **pgAdmin** | 5050 | Database admin (tools) | Web interface |

### Docker Commands
```bash
# Start all services
make up

# View logs
make logs

# Stop services  
make down

# Reset everything
make reset

# Production mode
make prod

# With database admin
make tools
```

## 🚀 Quick Start with Docker (Recommended)

The easiest way to run EduQuest is using Docker Compose:

```bash
# Clone the repository
git clone <repository-url>
cd expo-app

# Copy environment file
cp .env.docker .env

# Start all services (PostgreSQL, Redis, Backend, Frontend)
make dev
# or: docker-compose up

# Access the application
# Frontend: http://localhost:8081
# Backend API: http://localhost:8000
# API Docs: http://localhost:8000/docs
```

For detailed Docker setup instructions, see [DOCKER_SETUP.md](DOCKER_SETUP.md)

## Manual Setup Instructions

### Prerequisites
- Node.js 18+ and npm
- Python 3.11+
- PostgreSQL database
- Redis server
- Expo CLI (`npm install -g @expo/cli`)

### Backend Setup

1. Navigate to the backend directory:
   ```bash
   cd backend
   ```

2. Create a virtual environment:
   ```bash
   python -m venv venv
   source venv/bin/activate  # On Windows: venv\Scripts\activate
   ```

3. Install dependencies:
   ```bash
   pip install -r requirements.txt
   ```

4. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your database credentials and API keys
   ```

5. Set up the database:
   ```bash
   # Create PostgreSQL database
   createdb eduquest
   
   # Run migrations (when available)
   alembic upgrade head
   ```

6. Start the development server:
   ```bash
   python run.py
   ```

The API will be available at `http://localhost:8000`

### Frontend Setup

1. Install dependencies:
   ```bash
   npm install
   ```

2. Set up environment variables:
   ```bash
   cp .env.example .env
   # Edit .env with your API URL
   ```

3. Start the Expo development server:
   ```bash
   npx expo start
   ```

4. Run on device/emulator:
   - **iOS**: Press `i` or scan QR code with Expo Go app
   - **Android**: Press `a` or scan QR code with Expo Go app
   - **Web**: Press `w` to open in browser

## API Documentation

Once the backend is running, visit `http://localhost:8000/docs` for interactive API documentation.

## Development Status

### Completed ✅
- Backend API structure with authentication
- Database models for all core entities
- Mobile app with navigation and auth flow
- Student dashboard and core screens
- Basic homework input functionality
- Points and rewards display

### In Progress 🚧
- AI homework analysis integration
- Game engine implementation
- Real-time API integration
- Parent dashboard functionality

### Planned 📋
- AR game features
- Push notifications
- Teacher portal
- Advanced analytics
- Payment integration

## Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Support

For support, email support@eduquest.com or create an issue in the repository.