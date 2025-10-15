// app/api/auth/signup/route.ts

import { NextResponse } from 'next/server';
import { PrismaClient } from '@prisma/client';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

// --- 1. ลบ laserCode และ title ออกจาก Schema ---
const signupSchema = z.object({
  citizenId: z.string().length(13, "เลขบัตรประชาชนต้องมี 13 หลัก"),
  laserCode: z.string().length(12, "รหัสหลังบัตรประชาชนต้องมี 12 หลัก"),
  firstName: z.string().min(2, "กรุณากรอกชื่อจริง"),
  lastName: z.string().min(2, "กรุณากรอกนามสกุล"),
  dateOfBirth: z.string().min(1, "กรุณาเลือกวันเกิด"),
  schoolProvince: z.string().min(1, "กรุณาเลือกจังหวัด"),
  schoolName: z.string().min(1, "กรุณากรอกชื่อโรงเรียน"),
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง"),
  password: z.string().min(8, "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร"),
  gpaTotal: z.coerce.number().min(3.0).max(4.0),
  gpaMath: z.coerce.number().min(3.0).max(4.0),
  gpaScience: z.coerce.number().min(3.0).max(4.0),
});

export async function POST(request: Request) {
  try {
    const body = await request.json();
    
    const validation = signupSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ message: 'ข้อมูลไม่ถูกต้อง', errors: validation.error.flatten() }, { status: 400 });
    }

    const { email, citizenId, password, ...studentData } = validation.data;

    const existingStudent = await prisma.student.findFirst({
      where: { OR: [{ email }, { citizenId }] },
    });

    if (existingStudent) {
      return NextResponse.json({ message: 'อีเมลหรือเลขบัตรประชาชนนี้ถูกใช้งานแล้ว' }, { status: 409 });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const newStudent = await prisma.student.create({
      data: {
        ...studentData,
        email,
        citizenId,
        password: hashedPassword,
        dateOfBirth: new Date(studentData.dateOfBirth),
      },
    });

    return NextResponse.json({ message: 'สมัครสมาชิกสำเร็จ!', student: newStudent }, { status: 201 });

  } catch (error) {
    console.error('Signup Error:', error);
    return NextResponse.json({ message: 'เกิดข้อผิดพลาดที่ไม่คาดคิด' }, { status: 500 });
  }
}