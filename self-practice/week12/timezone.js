// File: date_practice.js

// === 1. การสร้าง Date Object ===

// 1.1 สร้างวันที่และเวลาปัจจุบัน
const now = new Date();
console.log("1.1 เวลาปัจจุบัน:", now.toLocaleString('th-TH'));

// 1.2 สร้างจาก String (รูปแบบ ISO 8601 ที่แนะนำ)
const specificDate = new Date("2025-06-15T10:30:00");
console.log("1.2 วันที่เฉพาะเจาะจง:", specificDate.toLocaleString('th-TH'));

// 1.3 สร้างจากตัวเลข (ปี, เดือน-1, วัน, ชั่วโมง, นาที, วินาที)
// เดือน 11 คือ ธันวาคม (0 = มกราคม)
const myBirthday = new Date(1990, 11, 20, 14, 0, 0); 
console.log("1.3 วันเกิดของฉัน:", myBirthday.toDateString());

// === 2. การดึงส่วนประกอบของวันที่ ===

const currentYear = now.getFullYear();
// ต้อง +1 เพราะ getMonth() คืนค่า 0-11
const currentMonth = now.getMonth() + 1; 
const currentDay = now.getDate();
const dayOfWeek = now.getDay(); // 0=อาทิตย์, 1=จันทร์, ... 6=เสาร์

console.log("\n2.1 ส่วนประกอบปัจจุบัน:");
console.log(` ปี: ${currentYear}, เดือน: ${currentMonth}, วันที่: ${currentDay}`);
console.log(` วันในสัปดาห์ (0=อาทิตย์): ${dayOfWeek}`);
console.log(` ชั่วโมง: ${now.getHours()}h, นาที: ${now.getMinutes()}m`);

// === 3. การแก้ไขและกำหนดค่าวันที่ ===

// 3.1 การคำนวณวันที่ในอนาคต (อีก 10 วันข้างหน้า)
const futureDate = new Date();
futureDate.setDate(futureDate.getDate() + 10);
console.log("\n3.1 วันที่ในอีก 10 วันข้างหน้า:", futureDate.toDateString());

// 3.2 การกำหนดเวลาเป็นเที่ยงคืน
const midnight = new Date();
midnight.setHours(0, 0, 0, 0);
console.log("3.2 เวลาเที่ยงคืนวันนี้:", midnight.toLocaleString('th-TH'));

// === 4. การคำนวณความแตกต่างของวันที่ ===

// 4.1 วันที่ 1 (วันนี้) และ วันที่ 2 (วันเกิด)
const date1 = new Date();
const date2 = new Date(1995, 0, 1); // 1 มกราคม 1995

// 4.2 หาความแตกต่างในหน่วย Milliseconds
const diffInMs = date1.getTime() - date2.getTime();

// 4.3 ตัวเลขสำหรับแปลงหน่วยเวลา (เป็น Milliseconds)
const msPerSecond = 1000;
const msPerMinute = msPerSecond * 60;
const msPerHour = msPerMinute * 60;
const msPerDay = msPerHour * 24;

// 4.4 แปลง Milliseconds เป็นจำนวนวัน
const diffInDays = Math.floor(diffInMs / msPerDay);
const diffInYears = Math.floor(diffInDays / 365.25); // ใช้ 365.25 เพื่อคำนึงถึงปีอธิกสุรทินโดยประมาณ

console.log("\n4.1 การคำนวณความแตกต่าง:");
console.log(` วันที่เริ่มต้น: ${date2.toLocaleDateString('th-TH')}`);
console.log(` ความแตกต่างทั้งหมด: ${diffInMs} มิลลิวินาที`);
console.log(` ความแตกต่างเป็นวัน: ${diffInDays} วัน`);
console.log(` ประมาณอายุ (จากวันเกิด): ${diffInYears} ปี`);


// === 5. การจัดรูปแบบด้วย Intl.DateTimeFormat ===
// ใช้สำหรับการแสดงผลวันที่ที่สวยงามและตรงตามท้องถิ่น
const formatter = new Intl.DateTimeFormat('th-TH', { 
    year: 'numeric', 
    month: 'long', 
    day: 'numeric',
    weekday: 'long',
});

console.log("\n5. การจัดรูปแบบ:");
console.log(` วันที่ปัจจุบันในภาษาไทย: ${formatter.format(now)}`);