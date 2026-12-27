// ฐานข้อมูลตารางเรียนภาค 2/2569 (0 = อาทิตย์, 1 = จันทร์, ..., 6 = เสาร์)
const scheduleData = {
  0: [], // อาทิตย์
  1: [
    {
      code: "CDM4215",
      name: "สื่อกับผู้มีชื่อเสียง",
      room: "SKB502",
      start: "11:30",
      end: "13:20",
    },
  ],
  2: [
    {
      code: "CDM2403",
      name: "การสื่อสารเพื่อจัดการความสัมพันธ์",
      room: "VPB301",
      start: "09:30",
      end: "11:20",
    },
    {
      code: "CDM2104",
      name: "จริยธรรมนิเทศศาสตร์และสื่อดิจิทัล",
      room: "VPB201",
      start: "11:30",
      end: "13:20",
    },
    {
      code: "CDM2204",
      name: "หลักการข่าวดิจิทัล",
      room: "SKB503",
      start: "13:30",
      end: "15:20",
    },
  ],
  3: [
    {
      code: "CDM2102",
      name: "ความคิดสร้างสรรค์และการเล่าเรื่อง",
      room: "BPB305",
      start: "09:30",
      end: "11:20",
    },
    {
      code: "CDM4213",
      name: "การสื่อสารในภาวะวิกฤติ",
      room: "SKB501",
      start: "11:30",
      end: "13:20",
    },
  ],
  4: [
    {
      code: "CDM2402",
      name: "นวัตกรรมการสื่อประชาสัมพันธ์",
      room: "SKB503",
      start: "11:30",
      end: "13:20",
    },
  ],
  5: [], // ศุกร์
  6: [], // เสาร์
};

const thaiDays = [
  "วันอาทิตย์",
  "วันจันทร์",
  "วันอังคาร",
  "วันพุธ",
  "วันพฤหัสบดี",
  "วันศุกร์",
  "วันเสาร์",
];

// แปลงเวลา "HH:MM" เป็นนาทีของวัน
function toMinutes(timeStr) {
  const [h, m] = timeStr.split(":").map(Number);
  return h * 60 + m;
}

// แปลงจำนวนนาทีที่เหลือเป็นข้อความอ่านง่าย
function formatRemaining(diffMins) {
  if (diffMins <= 0) return "น้อยกว่า 1 นาที";
  const hrs = Math.floor(diffMins / 60);
  const mins = diffMins % 60;
  if (hrs > 0 && mins > 0) return `อีก ${hrs} ชม. ${mins} น.`;
  if (hrs > 0) return `อีก ${hrs} ชม.`;
  return `อีก ${mins} นาที`;
}

// หาวันถัดไปที่มีเรียน (กรณีวันนี้ไม่มีเรียนหรือเรียนจบแล้ว)
function getNextStudyDay(currentDayIndex) {
  for (let i = 1; i <= 7; i++) {
    const nextDay = (currentDayIndex + i) % 7;
    if (scheduleData[nextDay] && scheduleData[nextDay].length > 0) {
      return {
        dayName: thaiDays[nextDay],
        classes: scheduleData[nextDay],
        isTomorrow: i === 1,
      };
    }
  }
  return null;
}

function updateWidget() {
  // --- โหมดทดสอบเวลา (เอาเครื่องหมาย // ออกเพื่อจำลองเวลา) ---
  // const now = new Date("2026-12-28T11:45:00");
  const now = new Date();

  const dayIndex = now.getDay();
  const currentMins = now.getHours() * 60 + now.getMinutes();
  const todayClasses = scheduleData[dayIndex] || [];

  const dayLabel = document.getElementById("dayLabel");
  const statusBadge = document.getElementById("statusBadge");
  const subjectTitle = document.getElementById("subjectTitle");
  const roomInfo = document.getElementById("roomInfo");
  const timeRange = document.getElementById("timeRange");
  const countdownText = document.getElementById("countdownText");

  // รีเซ็ตคลาสสี
  statusBadge.classList.remove("active");
  countdownText.classList.remove("urgent");

  // 1. ตรวจสอบว่า "กำลังเรียน" คาบไหนอยู่ไหม
  for (let i = 0; i < todayClasses.length; i++) {
    const cls = todayClasses[i];
    const startMins = toMinutes(cls.start);
    const endMins = toMinutes(cls.end);

    if (currentMins >= startMins && currentMins < endMins) {
      const minsLeft = endMins - currentMins;
      dayLabel.textContent = `${thaiDays[dayIndex]} • คาบที่ ${i + 1}/${todayClasses.length}`;
      statusBadge.textContent = "กำลังเรียน";
      statusBadge.classList.add("active");
      subjectTitle.textContent = `${cls.code} ${cls.name}`;
      roomInfo.textContent = `📍 ห้อง ${cls.room}`;
      timeRange.textContent = `🕒 ${cls.start} - ${cls.end}`;
      countdownText.textContent = `${formatRemaining(minsLeft)} หมดเวลา`;
      countdownText.classList.add("urgent");
      return;
    }
  }

  // 2. ถ้าไม่ได้กำลังเรียน เช็กว่ามี "คาบต่อไปของวันนี้" ไหม
  for (let i = 0; i < todayClasses.length; i++) {
    const cls = todayClasses[i];
    const startMins = toMinutes(cls.start);

    if (currentMins < startMins) {
      const minsUntil = startMins - currentMins;
      const isBreak = i > 0; // ถ้าเคยเรียนคาบก่อนหน้าไปแล้ว แปลว่ากำลังพักเบรก
      dayLabel.textContent = `${thaiDays[dayIndex]} • มี ${todayClasses.length} คาบ`;
      statusBadge.textContent = isBreak ? "พักเปลี่ยนคาบ" : "คาบต่อไป";
      subjectTitle.textContent = `${cls.code} ${cls.name}`;
      roomInfo.textContent = `📍 ห้อง ${cls.room}`;
      timeRange.textContent = `🕒 ${cls.start} - ${cls.end}`;
      countdownText.textContent = `${formatRemaining(minsUntil)} เริ่มเรียน`;
      return;
    }
  }

  // 3. กรณีวันหยุด หรือ เรียนจบครบทุกคาบของวันนี้แล้ว
  const nextStudy = getNextStudyDay(dayIndex);
  dayLabel.textContent = thaiDays[dayIndex];
  statusBadge.textContent =
    todayClasses.length > 0 ? "หมดคาบเรียนแล้ว" : "วันหยุดไม่มีเรียน";

  if (nextStudy) {
    const firstNextClass = nextStudy.classes[0];
    const prefix = nextStudy.isTomorrow ? "พรุ่งนี้" : nextStudy.dayName;
    subjectTitle.textContent = `${prefix}: ${firstNextClass.code} ${firstNextClass.name}`;
    roomInfo.textContent = `📍 ห้อง ${firstNextClass.room} (รวม ${nextStudy.classes.length} คาบ)`;
    timeRange.textContent = `🕒 เริ่ม ${firstNextClass.start} น.`;
    countdownText.textContent = "เตรียมตัวพักผ่อน";
  }
}

// รันทันที 1 ครั้ง และอัปเดตทุกๆ 5 วินาที
updateWidget();
setInterval(updateWidget, 5000);
