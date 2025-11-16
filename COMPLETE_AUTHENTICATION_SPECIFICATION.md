# 🔐 Complete Authentication System Implementation Guide

## 📋 **Overview**
This document provides a complete technical specification for implementing a production-ready authentication system for the Next.js Invensis Learning application. It includes frontend implementation details, required backend endpoints, database schema, and integration procedures.

---

## 🎯 **Current Frontend Status**

### ✅ **Already Implemented**
- **Frontend Framework**: Next.js 16 with App Router
- **Authentication Library**: NextAuth.js v4
- **UI Components**: Custom CSS styling (TailwindCSS removed for stability)
- **Session Management**: JWT-based with 30-day expiration
- **Route Protection**: Middleware-based protection
- **Current State**: Mock authentication working, ready for backend integration

### 🔧 **Files Structure**
```
/app
├── api/auth/[...nextauth]/route.js     # NextAuth API handler
├── login/page.jsx                     # Login form (working)
├── register/page.jsx                  # Registration form (working)
├── dashboard/page.jsx                 # Protected dashboard (working)
├── layout.jsx                         # Root layout with AuthProvider
└── globals.css                        # Custom styling

/lib
├── auth.js                            # NextAuth configuration
└── auth-helpers.js                    # Protected route middleware

/components
├── AuthProvider.jsx                   # Session provider wrapper
└── Navigation.jsx                     # Auth-aware navigation
```

---

## 🏗️ **Required Backend Implementation**

### 1. **Database Schema**

#### **Users Table**
```sql
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email VARCHAR(255) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(255) NOT NULL,
  role VARCHAR(50) DEFAULT 'user' CHECK (role IN ('admin', 'user', 'instructor')),
  is_active BOOLEAN DEFAULT true,
  email_verified BOOLEAN DEFAULT false,
  email_verification_token VARCHAR(255),
  password_reset_token VARCHAR(255),
  password_reset_expires TIMESTAMP,
  last_login TIMESTAMP,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_role ON users(role);
CREATE INDEX idx_users_active ON users(is_active);
```

#### **User Profiles Table (Optional Enhancement)**
```sql
CREATE TABLE user_profiles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  phone VARCHAR(20),
  company VARCHAR(255),
  job_title VARCHAR(255),
  bio TEXT,
  avatar_url VARCHAR(500),
  preferences JSONB DEFAULT '{}',
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
```

#### **Sessions Table (Optional - if using database sessions)**
```sql
CREATE TABLE sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  expires TIMESTAMP NOT NULL,
  session_token VARCHAR(255) UNIQUE,
  access_token VARCHAR(255),
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX idx_sessions_user_id ON sessions(user_id);
CREATE INDEX idx_sessions_expires ON sessions(expires);
```

### 2. **Required API Endpoints**

#### **Authentication Endpoints**

##### **POST /api/auth/login**
```javascript
// Request Body
{
  "email": "user@example.com",
  "password": "securePassword123"
}

// Response Success (200)
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user"
  },
  "message": "Login successful"
}

// Response Error (401)
{
  "success": false,
  "error": "Invalid credentials",
  "message": "Email or password is incorrect"
}
```

##### **POST /api/auth/register**
```javascript
// Request Body
{
  "email": "newuser@example.com",
  "password": "securePassword123",
  "name": "New User",
  "role": "user" // optional, defaults to 'user'
}

// Response Success (201)
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "newuser@example.com",
    "name": "New User",
    "role": "user"
  },
  "message": "Registration successful. Please verify your email."
}

// Response Error (400/409)
{
  "success": false,
  "error": "Validation error",
  "message": "Email already exists",
  "details": {
    "email": "Email already registered"
  }
}
```

##### **POST /api/auth/logout**
```javascript
// Request Headers: Authorization: Bearer <token>

// Response Success (200)
{
  "success": true,
  "message": "Logged out successfully"
}
```

##### **POST /api/auth/refresh-token**
```javascript
// Request Headers: Authorization: Bearer <refresh_token>

// Response Success (200)
{
  "success": true,
  "accessToken": "new_jwt_token",
  "expiresIn": 3600
}
```

##### **POST /api/auth/forgot-password**
```javascript
// Request Body
{
  "email": "user@example.com"
}

// Response Success (200)
{
  "success": true,
  "message": "Password reset email sent if account exists"
}
```

##### **POST /api/auth/reset-password**
```javascript
// Request Body
{
  "token": "reset_token_from_email",
  "password": "newSecurePassword123"
}

// Response Success (200)
{
  "success": true,
  "message": "Password reset successful"
}
```

##### **GET /api/auth/me**
```javascript
// Request Headers: Authorization: Bearer <token>

// Response Success (200)
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "John Doe",
    "role": "user",
    "lastLogin": "2024-01-15T10:30:00Z",
    "createdAt": "2024-01-01T00:00:00Z"
  }
}
```

#### **User Management Endpoints**

