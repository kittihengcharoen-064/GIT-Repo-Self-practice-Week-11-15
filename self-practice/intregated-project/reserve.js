// File: index.js (สมมติชื่อไฟล์หลัก)

// === การนำเข้า (Imports) ===
import "../style/main.css"; // นำเข้าไฟล์ CSS หลักสำหรับจัดรูปแบบ
import { getCurretUser, initKeycloak, signOut } from "../config/keycloak"; // ฟังก์ชันที่เกี่ยวข้องกับการจัดการผู้ใช้ (เช่น Keycloak)
import {
  cancelDeclarationPlan,
  changeDeclarationPlan,
  declarePlan,
  getDeclaredPlan,
  getPlanInfo,
} from "../libs/features/declare-plan"; // ฟังก์ชัน API สำหรับการประกาศแผนการเรียน
import { planList } from "../libs/constants/study-plan-list"; // รายการแผนการเรียนที่เป็นค่าคงที่
import { Dialog } from "../components/dialog"; // Component สำหรับแสดงกล่องโต้ตอบ (Modal/Alert/Confirm)
import { validateRequiredFields } from "../libs/utils/validator"; // ฟังก์ชันช่วยเหลือสำหรับการตรวจสอบข้อมูลที่จำเป็น
import createCourseCard from "../components/course-card"; // Component สำหรับสร้าง Course Card (UI)
import { getReservationPeriods } from "../libs/features/reservation"; // ฟังก์ชัน API สำหรับดึงช่วงเวลาการจอง
import { element, text } from "../components/elements"; // ฟังก์ชันช่วยเหลือสำหรับการสร้าง HTML Element
import { formattedDate, formattedPeriodDate } from "../libs/utils/formatter"; // ฟังก์ชันช่วยเหลือสำหรับการจัดรูปแบบวันที่และเวลา
import ReservationStroe from "../libs/stores/reservation.store"; // Store สำหรับจัดการสถานะการจอง (State Management)
import StudyPlansStore from "../libs/stores/study-plans.store"; // Store สำหรับจัดการสถานะแผนการเรียน
import { getPlanCourses } from "../libs/features/study-plans"; // ฟังก์ชัน API สำหรับดึงรายวิชาตามแผน
import { clsx } from "../libs/utils/clsx"; // ฟังก์ชันช่วยเหลือสำหรับการจัดการ Class names (คล้าย classnames library)

// === การจัดการสถานะในหน่วยความจำ (State Management in Memory) ===

// Map ใช้สำหรับเก็บข้อมูลสถานะชั่วคราวในหน่วยความจำ (Global State/Collection)
const collection = new Map(); 

// สร้าง Instance ของ Stores เพื่อจัดการสถานะการจองและแผนการเรียน
const Reservations = new ReservationStroe();
const StudyPlans = new StudyPlansStore();

// === การอ้างอิง DOM Elements ===

const declarationStatus = document.getElementById("declaration-status"); // สถานะการประกาศ
const majorDropdownEl = document.getElementById("major"); // Dropdown เลือกแผนการเรียน
const declareBtn = document.getElementById("declare-btn"); // ปุ่ม "ประกาศ" แผน
const signOutBtn = document.getElementById("sign-out-btn"); // ปุ่ม "ลงชื่อออก"
const declareButtonSection = document.getElementById("declare-button-section"); // Section ที่มีปุ่มประกาศ/ยกเลิก/เปลี่ยน
const cancelDeclareBtn = document.getElementById("cancel-btn"); // ปุ่ม "ยกเลิก" การประกาศ
const changeDeclarationBtn = document.getElementById("change-btn"); // ปุ่ม "เปลี่ยน" แผน
const courseOfferingsEl = document.getElementById("courses"); // Element สำหรับแสดงรายวิชาที่เปิดสอน
const reservationsEl = document.getElementById("reservation-list"); // Element สำหรับแสดงรายวิชาที่จองแล้ว
const currentReservationMessageEl = document.getElementById(
  "current-reservation-message"
); // ข้อความสถานะการจองปัจจุบัน
const nextReservationMessageEl = document.getElementById(
  "next-reservation-message"
); // ข้อความสถานะการจองรอบถัดไป
const coreCoursesSectionEl = document.getElementById("core-courses-section"); // Section รายวิชาบังคับ
const coreCoursesListEl = document.getElementById("core-courses-list"); // รายการรายวิชาบังคับ
const courseEl = document.getElementById("course"); // หัวข้อรายวิชาบังคับ
const currentReservationPeriodsEl = document.getElementById(
  "current-reservation-period"
); // ช่วงเวลาการจองปัจจุบัน
const nextReservationPeriodsEl = document.getElementById(
  "next-reservation-period"
); // ช่วงเวลาการจองรอบถัดไป

