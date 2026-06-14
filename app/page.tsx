"use client";

import { useEffect, useMemo, useState } from "react";
import topicData from "../data/topics.json";
import lessonContent from "../data/lessonContent";
import { testBank, type TestSection } from "../data/testData";

// Telegram Bot Configuration
const TELEGRAM_BOT_TOKEN = "8676061426:AAGgDM9F4GidgOJYB-nt0MI0YxjLQ_-J_sI";
const TEACHER_TELEGRAM_CHAT_ID = "6018057426";

// ========================
// TYPE DEFINITIONS
// ========================
type Language = "en" | "ru" | "uz";
type GradeId = 1 | 2;

type StudentData = {
  fullName: string;
  groupName: string;
  faculty: string;
};

type Topic = {
  id: string;
  name: Record<Language, string>;
  description: Record<Language, string>;
  image: string;
  youtube: string;
};

type Subject = {
  id: string;
  name: Record<Language, string>;
  topics: Topic[];
};

type Grade = {
  id: GradeId;
  title: Record<Language, string>;
  description: Record<Language, string>;
  status: Record<Language, string>;
  subjects: Subject[];
};

type LessonSection = {
  heading: Record<Language, string>;
  body: Record<Language, string>;
  image: string;
};

type TopicLesson = {
  topicId: string;
  topicName: string;
  summary: Record<Language, string>;
  sections: LessonSection[];
};

// Timer settings
const TEST_TIME_MINUTES = 45;
const TEST_TIME_SECONDS = TEST_TIME_MINUTES * 60;

// Topic display names for Telegram
const topicDisplayNames: Record<TestSection, Record<Language, string>> = {
  Osteology: {
    en: "🦴 Osteology (Bones)",
    ru: "🦴 Остеология (Кости)",
    uz: "🦴 Osteologiya (Suyaklar)"
  },
  Arthrosyndesmology: {
    en: "🔗 Arthrosyndesmology (Joints)",
    ru: "🔗 Артросиндесмология (Суставы)",
    uz: "🔗 Artrosindesmologiya (Bo'g'imlar)"
  },
  Myology: {
    en: "💪 Myology (Muscles)",
    ru: "💪 Миология (Мышцы)",
    uz: "💪 Miyologiya (Mushaklar)"
  },
  Splanchnology: {
    en: "🧠 Splanchnology (Organs)",
    ru: "🧠 Спланхнология (Органы)",
    uz: "🧠 Splanxnologiya (Organlar)"
  },
  Angiology: {
    en: "❤️ Angiology (Vessels)",
    ru: "❤️ Ангиология (Сосуды)",
    uz: "❤️ Angiologiya (Tomirlar)"
  }
};

// ========================
// TELEGRAM FUNCTIONS
// ========================
async function sendToTelegram(studentData: StudentData, section: TestSection, score: number, total: number, language: Language, timeExpired: boolean = false) {
  const percentage = Math.round((score / total) * 100);
  const date = new Date().toLocaleString(language === "ru" ? "ru-RU" : language === "uz" ? "uz-UZ" : "en-US");
  const topicName = topicDisplayNames[section][language];
  const passed = percentage >= 70;
  
  const teleTranslations = {
    en: {
      title: timeExpired ? "⏰ *TEST TIME EXPIRED!* ⏰" : "📊 *NEW TEST RESULT* 📊",
      student: "👨‍🎓 *Student:*",
      group: "👥 *Group:*",
      faculty: "🏛️ *Faculty:*",
      topic: "📚 *Topic:*",
      date: "📅 *Date:*",
      separator: "━━━━━━━━━━━━━━━━━",
      score: "✅ *Score:*",
      percentage: "📈 *Percentage:*",
      status: "🎯 *Status:*",
      passed: "🎉 PASSED ✅",
      failed: "❌ FAILED ❌",
      timeExpiredMsg: "⏰ Student ran out of time! Test auto-submitted.",
      correctAnswers: "✓ Correct answers",
      wrongAnswers: "✗ Wrong answers",
      needsImprovement: "📖 Needs more study on:"
    },
    ru: {
      title: timeExpired ? "⏰ *ВРЕМЯ ТЕСТА ИСТЕКЛО!* ⏰" : "📊 *НОВЫЙ РЕЗУЛЬТАТ ТЕСТА* 📊",
      student: "👨‍🎓 *Студент:*",
      group: "👥 *Группа:*",
      faculty: "🏛️ *Факультет:*",
      topic: "📚 *Тема:*",
      date: "📅 *Дата:*",
      separator: "━━━━━━━━━━━━━━━━━",
      score: "✅ *Результат:*",
      percentage: "📈 *Процент:*",
      status: "🎯 *Статус:*",
      passed: "🎉 СДАЛ ✅",
      failed: "❌ НЕ СДАЛ ❌",
      timeExpiredMsg: "⏰ У студента закончилось время! Тест автоматически отправлен.",
      correctAnswers: "✓ Правильных ответов",
      wrongAnswers: "✗ Неправильных ответов",
      needsImprovement: "📖 Нужно повторить:"
    },
    uz: {
      title: timeExpired ? "⏰ *TEST VAQTI TUGADI!* ⏰" : "📊 *YANGI TEST NATIJASI* 📊",
      student: "👨‍🎓 *Talaba:*",
      group: "👥 *Guruh:*",
      faculty: "🏛️ *Fakultet:*",
      topic: "📚 *Mavzu:*",
      date: "📅 *Sana:*",
      separator: "━━━━━━━━━━━━━━━━━",
      score: "✅ *Natija:*",
      percentage: "📈 *Foiz:*",
      status: "🎯 *Holat:*",
      passed: "🎉 O'TDİ ✅",
      failed: "❌ O'tmadi ❌",
      timeExpiredMsg: "⏰ Talabaning vaqti tugadi! Test avtomatik yuborildi.",
      correctAnswers: "✓ To'g'ri javoblar",
      wrongAnswers: "✗ Noto'g'ri javoblar",
      needsImprovement: "📖 Qayta o'rganish kerak:"
    }
  };
  
  const t = teleTranslations[language];
  const wrongCount = total - score;
  const studyMessage = !passed ? `\n${t.needsImprovement} ${topicName}` : "";
  const timeMsg = timeExpired ? `\n⏰ ${t.timeExpiredMsg}` : "";
  
  const message = `
${t.title}

${t.student} ${studentData.fullName}
${t.group} ${studentData.groupName}
${t.faculty} ${studentData.faculty}
${t.topic} ${topicName}
${t.date} ${date}
${timeMsg}
${t.separator}
${t.score} ${score}/${total} (${t.correctAnswers}: ${score} | ${t.wrongAnswers}: ${wrongCount})
${t.percentage} ${percentage}%
${t.status} ${passed ? t.passed : t.failed}
${t.separator}
${passed ? "🎉 Good job! Keep it up!" : "📚 Need more practice. Review the material and try again!"}
${studyMessage}
  `;

  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TEACHER_TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: "Markdown",
      }),
    });
  } catch (error) {
    console.error("Failed to send to Telegram:", error);
  }
}

