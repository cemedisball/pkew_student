// app/page.tsx

import { redirect } from 'next/navigation';

export default function HomePage() {
  // สั่งให้ redirect ไปที่หน้า /login ทันที
  redirect('/login');

  // เราสามารถ return null หรือไม่ต้อง return อะไรเลยก็ได้
  // เพราะโค้ดจะไม่มีวันมาถึงตรงนี้
  return null;
}