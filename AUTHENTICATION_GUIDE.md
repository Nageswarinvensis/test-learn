# 🔐 Authentication System Testing Guide

## Overview
This Next.js application now has a complete authentication system using NextAuth.js with the following features:
- User login/logout
- Protected routes
- Session management
- Role-based access (admin/user)

## 🧪 Testing the Authentication System

### 1. **Available Demo Accounts**
The system includes two demo accounts with the following credentials:

```
Account 1 - Admin User:
Email: admin@example.com
Password: password123
Role: admin

Account 2 - Regular User:
Email: user@example.com  
Password: password123
Role: user
```

### 2. **Testing Steps**

#### **Step 1: Access Login Page**
1. Open your browser and go to: `http://localhost:3001/login`
2. You should see a login form with email and password fields

#### **Step 2: Test Login**
1. Enter one of the demo credentials above
2. Click "Sign in" button
3. **Expected Result**: Should redirect to `/dashboard` page

#### **Step 3: Verify Session**
1. After successful login, navigate to different pages:
   - `/dashboard` - Should show user info and role
   - `/courses` - Should work normally
   - `/webinar` - Should work normally
2. **Check Navigation**: Should show "Welcome, [User Name]" and "Sign out" button

#### **Step 4: Test Protected Route**
1. Try to access `/dashboard` directly in a new browser tab
2. **Expected Result**: Should work if you're logged in

#### **Step 5: Test Sign Out**
1. Click the "Sign out" button in the navigation
2. **Expected Result**: 
   - Should redirect to home page (`/`)
   - Navigation should change to show "Sign in" and "Sign up" buttons
   - Session should be cleared

### 3. **API Testing**

You can test the authentication endpoints directly:

#### **Login API Test:**
```bash
curl -X POST http://localhost:3001/api/auth/callback/credentials \
  -H "Content-Type: application/x-www-form-urlencoded" \
  -d "email=admin@example.com&password=password123&csrfToken=test"
```

#### **Session API Test:**
```bash
curl http://localhost:3001/api/auth/session
```

#### **Sign Out Test:**
```bash
curl -X POST http://localhost:3001/api/auth/signout
```

### 4. **Browser Developer Tools Testing**

1. **Open Developer Tools** (F12)
2. **Check Application Tab**:
   - Look for NextAuth.js session in cookies
   - Check if JWT token is stored properly
3. **Check Network Tab**:
   - Monitor authentication API calls
   - Verify successful login/logout requests

### 5. **Manual Browser Testing**

1. **Test Login Flow**:
   - Go to `/login`
   - Enter credentials
   - Verify redirect to `/dashboard`
   - Check user name displayed in nav

2. **Test Session Persistence**:
   - Refresh page while logged in
   - Navigate between pages
   - Verify user stays logged in

3. **Test Sign Out**:
   - Click sign out
   - Verify redirect to home
   - Try accessing `/dashboard` directly
   - Should redirect back to login

### 6. **Common Issues & Solutions**

#### **Issue: Sign out not working**
- **Solution**: The signout callback has been configured properly. Use the "Sign out" button in the navigation.

#### **Issue: Login redirect not working**
- **Solution**: Make sure you're using the correct demo credentials.

#### **Issue: Session not persisting**
- **Solution**: Check if cookies are enabled in your browser.

### 7. **Code Structure**

Key files for authentication:
- `/app/api/auth/[...nextauth]/route.js` - NextAuth API route
- `/lib/auth.js` - Authentication configuration
- `/lib/auth-helpers.js` - Protected route middleware
- `/app/login/page.jsx` - Login page
- `/app/register/page.jsx` - Register page
- `/app/dashboard/page.jsx` - Protected dashboard
- `/components/Navigation.jsx` - Navigation with auth state
- `/components/AuthProvider.jsx` - Session provider

### 8. **Production Considerations**

Before deploying to production:

1. **Update Environment Variables**:
   ```env
   NEXTAUTH_SECRET=your-production-secret-key
   NEXTAUTH_URL=https://your-domain.com
   ```

2. **Replace Mock Database**:
   - Replace the `users` array in `/lib/auth.js` with real database integration
   - Implement proper password hashing with bcryptjs

3. **Update User Management**:
   - Create registration API endpoint
   - Add user management features
   - Implement password reset functionality

### 9. **Current Status**

✅ **Working Features:**
- User login with credentials
- Session management
- Protected routes
- Navigation state changes
- Sign out functionality
- Role-based user information

⚠️ **Demo Limitations:**
- Mock user database (no persistence)
- Registration redirects but doesn't create users
- Password validation is simplified for demo

This authentication system is fully functional for testing and development purposes!