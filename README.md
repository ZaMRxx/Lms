# LMS Platform - Next.js Learning Management System

A production-grade Learning Management System built with Next.js 14, TypeScript, Prisma, and MySQL.

## 🚀 Features

### **3 User Roles**
- **Admin**: Manage users, approve courses, view platform analytics
- **Instructor**: Create courses, manage content, grade submissions
- **Student**: Enroll in courses, track progress, submit assignments

### **Core Functionality**
- ✅ JWT Authentication with role-based access control (RBAC)
- ✅ Course management with modules and lessons
- ✅ Video, text, and file-based lessons
- ✅ Quiz system with MCQ and Essay questions
- ✅ Assignment submission and grading
- ✅ Progress tracking and completion certificates
- ✅ Real-time enrollment and analytics
- ✅ Responsive dark mode UI

## 📋 Prerequisites

- Node.js 18+ 
- MySQL 8.0+
- npm or yarn

## 🛠️ Installation

### 1. Clone the repository

```bash
cd learningmanagement
```

### 2. Install dependencies

```bash
npm install
```

### 3. Set up environment variables

Create a `.env` file in the root directory:

```env
# Database
DATABASE_URL="mysql://user:password@localhost:3306/lms_db"

# JWT Secrets
JWT_ACCESS_SECRET="your-access-secret-key-change-this-in-production"
JWT_REFRESH_SECRET="your-refresh-secret-key-change-this-in-production"

# App URL
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

### 4. Set up the database

```bash
# Push Prisma schema to database
npm run db:push

# Seed the database with sample data
npm run db:seed
```

### 5. Run the development server

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

## 👤 Demo Credentials

After seeding the database, you can login with:

- **Admin**: `admin@lms.com` / `password123`
- **Instructor**: `sarah@lms.com` / `password123`
- **Student**: `alex@lms.com` / `password123`

## 📁 Project Structure

```
learningmanagement/
├── app/                      # Next.js App Router
│   ├── (auth)/              # Auth routes (login, register)
│   ├── admin/               # Admin dashboard
│   ├── instructor/          # Instructor dashboard
│   ├── student/             # Student dashboard
│   ├── api/                 # API routes
│   │   ├── auth/           # Authentication endpoints
│   │   ├── courses/        # Course management
│   │   ├── enrollments/    # Enrollment endpoints
│   │   └── ...
│   ├── globals.css         # Global styles
│   └── layout.tsx          # Root layout
├── components/              # React components
│   ├── ui/                 # UI components (Button, Card, etc.)
│   └── layouts/            # Layout components (Sidebar, Header)
├── lib/                     # Utilities and helpers
│   ├── auth/               # JWT and password utilities
│   ├── db/                 # Prisma client
│   └── utils/              # Validation and API helpers
├── prisma/                  # Prisma schema and migrations
│   ├── schema.prisma       # Database schema
│   └── seed.ts             # Seed script
└── middleware.ts            # Next.js middleware for auth
```

## 🗄️ Database Schema

### Main Models
- **User**: Admin, Instructor, Student roles
- **Course**: Title, description, status (DRAFT/PUBLISHED)
- **Module**: Course sections with ordering
- **Lesson**: Video, text, or file content
- **Enrollment**: Student course enrollments with progress
- **Quiz**: Assessments with questions
- **Assignment**: Homework with submissions
- **Submission**: Student quiz/assignment submissions

## 🔐 Authentication Flow

1. User registers or logs in
2. Server generates JWT access token (15min) and refresh token (7 days)
3. Tokens stored in HTTP-only cookies
4. Middleware verifies tokens and enforces RBAC
5. User redirected to role-specific dashboard

## 🎨 UI Design

- **Framework**: Tailwind CSS
- **Font**: Lexend (Google Fonts)
- **Icons**: Material Symbols
- **Theme**: Dark mode with custom color palette
- **Components**: Reusable UI components with variants

## 📚 API Routes

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Courses
- `GET /api/courses` - List courses
- `POST /api/courses` - Create course (instructor)
- `GET /api/courses/[id]` - Get course details
- `PATCH /api/courses/[id]` - Update course
- `DELETE /api/courses/[id]` - Delete course

### Enrollments
- `POST /api/enrollments` - Enroll in course
- `GET /api/enrollments` - Get user enrollments

### Progress
- `POST /api/progress` - Mark lesson complete
- `GET /api/progress/[courseId]` - Get course progress

## 🚀 Deployment

### Build for production

```bash
npm run build
npm start
```

### Environment Variables for Production

Make sure to set strong JWT secrets and use a production MySQL database.

## 📝 Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm start` - Start production server
- `npm run lint` - Run ESLint
- `npm run db:push` - Push Prisma schema to database
- `npm run db:seed` - Seed database with sample data
- `npm run db:studio` - Open Prisma Studio

## 🔧 Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Database**: MySQL with Prisma ORM
- **Authentication**: JWT (jsonwebtoken)
- **Styling**: Tailwind CSS
- **Validation**: Zod
- **Password Hashing**: bcrypt

## 📖 Documentation

For detailed feature documentation, see [fitur.md](../../../.gemini/antigravity/brain/5a89f236-ab93-4cd2-bd13-5d6cae5f466c/fitur.md)

## 🤝 Contributing

This is a demo project. Feel free to fork and customize for your needs.

## 📄 License

MIT License - feel free to use this project for learning or commercial purposes.

## 🐛 Known Issues

- Email notifications are stubbed (need email service integration)
- File uploads use local filesystem (need cloud storage for production)
- No real-time features yet (consider WebSockets for chat)

## 🎯 Future Enhancements

- Real-time chat between instructor and students
- Course preview for non-enrolled users
- Advanced analytics dashboard
- Certificate PDF generation
- Payment integration
- Multi-language support

---

Built with ❤️ using Next.js and Prisma
