// app/api/profile/route.ts

import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth/next';
import { authOptions } from '../auth/[...nextauth]/route'; // Import authOptions
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function GET(request: Request) {
  // 1. ตรวจสอบ Session เพื่อให้แน่ใจว่าผู้ใช้ล็อกอินอยู่
  const session = await getServerSession(authOptions);

  if (!session || !session.user) {
    return NextResponse.json({ message: 'ไม่ได้รับอนุญาต' }, { status: 401 });
  }

  try {
    // 2. ดึงข้อมูลนักเรียนทั้งหมดจากฐานข้อมูลโดยใช้ id จาก session
    const studentProfile = await prisma.student.findUnique({
      where: {
        id: (session.user as any).id, // เราเพิ่ม id เข้าไปใน session ตอน config NextAuth
      },
    });

    if (!studentProfile) {
      return NextResponse.json({ message: 'ไม่พบข้อมูลผู้ใช้' }, { status: 404 });
    }

    // 3. ส่งข้อมูลทั้งหมดกลับไปให้ Frontend
    return NextResponse.json(studentProfile, { status: 200 });

  } catch (error) {
    console.error('Profile Fetch Error:', error);
    return NextResponse.json({ message: 'เกิดข้อผิดพลาดในการดึงข้อมูล' }, { status: 500 });
  }
}