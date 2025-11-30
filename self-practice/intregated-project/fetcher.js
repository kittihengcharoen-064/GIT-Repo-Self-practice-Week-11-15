/**
 * ฟังก์ชัน Wrapper สำหรับการเรียกใช้ Fetch API
 * มีการจัดการ Timeout, Abort, Headers และการ Parse Response Body
 * @param {string} endpoint URL ปลายทางของ API ที่ต้องการเรียก
 * @param {RequestInit} opts อ็อบเจกต์การตั้งค่าสำหรับการร้องขอ (รวมถึง method, headers, และ timeout ที่กำหนดเอง)
 * @returns {Promise<{status: number, ok: boolean, data: any, error: Error | null}>} คืนค่า Promise ของผลลัพธ์การร้องขอ
 */
export const fetcher = async (endpoint, opts = {}) => {
  // สร้าง AbortController เพื่อให้สามารถยกเลิกการร้องขอได้
  const controller = new AbortController(); 
  
  // แยก property 'timeout' ออกจากการตั้งค่าที่เหลือ
  const { timeout, ...options } = opts; 

  // สร้าง Object การตั้งค่า (config) สำหรับ Fetch
  const config = {
    method: "GET", // กำหนด Default Method เป็น GET
    ...options, // รวมการตั้งค่าอื่นๆ ที่ผู้ใช้ส่งมา (เช่น POST, PUT, DELETE)
    signal: controller.signal, // ผูก Abort Signal เข้ากับ Request
    headers: {
      // กำหนด Default Headers สำหรับการส่ง/รับข้อมูล JSON
      "Content-Type": "application/json", 
      Accept: "application/json", 
      ...options.headers, // รวม Headers ที่ผู้ใช้กำหนดมาทับลงไป
    },
  };

  // ถ้ามีการกำหนด timeout
  if (timeout) {
    // ตั้งเวลา (setTimeout) เมื่อครบกำหนด ให้เรียก controller.abort() เพื่อยกเลิก Request
    setTimeout(() => controller.abort(), timeout); 
  }

  let response = null; // ตัวแปรเก็บ Response Object
  let error = null; // ตัวแปรเก็บ Error Object
  let data = null; // ตัวแปรเก็บ Data ที่ถูก Parse แล้ว

  // === ส่วนที่ 1: การเรียก Fetch API (Network Request) ===
  try {
    response = await fetch(endpoint, config); // ทำการเรียก Fetch API
  } catch (err) {
    // หากเกิด Network Error หรือ Request ถูก Abort (เช่น Timeout) จะเข้าสู่ catch นี้
    error = err 
  }

  // ดึง Content-Type จาก Headers ของ Response เพื่อดูว่า Body เป็นประเภทใด
  const contentType = response?.headers.get("content-type"); 

  // === ส่วนที่ 2: การ Parse Response Body ===
  try {
    // ตรวจสอบสถานะ: Status 204 (No Content) ไม่มี Body จึงไม่ต้อง Parse
    if (response?.status !== 204) {
      if (contentType?.includes("application/json")) {
        // หากเป็น JSON ให้แปลงเป็น JavaScript Object
        data = await response.json();
      } else if (contentType?.includes("text/")) {
        // หากเป็น Text ธรรมดา
        data = await response.text();
      } else {
        // หากเป็นประเภทอื่นๆ (เช่น รูปภาพ, ไฟล์) ให้แปลงเป็น Blob
        data = await response.blob();
      }
    }
  } catch (err) {
    // จัดการ Error ที่เกิดจากการ Parse Body (เช่น Body ไม่ได้เป็น JSON ที่ถูกต้อง)
    error = Error("Failed to parse response body as JSON");
  }

  // === ส่วนที่ 3: คืนผลลัพธ์ ===
  return {
    // ส่ง Status Code (หากไม่มี Response ให้ Default เป็น 400 Bad Request)
    status: response?.status ?? 400, 
    // ตรวจสอบว่า Response สำเร็จหรือไม่ (ok: true หาก Status อยู่ในช่วง 200-299)
    ok: !!response?.ok, 
    data, // ข้อมูลที่ถูก Parse แล้ว
    error, // Error ที่เกิดขึ้น (Network/Abort/Parse)
  };
};