##### **PUT /api/users/profile**
```javascript
// Request Headers: Authorization: Bearer <token>
// Request Body
{
  "name": "Updated Name",
  "phone": "+1234567890",
  "company": "Tech Corp",
  "jobTitle": "Software Engineer"
}

// Response Success (200)
{
  "success": true,
  "user": {
    "id": "uuid",
    "email": "user@example.com",
    "name": "Updated Name",
    "profile": {
      "phone": "+1234567890",
      "company": "Tech Corp",
      "jobTitle": "Software Engineer"
    }
  }
}
```

##### **PUT /api/users/change-password**
```javascript
// Request Headers: Authorization: Bearer <token>
// Request Body
{
  "currentPassword": "oldPassword123",
  "newPassword": "newSecurePassword123"
}

// Response Success (200)
{
  "success": true,
  "message": "Password changed successfully"
}
```

### 3. **Backend Technology Stack Recommendations**

#### **Option A: Node.js + Express + PostgreSQL**
```javascript
// Tech Stack:
- Node.js 18+
- Express.js
- PostgreSQL with Prisma ORM
- JWT for token management
- bcryptjs for password hashing
- nodemailer for email notifications
- express-rate-limit for security
```

#### **Option B: Node.js + Fastify + PostgreSQL**
```javascript
// Tech Stack:
- Node.js 18+
- Fastify (better performance than Express)
- PostgreSQL with Prisma ORM
- JWT for token management
- bcryptjs for password hashing
```

#### **Option C: Python + FastAPI + PostgreSQL**
```python
# Tech Stack:
- Python 3.11+
- FastAPI
- SQLAlchemy ORM
- PostgreSQL
- JWT with python-jose
- bcrypt
```

### 4. **Security Implementation Requirements**

#### **Password Policy**
- Minimum 8 characters
- At least one uppercase letter
- At least one lowercase letter
- At least one number
- At least one special character

#### **JWT Configuration**
```javascript
// JWT Settings
{
  "secret": "your-super-secret-key-min-32-chars",
  "expiresIn": "24h",           // Access token
  "refreshExpiresIn": "7d",     // Refresh token
  "algorithm": "HS256"
}
```

#### **Rate Limiting**
```javascript
// Rate limits per IP
{
  "login": "5 requests per minute",
  "register": "3 requests per minute",
  "forgotPassword": "3 requests per hour",
  "resetPassword": "5 requests per minute"
}
```

#### **CORS Configuration**
```javascript
// Allowed origins
{
  "development": ["http://localhost:3000", "http://localhost:3001"],
  "staging": ["https://staging.yourdomain.com"],
  "production": ["https://yourdomain.com"]
}
```

---

## 🔧 **Frontend Integration Steps**

### **Step 1: Update Environment Variables**
```bash
# .env.local
NEXTAUTH_SECRET=your-production-secret-key
NEXTAUTH_URL=https://yourdomain.com
DATABASE_URL=postgresql://username:password@localhost:5432/yourdb
JWT_SECRET=your-jwt-secret-key
EMAIL_SERVICE_API_KEY=your-email-service-key
```

### **Step 2: Update Authentication Configuration**
```javascript
// lib/auth.js - Production Configuration
import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from "bcryptjs";

const prisma = new PrismaClient();

export const authOptions = {
  providers: [
    CredentialsProvider({
      name: "credentials",
      credentials: {
        email: { label: "Email", type: "email" },
        password: { label: "Password", type: "password" }
      },
      async authorize(credentials) {
        if (!credentials?.email || !credentials?.password) {
          return null;
        }

        // Find user in database
        const user = await prisma.user.findUnique({
          where: { email: credentials.email }
        });

        if (!user || !user.isActive) {
          return null;
        }

        // Verify password
        const isPasswordValid = await bcrypt.compare(
          credentials.password,
          user.passwordHash
        );

        if (!isPasswordValid) {
          return null;
        }

        // Update last login
        await prisma.user.update({
          where: { id: user.id },
          data: { lastLogin: new Date() }
        });

        return {
          id: user.id,
          email: user.email,
          name: user.name,
          role: user.role,
        };
      }
    })
  ],
  pages: {
    signIn: "/login",
    signOut: "/",
    error: "/auth/error",
  },
  session: {
    strategy: "jwt",
    maxAge: 30 * 24 * 60 * 60, // 30 days
  },
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.role = user.role;
        token.id = user.id;
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id;
        session.user.role = token.role;
      }
      return session;
    },
  },
  events: {
    async signIn({ user, account, profile }) {
      // Log sign in event
      console.log(`User ${user.email} signed in`);
    },
    async signOut({ token, session }) {
      // Log sign out event
      console.log(`User ${session.user.email} signed out`);
    }
  },
  secret: process.env.NEXTAUTH_SECRET,
};

export default NextAuth(authOptions);
```

