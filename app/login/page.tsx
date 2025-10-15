// app/login/page.tsx

"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { signIn } from "next-auth/react";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { toast } from "sonner";

// --- 1. เปลี่ยน Schema จาก email เป็น citizenId ---
const formSchema = z.object({
  citizenId: z.string().length(13, "เลขบัตรประชาชนต้องมี 13 หลัก"),
  password: z.string().min(1, "กรุณากรอกรหัสผ่าน"),
});

export default function LoginPage() {
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    // --- 2. เปลี่ยน defaultValues ---
    defaultValues: {
      citizenId: "",
      password: "",
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      // --- 3. เปลี่ยนการส่งข้อมูลใน signIn ---
      const result = await signIn("credentials", {
        redirect: false,
        citizenId: values.citizenId, // ส่ง citizenId แทน email
        password: values.password,
      });

      if (result?.error) {
        toast.error("เข้าสู่ระบบล้มเหลว", {
          description: "เลขบัตรประชาชนหรือรหัสผ่านไม่ถูกต้อง",
        });
      } else {
        toast.success("สำเร็จ!", {
          description: "เข้าสู่ระบบเรียบร้อยแล้ว",
        });
        router.push('/dashboard');
      }
    } catch (error) {
      toast.error("เกิดข้อผิดพลาด", {
        description: "เกิดข้อผิดพลาดที่ไม่คาดคิด กรุณาลองใหม่อีกครั้ง",
      });
    }
  }

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">เข้าสู่ระบบ</CardTitle>
          <CardDescription>กรอกเลขบัตรประชาชนและรหัสผ่านเพื่อเข้าใช้งาน</CardDescription>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* --- 4. เปลี่ยน FormField จาก email เป็น citizenId --- */}
              <FormField
                control={form.control}
                name="citizenId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>เลขประจำตัวประชาชน</FormLabel>
                    <FormControl>
                      <Input 
                        placeholder="xxxxxxxxxxxxx" 
                        {...field} 
                        maxLength={13} // จำกัด 13 ตัว
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>รหัสผ่าน</FormLabel>
                    <FormControl>
                      <Input type="password" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" className="w-full" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? "กำลังโหลด..." : "เข้าสู่ระบบ"}
              </Button>
            </form>
          </Form>
          <div className="mt-6 text-center text-sm">
            ยังไม่มีบัญชีใช่ไหม?{" "}
            <Link href="/signup" className="underline text-blue-600 hover:text-blue-800">
              สมัครสมาชิกที่นี่
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}