// === ฟังก์ชันเริ่มต้น (Initialization) ===

// ฟังก์ชันหลักที่ทำงานแบบ Asynchronous เพื่อโหลดข้อมูลที่จำเป็นทั้งหมด
async function initialize() {
  await showReservationPeriods(); // โหลดและแสดงช่วงเวลาการจอง
  await showDeclarationStatus(); // โหลดและแสดงสถานะการประกาศแผนการเรียน
  await updateCourseOfferingsPlans(); // โหลดและแสดงรายวิชาที่เปิดสอน
  await updateCourseReservations(); // โหลดและแสดงรายวิชาที่จองแล้ว
  hideFallbackScreen(); // ซ่อนหน้าจอโหลด
}

// เริ่มต้น Keycloak (Authentication) เมื่อสำเร็จจะเรียก initialize() ต่อไป (Promise Chaining)
initKeycloak(showProfile).then(initialize);

// === Event Listeners (การผูกเหตุการณ์) ===

signOutBtn.addEventListener("click", () => signOut()); // เมื่อคลิกปุ่มลงชื่อออก
majorDropdownEl.addEventListener("change", handleSelectedChange); // เมื่อ Dropdown แผนการเรียนมีการเปลี่ยนแปลง
declareBtn.addEventListener("click", handleDeclarePlan); // เมื่อคลิกปุ่มประกาศแผน
cancelDeclareBtn.addEventListener("click", handleCancelDeclarationClick); // เมื่อคลิกปุ่มยกเลิกการประกาศ
changeDeclarationBtn.addEventListener("click", handleChangeDeclarationClick); // เมื่อคลิกปุ่มเปลี่ยนแผน

document.addEventListener("DOMContentLoaded", populateDropdownPlan); // เมื่อ DOM โหลดเสร็จ ให้เติมข้อมูล Dropdown
document.addEventListener("reservation:change", handleChangeReservation); // Custom Event: เมื่อมีการเปลี่ยนการจอง
document.addEventListener("reservation:reserve", handleReserveReservation); // Custom Event: เมื่อมีการจองใหม่
document.addEventListener(
  "reservation:reserve:response",
  handleReservationResponse
); // Custom Event: เมื่อได้รับ Response จากการจอง
document.addEventListener(
  "reservation:change:response",
  handleReservationResponse
); // Custom Event: เมื่อได้รับ Response จากการเปลี่ยนการจอง

// === Handlers สำหรับ Custom Events และ API Responses ===

// จัดการ Response จากการจอง/เปลี่ยนการจอง (หลังจากการทำงานใน Store)
async function handleReservationResponse(event) {
  let title = "Something went wrong";
  let message = "There is a problem. Please try again later.";

  const { status, data } = event.detail ?? {}; // ดึง status และ data จาก Custom Event

  switch (status) {
    case 201: // Created
    case 204: // No Content (Success)
      break;
    case 403: // Forbidden
      await showReservationPeriods(); // หากถูกห้าม อาจต้องโหลดช่วงเวลาการจองใหม่
    case 404: // Not Found
    case 409: // Conflict
      message = data?.message ?? message; // ใช้ข้อความ Error จาก API หรือใช้ข้อความ Default
      Dialog("alert", title, message).showModal(); // แสดงกล่องแจ้งเตือน Error
      break;
  }
}

// จัดการเมื่อมีการเปลี่ยนการจอง (Custom Event 'reservation:change')
async function handleChangeReservation(event) {
  const { id } = event.detail ?? {}; // ID ของรายวิชาที่ถูกเปลี่ยน
  const { username: studentId } = getCurretUser(); // รหัสนักศึกษาปัจจุบัน

  await Reservations.change(studentId, id); // เรียกฟังก์ชันเปลี่ยนการจองใน Store (ทำ API call)
  await updateCourseOfferingsPlans(); // อัปเดตรายการรายวิชาที่เปิดสอน (เพื่อปรับสถานะจองแล้ว)
  await updateCourseReservations(); // อัปเดตรายการรายวิชาที่จอง
}

