"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import * as z from "zod";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { toast } from "sonner";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Checkbox } from "@/components/ui/checkbox";

// ✅ สร้าง schema พร้อมเงื่อนไข 4 ตัว
const formSchema = z.object({
  citizenId: z.string().length(13, "เลขบัตรประชาชนต้องมี 13 หลัก"),
  laserCode : z.string().length(12, "รหัสหลังบัตรประชาชนต้องมี 12 หลัก").optional().or(z.literal("")),
  firstName: z.string().min(2, "กรุณากรอกชื่อจริง"),
  lastName: z.string().min(2, "กรุณากรอกนามสกุล"),
  dateOfBirth: z.string().min(1, "กรุณาเลือกวันเกิด"),
  schoolProvince: z.string().min(1, "กรุณาเลือกจังหวัด"),
  schoolName: z.string().min(1, "กรุณากรอกชื่อโรงเรียน"),
  email: z.string().email("รูปแบบอีเมลไม่ถูกต้อง"),
  password: z.string().min(8, "รหัสผ่านต้องมีอย่างน้อย 8 ตัวอักษร"),
  gpaTotal: z
    .string()
    .refine(
      (val) =>
        !isNaN(parseFloat(val)) &&
        parseFloat(val) >= 3.0 &&
        parseFloat(val) <= 4.0,
      "GPA ต้องอยู่ระหว่าง 3.00 - 4.00"
    ),
  gpaMath: z
    .string()
    .refine(
      (val) =>
        !isNaN(parseFloat(val)) &&
        parseFloat(val) >= 3.0 &&
        parseFloat(val) <= 4.0,
      "GPA ต้องอยู่ระหว่าง 3.00 - 4.00"
    ),
  gpaScience: z
    .string()
    .refine(
      (val) =>
        !isNaN(parseFloat(val)) &&
        parseFloat(val) >= 3.0 &&
        parseFloat(val) <= 4.0,
      "GPA ต้องอยู่ระหว่าง 3.00 - 4.00"
    ),
  terms1: z.boolean().refine((val) => val === true, {
    message: "กรุณายอมรับเงื่อนไขนี้",
  }),
  terms2: z.boolean().refine((val) => val === true, {
    message: "กรุณายอมรับเงื่อนไขนี้",
  }),
  terms3: z.boolean().refine((val) => val === true, {
    message: "กรุณายอมรับเงื่อนไขนี้",
  }),
  terms4: z.boolean().refine((val) => val === true, {
    message: "กรุณายอมรับเงื่อนไขนี้",
  }),
});

