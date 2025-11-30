async function getItems(url) {
  // บรรทัดนี้ถูกคอมเมนต์ไว้ แต่เดิมใช้สำหรับ Fetch จ
  // const res = await fetch(`${import.meta.env.VITE_APP_URL}/quotes`)

  let message = ""; // ตัวแปรสำหรับเก็บข้อความ Error ที่จะส่งออกไป

  try {
    // *** การจัดการ Error ด้วย try...catch ***
    // การใช้ try...catch จะช่วยให้แอปพลิเคชันของเรามีความปลอดภัย (Safety) 
    // และไม่หยุดทำงานทันที (Crash) หากเกิดข้อผิดพลาด 
    // โดย 'catch' จะออกมาจัดการ (handle) ข้อผิดพลาด และช่วยให้เราออกแบบข้อความแจ้งเตือนได้ดีขึ้น
    
    // 1. เรียก Fetch API เพื่อดึงข้อมูลจาก URL ที่กำหนด
    const res = await fetch(url); // fetch คืนค่าเป็น Response object (Promise)

    console.log(res); // แสดง Response object ใน Console เพื่อตรวจสอบสถานะ

    // 2. ตรวจสอบสถานะ (Status) ของ Response
    if (!res.ok) {
      // res.ok เป็น false เมื่อ HTTP Status code ไม่ใช่ 200-299 (เช่น 4xx, 5xx)
      
      // จัดการกรณีที่ Status code ไม่ใช่ 200 OK (HTTP Error)
      switch (res.status) {
        case 404:
          message = "404 - ไม่พบรายการ (Item not found)";
          break;
        case 409:
          message = "409 - ข้อมูลขัดแย้ง (Conflict)";
          break;
        default:
          message = "ดึงข้อมูลล้มเหลว กรุณาลองใหม่อีกครั้ง (Fail to get item, please try again)";
      }
      // โยน Error พร้อมข้อความที่กำหนด
      throw new Error(message);
    }
    
    // 3. กรณี Status เป็น 200 OK (สำเร็จ)
    // ใช้ await เพื่อรอให้ method .json() แปลง JSON String ใน Response body 
    // ให้กลายเป็น JavaScript object
    const data = await res.json(); 
    
    console.log(data); // แสดงข้อมูลที่แปลงเป็น Object แล้ว
    
    return data; // ส่งข้อมูล (JavaScript object) ที่ได้กลับไปให้ผู้เรียกใช้
  } catch (error) {
    // กรณีที่เกิดข้อผิดพลาดใดๆ ภายใน try (เช่น Network Error, หรือ Error ที่ถูก throw) 
    // การทำงานจะหยุดทันที แล้วมาทำที่ catch
    
    // ส่งข้อความ Error ที่ได้รับไปให้ผู้เรียกใช้ฟังก์ชันจัดการต่อ
    throw new Error(error.message);
  }
}

// ฟังก์ชันสำหรับเพิ่มข้อมูลใหม่ (HTTP POST Request)
async function addItem(url, item) {
  try {
    // 1. เรียก Fetch API โดยกำหนด Method เป็น POST และกำหนด Header และ Body
    const res = await fetch(`${url}`, {
      method: "POST", // กำหนดวิธีการร้องขอ
      headers: {
        // ต้องระบุ Content-Type เพื่อบอก API ว่าข้อมูลใน Body เป็น JSON
        "Content-Type": "application/json",
      },
      // แปลง JavaScript object (item) ให้เป็น JSON string เพื่อส่งไปกับ Body
      body: JSON.stringify(item), 
    });
    
    // 2. ตรวจสอบสถานะ: การสร้างข้อมูลสำเร็จมักใช้ Status 201 Created
    if (res.status !== 201) {
        // หากไม่สำเร็จ (เช่น 400 Bad Request) ให้โยน Error
        throw new Error("Fail to add item");
    } 
    
    // 3. แปลง Response body (ซึ่งอาจมี item ที่เพิ่มพร้อม ID ใหม่) เป็น Object
    const addedItem = await res.json(); 
    
    return addedItem; // ส่ง item ใหม่ที่มี ID กลับไปใช้งานต่อ
  } catch (error) {
    // จัดการข้อผิดพลาดที่เกิดขึ้น
    throw new Error(error.message);
  }
}

// ฟังก์ชันสำหรับลบข้อมูล (HTTP DELETE Request)
async function deleteItem(url, id) {
  try {
    // 1. เรียก Fetch API โดยระบุ URL ของ Item ที่ต้องการลบ และกำหนด Method เป็น DELETE
    const res = await fetch(`${url}/${id}`, { method: "DELETE" });
    
    // 2. ตรวจสอบสถานะ: การลบสำเร็จมักใช้ 204 No Content หรือ 200 OK
    if (!res.ok) {
        // หาก Status code ไม่ใช่ 200-299 ให้โยน Error
        throw new Error("Fail to delete item");
    }
    
    // หากลบสำเร็จ ให้ส่ง ID ของ Item ที่ถูกลบกลับไปยืนยัน
    return id; 
  } catch (error) {
    // จัดการข้อผิดพลาด
    throw new Error(error.message);
  }
}

// ส่งออก (Export) ฟังก์ชันเหล่านี้เพื่อให้ไฟล์อื่นในโปรเจกต์สามารถเรียกใช้ได้
export { getItems, deleteItem, addItem };