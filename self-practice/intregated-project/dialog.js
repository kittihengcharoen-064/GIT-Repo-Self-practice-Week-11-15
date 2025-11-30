import { clsx } from "../libs/utils/clsx"; 
import { element } from "./elements"; 

// อ้างอิงถึง Element Wrapper ที่ใช้สำหรับแสดง Dialog (ต้องมีใน HTML)
const wrapper = document.getElementById("dialog-wrapper");

/**
 * ฟังก์ชันสำหรับสร้างและแสดง Dialog
 * @param {"alert" | "confirm" | "error"} type ชนิดของ Dialog (กำหนดการแสดงผลและปุ่ม Default)
 * @param {string} title หัวข้อของ Dialog
 * @param {string} message ข้อความหลักของ Dialog
 * @param {{buttons: ({label: string; className?: string; onClick?: () => void})[]}} opts อ็อบเจกต์การตั้งค่า (รวมถึงอาร์เรย์ของปุ่ม)
 * @returns {HTMLDialogElement} คืนค่า Element <dialog> ที่สร้างขึ้น
 */
function Dialog(
  type,
  title,
  message,
  opts = {
    buttons: [{}],
  }
) {
  // 1. สร้าง Element <dialog> หลัก
  const dialog = document.createElement("dialog");
  // กำหนด property พิเศษ 'closedBy' เพื่อระบุเหตุผลการปิด (สำหรับ Error อาจไม่ให้ปิดง่ายๆ)
  dialog.closedBy = type === "error" ? "none" : "closerequest"; 
  dialog.classList.add("ecors-dialog"); // เพิ่ม Class พื้นฐาน

  // 2. ส่วนหัว (Header)
  const dialogHeader = document.createElement("div");
  dialogHeader.classList.add("dialog-header");
  // ใช้ฟังก์ชัน text (ที่กำหนดไว้ด้านล่าง) เพื่อสร้าง Element ข้อความหัวข้อ
  dialogHeader.append(text(title, "font-semibold")); 

  // 3. ส่วนเนื้อหา (Content)
  const dialogContent = document.createElement("div");
  dialogContent.classList.add("dialog-content");
  // ใช้ฟังก์ชัน text เพื่อสร้าง Element ข้อความหลัก
  dialogContent.append(text(message, "ecors-dialog-message text-sm")); 

  // 4. ส่วนท้าย (Footer) สำหรับปุ่ม
  const dialogFooter = document.createElement("div");
  dialogFooter.classList.add("dialog-footer");

  // 5. Logic สำหรับ Dialog ชนิด "alert" (กำหนดปุ่ม Default คือ "OK")
  if (type === "alert") {
    opts.buttons = [
      {
        label: "OK",
        className: clsx(
          "ecors-button-dialog",
          "btn px-7 bg-slate-900 text-white" // ใช้ clsx เพื่อรวม Class
        ),
        // สำหรับ Alert ไม่จำเป็นต้องมี onClick เพราะแค่ปิด Dialog
      },
    ];
  }

  // 6. สร้าง Dialog Card (คอนเทนเนอร์หลักสำหรับ Header และ Content)
  const dialogCard = document.createElement("div");
  dialogCard.classList.add("dialog-card");
  dialogCard.append(dialogHeader, dialogContent);

  // 7. หากมีปุ่ม (สำหรับ Confirm หรือ Alert ที่มีปุ่ม Default แล้ว)
  if (opts.buttons.length > 0) {
    // สร้างส่วนปุ่มทั้งหมดและผูก Event Listener (ดูฟังก์ชัน createButtonSection)
    dialogFooter.append(...createButtonSection(opts.buttons, dialog));
    dialogCard.append(dialogFooter);
  }

  // 8. สร้าง Overlay (ใช้สำหรับจัดตำแหน่งและอาจใช้สำหรับ Click-outside effect)
  const dialogOverlay = document.createElement("div");
  dialogOverlay.classList.add("dialog-overlay");
  dialogOverlay.append(dialogCard);

  // 9. เพิ่ม Overlay เข้าไปใน <dialog>
  dialog.append(dialogOverlay);
  
  // 10. แทนที่เนื้อหาเดิมใน Wrapper ด้วย Dialog ใหม่ (ทำให้มี Dialog ได้ทีละอัน)
  wrapper.replaceChildren(dialog); 

  return dialog; // คืนค่า Dialog Object เพื่อให้สามารถเรียกใช้ .showModal() หรือ .close() ได้
}

/**
 * ฟังก์ชันสร้าง Button Element และผูก Event Listener
 * @param {({label: string; onClick?: () => void} & HTMLButtonElement)[]} buttons อาร์เรย์ของอ็อบเจกต์ปุ่ม
 * @param {HTMLDialogElement} dialog Element <dialog> ที่เกี่ยวข้อง
 * @returns {HTMLButtonElement[]} คืนค่าอาร์เรย์ของ Button Element
 */
function createButtonSection(buttons, dialog) {
  return buttons.map((btn) => {
    // Destructuring อ็อบเจกต์ปุ่ม (แยก className, label, onClick ออกจาก props อื่นๆ)
    const { className, label, onClick, ...opts } = btn; 

    // สร้าง <button> element
    const button = element("button", {
      className,
      textContent: label,
      ...opts, // ใส่ attributes อื่นๆ ที่เหลือ (เช่น id, data-*)
    });

    // ผูก Event Listener เมื่อคลิก
    button.addEventListener("click", () => {
      dialog.requestClose(); // 1. สั่งปิด Dialog ก่อน
      onClick?.(); // 2. ถ้ามีฟังก์ชัน onClick ให้เรียกใช้ (Optional Chaining)
    });

    return button;
  });
}

/**
 * ฟังก์ชันช่วยเหลือ: สร้าง Element ข้อความ <p>
 * @param {string} message ข้อความที่ต้องการแสดง
 * @param {string} className Class names ที่ต้องการผูก
 * @returns {HTMLParagraphElement} คืนค่า Element <p>
 */
function text(message, className) {
  const p = element("p", {
    textContent: message,
    className,
  });
  return p;
}

// Export ฟังก์ชัน Dialog เพื่อให้ไฟล์อื่นสามารถนำไปใช้งานได้
export { Dialog };