// จัดการเมื่อมีการจองใหม่ (Custom Event 'reservation:reserve')
async function handleReserveReservation(event) {
  const { id } = event.detail ?? {}; // ID ของรายวิชาที่ถูกจอง
  const { username: studentId } = getCurretUser();

  await Reservations.reserve(studentId, id); // เรียกฟังก์ชันจองใน Store (ทำ API call)
  await updateCourseOfferingsPlans(); // อัปเดต UI
  await updateCourseReservations(); // อัปเดต UI
}

// === Handlers สำหรับการประกาศ/ยกเลิก/เปลี่ยนแผนการเรียน ===

// เมื่อคลิกปุ่ม 'ยกเลิก' (แสดง Dialog ยืนยันก่อน)
function handleCancelDeclarationClick() {
  const planData = collection.get("plan"); // ดึงข้อมูลแผนที่ประกาศปัจจุบัน

  const message = `คุณได้ประกาศ ${planData.planCode} - ${
    planData.nameEng
  } เป็นแผนของคุณเมื่อ ${formattedDate(
    new Date(planData.updatedAt)
  )}. คุณแน่ใจหรือไม่ว่าต้องการยกเลิกการประกาศนี้?`;

  // สร้าง Dialog แบบ Confirm
  const dialog = Dialog("confirm", "Cancel Declaration", message, {
    buttons: [
      {
        label: "Keep Declaration", // ปุ่มเก็บรักษา
        className: "ecors-button-keep btn",
      },
      {
        label: "Cancel Declaration", // ปุ่มยกเลิก (เมื่อคลิกจะเรียก cancelDeclaration)
        className: "ecors-button-cancel btn bg-black text-white",
        onClick: cancelDeclaration,
      },
    ],
  });

  dialog.showModal();
}

// ฟังก์ชันจริงที่เรียก API เพื่อยกเลิกการประกาศ
async function cancelDeclaration() {
  let title = "Something went wrong";
  let message = "There is a problem. Please try again later.";

  const { username: studentId } = getCurretUser();
  const { data, status } = await cancelDeclarationPlan(studentId); // เรียก API ยกเลิก

  switch (status) {
    case 200: // OK (สำเร็จ)
      title = "Cancellation Complete";
      message = "Declaration cancelled.";
      break;
    case 403:
    case 404:
    case 409:
      message = data?.message ?? message; // ใช้ข้อความ Error จาก API
      break;
  }

  updateDeclarationStatus(data, false); // อัปเดต UI สถานะการประกาศ
  Dialog("alert", title, message).showModal(); // แสดง Dialog ผลลัพธ์
}

// เมื่อคลิกปุ่ม 'เปลี่ยนแผน'
async function handleChangeDeclarationClick() {
  let title = "Something went wrong";
  let message = "There is a problem. Please try again later.";

  const { username: studentId } = getCurretUser();
  // เรียก API เปลี่ยนแผน โดยใช้ค่าที่เลือกใน Dropdown
  const { data, status } = await changeDeclarationPlan(
    studentId,
    Number(majorDropdownEl.value)
  ); 

  switch (status) {
    case 200: // OK (สำเร็จ)
      title = "Change Declaration";
      message = "Declaration updated.";
      break;
    case 403:
    case 404:
    case 409:
      message = data?.message ?? message;
      break;
  }

  updateDeclarationStatus(data); // อัปเดต UI สถานะการประกาศ
  await updateCourseOfferingsPlans(); // อาจมีผลต่อรายวิชาที่เปิดสอน

  Dialog("alert", title, message).showModal(); // แสดง Dialog ผลลัพธ์
}

// เติมข้อมูลแผนการเรียนลงใน Dropdown
function populateDropdownPlan() {
  const createOptionElement = (plan) => {
    const { id, planCode, nameEng } = plan ?? {};
    // สร้าง <option> element พร้อมข้อมูลแผน
    const option = element(
      "option",
      { value: id, className: "ecors-plan-row" },
      [
        text(planCode, { className: "ecors-plan-code" }, "span"),
        " - ",
        text(nameEng, { className: "ecors-plan-name" }, "span"),
      ]
    );
    return option;
  };

  const options = planList.map(createOptionElement); // สร้าง options จากรายการคงที่
  majorDropdownEl.append(...options); // เพิ่ม options เข้าไปใน Dropdown
}

// แสดงชื่อผู้ใช้
function showProfile({ name = "" }) {
  document.getElementById("username").textContent = name;
}