### **Step 3: Create Registration API**
```javascript
// app/api/auth/register/route.js
import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';
import { z } from 'zod';

const prisma = new PrismaClient();

const registerSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8).regex(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/),
  name: z.string().min(2),
  role: z.enum(['user', 'instructor']).optional()
});

export async function POST(request) {
  try {
    const body = await request.json();
    const { email, password, name, role = 'user' } = registerSchema.parse(body);

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email }
    });

    if (existingUser) {
      return NextResponse.json(
        { success: false, error: 'User already exists' },
        { status: 409 }
      );
    }

    // Hash password
    const passwordHash = await bcrypt.hash(password, 12);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        name,
        role,
      },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        createdAt: true
      }
    });

    return NextResponse.json(
      { 
        success: true, 
        user,
        message: 'Registration successful' 
      },
      { status: 201 }
    );

  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { 
          success: false, 
          error: 'Validation error',
          details: error.errors 
        },
        { status: 400 }
      );
    }

    console.error('Registration error:', error);
    return NextResponse.json(
      { success: false, error: 'Internal server error' },
      { status: 500 }
    );
  }
}
```

### **Step 4: Email Verification (Optional)**
```javascript
// Email verification flow
1. User registers
2. Send verification email with token
3. User clicks link to verify
4. Update email_verified = true
5. Allow login only if email is verified
```

### **Step 5: Protected Route Enhancement**
```javascript
// lib/auth-helpers.js - Enhanced for database
import { getServerSession } from "next-auth/next";
import { authOptions } from "./auth";
import { redirect } from "next/navigation";
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

export async function requireAuth() {
  const session = await getServerSession(authOptions);
  
  if (!session) {
    redirect("/login");
  }

  // Verify user still exists and is active
  const user = await prisma.user.findUnique({
    where: { id: session.user.id },
    select: { id: true, isActive: true }
  });

  if (!user || !user.isActive) {
    redirect("/login");
  }
  
  return session;
}

export async function requireRole(allowedRoles) {
  const session = await requireAuth();
  
  if (!allowedRoles.includes(session.user.role)) {
    redirect("/unauthorized");
  }
  
  return session;
}
```

---

## 🧪 **Testing Strategy**

### **Backend Testing Endpoints**

#### **1. User Registration Test**
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!",
    "name": "Test User"
  }'
```

#### **2. User Login Test**
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "test@example.com",
    "password": "SecurePass123!"
  }'
```

#### **3. Protected Route Test**
```bash
curl -X GET http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer <your-jwt-token>"
```

### **Frontend Integration Testing**
```javascript
// Test scenarios:
1. User registration flow
2. Email verification (if implemented)
3. Login/logout cycle
4. Protected route access
5. Session persistence
6. Password reset flow
7. Role-based access control
```

---

## 🚀 **Production Deployment**

### **1. Environment Configuration**
```bash
# Production Environment Variables
NEXTAUTH_SECRET=<32-char-random-string>
NEXTAUTH_URL=https://yourdomain.com
DATABASE_URL=<production-database-url>
JWT_SECRET=<jwt-secret-key>
EMAIL_SERVICE_API_KEY=<email-service-key>
REDIS_URL=<redis-url-for-sessions>
```

### **2. Database Migrations**
```bash
# Run migrations
npx prisma migrate deploy
npx prisma generate
```

### **3. Security Checklist**
- [ ] HTTPS enabled
- [ ] Strong password policy enforced
- [ ] Rate limiting implemented
- [ ] CORS properly configured
- [ ] JWT secrets rotated
- [ ] Database connections secured
- [ ] Email verification required
- [ ] Account lockout after failed attempts
- [ ] Session management secure
- [ ] CSRF protection enabled

### **4. Monitoring & Logging**
```javascript
// Log important events:
- User registration
- Login attempts (success/failure)
- Password changes
- Account lockouts
- Suspicious activity
```

---

## 📋 **Backend Team Discussion Points**

### **Essential Requirements**
1. **Database Schema**: Users table with required fields
2. **API Endpoints**: 7 core authentication endpoints
3. **Security**: JWT, bcrypt, rate limiting, CORS
4. **Email Service**: For verification and password reset
5. **Error Handling**: Proper HTTP status codes and error messages

### **Technical Decisions Needed**
1. **Database Choice**: PostgreSQL recommended
2. **ORM**: Prisma or Sequelize
3. **Email Service**: SendGrid, AWS SES, or similar
4. **Caching**: Redis for session management (optional)
5. **API Documentation**: Swagger/OpenAPI

### **Timeline Estimation**
- **Week 1**: Database setup and core endpoints
- **Week 2**: Authentication flow and testing
- **Week 3**: Security implementation and integration
- **Week 4**: Production deployment and monitoring

---

## 🎯 **Success Criteria**

### **Backend Must Provide**
1. ✅ User registration with validation
2. ✅ Secure login/logout functionality
3. ✅ JWT token management
4. ✅ Password reset flow
5. ✅ Email verification (optional)
6. ✅ Role-based access control
7. ✅ Proper error handling
8. ✅ Rate limiting and security
9. ✅ Production-ready deployment

### **Frontend Integration**
1. ✅ Seamless NextAuth.js integration
2. ✅ Protected route handling
3. ✅ User session management
4. ✅ Error handling and feedback
5. ✅ Responsive UI components

This specification provides everything needed for your backend team to implement a production-ready authentication system that will work seamlessly with your existing Next.js frontend.