import NextAuth from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { compare } from "bcryptjs";

// Mock user database - replace with real database integration
const users = [
  {
    id: "1",
    name: "Admin User",
    email: "admin@example.com",
    password: "$2a$10$example_hash_here", // hashed password
    role: "admin",
  },
  {
    id: "2",
    name: "Regular User",
    email: "user@example.com",
    password: "$2a$10$example_hash_here", // hashed password
    role: "user",
  },
];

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

        // Find user by email
        const user = users.find(user => user.email === credentials.email);
        
        if (!user) {
          return null;
        }

        // In production, compare hashed passwords
        // const isPasswordValid = await compare(credentials.password, user.password);
        
        // For demo, simple password check
        const isPasswordValid = credentials.password === "password123";
        
        if (!isPasswordValid) {
          return null;
        }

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
    async signOut({ token }) {
      // Clear the token to ensure proper logout
      return null;
    }
  },
  secret: process.env.NEXTAUTH_SECRET || "your-secret-key-here",
};

export default NextAuth(authOptions);