// อัปเดต UI สถานะการประกาศแผนการเรียน
function updateDeclarationStatus(data, revalidate = true) {
  const { planId, updatedAt, status } = data ?? {}; // ดึงข้อมูลสถานะ

  // ตรวจสอบว่าข้อมูลที่จำเป็นขาดหายไปหรือไม่
  const missingRequired = !validateRequiredFields(
    { planId, updatedAt, status },
    ["planId", "updatedAt", "status"]
  );

  // ถ้าข้อมูลขาดหายและต้องทำการตรวจสอบซ้ำ ให้เรียกแสดงสถานะอีกครั้ง
  if (missingRequired && revalidate) showDeclarationStatus();

  const plan = getPlanInfo(planId); // ดึงรายละเอียดแผนการเรียนจาก planId

  collection.set("plan", { ...plan, updatedAt }); // เก็บข้อมูลแผนปัจจุบันไว้ใน collection

  const isDeclared = status === "DECLARED";
  // แสดงข้อความสถานะการประกาศ
  declarationStatus.textContent =
    plan && updatedAt
      ? `${isDeclared ? "Declared" : "Cancelled"} ${plan.planCode} - ${
          plan.nameEng
        } on ${formattedDate(new Date(updatedAt))}`
      : "Not Declared"; // หากไม่มีข้อมูลก็แสดงว่า "Not Declared"

  declareButtonSection.dataset.status = status ?? "NOT-DECLARED"; // อัปเดต data-status เพื่อควบคุม UI
  changeDeclarationBtn.disabled = true; // ปิดการใช้งานปุ่ม 'เปลี่ยน' โดย Default

  majorDropdownEl.value = status === "DECLARED" ? planId : ""; // กำหนดค่า Dropdown ตามแผนที่ประกาศ
  majorDropdownEl.dispatchEvent(new Event("change", { bubbles: true })); // Trigger Event 'change' เพื่อให้ handleSelectedChange ทำงาน
}

// ดึงสถานะการประกาศแผนการเรียนจาก API
async function showDeclarationStatus() {
  const profile = getCurretUser();
  const { data, status } = await getDeclaredPlan(profile.username); // เรียก API ดึงสถานะ

  switch (status) {
    case 200:
      updateDeclarationStatus(data); // หากสำเร็จ อัปเดต UI
      break;
    case status >= 500: // Server Error
      Dialog(
        "alert",
        "Something went wrong",
        "There is a problem. Please try again later."
      ).showModal();
      break;
  }
}

// เมื่อคลิกปุ่ม 'ประกาศแผน'
async function handleDeclarePlan() {
  let title = "Something went wrong";
  let message = "There is a problem. Please try again later.";

  const profile = getCurretUser();
  // เรียก API ประกาศแผน
  const { data, status } = await declarePlan(
    profile.username,
    Number(majorDropdownEl.value)
  );

  switch (status) {
    case 403:
      message = data?.message ?? message;
      break;
    case 409:
      message = "You may have declared study plan already. Please check again."; // ข้อความ Error สำหรับ Conflict
      break;
  }

  if (status !== 201) { // หากไม่สำเร็จ (ไม่ใช่ 201 Created)
    Dialog("alert", title, message).showModal();
  }

  updateDeclarationStatus(data); // อัปเดต UI สถานะการประกาศ
  await updateCourseOfferingsPlans(); // อัปเดต UI รายวิชาที่เปิดสอน
}

// เมื่อค่า Dropdown มีการเปลี่ยนแปลง
async function handleSelectedChange(e) {
  const planData = collection.get("plan"); // แผนที่ถูกประกาศปัจจุบัน
  const major = Number(e.currentTarget.value); // แผนที่ถูกเลือกใหม่

  // เปิด/ปิดการใช้งานปุ่ม 'ประกาศ' (ต้องมีแผนที่ถูกเลือก)
  declareBtn.disabled = !!!major; 
  // เปิด/ปิดการใช้งานปุ่ม 'เปลี่ยน' (ต้องมีการเลือก และแผนที่เลือกต้องไม่ซ้ำกับที่ประกาศแล้ว)
  changeDeclarationBtn.disabled = !!!major || major === planData?.id; 

  await updateCoreCourses(major); // อัปเดตรายวิชาบังคับตามแผนที่เลือก
}

