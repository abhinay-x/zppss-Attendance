# Firebase Backend Setup

This backend uses Firebase Functions, Firestore, and Firebase Auth for the school management system.

## Setup Instructions

### 1. Firebase Project Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project or select an existing one
3. Enable the following services:
   - Authentication
   - Firestore Database
   - Functions
   - Storage (optional)

### 2. Environment Configuration

1. Copy the `.env.example` file to `.env.local` in the attendance-frontend directory
2. Fill in your Firebase configuration values:
   ```env
   VITE_FIREBASE_API_KEY=your-api-key
   VITE_FIREBASE_AUTH_DOMAIN=your-project-id.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project-id.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=your-sender-id
   VITE_FIREBASE_APP_ID=your-app-id
   VITE_FIREBASE_MEASUREMENT_ID=your-measurement-id
   VITE_API_URL=https://your-region-your-project-id.cloudfunctions.net/api
   ```

### 3. Firebase Functions Setup

1. Install Firebase CLI:
   ```bash
   npm install -g firebase-tools
   ```

2. Login to Firebase:
   ```bash
   firebase login
   ```

3. Initialize Firebase in your project:
   ```bash
   firebase init functions
   ```

4. Update the `.firebaserc` file with your project ID:
   ```json
   {
     "projects": {
       "default": "your-firebase-project-id"
     }
   }
   ```

5. Install dependencies:
   ```bash
   cd firebase-backend
   npm install
   ```

6. Deploy functions:
   ```bash
   firebase deploy --only functions
   ```

### 4. Firestore Security Rules

Deploy the security rules:
```bash
firebase deploy --only firestore:rules
```

### 5. Authentication Setup

1. In Firebase Console, go to Authentication
2. Enable Email/Password provider
3. Configure authorized domains if needed

## API Endpoints

The backend provides the following API endpoints:

### Authentication
- `POST /auth/signup` - User registration
- `POST /auth/signin` - User login
- `GET /auth/me` - Get current user info

### Students
- `GET /students` - Get all students (admin/teacher only)
- `POST /students` - Create new student (admin only)

### Teachers
- `GET /teachers` - Get all teachers

### Classes
- `GET /classes` - Get all classes

### Attendance
- `GET /attendance` - Get attendance records
- `POST /attendance` - Create attendance record

### Marks/Grades
- `GET /marks` - Get marks records
- `POST /marks` - Create marks record

## Database Structure

### Collections:
- `users` - Firebase Auth users with additional data
- `profiles` - User profiles with roles
- `students` - Student information
- `teachers` - Teacher information
- `classes` - Class information
- `attendance` - Attendance records
- `marks` - Student marks/grades
- `subjects` - Subject information
- `notifications` - System notifications
- `events` - School events
- `fees` - Fee records
- `reports` - Generated reports

### User Roles:
- `admin` - Full system access
- `teacher` - Teaching staff access
- `student` - Student access
- `parent` - Parent/guardian access

## Development

### Running Functions Locally

```bash
cd firebase-backend
npm run serve
```

### Viewing Logs

```bash
firebase functions:log
```

## Deployment

```bash
firebase deploy
```

This will deploy functions, security rules, and hosting (if configured).