export default function SignupPage() {
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      citizenId: "",
      laserCode : "",
      firstName: "",
      lastName: "",
      dateOfBirth: "",
      schoolProvince: "",
      schoolName: "",
      email: "",
      password: "",
      gpaTotal: "",
      gpaMath: "",
      gpaScience: "",
      terms1: false,
      terms2: false,
      terms3: false,
      terms4: false,
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    try {
      const response = await fetch("/api/auth/signup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...values,
          gpaTotal: parseFloat(values.gpaTotal),
          gpaMath: parseFloat(values.gpaMath),
          gpaScience: parseFloat(values.gpaScience),
        }),
      });

      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.message || "เกิดข้อผิดพลาดในการสมัคร");
      }

      toast.success("สำเร็จ!", {
        description:
          "คุณได้สมัครสมาชิกเรียบร้อยแล้ว, กำลังกลับไปหน้า Login...",
      });

      setTimeout(() => {
        router.push("/login");
      }, 1500);
    } catch (error: any) {
      toast.error("เกิดข้อผิดพลาด", { description: error.message });
    }
  }

  // ✅ ตรวจว่าเงื่อนไขครบทั้ง 4 หรือยัง
  const allTermsAccepted =
    form.watch("terms1") &&
    form.watch("terms2") &&
    form.watch("terms3") &&
    form.watch("terms4");

  return (
    <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
      <Card className="w-full max-w-2xl">
        <CardHeader>
          <CardTitle>สมัครบัญชีผู้ใช้งาน</CardTitle>
        </CardHeader>
        <CardContent>
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              {/* ✅ ช่องข้อมูลส่วนตัว */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                          maxLength={13}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="laserCode"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>รหัสหลังบัตรประชาชน</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="xxx-xxxxxxxx-xx"
                          {...field}
                          maxLength={12}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="firstName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>ชื่อ</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="lastName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>นามสกุล</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="dateOfBirth"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>วันเกิด</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="schoolProvince"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>จังหวัดของโรงเรียน</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="schoolName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>โรงเรียนที่กำลังศึกษา</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gpaTotal"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GPAX รวมทุกรายวิชา</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="3.00 - 4.00"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gpaMath"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GPAX คณิตศาสตร์</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="3.00 - 4.00"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="gpaScience"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>GPAX วิทยาศาสตร์</FormLabel>
                      <FormControl>
                        <Input
                          type="number"
                          step="0.01"
                          placeholder="3.00 - 4.00"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>อีเมล</FormLabel>
                      <FormControl>
                        <Input
                          type="email"
                          placeholder="example@email.com"
                          {...field}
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
              </div>

              {/* ✅ เงื่อนไข 4 ตัว */}
              <div className="space-y-4 border rounded-md p-4">
                <h3 className="font-semibold text-lg">
                  ข้อตกลงและเงื่อนไขการสมัคร
                </h3>

                {[
                  {
                    name: "terms1",
                    desc: "ข้าพเจ้าได้ศึกษาและรับทราบเงื่อนไขตามประกาศโรงเรียนมหิดลวิทยานุสรณ์ โรงเรียนวิทยาศาสตร์จุฬาภรณราช วิทยาลัย โครงการห้องเรียนวิทยาศาสตร์ในโรงเรียน โดยการกำกับดูแลของมหาวิทยาลัย (โครงการ วมว.)โครงการพัฒนาและส่งเสริมผู้มีความสามารถพิเศษทางวิทยาศาสตร์และเทคโนโลยี (โครงการ พสวท.) เรื่อง เกี่ยว กับการสอบคัดเลือกนักเรียนเข้าเป็นนักเรียนชั้นมัธยมศึกษาปีที่ 4 ปีการศึกษา 2569",
                  },
                  {
                    name: "terms2",
                    desc: "ข้าพเจ้ารับทราบว่าการใช้เอกสารหรือข้อมูลอันเป็นเท็จในการสมัครสอบคัดเลือกจะถูกตัดสิทธิ์ในสอบคัดเลือกเข้า โรงเรียนมหิดลวิทยานุสรณ์และอาจถูกดำเนินคดีตามกฎหมายพร้อมขอรับรองว่าข้อมูลข้างต้นเป็นจริงทุกประการ",
                  },
                  {
                    name: "terms3",
                    desc: "ข้าพเจ้ายอมรับเงื่อนไขผ้าการแก้ไขข้อมูลเลขประจำตัวประชาชน, อีเมล, โรงเรียนและผลการเรียนหลังจากการ ยืนยันข้อมูลแล้วไม่สามารถกระทำได้ หากข้าพเจ้าประสงค์แก้ไขข้อมูลข้าพเจ้ายินดีดำเนินการชำระเงินค่า ธรรมเนียมการสมัครสอบเพื่อยกเลิกการสมัครสอบครั้งนี้ในการขอสิทธิ์การสมัครใหม่อีกครั้ง",
                  },
                  {
                    name: "terms4",
    // ✅ ใช้ HTML span และ tailwind สีฟ้า
    desc: `ข้าพเจ้าได้ศึกษาและรับทราบ 
      <span class="text-blue-600 font-medium">นโยบายคุ้มครองข้อมูลส่วนบุคคล (Privacy Policy)</span> 
      และ 
      <span class="text-blue-600 font-medium">นโยบายความเป็นส่วนตัว (Privacy Notice)</span> 
      ของ โรงเรียนมหิดลวิทยานุสรณ์`,
                  },
                ].map((term) => (
  <FormField
    key={term.name}
    control={form.control}
    name={term.name as keyof z.infer<typeof formSchema>}
    render={({ field }) => (
      <FormItem className="flex flex-row items-start space-x-3">
        <FormControl>
          <Checkbox
            checked={!!field.value}
            onCheckedChange={field.onChange}
            className="border border-black data-[state=checked]:bg-blue-600 data-[state=checked]:border-blue-600"

          />
        </FormControl>
        <div className="leading-snug">
          {/* ✅ ใช้ dangerouslySetInnerHTML */}
          <FormDescription dangerouslySetInnerHTML={{ __html: term.desc }} />
          <FormMessage />
        </div>
      </FormItem>
    )}
  />
))}
              </div>

              {/* ✅ ปุ่ม */}
              <div className="space-y-2 pt-2">
                <Button
                  type="submit"
                  className="w-full bg-blue-600 text-white hover:bg-blue-700"
                  disabled={form.formState.isSubmitting || !allTermsAccepted}
                >
                  {form.formState.isSubmitting ? "กำลังสมัคร..." : "สมัครสมาชิก"}
                </Button>

                <Button
                  asChild
                  type="button"
                  variant="outline"
                  className="w-full"
                >
                  <Link href="/login">ย้อนกลับ</Link>
                </Button>
              </div>
            </form>
          </Form>
        </CardContent>
      </Card>
    </div>
  );
}