async function sendCheatingAlert(studentData: StudentData, violation: string, language: Language, section: TestSection) {
  const date = new Date().toLocaleString(language === "ru" ? "ru-RU" : language === "uz" ? "uz-UZ" : "en-US");
  const topicName = topicDisplayNames[section][language];
  
  const alertTranslations = {
    en: {
      title: "⚠️ *CHEATING ATTEMPT DETECTED!* ⚠️",
      student: "👨‍🎓 *Student:*",
      group: "👥 *Group:*",
      faculty: "🏛️ *Faculty:*",
      topic: "📚 *Topic:*",
      violation: "🚫 *Violation:*",
      time: "⏰ *Time:*",
      reset: "❗ Test has been reset due to security violation."
    },
    ru: {
      title: "⚠️ *ОБНАРУЖЕНА ПОПЫТКА МОШЕННИЧЕСТВА!* ⚠️",
      student: "👨‍🎓 *Студент:*",
      group: "👥 *Группа:*",
      faculty: "🏛️ *Факультет:*",
      topic: "📚 *Тема:*",
      violation: "🚫 *Нарушение:*",
      time: "⏰ *Время:*",
      reset: "❗ Тест был сброшен из-за нарушения безопасности."
    },
    uz: {
      title: "⚠️ *ALDASH URUNISHI ANIQLANDI!* ⚠️",
      student: "👨‍🎓 *Talaba:*",
      group: "👥 *Guruh:*",
      faculty: "🏛️ *Fakultet:*",
      topic: "📚 *Mavzu:*",
      violation: "🚫 *Qoidabuzarlik:*",
      time: "⏰ *Vaqt:*",
      reset: "❗ Xavfsizlik buzilishi sababli test qayta tiklandi."
    }
  };
  
  const t = alertTranslations[language];
  
  const violationTranslations: Record<Language, Record<string, string>> = {
    en: {
      "Tab switching detected": "Tab switching detected",
      "Window lost focus": "Window lost focus",
      "Developer tools (F12) opened": "Developer tools (F12) opened",
      "Screenshot (PrintScreen) attempted": "Screenshot (PrintScreen) attempted"
    },
    ru: {
      "Tab switching detected": "Переключение вкладок",
      "Window lost focus": "Окно потеряло фокус",
      "Developer tools (F12) opened": "Открыты инструменты разработчика (F12)",
      "Screenshot (PrintScreen) attempted": "Попытка скриншота (PrintScreen)"
    },
    uz: {
      "Tab switching detected": "Yorliq almashtirish",
      "Window lost focus": "Oyna fokusini yo'qotdi",
      "Developer tools (F12) opened": "Ishlab chiquvchi vositalari (F12) ochildi",
      "Screenshot (PrintScreen) attempted": "Screenshot (PrintScreen) urinishi"
    }
  };
  
  const translatedViolation = violationTranslations[language][violation] || violation;
  
  const message = `
${t.title}

${t.student} ${studentData.fullName}
${t.group} ${studentData.groupName}
${t.faculty} ${studentData.faculty}
${t.topic} ${topicName}
${t.violation} ${translatedViolation}
${t.time} ${date}

${t.reset}
  `;

  try {
    await fetch(`https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        chat_id: TEACHER_TELEGRAM_CHAT_ID,
        text: message,
        parse_mode: "Markdown",
      }),
    });
  } catch (error) {
    console.error("Failed to send cheating alert:", error);
  }
}

// ========================
// UI COMPONENTS
// ========================
function Toast({ message, type, onClose }: { message: string; type: "warning" | "success" | "error" | "info"; onClose: () => void }) {
  useEffect(() => {
    const timer = setTimeout(onClose, 3500);
    return () => clearTimeout(timer);
  }, [onClose]);

  const config = {
    warning: { bg: "bg-amber-50", border: "border-l-amber-500", icon: "⚠️", text: "text-amber-800" },
    success: { bg: "bg-emerald-50", border: "border-l-emerald-500", icon: "✅", text: "text-emerald-800" },
    error: { bg: "bg-red-50", border: "border-l-red-500", icon: "❌", text: "text-red-800" },
    info: { bg: "bg-blue-50", border: "border-l-blue-500", icon: "ℹ️", text: "text-blue-800" }
  };

  const { bg, border, icon, text } = config[type];

  return (
    <div className={`fixed top-24 left-1/2 -translate-x-1/2 z-50 max-w-md w-full mx-4 animate-in slide-in-from-top-5 duration-300`}>
      <div className={`${bg} ${border} border-l-4 rounded-xl shadow-2xl p-4 backdrop-blur-sm`}>
        <div className="flex items-center gap-3">
          <span className="text-2xl">{icon}</span>
          <p className={`${text} font-medium flex-1`}>{message}</p>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-600 transition text-xl leading-none">×</button>
        </div>
      </div>
    </div>
  );
}

function WarningModal({ message, onClose }: { message: string; onClose: () => void }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white rounded-2xl p-6 max-w-md w-full mx-4 shadow-2xl animate-in zoom-in-95 duration-200">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-full bg-amber-100 flex items-center justify-center">
            <span className="text-2xl">⚠️</span>
          </div>
          <h3 className="text-xl font-bold text-amber-800">Warning</h3>
        </div>
        <p className="text-gray-700 mb-6">{message}</p>
        <button 
          onClick={onClose} 
          className="w-full bg-amber-500 text-white py-2 rounded-xl hover:bg-amber-600 transition font-semibold"
        >
          OK
        </button>
      </div>
    </div>
  );
}

const TEACHER_PASSWORD = "CAMU2026";
const grades = topicData as unknown as Record<GradeId, Grade>;

const translations = {
  en: {
    title: "Anatomy Academy",
    chooseLanguage: "Choose language",
    completedTopics: "Completed topics",
    developersButton: "Developer info",
    developedBy: "Developed by CAMU students",
    developerInfo: "Anatomy learning platform.",
    progress: "Progress",
    back: "Back",
    study: "Start learning",
    watchVideo: "YouTube lesson",
    markCompleted: "Mark completed",
    completed: "Completed",
    notCompleted: "Not completed",
    teacherPassword: "Teacher password",
    unlockTest: "Unlock Test",
    accessDenied: "Access denied",
    allTopics: "topics",
    selectTopic: "Choose a topic to study.",
    gradeInfo: "Select grade",
    developersTitle: "Developers",
    developersList: "CAMU students",
    secondGradeInfo: "2nd Year Course",
    returnHome: "Home",
    teacherOnly: "Teacher only",
    lesson: "Lesson",
    summary: "Summary",
    staticLessonInfo: "Static lesson content loaded instantly.",
    studyGuide: "Study guide",
    studyGuideInfo: "This lesson uses static topic content for the selected language.",
    noLessonContent: "No static lesson content available for this topic.",
    semester1: "Semester 1",
    semester2: "Semester 2",
    osteology: "Osteology",
    arthrosyndesmology: "Arthrosyndesmology",
    myology: "Myology",
    splanchnology: "Splanchnology",
    angiology: "Angiology",
    questions: "questions",
    exitTest: "Exit Test",
    testCompleted: "Test Completed",
    yourScore: "Your score",
    previous: "Previous",
    next: "Next",
    submit: "Submit",
    selectTest: "Select Test Section",
    studentInfo: "Student Information",
    fullName: "Full Name",
    groupName: "Group Name",
    faculty: "Faculty",
    startTest: "Start Test",
    pleaseFillAll: "Please fill in all fields",
    warningTab: "Tab switching is not allowed! Test will reset.",
    warningBlur: "Test window lost focus! Test will reset.",
    warningCopy: "Copying is disabled during test!",
    warningRightClick: "Right click is disabled!",
    warningDevTools: "Developer tools are disabled!",
    testReset: "Test has been reset due to security violation.",
    resultsSent: "Results sent to teacher successfully!",
    cheatingDetected: "Cheating detected! Test reset.",
    timeWarning: "⚠️ 5 minutes remaining!",
    timeExpired: "⏰ Time's up! Submitting your test...",
    testPasswordInfo: "🔐 Tests are password protected. Only teachers can unlock tests to maintain academic integrity and prevent unauthorized access.",
  },
  ru: {
    title: "Анатомия",
    chooseLanguage: "Выберите язык",
    completedTopics: "Пройденные темы",
    developersButton: "Информация о разработчиках",
    developedBy: "Разработано студентами CAMУ",
    developerInfo: "Платформа анатомии.",
    progress: "Прогресс",
    back: "Назад",
    study: "Начать обучение",
    watchVideo: "YouTube урок",
    markCompleted: "Отметить как завершённое",
    completed: "Завершено",
    notCompleted: "Не завершено",
    teacherPassword: "Пароль преподавателя",
    unlockTest: "Открыть тест",
    accessDenied: "Доступ запрещён",
    allTopics: "тем",
    selectTopic: "Выберите тему для изучения.",
    gradeInfo: "Выберите курс",
    developersTitle: "Разработчики",
    developersList: "Студенты CAMУ",
    secondGradeInfo: "Курс 2",
    returnHome: "Главная",
    teacherOnly: "Только для преподавателя",
    lesson: "Урок",
    summary: "Резюме",
    staticLessonInfo: "Статический контент урока загружается мгновенно.",
    studyGuide: "Руководство по обучению",
    studyGuideInfo: "Этот урок использует статическое содержимое по выбранному языку.",
    noLessonContent: "Для этой темы нет статического контента.",
    semester1: "1 семестр",
    semester2: "2 семестр",
    osteology: "Остеология",
    arthrosyndesmology: "Артросиндесмология",
    myology: "Миология",
    splanchnology: "Спланхнология",
    angiology: "Ангиология",
    questions: "вопросов",
    exitTest: "Выйти из теста",
    testCompleted: "Тест завершён",
    yourScore: "Ваш результат",
    previous: "Назад",
    next: "Далее",
    submit: "Завершить",
    selectTest: "Выберите раздел теста",
    studentInfo: "Информация о студенте",
    fullName: "ФИО",
    groupName: "Название группы",
    faculty: "Факультет",
    startTest: "Начать тест",
    pleaseFillAll: "Пожалуйста, заполните все поля",
    warningTab: "Переключение вкладок запрещено! Тест будет сброшен.",
    warningBlur: "Окно теста потеряло фокус! Тест будет сброшен.",
    warningCopy: "Копирование запрещено во время теста!",
    warningRightClick: "Правая кнопка мыши отключена!",
    warningDevTools: "Инструменты разработчика отключены!",
    testReset: "Тест был сброшен из-за нарушения безопасности.",
    resultsSent: "Результаты отправлены преподавателю!",
    cheatingDetected: "Обнаружено жульничество! Тест сброшен.",
    timeWarning: "⚠️ Осталось 5 минут!",
    timeExpired: "⏰ Время вышло! Отправка теста...",
    testPasswordInfo: "🔐 Тесты защищены паролем. Только преподаватели могут открывать тесты для поддержания академической честности и предотвращения несанкционированного доступа.",
  },
  uz: {
    title: "Anatomiya akademiyasi",
    chooseLanguage: "Tilni tanlang",
    completedTopics: "O'tilgan mavzular",
    developersButton: "Dasturchilar haqida",
    developedBy: "CAMU talabalari tomonidan ishlab chiqilgan",
    developerInfo: "Anatomiya platformasi.",
    progress: "Progress",
    back: "Orqaga",
    study: "O'qishni boshlash",
    watchVideo: "YouTube dars",
    markCompleted: "Tugallangan deb belgilash",
    completed: "Tugallangan",
    notCompleted: "Tugallanmagan",
    teacherPassword: "O'qituvchi paroli",
    unlockTest: "Testni ochish",
    accessDenied: "Kirish taqiqlangan",
    allTopics: "mavzular",
    selectTopic: "O'qish uchun mavzuni tanlang.",
    gradeInfo: "Kursni tanlang",
    developersTitle: "Dasturchilar",
    developersList: "CAMU talabalari",
    secondGradeInfo: "2-kurs",
    returnHome: "Bosh sahifa",
    teacherOnly: "Faqat o'qituvchi uchun",
    lesson: "Dars",
    summary: "Xulosa",
    staticLessonInfo: "Statik dars kontenti darhol yuklanadi.",
    studyGuide: "O'qish qo'llanmasi",
    studyGuideInfo: "Ushbu dars tanlangan til uchun statik kontentdan foydalanadi.",
    noLessonContent: "Ushbu mavzu uchun statik kontent mavjud emas.",
    semester1: "1-semestr",
    semester2: "2-semestr",
    osteology: "Osteologiya",
    arthrosyndesmology: "Artrosindesmologiya",
    myology: "Miyologiya",
    splanchnology: "Splanxnologiya",
    angiology: "Angiologiya",
    questions: "savol",
    exitTest: "Testdan chiqish",
    testCompleted: "Test yakunlandi",
    yourScore: "Sizning natijangiz",
    previous: "Orqaga",
    next: "Keyingi",
    submit: "Tugatish",
    selectTest: "Test bo'limini tanlang",
    studentInfo: "Talaba ma'lumotlari",
    fullName: "To'liq ism",
    groupName: "Guruh nomi",
    faculty: "Fakultet",
    startTest: "Testni boshlash",
    pleaseFillAll: "Iltimos, barcha maydonlarni to'ldiring",
    warningTab: "Yorliqni almashtirish taqiqlanadi! Test qayta tiklanadi.",
    warningBlur: "Test oynasi fokusini yo'qotdi! Test qayta tiklanadi.",
    warningCopy: "Nusxa ko'chirish test vaqtida taqiqlangan!",
    warningRightClick: "O'ng tugma taqiqlangan!",
    warningDevTools: "Ishlab chiquvchi vositalari o'chirilgan!",
    testReset: "Xavfsizlik buzilishi sababli test qayta tiklandi.",
    resultsSent: "Natijalar o'qituvchiga yuborildi!",
    cheatingDetected: "Aldash aniqlandi! Test qayta tiklandi.",
    timeWarning: "⚠️ 5 daqiqa qoldi!",
    timeExpired: "⏰ Vaqt tugadi! Test yuborilmoqda...",
    testPasswordInfo: "🔐 Testlar parol bilan himoyalangan. Faqat o'qituvchilar akademik halollikni saqlash va ruxsatsiz kirishni oldini olish uchun testlarni ochishi mumkin.",
  },
};

type PageState = "language" | "main" | "grade" | "subjects" | "topic" | "completed" | "developers" | "studentInfo" | "testSelector" | "testRunner";

type TeamMember = {
  name: string;
  born: string;
  role: Record<Language, string>;
};

const teamMembers: TeamMember[] = [
  {
    name: "Мухаммедова Нилуфар Одилжон кизи",
    born: "02.06.1999 · Fergana",
    role: {
      en: "Assistant, Department of Anatomy and Microanatomy, CAMU",
      ru: "Ассистент кафедры анатомии и микроанатомии, CAMU",
      uz: "CAMU Anatomiya va mikroanatomiya kafedrasi assistenti",
    },
  },
  {
    name: "Нозимжонов Ибрагим Шарифджанович",
    born: "03.12.2006",
    role: {
      en: "1st-year General Medicine student at CAMU",
      ru: "Студент 1 курса лечебного факультета CAMU",
      uz: "CAMU Davolash yo'nalishi 1-kurs talabasi",
    },
  },
  {
    name: "Azamxon Xudoberdiyev Murodil o'g'li",
    born: "09.04.2007",
    role: {
      en: "1st-year General Medicine student at CAMU",
      ru: "Студент 1 курса лечебного факультета CAMU",
      uz: "CAMU Davolash yo'nalishi 1-kurs talabasi",
    },
  },
];

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  const base = "inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold tracking-wide transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#A3382E]/40 disabled:opacity-50";
  const variants = {
    primary: "bg-[#A3382E] text-[#F4EEE2] shadow-[0_14px_30px_rgba(163,56,46,0.28)] hover:bg-[#8E2F26]",
    secondary: "bg-white text-[#2A2420] border border-[#2A2420]/15 shadow-sm",
    ghost: "bg-transparent text-[#2A2420] border border-[#2A2420]/20 hover:bg-[#2A2420]/5",
  };
  return <button className={`${base} ${variants[variant]} ${className}`} {...props} />;
}

function Card({ className = "", ...props }: React.HTMLAttributes<HTMLDivElement>) {
  return <div className={`rounded-[22px] border border-[#2A2420]/10 bg-[#FBF8F1] shadow-[0_18px_50px_rgba(42,36,32,0.07)] ${className}`} {...props} />;
}

function Badge({ children, className = "" }: { children: React.ReactNode; className?: string }) {
  return <span className={`inline-flex items-center rounded-full border border-[#A3382E]/30 bg-[#A3382E]/8 px-3 py-1 text-xs font-semibold uppercase tracking-[0.24em] text-[#A3382E] font-mono ${className}`}>{children}</span>;
}

function ProgressBar({ progress }: { progress: number }) {
  const ticks = Array.from({ length: 10 });
  return (
    <div>
      <div className="h-3 overflow-hidden rounded-full bg-[#2A2420]/8">
        <div className="h-3 rounded-full bg-[#A3382E] transition-all" style={{ width: `${progress}%` }} />
      </div>
      <div className="mt-1.5 flex justify-between px-0.5">
        {ticks.map((_, i) => (
          <span key={i} className="block h-1.5 w-px bg-[#2A2420]/15" />
        ))}
      </div>
    </div>
  );
}

function PlateNumber({ n }: { n: string | number }) {
  return (
    <span className="font-mono text-xs uppercase tracking-[0.3em] text-[#A3382E]">
      Pl. {typeof n === "number" ? String(n).padStart(2, "0") : n}
    </span>
  );
}

function GradeCard({ grade, language, onSelect, tx }: { grade: Grade; language: Language; onSelect: () => void; tx: typeof translations[Language] }) {
  return (
    <Card className="p-8 flex flex-col justify-between gap-8">
      <div>
        <Badge className="mb-4">{grade.id} — {tx.gradeInfo}</Badge>
        <h2 className="text-3xl font-black font-serif text-[#2A2420]">{grade.title[language]}</h2>
        <p className="mt-4 max-w-xl text-sm leading-7 text-[#2A2420]/70">{grade.description[language]}</p>
      </div>
      <div className="flex flex-wrap items-center gap-3">
        <Button onClick={onSelect}>{tx.study}</Button>
        <span className="rounded-full border border-[#2A2420]/10 bg-white px-4 py-2 text-sm text-[#2A2420]/80">{grade.status[language]}</span>
      </div>
    </Card>
  );
}

function SubjectList({ subject, index, language, onSelectSubject, completedTopics, tx }: { 
  subject: Subject; 
  index: number; 
  language: Language; 
  onSelectSubject: (subject: Subject) => void; 
  completedTopics: Record<string, boolean>; 
  tx: typeof translations[Language] 
}) {
  return (
    <button type="button" onClick={() => onSelectSubject(subject)} className="group text-left w-full">
      <Card className="p-8 transition hover:-translate-y-1 hover:border-[#A3382E]/30">
        <div className="flex items-center justify-between gap-4">
          <div>
            <PlateNumber n={index + 1} />
            <h3 className="mt-2 text-2xl font-bold font-serif text-[#2A2420]">{subject.name[language]}</h3>
            <p className="mt-3 text-sm leading-7 text-[#2A2420]/65">{subject.topics.length} {tx.allTopics}</p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#2A2420]/10 bg-[#F4EEE2] font-mono text-sm font-semibold text-[#2A2420]">{subject.topics.length}</span>
        </div>
        <div className="mt-6 space-y-2 border-t border-[#2A2420]/8 pt-4 text-sm text-[#2A2420]/55">
          {subject.topics.slice(0, 3).map((topic: Topic) => (
            <p key={topic.id} className="truncate">— {topic.name[language]}</p>
          ))}
        </div>
      </Card>
    </button>
  );
}

function TopicCard({ topic, index, language, completed, onSelect, tx }: { 
  topic: Topic; 
  index: number; 
  language: Language; 
  completed: boolean; 
  onSelect: () => void; 
  tx: typeof translations[Language] 
}) {
  return (
    <button type="button" onClick={onSelect} className="group text-left w-full">
      <Card className="p-6 transition hover:-translate-y-1 hover:border-[#A3382E]/30">
        <div className="flex items-start justify-between gap-4">
          <div>
            <PlateNumber n={index + 1} />
            <h3 className="mt-2 text-xl font-semibold font-serif text-[#2A2420]">{topic.name[language]}</h3>
            <p className="mt-3 text-sm leading-7 text-[#2A2420]/60">{topic.description[language]}</p>
          </div>
          <span className={`shrink-0 rounded-full px-3 py-1 text-xs font-semibold font-mono uppercase tracking-wider ${completed ? "bg-[#3E5641]/10 text-[#3E5641]" : "bg-[#2A2420]/8 text-[#2A2420]/60"}`}>
            {completed ? tx.completed : tx.notCompleted}
          </span>
        </div>
      </Card>
    </button>
  );
}

function TopicDetail({ topic, language, lesson, onBack, onMarkComplete, completed, tx, progress }: { 
  topic: Topic; 
  language: Language; 
  lesson: TopicLesson | null; 
  onBack: () => void; 
  onMarkComplete: () => void; 
  completed: boolean; 
  tx: typeof translations[Language]; 
  progress: number 
}) {
  const validImageUrl = (url?: string) => typeof url === "string" && url.startsWith("http");

  return (
    <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
      <div className="mx-auto max-w-6xl">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <Button variant="ghost" onClick={onBack}>← {tx.back}</Button>
          <span className={`rounded-full px-4 py-1.5 text-xs font-semibold font-mono uppercase tracking-[0.2em] ${completed ? "bg-[#3E5641]/10 text-[#3E5641] border border-[#3E5641]/20" : "bg-[#2A2420]/5 text-[#2A2420]/60 border border-[#2A2420]/10"}`}>
            {completed ? tx.completed : tx.notCompleted}
          </span>
        </div>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.7fr_0.9fr]">
          <div className="space-y-8">
            <Card className="overflow-hidden p-0">
              <img src={topic.image} alt={topic.name[language]} className="h-80 w-full object-cover" />
              <div className="p-8">
                <Badge className="mb-4">{topic.id}</Badge>
                <h1 className="text-4xl font-black font-serif text-[#2A2420]">{topic.name[language]}</h1>
                <p className="mt-4 max-w-2xl text-[#2A2420]/70 leading-8">{topic.description[language]}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Button onClick={onMarkComplete}>{tx.markCompleted}</Button>
                  <a href={topic.youtube} target="_blank" rel="noreferrer" className="inline-flex items-center justify-center rounded-full border border-[#2A2420]/15 bg-white px-6 py-3 text-sm font-semibold text-[#2A2420] transition hover:-translate-y-0.5 hover:border-[#A3382E]/30">
                    {tx.watchVideo}
                  </a>
                </div>
              </div>
            </Card>
            <Card className="p-8">
              <div className="flex items-center justify-between gap-4 border-b border-[#2A2420]/8 pb-6">
                <div>
                  <h2 className="text-2xl font-bold font-serif text-[#2A2420]">{tx.lesson}</h2>
                  <p className="mt-2 text-sm text-[#2A2420]/55">{tx.staticLessonInfo}</p>
                </div>
                <Badge>{topic.id}</Badge>
              </div>
              <div className="mt-8 space-y-6">
                {lesson ? (
                  <div className="space-y-8">
                    <div className="flex flex-col gap-4 rounded-2xl border border-[#2A2420]/8 bg-[#F4EEE2] p-6">
                      <p className="text-xs font-mono uppercase tracking-[0.24em] text-[#A3382E]">{tx.summary}</p>
                      <p className="text-[#2A2420]/75 leading-8">{lesson.summary[language]}</p>
                    </div>
                    <div className="space-y-5">
                      {lesson.sections.map((section: LessonSection, idx: number) => {
                        const body = section.body[language].trim();
                        if (!body) return null;
                        return (
                          <div key={idx} className="rounded-2xl border border-[#2A2420]/8 bg-[#F4EEE2] p-6">
                            <PlateNumber n={idx + 1} />
                            <h3 className="mt-2 text-xl font-semibold font-serif text-[#2A2420]">{section.heading[language]}</h3>
                            <div className="mt-4 flex flex-col gap-6 md:flex-row">
                              <div className="flex-1 space-y-4 text-[#2A2420]/75 leading-8">
                                {body.split(/\n{2,}/).map((paragraph: string, pIdx: number) => paragraph.trim() && <p key={pIdx}>{paragraph.trim()}</p>)}
                              </div>
                              {validImageUrl(section.image) && (
                                <div className="flex-1 max-w-[280px]">
                                  <img src={section.image} alt={section.heading[language]} className="sticky top-4 w-full rounded-2xl border border-[#2A2420]/8 object-cover shadow-md" />
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                ) : (
                  <p className="text-[#2A2420]/55">{tx.noLessonContent}</p>
                )}
              </div>
            </Card>
          </div>
          <aside className="space-y-6">
            <Card className="p-8">
              <p className="text-xs font-mono uppercase tracking-[0.24em] text-[#A3382E]">{tx.progress}</p>
              <div className="mt-4 flex items-center justify-between gap-4">
                <span className="text-sm text-[#2A2420]/60">Lesson readiness</span>
                <span className="text-sm font-semibold font-mono text-[#2A2420]">{progress}%</span>
              </div>
              <ProgressBar progress={progress} />
            </Card>
            <Card className="p-8">
              <h3 className="text-xl font-semibold font-serif text-[#2A2420]">{tx.studyGuide}</h3>
              <p className="mt-3 text-[#2A2420]/60 leading-7">{tx.studyGuideInfo}</p>
            </Card>
          </aside>
        </div>
      </div>
    </div>
  );
}

// ========================
// TEST RUNNER COMPONENT
// ========================
const TestRunner = ({ section, language, onExit, tx, studentData, showToast }: { 
  section: TestSection; 
  language: Language; 
  onExit: () => void; 
  tx: typeof translations[Language]; 
  studentData: StudentData; 
  showToast: (message: string, type: "warning" | "success" | "error" | "info") => void 
}) => {
  const [questions] = useState(() => testBank[section]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<number[]>(new Array(45).fill(-1));
  const [submitted, setSubmitted] = useState(false);
  const [score, setScore] = useState(0);
  const [testActive, setTestActive] = useState(true);
  const [timeLeft, setTimeLeft] = useState(TEST_TIME_SECONDS);
  const [isTimeExpired, setIsTimeExpired] = useState(false);
  const [warningShown, setWarningShown] = useState(false);

  useEffect(() => {
    if (!testActive || submitted) return;
    
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          handleTimeUp();
          return 0;
        }
        if (prev === 301 && !warningShown) {
          showToast(tx.timeWarning, "warning");
          setWarningShown(true);
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [testActive, submitted]);
  
  const handleTimeUp = async () => {
    if (submitted) return;
    setIsTimeExpired(true);
    showToast(tx.timeExpired, "warning");
    let correct = 0;
    for (let i = 0; i < 45; i++) {
      if (answers[i] === questions[i].correct) correct++;
    }
    setScore(correct);
    await sendToTelegram(studentData, section, correct, 45, language, true);
    setSubmitted(true);
    setTestActive(false);
  };
  
  const resetTest = async (violation: string) => {
    showToast(tx.cheatingDetected, "warning");
    await sendCheatingAlert(studentData, violation, language, section);
    setTestActive(false);
    setTimeout(() => onExit(), 2000);
  };

  const goToQuestion = (index: number) => {
    if (!testActive || submitted) return;
    setCurrentIndex(index);
  };

  useEffect(() => {
    const handleVisibility = () => { 
      if (document.hidden && !submitted && testActive) resetTest("Tab switching detected");
    };
    const handleBlur = () => { 
      if (!submitted && testActive) resetTest("Window lost focus");
    };
    const handleKey = (e: KeyboardEvent) => {
      if (!testActive || submitted) return;
      if (e.key === "F12") { e.preventDefault(); resetTest("Developer tools (F12) opened"); }
      if (e.ctrlKey && (e.key === "c" || e.key === "C" || e.key === "x" || e.key === "X")) { e.preventDefault(); showToast(tx.warningCopy, "warning"); }
      if (e.key === "PrintScreen") { resetTest("Screenshot (PrintScreen) attempted"); e.preventDefault(); }
    };
    const disableContext = (e: MouseEvent) => { e.preventDefault(); showToast(tx.warningRightClick, "warning"); };
    const disableSelect = (e: Event) => e.preventDefault();
    const disableCopy = (e: ClipboardEvent) => { e.preventDefault(); showToast(tx.warningCopy, "warning"); };
    
    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    document.addEventListener("keydown", handleKey);
    document.addEventListener("contextmenu", disableContext);
    document.addEventListener("selectstart", disableSelect);
    document.addEventListener("copy", disableCopy);
    
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      document.removeEventListener("keydown", handleKey);
      document.removeEventListener("contextmenu", disableContext);
      document.removeEventListener("selectstart", disableSelect);
      document.removeEventListener("copy", disableCopy);
    };
  }, [testActive, submitted]);

  const handleAnswer = (idx: number) => { 
    if (!testActive || submitted) return; 
    const newAnswers = [...answers]; 
    newAnswers[currentIndex] = idx; 
    setAnswers(newAnswers); 
  };
  
  const handleNext = async () => {
    if (!testActive || submitted) return;
    if (currentIndex < 44) setCurrentIndex(currentIndex + 1);
    else { 
      let correct = 0; 
      for (let i = 0; i < 45; i++) if (answers[i] === questions[i].correct) correct++; 
      setScore(correct); setSubmitted(true);
      showToast("Sending results to teacher...", "info");
      await sendToTelegram(studentData, section, correct, 45, language, false);
      showToast(tx.resultsSent, "success");
    } 
  };
  
  const handlePrev = () => { if (!testActive || submitted) return; if (currentIndex > 0) setCurrentIndex(currentIndex - 1); };

  if (!testActive) return null;

  if (submitted) {
    const percentage = Math.round((score / 45) * 100);
    return (
      <div className="min-h-screen bg-[#F4EEE2] flex items-center justify-center p-6">
        <div className="max-w-2xl w-full bg-white rounded-2xl p-10 text-center shadow-xl animate-in zoom-in-95 duration-300">
          <div className="text-7xl mb-4">🏆</div>
          <h2 className="text-3xl font-black font-serif text-[#2A2420]">{tx.testCompleted}</h2>
          {isTimeExpired && <div className="mt-2 p-2 bg-orange-100 text-orange-700 rounded-lg text-sm">⏰ {tx.timeExpired}</div>}
          <div className="mt-6 p-4 bg-gray-50 rounded-xl text-left">
            <p className="mb-2"><strong className="text-[#A3382E]">👨‍🎓 Student:</strong> {studentData.fullName}</p>
            <p className="mb-2"><strong className="text-[#A3382E]">👥 Group:</strong> {studentData.groupName}</p>
            <p className="mb-2"><strong className="text-[#A3382E]">🏛️ Faculty:</strong> {studentData.faculty}</p>
            <p><strong className="text-[#A3382E]">📚 Section:</strong> {topicDisplayNames[section][language]}</p>
          </div>
          <div className="mt-6 p-6 bg-gradient-to-r from-[#A3382E]/10 to-transparent rounded-2xl">
            <p className="text-6xl font-bold text-[#A3382E]">{score} / 45</p>
            <p className="text-lg text-gray-600 mt-2">{percentage}%</p>
            <div className="mt-4 w-full bg-gray-200 rounded-full h-3"><div className="bg-[#A3382E] h-3 rounded-full transition-all" style={{ width: `${percentage}%` }} /></div>
          </div>
          <button onClick={onExit} className="mt-8 bg-[#A3382E] text-white px-8 py-3 rounded-full hover:bg-[#8E2F26] transition font-semibold shadow-lg">{tx.exitTest}</button>
        </div>
      </div>
    );
  }

  const q = questions[currentIndex];
  const progress = ((currentIndex + 1) / 45) * 100;
  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const timerColor = timeLeft < 60 ? "text-red-600" : timeLeft < 300 ? "text-orange-600" : "text-green-600";

  return (
    <div className="min-h-screen bg-[#F4EEE2] py-8 px-4">
      <div className="max-w-5xl mx-auto">
        <div className="mb-4 bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl px-4 py-2 text-center text-sm text-amber-700 shadow-sm">🔒 {tx.warningTab}</div>
        
        <div className="flex justify-between items-center mb-4 flex-wrap gap-3">
          <div className="text-sm text-gray-600 bg-white px-4 py-2 rounded-full shadow-sm">👤 {studentData.fullName} | {studentData.groupName}</div>
          <div className="flex items-center gap-3">
            <div className={`font-mono text-xl font-bold px-4 py-2 rounded-full shadow-sm bg-white ${timerColor}`}>⏰ {minutes}:{seconds.toString().padStart(2, '0')}</div>
            <button onClick={() => { if (confirm("Are you sure you want to exit the test? Your progress will be lost.")) onExit(); }} className="bg-red-500 hover:bg-red-600 text-white px-4 py-2 rounded-full font-semibold transition shadow-md flex items-center gap-2"><span>🚪</span> {tx.exitTest}</button>
          </div>
        </div>
        
        <div className="flex justify-between items-center mb-3 flex-wrap gap-3">
          <div className="font-mono text-sm bg-white px-4 py-2 rounded-full shadow-sm">📝 Question {currentIndex + 1} / 45</div>
          <div className="text-sm font-semibold text-[#A3382E] bg-white px-4 py-2 rounded-full shadow-sm">{topicDisplayNames[section][language]}</div>
        </div>
        
        <div className="w-full bg-gray-200 rounded-full h-2 mb-6"><div className="bg-[#A3382E] h-2 rounded-full transition-all duration-300" style={{ width: `${progress}%` }} /></div>
        
        <div className="mb-6 bg-white rounded-xl p-4 shadow-md">
          <p className="text-xs font-semibold text-gray-500 mb-3 uppercase tracking-wide">📌 JUMP TO QUESTION:</p>
          <div className="grid grid-cols-10 sm:grid-cols-15 gap-2">
            {questions.map((_: any, idx: number) => (
              <button key={idx} onClick={() => goToQuestion(idx)} className={`w-9 h-9 rounded-lg text-sm font-semibold transition-all duration-200 ${currentIndex === idx ? "bg-[#A3382E] text-white shadow-md scale-105" : answers[idx] !== -1 ? "bg-green-100 text-green-700 border border-green-300 hover:bg-green-200" : "bg-gray-100 text-gray-600 hover:bg-gray-200 border border-gray-200"}`}>{idx + 1}</button>
            ))}
          </div>
        </div>
        
        <div className="bg-white rounded-2xl shadow-xl p-6 md:p-8">
          <h3 className="text-xl md:text-2xl font-serif font-semibold text-[#2A2420] mb-6 leading-relaxed">{q.text[language]}</h3>
          <div className="space-y-3">
            {q.options[language].map((opt: string, idx: number) => (
              <label key={idx} className={`flex items-start gap-3 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${answers[currentIndex] === idx ? "border-[#A3382E] bg-[#A3382E]/5 shadow-md" : "border-gray-200 hover:border-[#A3382E]/40 hover:bg-gray-50"}`}>
                <input type="radio" name="answer" checked={answers[currentIndex] === idx} onChange={() => handleAnswer(idx)} className="w-5 h-5 accent-[#A3382E] cursor-pointer mt-0.5 shrink-0" />
                <span className="text-base md:text-lg font-medium"><span className="inline-block w-8 font-bold text-[#A3382E]">{String.fromCharCode(65 + idx)}.</span> <span className="text-gray-700">{opt}</span></span>
              </label>
            ))}
          </div>
          <div className="flex justify-between mt-8 gap-4">
            <button onClick={handlePrev} disabled={currentIndex === 0} className="px-6 py-2 rounded-full border-2 border-gray-300 disabled:opacity-30 bg-white hover:bg-gray-50 transition font-semibold disabled:hover:bg-white">← {tx.previous}</button>
            <button onClick={handleNext} className="bg-[#A3382E] text-white px-8 py-2 rounded-full hover:bg-[#8E2F26] transition font-semibold shadow-md hover:shadow-lg">{currentIndex === 44 ? `${tx.submit} ✓` : `${tx.next} →`}</button>
          </div>
        </div>
        <div className="mt-6 text-center text-sm text-gray-500">✅ Answered: {answers.filter(a => a !== -1).length} / 45 questions</div>
      </div>
    </div>
  );
};

// ========================
// TEST SELECTOR COMPONENT
// ========================
const TestSelector = ({ language, onSelectSection, onBack, tx }: { language: Language; onSelectSection: (section: TestSection) => void; onBack: () => void; tx: typeof translations[Language] }) => {
  const passwordExplanation = {
    title: { en: "Protected Test Access", ru: "Защищенный доступ к тестам", uz: "Himoyalangan test ruxsati" },
    line1: { en: "✓ Prevents unauthorized testing before official exam dates", ru: "✓ Предотвращает несанкционированное тестирование до официальных экзаменов", uz: "✓ Rasmiy imtihon sanalaridan oldin ruxsatsiz test o'tkazishni oldini oladi" },
    line2: { en: "✓ Ensures all students take tests under teacher supervision", ru: "✓ Гарантирует, что все студенты проходят тесты под наблюдением преподавателя", uz: "✓ Barcha talabalar testlarni o'qituvchi nazorati ostida topshirishini ta'minlaydi" },
    line3: { en: "✓ Maintains exam security and academic integrity", ru: "✓ Поддерживает безопасность экзаменов и академическую честность", uz: "✓ Imtihon xavfsizligi va akademik halollikni saqlaydi" }
  };

  return (
    <div className="min-h-screen bg-[#F4EEE2] py-10 px-6">
      <div className="mx-auto max-w-5xl">
        <button onClick={onBack} className="mb-6 inline-flex items-center gap-2 text-[#A3382E] hover:text-[#8E2F26] font-semibold text-lg transition bg-white px-5 py-2 rounded-full shadow-md hover:shadow-lg">← {tx.back}</button>
        <Card className="p-10">
          <Badge className="mb-4">CAMU · {tx.selectTest}</Badge>
          <h1 className="text-4xl font-black font-serif text-[#2A2420]">{tx.selectTest}</h1>
          <div className="mt-4 p-4 bg-amber-50 border border-amber-200 rounded-xl">
            <div className="flex items-start gap-3">
              <span className="text-2xl">🔐</span>
              <div>
                <p className="text-sm font-semibold text-amber-800">{passwordExplanation.title[language]}</p>
                <p className="text-xs text-amber-700 mt-1">{tx.testPasswordInfo}</p>
                <p className="text-xs text-amber-600 mt-2">{passwordExplanation.line1[language]}</p>
                <p className="text-xs text-amber-600">{passwordExplanation.line2[language]}</p>
                <p className="text-xs text-amber-600">{passwordExplanation.line3[language]}</p>
              </div>
            </div>
          </div>
          <div className="mt-10">
            <h2 className="text-2xl font-bold font-serif border-l-4 border-[#A3382E] pl-4 mb-4 text-[#2A2420]">📘 {tx.semester1}</h2>
            <div className="grid gap-5 md:grid-cols-2">
              <button onClick={() => onSelectSection("Osteology")} className="group bg-white p-6 rounded-2xl border-2 border-[#A3382E]/20 hover:border-[#A3382E] hover:bg-[#A3382E]/5 transition-all text-left shadow-md cursor-pointer"><div className="font-bold text-2xl text-[#2A2420] group-hover:text-[#A3382E] transition">{tx.osteology}</div><div className="text-base text-[#A3382E] font-semibold mt-2">45 {tx.questions} | 45 minutes</div><div className="mt-3 text-sm text-gray-500">🦴 Skeletal system</div></button>
              <button onClick={() => onSelectSection("Arthrosyndesmology")} className="group bg-white p-6 rounded-2xl border-2 border-[#A3382E]/20 hover:border-[#A3382E] hover:bg-[#A3382E]/5 transition-all text-left shadow-md cursor-pointer"><div className="font-bold text-2xl text-[#2A2420] group-hover:text-[#A3382E] transition">{tx.arthrosyndesmology}</div><div className="text-base text-[#A3382E] font-semibold mt-2">45 {tx.questions} | 45 minutes</div><div className="mt-3 text-sm text-gray-500">🔗 Joints & ligaments</div></button>
            </div>
          </div>
          <div className="mt-10">
            <h2 className="text-2xl font-bold font-serif border-l-4 border-[#A3382E] pl-4 mb-4 text-[#2A2420]">📗 {tx.semester2}</h2>
            <div className="grid gap-5 md:grid-cols-3">
              <button onClick={() => onSelectSection("Myology")} className="group bg-white p-6 rounded-2xl border-2 border-[#A3382E]/20 hover:border-[#A3382E] hover:bg-[#A3382E]/5 transition-all text-left shadow-md cursor-pointer"><div className="font-bold text-2xl text-[#2A2420] group-hover:text-[#A3382E] transition">{tx.myology}</div><div className="text-base text-[#A3382E] font-semibold mt-2">45 {tx.questions} | 45 minutes</div><div className="mt-3 text-sm text-gray-500">💪 Muscular system</div></button>
              <button onClick={() => onSelectSection("Splanchnology")} className="group bg-white p-6 rounded-2xl border-2 border-[#A3382E]/20 hover:border-[#A3382E] hover:bg-[#A3382E]/5 transition-all text-left shadow-md cursor-pointer"><div className="font-bold text-2xl text-[#2A2420] group-hover:text-[#A3382E] transition">{tx.splanchnology}</div><div className="text-base text-[#A3382E] font-semibold mt-2">45 {tx.questions} | 45 minutes</div><div className="mt-3 text-sm text-gray-500">🧠 Internal organs</div></button>
              <button onClick={() => onSelectSection("Angiology")} className="group bg-white p-6 rounded-2xl border-2 border-[#A3382E]/20 hover:border-[#A3382E] hover:bg-[#A3382E]/5 transition-all text-left shadow-md cursor-pointer"><div className="font-bold text-2xl text-[#2A2420] group-hover:text-[#A3382E] transition">{tx.angiology}</div><div className="text-base text-[#A3382E] font-semibold mt-2">45 {tx.questions} | 45 minutes</div><div className="mt-3 text-sm text-gray-500">❤️ Cardiovascular system</div></button>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
};

// ========================
// STUDENT INFO FORM
// ========================
const StudentInfoForm = ({ language, onComplete, onBack, tx, showToast }: { language: Language; onComplete: (data: StudentData) => void; onBack: () => void; tx: typeof translations[Language]; showToast: (message: string, type: "warning" | "success" | "error" | "info") => void }) => {
  const [fullName, setFullName] = useState("");
  const [groupName, setGroupName] = useState("");
  const [faculty, setFaculty] = useState("");
  const [showModal, setShowModal] = useState(false);

  const handleSubmit = () => {
    if (!fullName.trim() || !groupName.trim() || !faculty.trim()) { setShowModal(true); return; }
    onComplete({ fullName: fullName.trim(), groupName: groupName.trim(), faculty: faculty.trim() });
  };

  return (
    <div className="min-h-screen bg-[#F4EEE2] py-10 px-6 flex items-center justify-center">
      {showModal && <WarningModal message={tx.pleaseFillAll} onClose={() => setShowModal(false)} />}
      <div className="max-w-2xl w-full">
        <button onClick={onBack} className="mb-6 text-[#A3382E] hover:underline font-semibold">← {tx.back}</button>
        <Card className="p-10">
          <Badge className="mb-4">CAMU</Badge>
          <h1 className="text-3xl font-black font-serif text-[#2A2420]">{tx.studentInfo}</h1>
          <div className="mt-8 space-y-5">
            <div><label className="block text-sm font-semibold text-[#2A2420] mb-2">{tx.fullName}</label><input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 outline-none focus:border-[#A3382E] focus:ring-2 focus:ring-[#A3382E]/15 transition" placeholder={tx.fullName} /></div>
            <div><label className="block text-sm font-semibold text-[#2A2420] mb-2">{tx.groupName}</label><input type="text" value={groupName} onChange={(e) => setGroupName(e.target.value)} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 outline-none focus:border-[#A3382E] focus:ring-2 focus:ring-[#A3382E]/15 transition" placeholder={tx.groupName} /></div>
            <div><label className="block text-sm font-semibold text-[#2A2420] mb-2">{tx.faculty}</label><input type="text" value={faculty} onChange={(e) => setFaculty(e.target.value)} className="w-full rounded-xl border border-gray-300 bg-white px-4 py-3 text-gray-900 placeholder-gray-400 outline-none focus:border-[#A3382E] focus:ring-2 focus:ring-[#A3382E]/15 transition" placeholder={tx.faculty} /></div>
          </div>
          <div className="mt-8 flex justify-end"><Button onClick={handleSubmit}>{tx.startTest}</Button></div>
        </Card>
      </div>
    </div>
  );
};

// ========================
// 2ND YEAR TOPICS (24 TOPICS IN CORRECT ORDER)
// ========================
const secondGradeTopics: Topic[] = [
  { id: "topic_2_1", name: { en: "Functional anatomy of the central nervous system. Spinal cord and its age-related characteristics", ru: "Функциональная анатомия центральной нервной системы. Спинной мозг и его возрастные особенности", uz: "Markaziy nerv sistemasining funksional anatomiyasi. Orqa miya va uning yosh xususiyatlari" }, description: { en: "Structure and functions of the spinal cord, age-related changes", ru: "Строение и функции спинного мозга, возрастные изменения", uz: "Orqa miyaning tuzilishi va funktsiyalari, yosh o'zgarishlari" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_2", name: { en: "General information about the brain. The base of the brain. Exit sites of the 12 pairs of cranial nerves", ru: "Общие сведения о головном мозге. Основание мозга. Места выхода 12 пар черепных нервов", uz: "Miya haqida umumiy ma'lumot. Miyaning asosi. 12 juft kranial nervlarning chiqish joylari" }, description: { en: "Brain anatomy, cranial nerve exit points", ru: "Анатомия мозга, точки выхода черепных нервов", uz: "Miya anatomiyasi, kranial nervlarning chiqish nuqtalari" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_3", name: { en: "The medulla oblongata and pons. Their structure and age-related characteristics", ru: "Продолговатый мозг и мост. Их строение и возрастные особенности", uz: "Uzunchoq miya va ko'prik. Ularning tuzilishi va yosh xususiyatlari" }, description: { en: "Anatomy of medulla and pons, age-related changes", ru: "Анатомия продолговатого мозга и моста, возрастные изменения", uz: "Uzunchoq miya va ko'prik anatomiyasi, yosh o'zgarishlari" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_4", name: { en: "Cerebellum structure and age-related features", ru: "Строение мозжечка и возрастные особенности", uz: "Miyacha tuzilishi va yosh xususiyatlari" }, description: { en: "Anatomy of cerebellum, motor coordination, age changes", ru: "Анатомия мозжечка, моторная координация, возрастные изменения", uz: "Miyacha anatomiyasi, motor koordinatsiya, yosh o'zgarishlari" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_5", name: { en: "IV ventricle, rhomboid fossa. Location of the cranial nerve nuclei", ru: "IV желудочек, ромбовидная ямка. Расположение ядер черепных нервов", uz: "IV qorincha, rombsimon chuqurcha. Kranial nerv yadrolarining joylashishi" }, description: { en: "Fourth ventricle anatomy, cranial nerve nuclei positions", ru: "Анатомия четвертого желудочка, расположение ядер черепных нервов", uz: "To'rtinchi qorincha anatomiyasi, kranial nerv yadrolarining joylashuvi" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_6", name: { en: "Structure of the midbrain and age-related characteristics", ru: "Строение среднего мозга и возрастные особенности", uz: "O'rta miya tuzilishi va yosh xususiyatlari" }, description: { en: "Midbrain anatomy, age-related changes", ru: "Анатомия среднего мозга, возрастные изменения", uz: "O'rta miya anatomiyasi, yosh o'zgarishlari" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_7", name: { en: "The structure of the diencephalon. The thalami. The hypothalamus, the third ventricle. Age-related features", ru: "Строение промежуточного мозга. Таламус. Гипоталамус, третий желудочек. Возрастные особенности", uz: "Oraliq miya tuzilishi. Talamus. Gipotalamus, uchinchi qorincha. Yosh xususiyatlari" }, description: { en: "Diencephalon anatomy, thalamus and hypothalamus functions", ru: "Анатомия промежуточного мозга, функции таламуса и гипоталамуса", uz: "Oraliq miya anatomiyasi, talamus va gipotalamus funktsiyalari" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_8", name: { en: "The telencephalon and its age-related characteristics. White matter of the hemispheres", ru: "Конечный мозг и его возрастные особенности. Белое вещество полушарий", uz: "So'nggi miya va uning yosh xususiyatlari. Yarim sharlarning oq moddasi" }, description: { en: "Cerebrum anatomy, white matter tracts", ru: "Анатомия конечного мозга, пути белого вещества", uz: "So'nggi miya anatomiyasi, oq modda yo'llari" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_9", name: { en: "Basal ganglia. Lateral ventricles", ru: "Базальные ганглии. Боковые желудочки", uz: "Bazal ganglionlar. Yon qorinchalar" }, description: { en: "Basal ganglia structure and function, ventricular system", ru: "Строение и функция базальных ганглиев, желудочковая система", uz: "Bazal ganglionlarning tuzilishi va funktsiyasi, qorincha tizimi" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_10", name: { en: "The cerebral cortex, its relief. Sulci and convolutions. The location of centers in the cortex. The membranes of the brain", ru: "Кора головного мозга, ее рельеф. Борозды и извилины. Расположение центров в коре. Оболочки мозга", uz: "Miya po'stlog'i, uning relyefi. Oluklar va qaytarmalar. Po'stloqdagi markazlarning joylashishi. Miya pardalari" }, description: { en: "Brain cortex anatomy, functional areas, meninges", ru: "Анатомия коры мозга, функциональные области, мозговые оболочки", uz: "Miya po'stlog'i anatomiyasi, funktsional zonalar, miya pardalari" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_11", name: { en: "Simple reflex arc. Sensory pathways", ru: "Простая рефлекторная дуга. Сенсорные пути", uz: "Oddiy refleks yoyi. Sezgi yo'llari" }, description: { en: "Reflex arc components, ascending tracts", ru: "Компоненты рефлекторной дуги, восходящие пути", uz: "Refleks yoyi komponentlari, ko'tariluvchi yo'llar" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_12", name: { en: "Motor pathways", ru: "Двигательные пути", uz: "Motor yo'llari" }, description: { en: "Descending motor tracts, pyramidal and extrapyramidal systems", ru: "Нисходящие двигательные пути, пирамидная и экстрапирамидная системы", uz: "Tushuvchi motor yo'llari, piramidal va ekstrapiramidal tizimlar" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_13", name: { en: "Formation of cerebral nerves. I, II, III pairs of cerebral nerves", ru: "Формирование черепных нервов. I, II, III пары черепных нервов", uz: "Kranial nervlarning shakllanishi. I, II, III juft kranial nervlar" }, description: { en: "Olfactory, optic, and oculomotor nerves", ru: "Обонятельный, зрительный и глазодвигательный нервы", uz: "Hid bilish, ko'rish va ko'z harakatlantiruvchi nervlar" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_14", name: { en: "Formation of cerebral nerves. IV, VI, XII pairs of cerebral nerves", ru: "Формирование черепных нервов. IV, VI, XII пары черепных нервов", uz: "Kranial nervlarning shakllanishi. IV, VI, XII juft kranial nervlar" }, description: { en: "Trochlear, abducens, and hypoglossal nerves", ru: "Блоковый, отводящий и подъязычный нервы", uz: "Blok, uzoqlashtiruvchi va osti til nervlari" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_15", name: { en: "Trigeminal autonomic nerve. Trigeminal ganglia. VIII pair of cerebral nerves", ru: "Тройничный вегетативный нерв. Тройничный ганглий. VIII пара черепных нервов", uz: "Trigeminal avtonom nerv. Trigeminal gangliya. VIII juft kranial nerv" }, description: { en: "Trigeminal nerve anatomy, ganglia, vestibulocochlear nerve", ru: "Анатомия тройничного нерва, ганглии, преддверно-улитковый нерв", uz: "Trigeminal nerv anatomiyasi, gangliyalar, vestibulokoklear nerv" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_16", name: { en: "IX, X, XI pairs of cranial nerves", ru: "IX, X, XI пары черепных нервов", uz: "IX, X, XI juft kranial nervlar" }, description: { en: "Glossopharyngeal, vagus, and accessory nerves", ru: "Языкоглоточный, блуждающий и добавочный нервы", uz: "Til-halqum, vagus va qo'shimcha nervlar" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_17", name: { en: "X pair of vagus nerves. Branches of the cervical, thoracic, and abdominal divisions of the vagus nerve. Structure and age-related characteristics", ru: "X пара блуждающих нервов. Ветви шейного, грудного и брюшного отделов блуждающего нерва. Строение и возрастные особенности", uz: "X juft vagus nervlari. Vagus nervining bo'yin, ko'krak va qorin bo'limlarining shoxlari. Tuzilishi va yosh xususiyatlari" }, description: { en: "Vagus nerve branches and distribution, age-related changes", ru: "Ветви блуждающего нерва и их распределение, возрастные изменения", uz: "Vagus nervining shoxlari va tarqalishi, yosh o'zgarishlari" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_18", name: { en: "Functional anatomy of the peripheral nervous system. Formation of the spinal plexus. Posterior and anterior branches of the spinal plexus. Thoracic nerves. Cervical plexus", ru: "Функциональная анатомия периферической нервной системы. Формирование спинномозгового сплетения. Задние и передние ветви спинномозгового сплетения. Грудные нервы. Шейное сплетение", uz: "Periferik nerv sistemasining funksional anatomiyasi. Orqa miya pleksusining shakllanishi. Orqa miya pleksusining orqa va oldingi shoxlari. Ko'krak nervlari. Bo'yin pleksusi" }, description: { en: "Spinal nerves and plexus formation, cervical plexus", ru: "Спинномозговые нервы и формирование сплетений, шейное сплетение", uz: "Orqa miya nervlari va pleksus shakllanishi, bo'yin pleksusi" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_19", name: { en: "Formation of the brachial plexus and its short branches. Long branches of the brachial plexus. Innervation of the skin of the arm", ru: "Формирование плечевого сплетения и его короткие ветви. Длинные ветви плечевого сплетения. Иннервация кожи руки", uz: "Qo'l pleksusining shakllanishi va uning qisqa shoxlari. Qo'l pleksusining uzun shoxlari. Qo'l terisining innervatsiyasi" }, description: { en: "Brachial plexus anatomy, branches, arm skin innervation", ru: "Анатомия плечевого сплетения, ветви, иннервация кожи руки", uz: "Qo'l pleksusi anatomiyasi, shoxlari, qo'l terisining innervatsiyasi" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_20", name: { en: "Lumbar plexus. Formation of the sacral plexus and its branches. Innervation of the skin of the lower limb", ru: "Поясничное сплетение. Формирование крестцового сплетения и его ветви. Иннервация кожи нижней конечности", uz: "Bel pleksusi. Sakral pleksusning shakllanishi va uning shoxlari. Pastki oyoq terisining innervatsiyasi" }, description: { en: "Lumbar and sacral plexus anatomy, lower limb skin innervation", ru: "Анатомия поясничного и крестцового сплетений, иннервация кожи нижней конечности", uz: "Bel va sakral pleksus anatomiyasi, pastki oyoq terisining innervatsiyasi" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_21", name: { en: "Sympathetic and parasympathetic divisions of the autonomic nervous system", ru: "Симпатический и парасимпатический отделы вегетативной нервной системы", uz: "Avtonom nerv sistemasining simpatik va parasimpatik bo'limlari" }, description: { en: "Autonomic nervous system anatomy and functions", ru: "Анатомия и функции вегетативной нервной системы", uz: "Avtonom nerv sistemasining anatomiyasi va funktsiyalari" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_22", name: { en: "Organ of vision. Structure of the eyeball and its age-related changes. Accessory apparatus of the eye. Visual pathways. Cranial nerve II (Optic nerve)", ru: "Орган зрения. Строение глазного яблока и его возрастные изменения. Вспомогательный аппарат глаза. Зрительные пути. II черепной нерв (Зрительный нерв)", uz: "Ko'rish organi. Ko'z olmasining tuzilishi va uning yosh o'zgarishlari. Ko'zning yordamchi apparati. Ko'rish yo'llari. II kranial nerv (Ko'rish nervi)" }, description: { en: "Eye anatomy, vision pathway, optic nerve", ru: "Анатомия глаза, зрительный путь, зрительный нерв", uz: "Ko'z anatomiyasi, ko'rish yo'li, ko'rish nervi" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_23", name: { en: "Organ of hearing. Functional and age-related anatomy of the external and middle ear. Inner ear. Cranial nerve VIII (Vestibulocochlear nerve). Auditory and vestibular pathways", ru: "Орган слуха. Функциональная и возрастная анатомия наружного и среднего уха. Внутреннее ухо. VIII черепной нерв (Преддверно-улитковый нерв). Слуховые и вестибулярные пути", uz: "Eshitish organi. Tashqi va o'rta quloqning funksional va yosh anatomiyasi. Ichki quloq. VIII kranial nerv (Vestibulokoklear nerv). Eshitish va vestibulyar yo'llar" }, description: { en: "Ear anatomy, hearing and balance pathways, vestibulocochlear nerve", ru: "Анатомия уха, слуховые и вестибулярные пути, преддверно-улитковый нерв", uz: "Quloq anatomiyasi, eshitish va muvozanat yo'llari, vestibulokoklear nerv" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" },
  { id: "topic_2_24", name: { en: "Skin and its appendages: hair, nails, and mammary gland. Olfactory sensory system. Cranial nerve I (Olfactory nerve)", ru: "Кожа и ее придатки: волосы, ногти и молочная железа. Обонятельная сенсорная система. I черепной нерв (Обонятельный нерв)", uz: "Teri va uning qo'shimchalari: sochlar, tirnoqlar va sut bezlari. Hid bilish sensor tizimi. I kranial nerv (Hid bilish nervi)" }, description: { en: "Skin anatomy, appendages, olfactory system", ru: "Анатомия кожи, придатки, обонятельная система", uz: "Teri anatomiyasi, qo'shimchalar, hid bilish tizimi" }, image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop", youtube: "https://youtube.com/watch?v=example" }
];

const secondGradeSubject: Subject = { 
  id: "subject_2_1", 
  name: { en: "Neuroanatomy", ru: "Нейроанатомия", uz: "Neyroanatomiya" }, 
  topics: secondGradeTopics 
};

const secondGrade: Grade = { 
  id: 2, 
  title: { en: "Second Year", ru: "Второй курс", uz: "Ikkinchi kurs" }, 
  description: { en: "Advanced neuroanatomy course - 24 topics", ru: "Продвинутый курс нейроанатомии - 24 темы", uz: "Ilg'or neyroanatomiya kursi - 24 mavzu" }, 
  status: { en: "Active", ru: "Доступен", uz: "Faol" }, 
  subjects: [secondGradeSubject] 
};

// ========================
// MAIN HOME COMPONENT
// ========================
export default function Home() {
  const [language, setLanguage] = useState<Language>("en");
  const [page, setPage] = useState<PageState>("language");
  const [selectedGrade, setSelectedGrade] = useState<GradeId>(1);
  const [selectedSubject, setSelectedSubject] = useState<Subject | null>(null);
  const [selectedTopic, setSelectedTopic] = useState<Topic | null>(null);
  const [completedTopics, setCompletedTopics] = useState<Record<string, boolean>>({});
  const [password, setPassword] = useState("");
  const [statusMessage, setStatusMessage] = useState("");
  const [lesson, setLesson] = useState<TopicLesson | null>(null);
  const [studentData, setStudentData] = useState<StudentData | null>(null);
  const [selectedTestSection, setSelectedTestSection] = useState<TestSection | null>(null);
  const [toast, setToast] = useState<{ message: string; type: "warning" | "success" | "error" | "info" } | null>(null);
  const [showPasswordInfo, setShowPasswordInfo] = useState(false);

  const showToast = (message: string, type: "warning" | "success" | "error" | "info") => setToast({ message, type });

  const tx = translations[language];
  const gradeList = useMemo(() => Object.values(grades) as Grade[], []);
  const allTopics = useMemo(() => gradeList.flatMap((grade: Grade) => grade.subjects.flatMap((subject: Subject) => subject.topics)), [gradeList]);
  const progress = allTopics.length === 0 ? 0 : Math.round((Object.keys(completedTopics).length / allTopics.length) * 100);

  const persistCompleted = (updated: Record<string, boolean>) => { if (typeof window !== "undefined") window.localStorage.setItem("camu_completed_topics", JSON.stringify(updated)); };
  const getStaticLesson = (topic: Topic): TopicLesson => {
    const staticLesson = lessonContent[topic.id] ?? { sections: [{ heading: { en: topic.name.en, ru: topic.name.ru, uz: topic.name.uz }, body: { en: topic.description.en, ru: topic.description.ru, uz: topic.description.uz }, image: topic.image }] };
    return { topicId: topic.id, topicName: topic.name[language], summary: { en: topic.description.en, ru: topic.description.ru, uz: topic.description.uz }, sections: staticLesson.sections };
  };

  useEffect(() => { if (typeof window !== "undefined") { const saved = window.localStorage.getItem("camu_completed_topics"); if (saved) try { setCompletedTopics(JSON.parse(saved)); } catch { setCompletedTopics({}); } } }, []);
  useEffect(() => { if (page === "topic" && selectedTopic) setLesson(getStaticLesson(selectedTopic)); }, [page, selectedTopic, language]);

  const markCompleted = (topicId: string) => { const updated = { ...completedTopics, [topicId]: true }; setCompletedTopics(updated); persistCompleted(updated); setStatusMessage(tx.completed); };
  const unlockTest = () => { if (password === TEACHER_PASSWORD) { setPage("studentInfo"); setPassword(""); setStatusMessage(""); } else { showToast(tx.accessDenied, "error"); setStatusMessage(tx.accessDenied); } };

  const updatedGrades = { ...grades, 2: secondGrade };

  return (
    <>
      {toast && <Toast message={toast.message} type={toast.type} onClose={() => setToast(null)} />}
      
      {page === "language" && (
        <div className="min-h-screen bg-[#F4EEE2] text-[#2A2420]">
          <div className="relative mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-20 text-center">
            <div className="rounded-[28px] border border-[#2A2420]/10 bg-[#FBF8F1] p-10 shadow-[0_30px_90px_rgba(42,36,32,0.10)] sm:p-14">
              <p className="mb-4 font-mono uppercase tracking-[0.4em] text-xs text-[#A3382E]">CAMU · Plate I</p>
              <h1 className="text-5xl font-black font-serif tracking-tight text-[#2A2420] sm:text-6xl">{tx.title}</h1>
              <div className="mx-auto mt-6 h-px w-24 bg-[#A3382E]/40" />
              <p className="mt-6 max-w-2xl text-base leading-8 text-[#2A2420]/65">{tx.chooseLanguage}</p>
              <div className="mt-10 flex flex-wrap justify-center gap-4">
                {(["en", "ru", "uz"] as Language[]).map((lang) => (<Button key={lang} variant={language === lang ? "primary" : "secondary"} onClick={() => setLanguage(lang)}>{lang === "en" ? "English" : lang === "ru" ? "Русский" : "O'zbekcha"}</Button>))}
              </div>
              <div className="mt-10"><Button onClick={() => setPage("main")} className="w-full sm:w-auto">{tx.study}</Button></div>
            </div>
          </div>
        </div>
      )}

      {page === "main" && (
        <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
          <div className="mx-auto max-w-6xl">
            <div className="flex items-center justify-between gap-4">
              <Button variant="ghost" onClick={() => setPage("language")}>← {tx.back}</Button>
              <Button variant="secondary" onClick={() => setPage("developers")}>{tx.developersButton}</Button>
            </div>
            <div className="mt-8 flex flex-col gap-6 border-b border-[#2A2420]/10 pb-10"><div className="space-y-4"><Badge>CAMU</Badge><h1 className="text-5xl font-black font-serif text-[#2A2420]">{tx.title}</h1></div></div>
            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {Object.values(updatedGrades).map((grade: Grade) => (<GradeCard key={grade.id} grade={grade} language={language} tx={tx} onSelect={() => { setSelectedGrade(grade.id); setSelectedSubject(null); setSelectedTopic(null); setPage("grade"); }} />))}
            </div>
          </div>
        </div>
      )}

      {page === "grade" && (
        <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
          <div className="mx-auto max-w-6xl">
            <div className="flex items-center justify-between gap-4"><Button variant="ghost" onClick={() => setPage("main")}>← {tx.back}</Button><Badge>{updatedGrades[selectedGrade].status[language]}</Badge></div>
            <div className="mt-8 grid gap-8 lg:grid-cols-[1.7fr_0.9fr]">
              <Card className="p-8">
                <div className="flex flex-col gap-4 border-b border-[#2A2420]/8 pb-8"><PlateNumber n={updatedGrades[selectedGrade].id} /><h1 className="text-4xl font-black font-serif text-[#2A2420]">{updatedGrades[selectedGrade].title[language]}</h1><p className="max-w-3xl text-[#2A2420]/65 leading-8">{updatedGrades[selectedGrade].description[language]}</p></div>
                <div className="mt-8 grid gap-5">{updatedGrades[selectedGrade].subjects.map((subject: Subject, index: number) => (<SubjectList key={subject.id} subject={subject} index={index} language={language} completedTopics={completedTopics} tx={tx} onSelectSubject={(subject: Subject) => { setSelectedSubject(subject); setSelectedTopic(null); setPage("subjects"); }} />))}</div>
              </Card>
              <aside className="space-y-6">
                <Card className="p-8"><div className="space-y-4"><p className="text-xs font-mono uppercase tracking-[0.24em] text-[#A3382E]">{tx.progress}</p><div className="text-4xl font-black font-serif text-[#2A2420]">{progress}%</div><ProgressBar progress={progress} /></div></Card>
                <Card className="p-8"><div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <h2 className="text-2xl font-semibold font-serif text-[#2A2420]">{tx.teacherOnly}</h2>
                    <button onClick={() => setShowPasswordInfo(!showPasswordInfo)} className="text-[#A3382E] hover:text-[#8E2F26] text-sm">ℹ️</button>
                  </div>
                  {showPasswordInfo && (<div className="p-3 bg-amber-50 rounded-lg text-xs text-amber-700">{tx.testPasswordInfo}</div>)}
                  <p className="text-[#2A2420]/60 leading-7">{tx.teacherPassword}</p>
                  <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} onKeyDown={(e) => e.key === "Enter" && unlockTest()} placeholder={tx.teacherPassword} className="w-full rounded-2xl border border-[#2A2420]/15 bg-white px-4 py-3 text-gray-900 outline-none focus:border-[#A3382E] focus:ring-2 focus:ring-[#A3382E]/15" />
                  <Button onClick={unlockTest}>{tx.unlockTest}</Button>
                  {statusMessage && <p className="text-sm text-red-500 mt-2">{statusMessage}</p>}
                </div></Card>
              </aside>
            </div>
          </div>
        </div>
      )}

      {page === "subjects" && selectedSubject && (
        <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
          <div className="mx-auto max-w-6xl">
            <Button variant="ghost" onClick={() => setPage("grade")}>← {tx.back}</Button>
            <div className="mt-8 space-y-4 border-b border-[#2A2420]/10 pb-8"><Badge>{selectedSubject.id}</Badge><h1 className="text-4xl font-black font-serif text-[#2A2420]">{selectedSubject.name[language]}</h1><p className="max-w-3xl text-[#2A2420]/65 leading-8">{tx.selectTopic}</p></div>
            <div className="mt-10 grid gap-5">{selectedSubject.topics.map((topic: Topic, index: number) => (<TopicCard key={topic.id} topic={topic} index={index} language={language} completed={Boolean(completedTopics[topic.id])} tx={tx} onSelect={() => { setSelectedTopic(topic); setPage("topic"); }} />))}</div>
          </div>
        </div>
      )}

      {page === "topic" && selectedTopic && (
        <TopicDetail topic={selectedTopic} language={language} lesson={lesson} onBack={() => setPage("subjects")} onMarkComplete={() => markCompleted(selectedTopic.id)} completed={Boolean(completedTopics[selectedTopic.id])} tx={tx} progress={progress} />
      )}

      {page === "completed" && (
        <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
          <div className="mx-auto max-w-6xl"><Button variant="ghost" onClick={() => setPage("main")}>← {tx.back}</Button><div className="mt-8 space-y-4 border-b border-[#2A2420]/10 pb-8"><h1 className="text-4xl font-black font-serif text-[#2A2420]">{tx.completedTopics}</h1></div><div className="mt-8 grid gap-5">{Object.values(updatedGrades).flatMap(g => g.subjects.flatMap(s => s.topics)).filter((topic: Topic) => completedTopics[topic.id]).map((topic: Topic, index: number) => (<Card key={topic.id} className="p-6"><PlateNumber n={index + 1} /><h2 className="mt-2 text-2xl font-semibold font-serif text-[#2A2420]">{topic.name[language]}</h2><p className="mt-3 text-[#2A2420]/60 leading-7">{topic.description[language]}</p></Card>))}{Object.values(updatedGrades).flatMap(g => g.subjects.flatMap(s => s.topics)).filter((topic: Topic) => completedTopics[topic.id]).length === 0 && <p className="text-[#2A2420]/55">{tx.notCompleted}</p>}</div></div>
        </div>
      )}

      {page === "developers" && (
        <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
          <div className="mx-auto max-w-5xl"><Button variant="ghost" onClick={() => setPage("main")}>← {tx.back}</Button><Card className="mt-8 p-10"><Badge className="mb-4">CAMU</Badge><h1 className="text-4xl font-black font-serif text-[#2A2420]">{tx.developersTitle}</h1><p className="mt-5 text-lg font-serif leading-8 text-[#2A2420]/75">{tx.developersList}</p><p className="mt-8 text-[#2A2420]/55">{tx.developerInfo}</p><p className="mt-2 text-[#2A2420]/55">{tx.developedBy}</p><div className="mt-10 grid gap-5 border-t border-[#2A2420]/8 pt-10 sm:grid-cols-3">{teamMembers.map((member: TeamMember, index: number) => (<Card key={member.name} className="p-6"><PlateNumber n={index + 1} /><h3 className="mt-3 text-lg font-semibold font-serif leading-snug text-[#2A2420]">{member.name}</h3><p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-[#2A2420]/45">{member.born}</p><p className="mt-4 text-sm leading-7 text-[#2A2420]/65">{member.role[language]}</p></Card>))}</div><div className="mt-10 flex flex-wrap gap-3 border-t border-[#2A2420]/8 pt-8"><Button onClick={() => setPage("main")}>{tx.returnHome}</Button></div></Card></div>
        </div>
      )}

      {page === "studentInfo" && (
        <StudentInfoForm language={language} tx={tx} showToast={showToast} onComplete={(data: StudentData) => { setStudentData(data); setPage("testSelector"); }} onBack={() => setPage("grade")} />
      )}

      {page === "testSelector" && studentData && (
        <TestSelector language={language} tx={tx} onSelectSection={(section: TestSection) => { setSelectedTestSection(section); setPage("testRunner"); }} onBack={() => { setStudentData(null); setPage("grade"); }} />
      )}

      {page === "testRunner" && studentData && selectedTestSection && (
        <TestRunner section={selectedTestSection} language={language} tx={tx} studentData={studentData} showToast={showToast} onExit={() => { setSelectedTestSection(null); setStudentData(null); setPage("grade"); }} />
      )}
    </>
  );
}