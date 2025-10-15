"use client";

import { useState, useEffect, useRef } from "react";
import { useSession, signOut } from "next-auth/react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { CheckCircle2, XCircle, Loader2, Upload, AlertTriangle, Building, Armchair } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/lib/supabase";
import { Separator } from "@/components/ui/separator";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

type StudentProfile = {
  id: string;
  firstName: string;
  lastName: string | null;
  enrollmentStatus: string;
  paymentSlipUrl: string | null;
  phase2Document1Url: string | null;
  examRoom: string | null;
  seatNumber: string | null;
  confirmationLetterUrl: string | null;
  enrollmentContractUrl: string | null;
  enrollmentFormUrl: string | null;
};

type DocumentType = 
    | 'paymentSlipUrl' 
    | 'phase2Document1Url' 
    | 'confirmationLetterUrl' 
    | 'enrollmentContractUrl' 
    | 'enrollmentFormUrl';

// ✅  ==== ส่วนที่ 1: แก้ไข Type ของ handleSetStatus ==== ✅
type SettableStatus = 
    | 'INCOMPLETE_DOCS' 
    | 'PASSED_VERIFICATION' 
    | 'AWAITING_USER_ACTION' 
    | 'WAIVED'
    | 'CONFIRMED_PENDING_REVIEW'
    | 'CONFIRMED_NEEDS_CORRECTION'
    | 'CONFIRMED_APPROVED';


