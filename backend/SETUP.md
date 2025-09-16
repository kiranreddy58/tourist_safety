# Backend Setup Instructions

## Database Migration: MongoDB to SQLite

The backend has been successfully migrated from MongoDB to SQLite for local development.

## Installation Steps

1. **Install Dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Setup**
   - The `.env` file has been created with default configurations
   - Update the `JWT_SECRET` in `.env` for production use
   - All other settings are pre-configured for local development

3. **Database Setup**
   - SQLite database will be automatically created at `backend/database/tourist_safety.db`
   - No manual database setup required
   - Database tables will be created automatically when the server starts

4. **Start the Server**
   ```bash
   npm run dev
   ```
   or
   ```bash
   npm start
   ```

## Key Changes Made

### Dependencies Updated
- **Removed**: `mongoose` (MongoDB driver)
- **Added**: `sqlite3` and `sequelize` (SQLite and ORM)

### Database Configuration
- **File**: `src/config/db.js`
- **Change**: Replaced MongoDB connection with SQLite using Sequelize
- **Location**: Database file stored locally at `backend/database/tourist_safety.db`

### User Model
- **File**: `src/models/User.js`
- **Change**: Converted from Mongoose schema to Sequelize model
- **Features**: All original functionality preserved (password hashing, OTP generation, etc.)

### Authentication Controller
- **File**: `src/controllers/authController.js`
- **Change**: Updated all database queries to use Sequelize syntax
- **Routes**: All auth routes (register, login, OTP verification) updated

### Middleware
- **File**: `src/middleware/authMiddleware.js`
- **Change**: Updated user lookup to use Sequelize `findByPk`

## API Endpoints (Unchanged)

All API endpoints remain the same:

### Authentication Routes
- `POST /api/v1/auth/register/tourist` - Register tourist user
- `POST /api/v1/auth/register/authority` - Register authority user
- `POST /api/v1/auth/login` - Login user
- `POST /api/v1/auth/request-otp` - Request OTP for tourist
- `POST /api/v1/auth/verify-otp` - Verify OTP
- `GET /api/v1/auth/me` - Get current user
- `PUT /api/v1/auth/updatedetails` - Update user details
- `PUT /api/v1/auth/updatepassword` - Update password
- `POST /api/v1/auth/forgot-password` - Forgot password
- `PUT /api/v1/auth/reset-password/:resettoken` - Reset password
- `POST /api/v1/auth/logout` - Logout user

## Testing the Setup

1. **Health Check**
   ```
   GET http://localhost:4000/health
   ```

2. **Register a Tourist**
   ```json
   POST http://localhost:4000/api/v1/auth/register/tourist
   {
     "name": "Test User",
     "phone": "+1234567890"
   }
   ```

3. **Register an Authority**
   ```json
   POST http://localhost:4000/api/v1/auth/register/authority
   {
     "name": "Admin User",
     "email": "admin@example.com",
     "password": "password123",
     "role": "authority"
   }
   ```

## Benefits of SQLite Migration

1. **No External Dependencies**: No need for MongoDB installation or cloud connection
2. **Local Development**: Faster development with local database file
3. **Simplified Setup**: No connection strings or database server management
4. **Data Persistence**: Database file can be easily backed up or shared
5. **Performance**: Fast queries for development and testing

## Production Considerations

For production deployment, consider:
- Using PostgreSQL or MySQL instead of SQLite for better concurrent access
- Implementing proper database backups
- Setting up environment-specific configurations
- Using a proper secret management system for JWT secrets