// อัปเดตรายการรายวิชาที่เปิดสอน (Course Offerings)
async function updateCourseOfferingsPlans() {
  const { username: studentId } = getCurretUser();

  const offeringsPlans = await StudyPlans.getOfferingsCourses(); // ดึงรายวิชาที่เปิดสอนจาก Store
  const reservations = await Reservations.get(studentId); // ดึงข้อมูลการจองปัจจุบัน

  const planData = collection.get("plan");
  const reservationPeriods = collection.get("reservation-periods");
  const reservationStatus = getReservationStatus(); // สถานะการจอง (open/close)

  // ข้อมูลหน่วยกิต
  const cumulativeCreditLimit =
    reservationPeriods?.currentPeriod?.cumulativeCreditLimit ?? 0;
  const reservedCredits = reservations?.reservedCredits ?? 0;

  const reservedCourseIds = reservations.reservedCourses.map(
    (course) => course.courseId
  );

  const courses = offeringsPlans.courseOfferings.map((plan) => {
    // ตรวจสอบเงื่อนไขต่างๆ สำหรับการแสดงผล Card
    const isReserved = reservedCourseIds.some((id) => id === plan.courseId);
    const isCreditsExcced =
      reservedCredits + plan.courseCredits > cumulativeCreditLimit; // หน่วยกิตจะเกินลิมิตหรือไม่หากจองเพิ่ม
    const isCumulativeCreditsLimit = reservedCredits >= cumulativeCreditLimit; // ถึงลิมิตแล้วหรือไม่

    // สร้าง Course Card Component
    return createCourseCard(
      plan,
      planData?.id,
      reservationStatus !== "close", // เปิดให้จองหรือไม่
      isReserved, // จองแล้วหรือไม่
      isCumulativeCreditsLimit, // ถึงลิมิตหน่วยกิตแล้วหรือไม่
      isCreditsExcced // หน่วยกิตจะเกินลิมิตหรือไม่
    );
  });

  courseOfferingsEl.replaceChildren(...courses); // แทนที่รายการ Course Card ทั้งหมดใน UI
}

// อัปเดตรายการรายวิชาที่จองแล้ว (Reservations List)
async function updateCourseReservations() {
  const { username: studentId } = getCurretUser();

  const reservations = await Reservations.get(studentId); // ดึงข้อมูลการจอง

  const reservationPeriods = collection.get("reservation-periods");
  const current = reservationPeriods?.currentPeriod;

  // สร้าง Text Element สำหรับรายวิชาที่จองแล้ว
  const reservationsPlans = reservations.reservedCourses.map((course) =>
    text(
      `${course.courseCode} ${course.courseTitle} (${course.courseCredits} credits)`,
      { className: "" }
    )
  );

  // ข้อมูลหน่วยกิตที่จอง
  const cumulativeCreditLimit = current?.cumulativeCreditLimit ?? 0;
  const reservedCredits = reservations?.reservedCredits ?? 0;

  const totalCredits = cumulativeCreditLimit
    ? `${reservedCredits} / ${cumulativeCreditLimit}`
    : reservedCredits;

  // ข้อความแสดงรวมหน่วยกิตที่จอง
  const reservationMessage = text(
    reservedCredits > 0
      ? `Total Credits Reserved: ${totalCredits}`
      : "No reserved courses for the coming semester.",
    {
      dataset: {
        cy: "reservation-message",
      },
      className: clsx(reservedCredits < 0 && "opacity-50", "mt-2"),
    }
  );

  // รายการที่จะนำไปแสดงใน UI (รายวิชา + ข้อความรวมหน่วยกิต)
  const reservationItems =
    reservations.reservedCourses.length > 0
      ? [...reservationsPlans, reservationMessage]
      : [reservationMessage];

  reservationsEl.replaceChildren(...reservationItems); // แทนที่รายการการจองใน UI
}

