import { NextResponse } from 'next/server';
import { getServerSession } from 'next-auth';
import { authOptions } from '../../auth/[...nextauth]/route';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export async function PATCH(request: Request) {
  const session = await getServerSession(authOptions);
  if (!session || !session.user) {
    return NextResponse.json({ message: 'ไม่ได้รับอนุญาต' }, { status: 401 });
  }

  try {
    const { newStatus } = await request.json();
    const studentId = (session.user as any).id;

    // ✅  ==== เพิ่มสถานะใหม่เข้าไปใน list ที่อนุญาต ==== ✅
    const validStatuses = [
      'INCOMPLETE_DOCS', 
      'AWAITING_USER_ACTION', 
      'PASSED_VERIFICATION', 
      'WAIVED',
      'CONFIRMED_PENDING_REVIEW',
      'CONFIRMED_NEEDS_CORRECTION',
      'CONFIRMED_APPROVED'
    ];
    
    if (!newStatus || !validStatuses.includes(newStatus)) {
        return NextResponse.json({ message: 'สถานะไม่ถูกต้อง' }, { status: 400 });
    }

    let dataToUpdate: any = {
        enrollmentStatus: newStatus,
    };

    if (newStatus === 'INCOMPLETE_DOCS') {
        dataToUpdate.paymentSlipUrl = null;
        dataToUpdate.phase2Document1Url = null;
    }

    if (newStatus === 'PASSED_VERIFICATION') {
        dataToUpdate.examRoom = 'อาคารเรียนรวม 5 ห้อง B-102';
        dataToUpdate.seatNumber = `A-${Math.floor(10 + Math.random() * 90)}`;
    }
    
    // เมื่อกด "แก้ไขเอกสาร" ให้ล้างไฟล์เก่าทิ้งเพื่อให้ user อัปโหลดใหม่
    if (newStatus === 'CONFIRMED_NEEDS_CORRECTION') {
        dataToUpdate.confirmationLetterUrl = null;
        dataToUpdate.enrollmentContractUrl = null;
        dataToUpdate.enrollmentFormUrl = null;
    }

    const updatedStudent = await prisma.student.update({
      where: { id: studentId },
      data: dataToUpdate,
    });

    return NextResponse.json(updatedStudent, { status: 200 });
  } catch (error) {
    console.error('Dev status update error:', error);
    return NextResponse.json({ message: 'เกิดข้อผิดพลาดในการอัปเดตสถานะ' }, { status: 500 });
  }
}