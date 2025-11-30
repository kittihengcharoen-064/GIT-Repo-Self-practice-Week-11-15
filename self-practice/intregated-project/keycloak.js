import Keycloak from "keycloak-js"; 
import { BASE_URL } from "../libs/constants/endpoints"; 

// === การตั้งค่า Keycloak Client ===
// สร้าง Instance ของ Keycloak โดยกำหนดค่าต่างๆ
const keycloak = new Keycloak({
  // URL ของ Keycloak Server
  url: "https://bscit.sit.kmutt.ac.th/intproj25/ft/keycloak/",
  // ชื่อ Realm ที่ใช้
  realm: "itb-ecors",
  clientId: "itb-ecors-kp1",
});


async function initKeycloak(callback, opts = { onLoad: "login-required" }) {
  try {
    // 1. เรียก Keycloak.init() เพื่อเริ่มต้น
    // 'onLoad: "login-required"' จะสั่งให้ Keycloak ทำการ Redirect ไปหน้า Login หากผู้ใช้ยังไม่ได้เข้าสู่ระบบ
    const authenticated = await keycloak.init({
      checkLoginIframe: false, // ปิดการตรวจสอบสถานะผ่าน Iframe (เพื่อลดปัญหา Cross-Origin)
      ...opts, // รวมการตั้งค่าอื่นๆ ที่ผู้ใช้ส่งมา
    });
    
    // 2. ดึงข้อมูล Profile ของผู้ใช้ที่เข้าสู่ระบบแล้ว
    const profile = getCurretUser();

    // 3. หากยืนยันตัวตนสำเร็จ (authenticated เป็น true)
    if (authenticated) {
      // เรียก Callback Function พร้อมส่งข้อมูล Profile ไปด้วย
      callback({ ...profile, authenticated: !!authenticated });
    } else {
      console.error("Keycloak authentication failed");
    }
  } catch (error) {
    // จัดการข้อผิดพลาดที่เกิดระหว่างการเริ่มต้น
    console.error("Error initializing Keycloak", error);
  }
}

function getCurretUser() {
  // ดึงข้อมูลที่ต้องการจาก idTokenParsed (ส่วนของ Token ที่ถูกถอดรหัสแล้ว)
  const { name, email, preferred_username: username } = keycloak?.idTokenParsed;
  
  // สร้าง Object Profile และคืนค่า
  const profile = { name, email, username };
  return profile;
}

async function signOut(opts = { redirectUri: BASE_URL }) {
  await keycloak.logout({
    redirectUri: opts.redirectUri, // URL ที่จะ Redirect ไปหลัง Logout
    logoutMethod: "POST", // กำหนด Method ในการ Logout
    ...opts,
  });
}

async function signIn(opts = { redirectUri: BASE_URL }) {
  await keycloak.login({ redirectUri: opts.redirectUri, ...opts });
}

// Export ตัวแปรและฟังก์ชันที่จำเป็นสำหรับโมดูลอื่น
export { keycloak, initKeycloak, getCurretUser, signOut, signIn };