// แสดงช่วงเวลาการจอง (และกำหนดสถานะการเปิด/ปิดการจอง)
async function showReservationPeriods() {
  const reservationPeriods = await getReservationPeriods(false); // ดึงช่วงเวลาการจองจาก API
  const { data, status } = reservationPeriods ?? {};

  if (status === 200 && data) {
    collection.set("reservation-periods", data); // เก็บข้อมูลช่วงเวลาไว้ใน collection
  }

  const current = data?.currentPeriod; // ช่วงเวลาปัจจุบัน
  const next = data?.nextPeriod; // ช่วงเวลาถัดไป

  declareButtonSection.hidden = true; // ซ่อนปุ่มโดย Default
  majorDropdownEl.disabled = true; // ปิด Dropdown โดย Default

  currentReservationMessageEl.textContent = "Reservation is closed"; // ข้อความเริ่มต้น
  showCurrentReservationPeriods("");

  if (current) {
    const start = new Date(current.startDateTime); // แปลง String เป็น Date Object
    const end = new Date(current.endDateTime);

    if (getReservationStatus(data) === "open") { // หากสถานะการจองเปิดอยู่
      currentReservationMessageEl.textContent = "Reservation is open";

      declareButtonSection.hidden = false; // แสดงปุ่มการประกาศแผน
      majorDropdownEl.disabled = false; // เปิดใช้งาน Dropdown

      const reservationMessage = `Period: ${formattedPeriodDate(start, end)}`;
      showCurrentReservationPeriods(reservationMessage);
    }
  }
  
  // อัปเดต UI รายวิชาและรายการจองหลังจากทราบสถานะการจองแล้ว
  await updateCourseOfferingsPlans(); 
  await updateCourseReservations()
  
  if (next) {
    nextReservationMessageEl.textContent = "Next reservation period";
    
    const start = new Date(next.startDateTime);
    const end = new Date(next.endDateTime);
    const reservationMessage = `Period: ${formattedPeriodDate(start, end)}`;
    
    showNextReservationPeriods(reservationMessage); // แสดงช่วงเวลาถัดไป
    return;
  }
  
  nextReservationMessageEl.textContent =
  "There are no upcomming active reservation period.";

}

// ตรวจสอบสถานะการจอง (เปิด/ปิด) โดยอิงตามเวลาปัจจุบัน
function getReservationStatus(
  reservationPeriods = collection.get("reservation-periods") // ดึงจาก collection หากไม่ได้รับ
) {
  const current = reservationPeriods?.currentPeriod;

  if (current) {
    const start = new Date(current.startDateTime);
    const end = new Date(current.endDateTime);

    // ตรวจสอบว่าเวลาปัจจุบันอยู่ระหว่างเวลาเริ่มต้นและเวลาสิ้นสุดหรือไม่
    if (Date.now() > start.getTime() && Date.now() < end.getTime()) {
      return "open";
    }
  }

  return "close";
}

// อัปเดตข้อความช่วงเวลาการจองปัจจุบัน
function showCurrentReservationPeriods(message) {
  currentReservationPeriodsEl.textContent = message;
}

// อัปเดตข้อความช่วงเวลาการจองถัดไป
function showNextReservationPeriods(message) {
  nextReservationPeriodsEl.textContent = message;
}

// อัปเดตรายวิชาบังคับ (Core Courses)
async function updateCoreCourses(planId = collection.get("plan").id) {
  let coreCourses = collection.get("core-courses"); // ดึงจาก collection ก่อน

  const planData = getPlanInfo(planId);

  if (!coreCourses) {
    const response = await getPlanCourses(); // หากยังไม่มี ให้ดึงจาก API
    if (response.status === 200) {
      coreCourses = response.data;
      collection.set("core-courses", coreCourses); // เก็บไว้ใน collection
    }
  }

  const planCourse = getCoreCourses(coreCourses); // ค้นหารายวิชาบังคับสำหรับแผนที่เลือก

  coreCoursesSectionEl.hidden = true; // ซ่อน section โดย Default

  if (planCourse?.planId) { // หากพบรายวิชาบังคับ
    // สร้าง Text Element สำหรับแต่ละรายวิชา
    const courses = planCourse.courses.map((course) =>
      text(`${course.code} ${course.title}`, { dataset: { cy: "core-course" } })
    );

    coreCoursesSectionEl.hidden = false; // แสดง section รายวิชาบังคับ
    coreCoursesListEl.replaceChildren(...courses); // แทนที่รายการรายวิชา
    courseEl.textContent = `Core Courses for  ${planData?.nameEng}`; // อัปเดตหัวข้อ
  }

  // ฟังก์ชันช่วยเหลือในการค้นหารายวิชาบังคับจากแผนทั้งหมด
  function getCoreCourses(plans) {
    const plan = plans.find((plan) => plan.planId === planId);
    return plan;
  }
}

// ซ่อนหน้าจอ Fallback/Loading
function hideFallbackScreen() {
  // document.getElementById("fallback").remove()
  document.querySelector("main").hidden = false;
}