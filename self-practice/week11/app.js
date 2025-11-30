// 1. การทำงานแบบ Asynchronous พื้นฐาน (จำลอง)
console.log("เริ่มต้นการทำงาน (Synchronous)"); // ทำงานทันที

setTimeout(() => {
    console.log("ทำงานเสร็จสิ้นหลังจาก 2 วินาที (Asynchronous)"); // ทำงานทีหลัง
}, 2000);

console.log("ทำงานต่อทันที (Synchronous)"); // ทำงานก่อน setTimeout

// ----------------------------------------------------

// 2. การสร้าง Promise ด้วยตนเอง
function delay(ms) {
    // สร้าง Promise ที่จะ Fulfilled หลังจากเวลาที่กำหนด
    return new Promise((resolve) => {
        setTimeout(resolve, ms);
    });
}

console.log("--- เริ่ม Promise ---");
delay(1500)
    .then(() => {
        // .then() จะทำงานเมื่อ Promise ถูก resolve
        console.log("Promise เสร็จสิ้นหลังจาก 1.5 วินาที");
    })
    .catch((error) => {
        // .catch() จะทำงานเมื่อ Promise ถูก reject (ในตัวอย่างนี้ไม่มีการ reject)
        console.error("เกิดข้อผิดพลาด:", error);
    });

// ----------------------------------------------------

// 3. การใช้ Fetch API (GET Request) ด้วย .then/.catch
const apiUrl = 'https://jsonplaceholder.typicode.com/todos/1';

function fetchDataWithThen() {
    console.log("--- เริ่ม Fetch ด้วย .then() ---");
    fetch(apiUrl)
        .then(response => {
            // response.ok เป็นจริงเมื่อ HTTP status code เป็น 200-299
            if (!response.ok) {
                // หากสถานะไม่ดี ให้โยน Error เพื่อให้ .catch() รับไปจัดการ
                throw new Error(`HTTP Error! Status: ${response.status}`);
            }
            // แปลง Response body เป็น JSON (ซึ่งคืนค่าเป็น Promise อีกตัว)
            return response.json();
        })
        .then(data => {
            // รับข้อมูล JSON ที่แปลงเสร็จแล้ว
            console.log("ข้อมูลที่ได้รับ (Fetch .then):", data);
            document.getElementById('data-output').innerHTML = 
                `Todo ID 1: <strong>${data.title}</strong> (Completed: ${data.completed})`;
        })
        .catch(error => {
            // จัดการข้อผิดพลาดที่อาจเกิดขึ้นระหว่าง Fetch หรือการแปลง JSON
            console.error("เกิดข้อผิดพลาดในการดึงข้อมูล:", error);
            document.getElementById('data-output').innerHTML = 
                `เกิดข้อผิดพลาด: ${error.message}`;
        });
}

fetchDataWithThen();

// ----------------------------------------------------

// 4. การใช้ Fetch API ด้วย Async/Await (รูปแบบที่ทันสมัย)
const usersApiUrl = 'https://jsonplaceholder.typicode.com/users';

async function fetchDataWithAsyncAwait() {
    console.log("--- เริ่ม Fetch ด้วย Async/Await ---");
    try {
        // ใช้ await เพื่อรอให้ fetch เสร็จสิ้น
        const response = await fetch(usersApiUrl);

        if (!response.ok) {
            // การตรวจสอบสถานะ
            throw new Error(`HTTP Error! Status: ${response.status}`);
        }

        // ใช้ await เพื่อรอการแปลงเป็น JSON
        const users = await response.json();
        
        console.log("รายชื่อผู้ใช้ที่ได้รับ (Async/Await):", users.map(u => u.name));
        // แสดงชื่อผู้ใช้คนแรกใน Console
        console.log("ชื่อผู้ใช้คนแรก:", users[0].name);

    } catch (error) {
        // try...catch ใช้จัดการข้อผิดพลาดทั้งหมด รวมถึง network error
        console.error("เกิดข้อผิดพลาดในการดึงข้อมูล (Async/Await):", error);
    }
}

// เรียกใช้ async function
fetchDataWithAsyncAwait();