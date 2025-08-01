# 🚀 EduQuest Quick Start Guide

Get EduQuest running in under 5 minutes!

## ⚡ Super Quick Start

```bash
# 1. Clone the repository
git clone <repository-url>
cd expo-app

# 2. Run the automated fix script
./docker-fix.sh

# 3. Access your app
# Frontend: http://localhost:8081
# Backend:  http://localhost:8000
# API Docs: http://localhost:8000/docs
```

## 🛠️ Manual Setup (if automated script fails)

### Step 1: Prerequisites
- Docker & Docker Compose installed
- Git installed

### Step 2: Clone & Setup
```bash
git clone <repository-url>
cd expo-app
cp .env.docker .env
```

### Step 3: Fix Package Lock
```bash
# Generate package-lock.json if missing
npm install --package-lock-only
```

### Step 4: Start Services
```bash
# Clean start
make clean
make build
make up

# Or manual Docker commands
docker-compose down -v
docker-compose build --no-cache
docker-compose up -d
```

### Step 5: Verify Setup
```bash
# Check all services
make health

# Check database
make db-test

# View logs if issues
make logs
```

## 🎯 Test the Application

### 1. Access the Frontend
- Open http://localhost:8081
- You should see the EduQuest welcome screen

### 2. Test Registration
- Click "I'm a Student"
- Fill in the registration form
- Use any email/username (test@example.com)

### 3. Test Login
Use pre-created test accounts:
- **Student**: `student1` / `admin123`
- **Parent**: `parent1` / `admin123`
- **Admin**: `admin` / `admin123`

### 4. Explore Features
- Dashboard with points and streaks
- Homework submission
- Game library
- Rewards system

## 🐛 Common Issues & Solutions

### Frontend Won't Build - Missing package.json
```bash
# Issue: ENOENT: no such file or directory, open '/app/package.json'
# Solution: Files are in wrong directory, run cleanup
./cleanup-structure.sh
./docker-fix.sh
```

### Frontend Won't Build - npm ci fails
```bash
# Issue: npm ci fails with package-lock.json error
# Solution: Use npm install instead
make fix
```

### Backend Configuration Error (CORS Origins)
```bash
# Issue: error parsing value for field "BACKEND_CORS_ORIGINS"
# Solution: Fix environment variables
./docker-fix.sh
make test-config  # Test configuration
```

### Database Connection Failed
```bash
# Wait for PostgreSQL to fully start
make db-test

# If still failing, reset everything
make reset
```

### Port Already in Use
```bash
# Check what's using the ports
sudo lsof -i :8000  # Backend
sudo lsof -i :8081  # Frontend
sudo lsof -i :5432  # PostgreSQL

# Stop conflicting services
sudo service postgresql stop  # If local PostgreSQL running
```

### Services Not Starting
```bash
# Check Docker status
make troubleshoot

# View detailed logs
make logs

# Nuclear option - reset everything
make clean && make build && make up
```

### Permission Errors
```bash
# Make scripts executable
chmod +x docker-fix.sh

# Fix Docker permissions (Linux)
sudo usermod -aG docker $USER
newgrp docker
```

## 📊 Verify Everything Works

### Database Check
```bash
make db-stats
# Should show: Users, Games, Achievements counts
```

### API Check
```bash
curl http://localhost:8000/health
# Should return: {"status":"healthy"}

curl http://localhost:8000/docs
# Should load API documentation
```

### Frontend Check
```bash
curl http://localhost:8081
# Should return HTML content
```

## 🎮 What's Included

### Pre-loaded Data
- ✅ 8 educational games across all subjects
- ✅ 15 achievements with different rarities
- ✅ 8 digital rewards for redemption
- ✅ Test users with different roles
- ✅ Sample game sessions and progress

### Test Accounts
| Username | Password | Role | Purpose |
|----------|----------|------|---------|
| admin | admin123 | Admin | System management |
| student1 | admin123 | Student | Alice (Grade 5) |
| parent1 | admin123 | Parent | Mary Johnson |
| teacher1 | admin123 | Teacher | Dr. Wilson |

### Available Games
- 🥷 **Number Ninja** - Math arithmetic with ninja action
- 🏰 **Math Tower Defense** - Defend castle with math
- 🧙 **Word Wizard** - Spelling with magical spells
- ⚗️ **Lab Explorer** - Virtual science experiments
- 🌍 **Ecosystem Manager** - Environmental balance
- ⚡ **Physics Playground** - Physics puzzle solving
- 📚 **Grammar Guardian** - Language protection
- 🏛️ **History Quest** - Time travel adventure

## 🚀 Next Steps

1. **Explore the App**: Try different user roles and features
2. **Check Analytics**: View database statistics with `make db-stats`
3. **API Testing**: Use http://localhost:8000/docs for API exploration
4. **Development**: Start modifying code - hot reload is enabled
5. **Production**: Use `make prod` for production deployment

## 🆘 Get Help

### Quick Commands
```bash
make help          # Show all available commands
make troubleshoot  # Diagnose issues
make fix           # Run automated fixes
make logs          # View all service logs
make health        # Check service status
```

### If You're Still Stuck
1. Check the logs: `make logs`
2. Try the troubleshoot command: `make troubleshoot`
3. Reset everything: `make reset`
4. Check the detailed [DOCKER_SETUP.md](DOCKER_SETUP.md) guide

## 🎉 Success!

If you can:
- ✅ Access http://localhost:8081 (frontend)
- ✅ Access http://localhost:8000/docs (API docs)
- ✅ Login with test accounts
- ✅ See database stats with `make db-stats`

You're ready to start developing with EduQuest! 🚀

---

**Pro Tip**: Keep the `make logs` command running in a separate terminal to monitor all services in real-time.