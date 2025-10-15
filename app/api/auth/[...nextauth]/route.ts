// app/api/auth/[...nextauth]/route.ts

import NextAuth from "next-auth";
import { AuthOptions } from "next-auth";
import CredentialsProvider from "next-auth/providers/credentials";
import { PrismaClient } from "@prisma/client";
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

export const authOptions: AuthOptions = {
  providers: [
    CredentialsProvider({
      name: "Credentials",
      // --- 1. เปลี่ยน credentials จาก email เป็น citizenId ---
      credentials: {
        citizenId: { label: "Citizen ID", type: "text" },
        password: { label: "Password", type: "password" },
      },
      async authorize(credentials, req) {
        // --- 2. ตรวจสอบว่าได้รับ citizenId มาแทน email ---
        if (!credentials?.citizenId || !credentials?.password) {
          return null;
        }

        // --- 3. ค้นหาผู้ใช้จาก citizenId ในฐานข้อมูล ---
        const student = await prisma.student.findUnique({
          where: { citizenId: credentials.citizenId },
        });

        if (!student) {
          return null; // ไม่พบผู้ใช้
        }

        const isPasswordCorrect = await bcrypt.compare(
          credentials.password,
          student.password
        );

        if (!isPasswordCorrect) {
          return null; // รหัสผ่านไม่ถูกต้อง
        }

        // ถ้าทุกอย่างถูกต้อง, return ข้อมูลกลับไป
        return {
          id: student.id,
          email: student.email, // ยังส่ง email กลับไปได้ เผื่อไว้ใช้
          name: `${student.firstName} ${student.lastName}`,
          citizenId: student.citizenId, // ส่ง citizenId กลับไปด้วย
        };
      },
    }),
  ],

  session: {
    strategy: "jwt",
  },
  
  // --- 4. เพิ่ม Callbacks เพื่อใส่ข้อมูลเพิ่มเติมใน Token และ Session ---
  callbacks: {
    async jwt({ token, user }) {
      // ตอนล็อกอินครั้งแรก (มี user object) ให้เอาข้อมูลจาก user มาใส่ใน token
      if (user) {
        token.id = user.id;
        token.citizenId = (user as any).citizenId;
      }
      return token;
    },
    async session({ session, token }) {
      // ทำให้ทุก session สามารถเข้าถึงข้อมูลที่เราเพิ่มใน token ได้
      if (session.user) {
        (session.user as any).id = token.id;
        (session.user as any).citizenId = token.citizenId;
      }
      return session;
    },
  },

  pages: {
    signIn: '/login',
  },
  secret: process.env.NEXTAUTH_SECRET,
};

const handler = NextAuth(authOptions);

export { handler as GET, handler as POST };