export default function DashboardPage() {
    const router = useRouter();
    const { data: session, status } = useSession();
    const [profile, setProfile] = useState<StudentProfile | null>(null);
    const [isLoading, setIsLoading] = useState(true);
    const [isUploading, setIsUploading] = useState(false);
    const [isSettingStatus, setIsSettingStatus] = useState(false);
    const [phase3Choice, setPhase3Choice] = useState<'confirm' | null>(null);

    const fileInputRefs = {
        paymentSlipUrl: useRef<HTMLInputElement>(null),
        phase2Document1Url: useRef<HTMLInputElement>(null),
        confirmationLetterUrl: useRef<HTMLInputElement>(null),
        enrollmentContractUrl: useRef<HTMLInputElement>(null),
        enrollmentFormUrl: useRef<HTMLInputElement>(null),
    };

    const fetchProfile = async () => {
        try {
            const response = await fetch('/api/profile');
            if (!response.ok) throw new Error('ไม่สามารถดึงข้อมูลโปรไฟล์ได้');
            const data: StudentProfile = await response.json();
            setProfile(data);
        } catch (error) {
            toast.error("เกิดข้อผิดพลาดในการโหลดข้อมูล", { description: (error as Error).message });
        }
    };

    useEffect(() => {
        if (status === 'unauthenticated') { router.push('/login'); }
        if (status === 'authenticated') {
            setIsLoading(true);
            fetchProfile().finally(() => setIsLoading(false));
        }
    }, [status, router]);

    const handleFileChange = async (event: React.ChangeEvent<HTMLInputElement>, documentType: DocumentType) => {
        const file = event.target.files?.[0];
        if (!file || !profile) return;
        setIsUploading(true);
        const toastId = toast.loading("กำลังอัปโหลดไฟล์...");
        try {
            const fileExtension = file.name.split('.').pop();
            const randomString = Math.random().toString(36).substring(2, 15);
            const filePath = `${profile.id}/${documentType}/${randomString}.${fileExtension}`;
            const { error: uploadError } = await supabase.storage.from('pkew_project').upload(filePath, file, { upsert: true });
            if (uploadError) throw new Error(uploadError.message);
            const { data: urlData } = supabase.storage.from('pkew_project').getPublicUrl(filePath);
            const publicUrl = urlData.publicUrl;
            const dbUpdateResponse = await fetch('/api/profile/file', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ fileUrl: publicUrl, documentType }),
            });
            if (!dbUpdateResponse.ok) throw new Error('ไม่สามารถบันทึกข้อมูลไฟล์ได้');
            toast.success("อัปโหลดสำเร็จ!", { id: toastId });
            await fetchProfile();
        } catch (error) {
            toast.error("เกิดข้อผิดพลาด", { id: toastId, description: (error as Error).message });
        } finally {
            setIsUploading(false);
            if (event.target) event.target.value = '';
        }
    };
    
    const handleSetStatus = async (newStatus: SettableStatus) => {
        setIsSettingStatus(true);
        const toastId = toast.loading("กำลังเปลี่ยนสถานะ...");
        try {
            const response = await fetch('/api/profile/dev-set-status', {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ newStatus }),
            });
            if (!response.ok) {
                const data = await response.json();
                throw new Error(data.message || "ไม่สามารถเปลี่ยนสถานะได้");
            }
            toast.success("เปลี่ยนสถานะสำเร็จ!", { id: toastId });
            await fetchProfile();
        } catch (error) {
            toast.error("เกิดข้อผิดพลาด", { id: toastId, description: (error as Error).message });
        } finally {
            setIsSettingStatus(false);
        }
    };

    const renderEnrollmentStatus = (status: string) => {
        switch (status) {
            case "PENDING_REVIEW": return <Badge className="bg-yellow-400 text-yellow-900 hover:bg-yellow-400/80">รอตรวจสอบ (เฟส 2)</Badge>;
            case "PASSED_VERIFICATION": return <Badge className="bg-green-500 text-white hover:bg-green-500/80">มีสิทธิ์เข้าสอบ</Badge>;
            case "INCOMPLETE_DOCS": return <Badge variant="destructive">เอกสารไม่ครบ (เฟส 2)</Badge>;
            case "AWAITING_USER_ACTION": return <Badge className="bg-blue-500 text-white hover:bg-blue-500/80">รอการยืนยันสิทธิ์</Badge>;
            case "CONFIRMED_PENDING_REVIEW": return <Badge className="bg-yellow-400 text-yellow-900 hover:bg-yellow-400/80">ยืนยันสิทธิ์ (รอตรวจสอบ)</Badge>;
            case "CONFIRMED_NEEDS_CORRECTION": return <Badge variant="destructive">ยืนยันสิทธิ์ (แก้ไขเอกสาร)</Badge>;
            case "CONFIRMED_APPROVED": return <Badge className="bg-green-500 text-white hover:bg-green-500/80">ยืนยันสิทธิ์สำเร็จ</Badge>;
            case "WAIVED": return <Badge variant="destructive">สละสิทธิ์</Badge>;
            default: return <Badge variant="outline">ยังไม่ดำเนินการ</Badge>;
        }
    };
    
    if (isLoading) { return <div className="flex justify-center items-center min-h-screen"><Loader2 className="h-16 w-16 animate-spin" /></div>; }
    if (!profile) return null;

    const handleLogout = () => { signOut({ callbackUrl: '/login' }); };

    const DocumentStatus = ({ label, isSubmitted }: { label: string; isSubmitted: boolean; }) => {
        return (
            <div className="flex items-center justify-between p-3 bg-gray-50 rounded-md">
                <span className="text-gray-700">{label}</span>
                {isSubmitted ? ( <CheckCircle2 className="h-6 w-6 text-green-500" /> ) : ( <XCircle className="h-6 w-6 text-red-500" /> )}
            </div>
        );
    };
    
    const showPhase3Upload = phase3Choice === 'confirm' || profile.enrollmentStatus === 'CONFIRMED_NEEDS_CORRECTION';

    return (
        <div className="flex justify-center items-center min-h-screen bg-gray-100 p-4">
            {Object.entries(fileInputRefs).map(([key, ref]) => (
                <input
                    key={key}
                    type="file"
                    ref={ref}
                    onChange={(e) => handleFileChange(e, key as DocumentType)}
                    className="hidden"
                    accept="image/*,.pdf"
                />
            ))}

            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <div className="flex justify-between items-start">
                        <div>
                            <CardTitle className="text-2xl">โปรไฟล์ผู้ใช้งาน</CardTitle>
                            <CardDescription>สวัสดี, {profile.firstName} {profile.lastName}</CardDescription>
                        </div>
                        <Button variant="outline" onClick={handleLogout} className="hover:bg-red-500 hover:text-white">ออกจากระบบ</Button>
                    </div>
                </CardHeader>
                <CardContent className="space-y-6">
                    <div className="p-4 border rounded-lg bg-gray-50 text-center">
                        <h3 className="font-semibold text-lg mb-2">สถานะการสมัครของคุณ</h3>
                        {renderEnrollmentStatus(profile.enrollmentStatus)}
                    </div>

                    {['NOT_PROCESSED', 'PENDING_REVIEW', 'INCOMPLETE_DOCS', 'PASSED_VERIFICATION'].includes(profile.enrollmentStatus) && (
                        <>
                            {profile.enrollmentStatus === 'INCOMPLETE_DOCS' && (
                                <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>กรุณาแก้ไขเอกสาร</AlertTitle><AlertDescription>เจ้าหน้าที่พบข้อผิดพลาด กรุณาอัปโหลดเอกสารที่ถูกต้องอีกครั้ง</AlertDescription></Alert>
                            )}
                            {profile.enrollmentStatus === 'PASSED_VERIFICATION' && (
                                <Card><CardHeader><CardTitle className="text-center">ข้อมูลการสอบ</CardTitle></CardHeader><CardContent className="space-y-4"><div className="flex items-center gap-4 p-3 bg-gray-50 rounded-md"><Building className="h-6 w-6 text-gray-600 flex-shrink-0" /><div><p className="text-sm text-gray-500">สถานที่ / ห้องสอบ</p><p className="font-semibold">{profile.examRoom || 'รอการประกาศ'}</p></div></div><div className="flex items-center gap-4 p-3 bg-gray-50 rounded-md"><Armchair className="h-6 w-6 text-gray-600 flex-shrink-0" /><div><p className="text-sm text-gray-500">เลขที่นั่งสอบ</p><p className="font-semibold">{profile.seatNumber || 'รอการประกาศ'}</p></div></div></CardContent></Card>
                            )}
                            <div><h3 className="font-semibold mb-2">สถานะการส่งเอกสาร (เฟส 2)</h3><div className="space-y-2"><DocumentStatus label="แบบยืนยันการชำระเงิน" isSubmitted={!!profile.paymentSlipUrl} /><DocumentStatus label="ใบยืนยันสิทธิ์รอบแรก" isSubmitted={!!profile.phase2Document1Url} /></div></div>
                            <div><h3 className="font-semibold mb-2">อัปโหลดเอกสาร (เฟส 2)</h3><div className="space-y-2">{(profile.enrollmentStatus === 'INCOMPLETE_DOCS' || !profile.paymentSlipUrl) && (<div className="flex items-center justify-between p-3 border rounded-md"><span>{profile.enrollmentStatus === 'INCOMPLETE_DOCS' ? '(แก้ไข) ' : ''}อัปโหลดแบบยืนยันการชำระเงิน</span><Button size="sm" onClick={() => fileInputRefs.paymentSlipUrl.current?.click()} disabled={isUploading || isSettingStatus}>{isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />} เลือกไฟล์</Button></div>)}{(profile.enrollmentStatus === 'INCOMPLETE_DOCS' || !profile.phase2Document1Url) && (<div className="flex items-center justify-between p-3 border rounded-md"><span>{profile.enrollmentStatus === 'INCOMPLETE_DOCS' ? '(แก้ไข) ' : ''}อัปโหลดใบยืนยันสิทธิ์รอบแรก</span><Button size="sm" onClick={() => fileInputRefs.phase2Document1Url.current?.click()} disabled={isUploading || isSettingStatus}>{isUploading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Upload className="mr-2 h-4 w-4" />} เลือกไฟล์</Button></div>)}</div></div>
                        </>
                    )}
                    
                    {profile.enrollmentStatus === 'CONFIRMED_NEEDS_CORRECTION' && (
                        <Alert variant="destructive">
                            <AlertTriangle className="h-4 w-4" />
                            <AlertTitle>กรุณาแก้ไขเอกสารยืนยันสิทธิ์</AlertTitle>
                            <AlertDescription>เจ้าหน้าที่พบข้อผิดพลาด กรุณาอัปโหลดเอกสารที่ถูกต้องอีกครั้ง</AlertDescription>
                        </Alert>
                    )}
                    
                    {['AWAITING_USER_ACTION', 'CONFIRMED_NEEDS_CORRECTION'].includes(profile.enrollmentStatus) && (
                        <Card className="bg-blue-50 border-blue-200">
                            <CardHeader>
                                <CardTitle className="text-center text-blue-800">ขั้นตอนการยืนยันสิทธิ์ (เฟส 3)</CardTitle>
                                <CardDescription className="text-center">
                                    {profile.enrollmentStatus === 'AWAITING_USER_ACTION' 
                                        ? "คุณผ่านการคัดเลือก! กรุณาดำเนินการยืนยัน หรือ สละสิทธิ์"
                                        : "กรุณาอัปโหลดเอกสารเพื่อแก้ไข"}
                                </CardDescription>
                            </CardHeader>
                            <CardContent className="space-y-4">
                                {profile.enrollmentStatus === 'AWAITING_USER_ACTION' && !phase3Choice && (
                                    <div className="flex gap-4 justify-center">
                                        <Button className="bg-green-600 hover:bg-green-700 text-white" onClick={() => setPhase3Choice('confirm')}>ยืนยันสิทธิ์</Button>
                                        <Button variant="destructive" onClick={() => handleSetStatus('WAIVED')} disabled={isSettingStatus}>{isSettingStatus ? <Loader2 className="mr-2 h-4 w-4 animate-spin"/> : null}สละสิทธิ์</Button>
                                    </div>
                                )}
                                {showPhase3Upload && (
                                    <div>
                                        <h3 className="font-semibold mb-2 text-center">
                                            {profile.enrollmentStatus === 'CONFIRMED_NEEDS_CORRECTION' ? 'อัปโหลดเอกสาร (แก้ไข)' : 'กรุณาอัปโหลดเอกสารเพื่อยืนยันสิทธิ์'}
                                        </h3>
                                        <div className="space-y-2">
                                            <div className="flex items-center justify-between p-3 border rounded-md bg-white"><span>หนังสือยืนยันสิทธิ์</span><Button size="sm" onClick={() => fileInputRefs.confirmationLetterUrl.current?.click()} disabled={isUploading}><Upload className="mr-2 h-4 w-4"/> {profile.confirmationLetterUrl ? "เปลี่ยนไฟล์" : "เลือกไฟล์"}</Button></div>
                                            <div className="flex items-center justify-between p-3 border rounded-md bg-white"><span>สัญญามอบตัว</span><Button size="sm" onClick={() => fileInputRefs.enrollmentContractUrl.current?.click()} disabled={isUploading}><Upload className="mr-2 h-4 w-4"/> {profile.enrollmentContractUrl ? "เปลี่ยนไฟล์" : "เลือกไฟล์"}</Button></div>
                                            <div className="flex items-center justify-between p-3 border rounded-md bg-white"><span>ใบมอบตัว</span><Button size="sm" onClick={() => fileInputRefs.enrollmentFormUrl.current?.click()} disabled={isUploading}><Upload className="mr-2 h-4 w-4"/> {profile.enrollmentFormUrl ? "เปลี่ยนไฟล์" : "เลือกไฟล์"}</Button></div>
                                        </div>
                                    </div>
                                )}
                            </CardContent>
                        </Card>
                    )}
                    
                    {profile.enrollmentStatus === 'CONFIRMED_APPROVED' && <Alert className="bg-green-100 border-green-300 text-green-800"><CheckCircle2 className="h-4 w-4" /><AlertTitle>ยืนยันสิทธิ์เรียบร้อย</AlertTitle><AlertDescription>คุณได้ดำเนินการยืนยันสิทธิ์เสร็จสิ้นแล้ว</AlertDescription></Alert>}
                    {profile.enrollmentStatus === 'WAIVED' && <Alert variant="destructive"><AlertTriangle className="h-4 w-4" /><AlertTitle>สละสิทธิ์เรียบร้อย</AlertTitle><AlertDescription>คุณได้ดำเนินการสละสิทธิ์เสร็จสิ้นแล้ว</AlertDescription></Alert>}
                    
                    <div className="space-y-4 pt-4">
                        <Separator />
                        <div className="text-center"><h3 className="text-sm font-medium text-gray-500">เครื่องมือสำหรับทดสอบ</h3></div>
                        {/* ✅  ==== ส่วนที่ 2: เพิ่มปุ่มทดสอบใหม่ ==== ✅ */}
                        <div className="flex gap-2 justify-center flex-wrap">
                            <Button variant="outline" size="sm" onClick={() => handleSetStatus('INCOMPLETE_DOCS')} disabled={isSettingStatus || isUploading}>จำลอง: ไม่ครบ (เฟส 2)</Button>
                            <Button variant="outline" size="sm" onClick={() => handleSetStatus('PASSED_VERIFICATION')} disabled={isSettingStatus || isUploading}>จำลอง: ผ่าน (เฟส 2)</Button>
                            <Button variant="outline" size="sm" onClick={() => handleSetStatus('AWAITING_USER_ACTION')} disabled={isSettingStatus || isUploading}>จำลอง: รอเลือก (เฟส 3)</Button>
                            <Separator/>
                            <Button variant="destructive" size="sm" onClick={() => handleSetStatus('CONFIRMED_NEEDS_CORRECTION')} disabled={isSettingStatus || isUploading}>จำลอง: แก้ไข (เฟส 3)</Button>
                            <Button className="bg-yellow-500 hover:bg-yellow-600 text-white" size="sm" onClick={() => handleSetStatus('CONFIRMED_PENDING_REVIEW')} disabled={isSettingStatus || isUploading}>จำลอง: รอตรวจ (เฟส 3)</Button>
                            <Button className="bg-green-600 hover:bg-green-700 text-white" size="sm" onClick={() => handleSetStatus('CONFIRMED_APPROVED')} disabled={isSettingStatus || isUploading}>จำลอง: สำเร็จ (เฟส 3)</Button>
                        </div>
                    </div>
                </CardContent>
            </Card>
        </div>
    );
}