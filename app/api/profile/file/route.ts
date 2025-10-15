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
    const { fileUrl, documentType } = await request.json();
    const studentId = (session.user as any).id;

    // ✅  ==== จุดที่แก้ไข ====
    // เพิ่มประเภทเอกสารของเฟส 3 เข้าไปใน list ที่อนุญาต
    const validDocTypes = [
      'paymentSlipUrl', 
      'phase2Document1Url',
      'confirmationLetterUrl',
      'enrollmentContractUrl',
      'enrollmentFormUrl'
    ];

    if (!validDocTypes.includes(documentType)) {
      return NextResponse.json({ message: 'ประเภทเอกสารไม่ถูกต้อง' }, { status: 400 });
    }

    // ขั้นตอนที่ 1: อัปเดต URL ของไฟล์ที่เพิ่งส่งเข้ามา
    await prisma.student.update({
      where: { id: studentId },
      data: {
        [documentType]: fileUrl,
      },
    });

    // ขั้นตอนที่ 2: ดึงข้อมูลนักเรียนฉบับเต็มที่อัปเดตแล้วอีกครั้ง
    const student = await prisma.student.findUnique({
      where: { id: studentId },
    });

    if (!student) {
        return NextResponse.json({ message: 'ไม่พบข้อมูลผู้ใช้หลังอัปเดต' }, { status: 404 });
    }
    
  
    // ขั้นตอนที่ 3: ตรวจสอบว่าเอกสารที่จำเป็นทั้งหมดถูกอัปโหลดแล้วหรือยัง
    const allPhase2DocsUploaded = student.paymentSlipUrl && student.phase2Document1Url;
    let nextStatus = student.enrollmentStatus;

    // Logic สำหรับเปลี่ยนสถานะอัตโนมัติของเฟส 2
    if (allPhase2DocsUploaded && (student.enrollmentStatus === 'NOT_PROCESSED' || student.enrollmentStatus === 'INCOMPLETE_DOCS')) {
      nextStatus = 'PENDING_REVIEW';
    }
// Logic สำหรับเปลี่ยนสถานะอัตโนมัติของเฟส 3
    const allPhase3DocsUploaded = student.confirmationLetterUrl && student.enrollmentContractUrl && student.enrollmentFormUrl;
    if (allPhase3DocsUploaded && (student.enrollmentStatus === 'AWAITING_USER_ACTION' || student.enrollmentStatus === 'CONFIRMED_NEEDS_CORRECTION')) {
      nextStatus = 'CONFIRMED_PENDING_REVIEW';
    }

    // (สามารถเพิ่ม Logic สำหรับเฟส 3 ตรงนี้ได้ในอนาคต เช่น ถ้าเอกสารยืนยันสิทธิ์ครบ 3 อย่าง ให้เปลี่ยนสถานะเป็น CONFIRMED)

    // ขั้นตอนที่ 4: ถ้ามีการเปลี่ยนแปลงสถานะ ให้บันทึกลงฐานข้อมูล
    if (nextStatus !== student.enrollmentStatus) {
      const finalUpdatedStudent = await prisma.student.update({
        where: { id: studentId },
        data: {
          enrollmentStatus: nextStatus,
        },
      });
      return NextResponse.json(finalUpdatedStudent, { status: 200 });
    }

    // ถ้าไม่มีการเปลี่ยนแปลงสถานะ ก็ส่งข้อมูลปัจจุบันกลับไป
    return NextResponse.json(student, { status: 200 });

  } catch (error) {
    console.error('File update error:', error);
    return NextResponse.json({ message: 'เกิดข้อผิดพลาดในการบันทึกไฟล์' }, { status: 500 });
  }
}