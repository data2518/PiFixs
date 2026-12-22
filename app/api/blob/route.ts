// 1. ตรวจสอบตัวตนผู้ใช้ (ปรับให้ตรงกับระบบ Auth ที่คุณใช้อยู่ใน PiFixs)
async function getAuthenticatedUserId(
  request: NextRequest,
): Promise<string | null> {
  // ตัวอย่าง: อ่านจาก Cookie หรือ Header ที่คุณส่งมาหลัง Pi.authenticate()
  const piUid =
    request.cookies.get("pi_uid")?.value ||
    request.headers.get("x-pi-uid");

  return piUid ? piUid.trim() : null;
}

// 2. ตรวจสอบสิทธิ์ในการเข้าถึงไฟล์
async function canReadBlob(
  userId: string,
  pathname: string,
): Promise<boolean> {
  // กรณีที่ 1: อนุญาตให้อ่านไฟล์สื่อการสอนส่วนกลางของ PiFixs ได้ทุกคนที่ล็อกอินแล้ว
  if (pathname.startsWith("lessons/") || pathname.startsWith("guides/")) {
    return true;
  }

  // กรณีที่ 2: อนุญาตให้อ่านเฉพาะไฟล์ส่วนตัวในโฟลเดอร์ของตัวเองเท่านั้น
  if (pathname.startsWith(`users/${userId}/`)) {
    return true;
  }

  return false;
}
