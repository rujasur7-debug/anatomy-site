"use client";

import { useEffect, useMemo, useState } from "react";
import topicData from "../data/topics.json";
import lessonContent from "../data/lessonContent";

type Language = "en" | "ru" | "uz";
type GradeId = 1 | 2;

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
    unlockTest: "Unlock test",
    testReady: "Test unlocked",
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
    testReady: "Тест открыт",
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
    testReady: "Test ochildi",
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
  },
};

type PageState = "language" | "main" | "grade" | "subjects" | "topic" | "completed" | "developers" | "test";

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
      en: "1st-year General Medicine student at CAMU; Media coordinator at \"Yoshlar Ittifoqi\"",
      ru: "Студент 1 курса лечебного факультета CAMU; координатор Media в \"Yoshlar Ittifoqi\"",
      uz: "CAMU Davolash yo'nalishi 1-kurs talabasi; \"Yoshlar Ittifoqi\"da Media yo'nalishi koordinatori",
    },
  },
  {
    name: "Azamxon Xudoberdiyev Murodil o'g'li",
    born: "09.04.2007",
    role: {
      en: "1st-year General Medicine student at CAMU; member of the \"Intellektual\" group, \"Yoshlar Ittifoqi\"",
      ru: "Студент 1 курса лечебного факультета CAMU; участник группы \"Intellektual\", \"Yoshlar Ittifoqi\"",
      uz: "CAMU Davolash yo'nalishi 1-kurs talabasi; \"Yoshlar Ittifoqi\"ning \"Intellektual\" guruhi a'zosi",
    },
  },
];

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> & {
  variant?: "primary" | "secondary" | "ghost";
};

function Button({ className = "", variant = "primary", ...props }: ButtonProps) {
  const base = "inline-flex items-center justify-center rounded-full px-6 py-3 text-sm font-semibold tracking-wide transition hover:-translate-y-0.5 focus:outline-none focus:ring-2 focus:ring-[#A3382E]/40 disabled:opacity-50 disabled:hover:translate-y-0";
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

function GradeCard({
  grade,
  language,
  onSelect,
  tx,
}: {
  grade: Grade;
  language: Language;
  onSelect: () => void;
  tx: typeof translations[Language];
}) {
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

function SubjectList({
  subject,
  index,
  language,
  onSelectSubject,
  completedTopics,
  tx,
}: {
  subject: Subject;
  index: number;
  language: Language;
  onSelectSubject: (subject: Subject) => void;
  completedTopics: Record<string, boolean>;
  tx: typeof translations[Language];
}) {
  return (
    <button type="button" onClick={() => onSelectSubject(subject)} className="group text-left">
      <Card className="p-8 transition hover:-translate-y-1 hover:border-[#A3382E]/30">
        <div className="flex items-center justify-between gap-4">
          <div>
            <PlateNumber n={index + 1} />
            <h3 className="mt-2 text-2xl font-bold font-serif text-[#2A2420]">{subject.name[language]}</h3>
            <p className="mt-3 text-sm leading-7 text-[#2A2420]/65">
              {subject.topics.length} {tx.allTopics}
            </p>
          </div>
          <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full border border-[#2A2420]/10 bg-[#F4EEE2] font-mono text-sm font-semibold text-[#2A2420]">
            {subject.topics.length}
          </span>
        </div>
        <div className="mt-6 space-y-2 border-t border-[#2A2420]/8 pt-4 text-sm text-[#2A2420]/55">
          {subject.topics.slice(0, 3).map((topic) => (
            <p key={topic.id} className="truncate">— {topic.name[language]}</p>
          ))}
        </div>
      </Card>
    </button>
  );
}

function TopicCard({
  topic,
  index,
  language,
  completed,
  onSelect,
  tx,
}: {
  topic: Topic;
  index: number;
  language: Language;
  completed: boolean;
  onSelect: () => void;
  tx: typeof translations[Language];
}) {
  return (
    <button type="button" onClick={onSelect} className="group text-left">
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

function TopicDetail({
  topic,
  language,
  lesson,
  onBack,
  onMarkComplete,
  completed,
  tx,
  progress,
}: {
  topic: Topic;
  language: Language;
  lesson: TopicLesson | null;
  onBack: () => void;
  onMarkComplete: () => void;
  completed: boolean;
  tx: typeof translations[Language];
  progress: number;
}) {
  const validImageUrl = (url?: string) => typeof url === "string" && url.startsWith("http");

  const lessonImageUrl =
    lesson?.sections.find((section) => validImageUrl(section.image))?.image ??
    "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop";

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
                      <div className="flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <p className="text-xs font-mono uppercase tracking-[0.24em] text-[#A3382E]">{tx.summary}</p>
                          <p className="mt-2 text-[#2A2420]/75 leading-8">{lesson.summary[language]}</p>
                        </div>
                      </div>
                    </div>
                    <div className="space-y-5">
                      {lesson.sections.map((section, index) => {
                        const body = section.body[language].trim();
                        if (!body) return null;
                        return (
                          <div key={`${section.heading[language]}-${index}`} className="rounded-2xl border border-[#2A2420]/8 bg-[#F4EEE2] p-6">
                            <PlateNumber n={index + 1} />
                            <h3 className="mt-2 text-xl font-semibold font-serif text-[#2A2420]">{section.heading[language]}</h3>
                            
                            {/* ИЗМЕНЕНИЕ ЗДЕСЬ: ТЕКСТ + КАРТИНКА РЯДОМ */}
                            <div className="mt-4 flex flex-col gap-6 md:flex-row">
                              {/* ТЕКСТ — СЛЕВА */}
                              <div className="flex-1 space-y-4 text-[#2A2420]/75 leading-8">
                                {body.split(/\n{2,}/).map((paragraph, paragraphIndex) =>
                                  paragraph.trim() ? (
                                    <p key={`${section.heading[language]}-p-${paragraphIndex}`}>{paragraph.trim()}</p>
                                  ) : null
                                )}
                              </div>
                              
                              {/* КАРТИНКА — СПРАВА (если есть) */}
                              {validImageUrl(section.image) && (
                                <div className="flex-1 max-w-[280px]">
                                  <img
                                    src={section.image}
                                    alt={section.heading[language]}
                                    className="sticky top-4 w-full rounded-2xl border border-[#2A2420]/8 object-cover shadow-md"
                                  />
                                </div>
                              )}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="overflow-hidden rounded-2xl border border-[#2A2420]/8">
                      <img
                        src={lessonImageUrl}
                        alt={topic.name[language]}
                        className="h-56 w-full object-cover"
                      />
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
              <div className="mt-4"><ProgressBar progress={progress} /></div>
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

  const tx = translations[language];
  const gradeList = useMemo(() => Object.values(grades) as Grade[], []);
  const currentGrade = grades[selectedGrade];
  const allTopics = useMemo(() => gradeList.flatMap((grade) => grade.subjects.flatMap((subject) => subject.topics)), [gradeList]);
  const progress = allTopics.length === 0 ? 0 : Math.round((Object.keys(completedTopics).length / allTopics.length) * 100);

  const persistCompleted = (updated: Record<string, boolean>) => {
    if (typeof window !== "undefined") {
      window.localStorage.setItem("camu_completed_topics", JSON.stringify(updated));
    }
  };

  const getStaticLesson = (topic: Topic): TopicLesson => {
    const staticLesson = lessonContent[topic.id] ?? {
      sections: [
        {
          heading: { en: topic.name.en, ru: topic.name.ru, uz: topic.name.uz },
          body: { en: topic.description.en, ru: topic.description.ru, uz: topic.description.uz },
          image: topic.image,
        },
      ],
    };
    return {
      topicId: topic.id,
      topicName: topic.name[language],
      summary: { en: topic.description.en, ru: topic.description.ru, uz: topic.description.uz },
      sections: staticLesson.sections,
    };
  };

  useEffect(() => {
    if (typeof window === "undefined") return;
    const saved = window.localStorage.getItem("camu_completed_topics");
    if (saved) {
      try { setCompletedTopics(JSON.parse(saved)); } catch { setCompletedTopics({}); }
    }
  }, []);

  useEffect(() => {
    if (page === "topic" && selectedTopic) {
      setLesson(getStaticLesson(selectedTopic));
    }
  }, [page, selectedTopic, language]);

  const markCompleted = (topicId: string) => {
    const updated = { ...completedTopics, [topicId]: true };
    setCompletedTopics(updated);
    persistCompleted(updated);
    setStatusMessage(tx.completed);
  };

  const unlockTest = () => {
    if (password === TEACHER_PASSWORD) {
      setPage("test");
      return;
    }
    setStatusMessage(tx.accessDenied);
  };

  // Define 2nd grade topics
  const secondGradeTopics: Topic[] = [
    {
      id: "topic_2_1",
      name: {
        en: "Functional anatomy of the central nervous system. Spinal cord and its age-related characteristics",
        ru: "Функциональная анатомия центральной нервной системы. Спинной мозг и его возрастные особенности",
        uz: "Markaziy asab tizimining funksional anatomiyasi. Orqa miya va uning yoshga oid xususiyatlari"
      },
      description: {
        en: "Study of CNS functional anatomy, spinal cord structure, and age-related changes",
        ru: "Изучение функциональной анатомии ЦНС, структуры спинного мозга и возрастных изменений",
        uz: "MATning funksional anatomiyasi, orqa miya tuzilishi va yoshga oid o'zgarishlarni o'rganish"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_2",
      name: {
        en: "General information about the brain. The base of the brain. Exit sites of the 12 pairs of cranial nerves",
        ru: "Общая информация о головном мозге. Основание мозга. Места выхода 12 пар черепных нервов",
        uz: "Miya haqida umumiy ma'lumot. Miyaning asosi. 12 juft bosh miya nervlarining chiqish joylari"
      },
      description: {
        en: "Brain anatomy overview, base structure, and cranial nerve exit points",
        ru: "Обзор анатомии мозга, структура основания и точки выхода черепных нервов",
        uz: "Miya anatomiyasi, asos tuzilishi va bosh miya nervlarining chiqish nuqtalari"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_3",
      name: {
        en: "The medulla oblongata and pons. Their structure and age-related characteristics",
        ru: "Продолговатый мозг и мост. Их структура и возрастные особенности",
        uz: "Uzunchoq miya va ko'prik. Ularning tuzilishi va yoshga oid xususiyatlari"
      },
      description: {
        en: "Structure and function of medulla oblongata and pons with age considerations",
        ru: "Структура и функции продолговатого мозга и моста с учетом возрастных особенностей",
        uz: "Uzunchoq miya va ko'prikning tuzilishi va funktsiyalari yosh xususiyatlari bilan"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_4",
      name: {
        en: "Cerebellum structure and age-related features",
        ru: "Структура мозжечка и возрастные особенности",
        uz: "Miyacha tuzilishi va yoshga oid xususiyatlari"
      },
      description: {
        en: "Cerebellar anatomy, function, and developmental changes with age",
        ru: "Анатомия мозжечка, функции и возрастные изменения",
        uz: "Miyacha anatomiyasi, funktsiyasi va yoshga bog'liq o'zgarishlar"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_5",
      name: {
        en: "IV ventricle, rhomboid fossa. Location of the cranial nerve nuclei in the rhomboid fossa",
        ru: "IV желудочек, ромбовидная ямка. Расположение ядер черепных нервов в ромбовидной ямке",
        uz: "IV qorincha, rombsimon chuqurcha. Bosh miya nerv yadrolarining rombsimon chuqurchada joylashishi"
      },
      description: {
        en: "Fourth ventricle and rhomboid fossa anatomy with cranial nerve nuclei locations",
        ru: "Анатомия четвертого желудочка и ромбовидной ямки с расположением ядер черепных нервов",
        uz: "To'rtinchi qorincha va rombsimon chuqurcha anatomiyasi bosh miya nerv yadrolari joylashuvi bilan"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_6",
      name: {
        en: "Structure of the midbrain and age-related characteristics",
        ru: "Строение среднего мозга и возрастные особенности",
        uz: "O'rta miyaning tuzilishi va yoshga oid xususiyatlari"
      },
      description: {
        en: "Midbrain anatomy, pathways, and age-related changes",
        ru: "Анатомия среднего мозга, пути и возрастные изменения",
        uz: "O'rta miya anatomiyasi, yo'llari va yoshga oid o'zgarishlar"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_7",
      name: {
        en: "The structure of the diencephalon. The thalami. The hypothalamus, the third ventricle. Age-related features",
        ru: "Строение промежуточного мозга. Таламусы. Гипоталамус, третий желудочек. Возрастные особенности",
        uz: "Oraliq miyaning tuzilishi. Talamuslar. Gipotalamus, uchinchi qorincha. Yoshga oid xususiyatlar"
      },
      description: {
        en: "Diencephalon, thalamus, hypothalamus, and third ventricle anatomy with age features",
        ru: "Анатомия промежуточного мозга, таламуса, гипоталамуса и третьего желудочка с возрастными особенностями",
        uz: "Oraliq miya, talamus, gipotalamus va uchinchi qorincha anatomiyasi yosh xususiyatlari bilan"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_8",
      name: {
        en: "The telencephalon and its age-related characteristics. White matter of the hemispheres",
        ru: "Конечный мозг и его возрастные особенности. Белое вещество полушарий",
        uz: "So'nggi miya va uning yoshga oid xususiyatlari. Yarimsharlarning oq moddasi"
      },
      description: {
        en: "Telencephalon structure, cerebral hemispheres, and white matter with age considerations",
        ru: "Структура конечного мозга, полушарий и белого вещества с учетом возрастных особенностей",
        uz: "So'nggi miya tuzilishi, miya yarimsharlari va oq modda yosh xususiyatlari bilan"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_9",
      name: {
        en: "Basal ganglia. Lateral ventricles",
        ru: "Базальные ганглии. Боковые желудочки",
        uz: "Bazal gangliyalar. Yon qorinchalar"
      },
      description: {
        en: "Basal ganglia structure and lateral ventricles anatomy",
        ru: "Структура базальных ганглиев и анатомия боковых желудочков",
        uz: "Bazal gangliyalar tuzilishi va yon qorinchalar anatomiyasi"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_10",
      name: {
        en: "The cerebral cortex, its relief. Sulci and convolutions. The location of centers in the cortex. The membranes of the brain",
        ru: "Кора головного мозга, ее рельеф. Борозды и извилины. Расположение центров в коре. Оболочки мозга",
        uz: "Miya po'stlog'i, uning relyefi. Egat va qaytarmalar. Markazlarning po'stlogda joylashishi. Miya pardalari"
      },
      description: {
        en: "Cerebral cortex structure, sulci, gyri, cortical centers, and meninges",
        ru: "Структура коры головного мозга, борозды, извилины, корковые центры и мозговые оболочки",
        uz: "Miya po'stlog'i tuzilishi, egatlar, qaytarmalar, po'stlog markazlari va miya pardalari"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_11",
      name: {
        en: "Simple reflex arc. Sensory pathways",
        ru: "Простая рефлекторная дуга. Сенсорные пути",
        uz: "Oddiy refleks yoyi. Sezuvchi yo'llar"
      },
      description: {
        en: "Reflex arc components and sensory neural pathways",
        ru: "Компоненты рефлекторной дуги и сенсорные нервные пути",
        uz: "Refleks yoyi komponentlari va sezuvchi nerv yo'llari"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_12",
      name: {
        en: "Motor pathways",
        ru: "Двигательные пути",
        uz: "Harakat yo'llari"
      },
      description: {
        en: "Motor neural pathways and conduction systems",
        ru: "Двигательные нервные пути и проводящие системы",
        uz: "Harakat nerv yo'llari va o'tkazuvchanlik tizimlari"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_13",
      name: {
        en: "Formation of cerebral nerves. I, II, III pairs of cerebral nerves",
        ru: "Формирование черепных нервов. I, II, III пары черепных нервов",
        uz: "Bosh miya nervlarining shakllanishi. I, II, III juft bosh miya nervlari"
      },
      description: {
        en: "Development and anatomy of cranial nerves I (Olfactory), II (Optic), III (Oculomotor)",
        ru: "Развитие и анатомия черепных нервов I (обонятельный), II (зрительный), III (глазодвигательный)",
        uz: "Bosh miya nervlari I (hid bilish), II (ko'rish), III (ko'z harakati) juftlarining rivojlanishi va anatomiyasi"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_14",
      name: {
        en: "Formation of cerebral nerves. IV, VI, XII pairs of cerebral nerves",
        ru: "Формирование черепных нервов. IV, VI, XII пары черепных нервов",
        uz: "Bosh miya nervlarining shakllanishi. IV, VI, XII juft bosh miya nervlari"
      },
      description: {
        en: "Development and anatomy of cranial nerves IV (Trochlear), VI (Abducens), XII (Hypoglossal)",
        ru: "Развитие и анатомия черепных нервов IV (блоковый), VI (отводящий), XII (подъязычный)",
        uz: "Bosh miya nervlari IV (bloksimon), VI (chetlatuvchi), XII (til osti) juftlarining rivojlanishi va anatomiyasi"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_15",
      name: {
        en: "Trigeminal autonomic nerve. Trigeminal ganglia. VIII pair of cerebral nerves",
        ru: "Тройничный вегетативный нерв. Тройничный ганглий. VIII пара черепных нервов",
        uz: "Uch shoxli avtonom nerv. Uch shoxli gangliya. VIII juft bosh miya nervi"
      },
      description: {
        en: "Trigeminal nerve (V), trigeminal ganglion, and vestibulocochlear nerve (VIII)",
        ru: "Тройничный нерв (V), тройничный ганглий и преддверно-улитковый нерв (VIII)",
        uz: "Uch shoxli nerv (V), uch shoxli gangliya va vestibulokoxlear nerv (VIII)"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_16",
      name: {
        en: "IX, X, XI pairs of cranial nerves",
        ru: "IX, X, XI пары черепных нервов",
        uz: "IX, X, XI juft bosh miya nervlari"
      },
      description: {
        en: "Glossopharyngeal (IX), Vagus (X), and Accessory (XI) nerves anatomy and function",
        ru: "Анатомия и функции языкоглоточного (IX), блуждающего (X) и добавочного (XI) нервов",
        uz: "Til-halqum (IX), aylanib yuruvchi (X) va qo'shimcha (XI) nervlarining anatomiyasi va funktsiyasi"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_17",
      name: {
        en: "X pair of vagus nerves. Branches of the cervical, thoracic, and abdominal divisions. Structure and age-related characteristics",
        ru: "X пара блуждающих нервов. Ветви шейного, грудного и брюшного отделов. Структура и возрастные особенности",
        uz: "X juft aylanib yuruvchi nervlar. Bo'yin, ko'krak va qorin bo'limlarining shoxlari. Tuzilishi va yoshga oid xususiyatlari"
      },
      description: {
        en: "Vagus nerve (X) branches in cervical, thoracic, and abdominal regions with age characteristics",
        ru: "Ветви блуждающего нерва (X) в шейной, грудной и брюшной областях с возрастными особенностями",
        uz: "Aylanib yuruvchi nerv (X) shoxlarining bo'yin, ko'krak va qorin sohalarida joylashishi va yosh xususiyatlari"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_18",
      name: {
        en: "Functional anatomy of the peripheral nervous system. Formation of the spinal plexus. Posterior and anterior branches. Thoracic nerves. Cervical plexus",
        ru: "Функциональная анатомия периферической нервной системы. Формирование спинномозгового сплетения. Задние и передние ветви. Грудные нервы. Шейное сплетение",
        uz: "Periferik asab tizimining funksional anatomiyasi. Orqa miya chigali. Orqa va oldingi shoxlar. Ko'krak nervlari. Bo'yin chigali"
      },
      description: {
        en: "PNS anatomy, spinal plexus formation, nerve branches, and cervical plexus",
        ru: "Анатомия ПНС, формирование спинномозгового сплетения, ветви нервов и шейное сплетение",
        uz: "PAS anatomiyasi, orqa miya chigali, nerv shoxlari va bo'yin chigali"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_19",
      name: {
        en: "Formation of the brachial plexus and its short branches. Long branches of the brachial plexus. Innervation of the skin of the arm",
        ru: "Формирование плечевого сплетения и его короткие ветви. Длинные ветви плечевого сплетения. Иннервация кожи руки",
        uz: "Yelka chigalining shakllanishi va uning qisqa shoxlari. Yelka chigalining uzun shoxlari. Qo'l terisining innervatsiyasi"
      },
      description: {
        en: "Brachial plexus formation, branches, and arm skin innervation",
        ru: "Формирование плечевого сплетения, ветви и иннервация кожи руки",
        uz: "Yelka chigali, uning shoxlari va qo'l terisining innervatsiyasi"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_20",
      name: {
        en: "Lumbar plexus. Formation of the sacral plexus and its branches. Innervation of the skin of the lower limb",
        ru: "Поясничное сплетение. Формирование крестцового сплетения и его ветви. Иннервация кожи нижней конечности",
        uz: "Bel chigali. Son chigalining shakllanishi va uning shoxlari. Pastki oyoq terisining innervatsiyasi"
      },
      description: {
        en: "Lumbar and sacral plexuses formation, branches, and lower limb skin innervation",
        ru: "Формирование поясничного и крестцового сплетений, ветви и иннервация кожи нижней конечности",
        uz: "Bel va son chigallarining shakllanishi, shoxlari va pastki oyoq terisining innervatsiyasi"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_21",
      name: {
        en: "Sympathetic and parasympathetic divisions of the autonomic nervous system",
        ru: "Симпатический и парасимпатический отделы вегетативной нервной системы",
        uz: "Avtonom asab tizimining simpatik va parasimpatik bo'limlari"
      },
      description: {
        en: "ANS sympathetic and parasympathetic divisions anatomy and function",
        ru: "Анатомия и функции симпатического и парасимпатического отделов ВНС",
        uz: "AAT simpatik va parasimpatik bo'limlarining anatomiyasi va funktsiyasi"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_22",
      name: {
        en: "Organ of vision. Structure of the eyeball and its age-related changes. Accessory apparatus of the eye. Visual pathways. Cranial nerve II (Optic nerve)",
        ru: "Орган зрения. Структура глазного яблока и его возрастные изменения. Вспомогательный аппарат глаза. Зрительные пути. II пара черепных нервов (Зрительный нерв)",
        uz: "Ko'rish organi. Ko'z olmasining tuzilishi va uning yoshga oid o'zgarishlari. Ko'zning yordamchi apparati. Ko'rish yo'llari. II juft bosh miya nervi (Ko'rish nervi)"
      },
      description: {
        en: "Eye anatomy, eyeball structure, visual pathways, and optic nerve (II)",
        ru: "Анатомия глаза, структура глазного яблока, зрительные пути и зрительный нерв (II)",
        uz: "Ko'z anatomiyasi, ko'z olmasi tuzilishi, ko'rish yo'llari va ko'rish nervi (II)"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_23",
      name: {
        en: "Organ of hearing. Functional and age-related anatomy of the external and middle ear. Inner ear. Cranial nerve VIII (Vestibulocochlear nerve). Auditory and vestibular pathways",
        ru: "Орган слуха. Функциональная и возрастная анатомия наружного и среднего уха. Внутреннее ухо. VIII пара черепных нервов (Преддверно-улитковый нерв). Слуховые и вестибулярные пути",
        uz: "Eshitish organi. Tashqi va o'rta quloqning funksional va yosh anatomiyasi. Ichki quloq. VIII juft bosh miya nervi (Vestibulokoxlear nerv). Eshitish va vestibulyar yo'llar"
      },
      description: {
        en: "Ear anatomy, external/middle/inner ear, vestibulocochlear nerve (VIII), auditory and vestibular pathways",
        ru: "Анатомия уха, наружное/среднее/внутреннее ухо, преддверно-улитковый нерв (VIII), слуховые и вестибулярные пути",
        uz: "Quloq anatomiyasi, tashqi/o'rta/ichki quloq, vestibulokoxlear nerv (VIII), eshitish va vestibulyar yo'llar"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    },
    {
      id: "topic_2_24",
      name: {
        en: "Skin and its appendages: hair, nails, and mammary gland. Auditory and olfactory sensory systems. Cranial nerve I (Olfactory nerve)",
        ru: "Кожа и ее придатки: волосы, ногти и молочная железа. Слуховая и обонятельная сенсорные системы. I пара черепных нервов (Обонятельный нерв)",
        uz: "Teri va uning qo'shimchalari: soch, tirnoq va sut bezi. Eshitish va hid bilish sensor tizimlari. I juft bosh miya nervi (Hid bilish nervi)"
      },
      description: {
        en: "Skin, hair, nails, mammary gland anatomy, auditory/olfactory systems, and olfactory nerve (I)",
        ru: "Анатомия кожи, волос, ногтей, молочной железы, слуховая/обонятельная системы и обонятельный нерв (I)",
        uz: "Teri, soch, tirnoq, sut bezining anatomiyasi, eshitish/hid bilish tizimlari va hid bilish nervi (I)"
      },
      image: "https://images.unsplash.com/photo-1559757148-5c350d0d3c56?w=800&auto=format&fit=crop",
      youtube: "https://youtube.com/watch?v=example"
    }
  ];

  // 2nd grade subject containing all 24 topics as a single subject
  const secondGradeSubject: Subject = {
    id: "subject_2_1",
    name: {
      en: "Neuroanatomy and Sensory Systems",
      ru: "Нейроанатомия и сенсорные системы",
      uz: "Neyroanatomiya va sensor tizimlar"
    },
    topics: secondGradeTopics
  };

  // Create 2nd grade with the subject
  const secondGrade: Grade = {
    id: 2,
    title: {
      en: "Second Year",
      ru: "Второй курс",
      uz: "Ikkinchi kurs"
    },
    description: {
      en: "Advanced neuroanatomy, cranial nerves, and sensory systems - complete 24-topic course",
      ru: "Продвинутая нейроанатомия, черепные нервы и сенсорные системы - полный курс из 24 тем",
      uz: "Ilg'or neyroanatomiya, bosh miya nervlari va sensor tizimlar - 24 mavzudan iborat to'liq kurs"
    },
    status: {
      en: "Active",
      ru: "Доступен",
      uz: "Faol"
    },
    subjects: [secondGradeSubject]
  };

  // Update grades to include 2nd grade
  const updatedGrades = { ...grades, 2: secondGrade };

  if (page === "language") {
    return (
      <div className="min-h-screen bg-[#F4EEE2] text-[#2A2420]">
        <div
          className="pointer-events-none fixed inset-0 opacity-[0.05]"
          style={{
            backgroundImage:
              "repeating-linear-gradient(0deg, #2A2420 0, #2A2420 1px, transparent 1px, transparent 28px), repeating-linear-gradient(90deg, #2A2420 0, #2A2420 1px, transparent 1px, transparent 28px)",
          }}
        />
        <div className="relative mx-auto flex min-h-screen max-w-4xl flex-col items-center justify-center px-6 py-20 text-center">
          <div className="rounded-[28px] border border-[#2A2420]/10 bg-[#FBF8F1] p-10 shadow-[0_30px_90px_rgba(42,36,32,0.10)] sm:p-14">
            <p className="mb-4 font-mono uppercase tracking-[0.4em] text-xs text-[#A3382E]">CAMU · Plate I</p>
            <h1 className="text-5xl font-black font-serif tracking-tight text-[#2A2420] sm:text-6xl">{tx.title}</h1>
            <div className="mx-auto mt-6 h-px w-24 bg-[#A3382E]/40" />
            <p className="mt-6 max-w-2xl text-base leading-8 text-[#2A2420]/65">{tx.chooseLanguage}</p>
            <div className="mt-10 flex flex-wrap justify-center gap-4">
              {(["en", "ru", "uz"] as Language[]).map((lang) => (
                <Button key={lang} variant={language === lang ? "primary" : "secondary"} onClick={() => setLanguage(lang)}>
                  {lang === "en" ? "English" : lang === "ru" ? "Русский" : "O'zbekcha"}
                </Button>
              ))}
            </div>
            <div className="mt-10">
              <Button onClick={() => setPage("main")} className="w-full sm:w-auto">{tx.study}</Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // MAIN PAGE - Updated to use updatedGrades
  if (page === "main") {
    const mainGradeList = Object.values(updatedGrades) as Grade[];
    return (
      <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between gap-4">
            <Button variant="ghost" onClick={() => setPage("language")}>← {tx.back}</Button>
            <Button variant="secondary" onClick={() => setPage("developers")}>{tx.developersButton}</Button>
          </div>
          <div className="mt-8 flex flex-col gap-6 border-b border-[#2A2420]/10 pb-10 lg:flex-row lg:items-end lg:justify-between">
            <div className="space-y-4">
              <Badge>CAMU</Badge>
              <h1 className="text-5xl font-black font-serif text-[#2A2420]">{tx.title}</h1>
              <p className="max-w-3xl text-lg leading-8 text-[#2A2420]/65">Select your grade to begin your anatomy journey</p>
            </div>
          </div>
          <div className="mt-10 grid gap-6 lg:grid-cols-2">
            {mainGradeList.map((grade) => (
              <GradeCard
                key={grade.id}
                grade={grade}
                language={language}
                tx={tx}
                onSelect={() => {
                  setSelectedGrade(grade.id);
                  setSelectedSubject(null);
                  setSelectedTopic(null);
                  setPage("grade");
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // GRADE PAGE - Updated to use updatedGrades
  if (page === "grade") {
    const gradeData = updatedGrades[selectedGrade];
    return (
      <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
        <div className="mx-auto max-w-6xl">
          <div className="flex items-center justify-between gap-4">
            <Button variant="ghost" onClick={() => setPage("main")}>← {tx.back}</Button>
            <Badge>{gradeData.status[language]}</Badge>
          </div>
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.7fr_0.9fr]">
            <Card className="p-8">
              <div className="flex flex-col gap-4 border-b border-[#2A2420]/8 pb-8">
                <PlateNumber n={gradeData.id} />
                <h1 className="text-4xl font-black font-serif text-[#2A2420]">{gradeData.title[language]}</h1>
                <p className="max-w-3xl text-[#2A2420]/65 leading-8">{gradeData.description[language]}</p>
              </div>
              <div className="mt-8 grid gap-5">
                {gradeData.subjects.map((subject, index) => (
                  <SubjectList
                    key={subject.id}
                    subject={subject}
                    index={index}
                    language={language}
                    completedTopics={completedTopics}
                    tx={tx}
                    onSelectSubject={(subject) => {
                      setSelectedSubject(subject);
                      setSelectedTopic(null);
                      setPage("subjects");
                    }}
                  />
                ))}
              </div>
            </Card>

            <aside className="space-y-6">
              <Card className="p-8">
                <div className="space-y-4">
                  <p className="text-xs font-mono uppercase tracking-[0.24em] text-[#A3382E]">{tx.progress}</p>
                  <div className="text-4xl font-black font-serif text-[#2A2420]">{progress}%</div>
                  <ProgressBar progress={progress} />
                </div>
              </Card>
              <Card className="p-8">
                <div className="space-y-4">
                  <h2 className="text-2xl font-semibold font-serif text-[#2A2420]">{tx.teacherOnly}</h2>
                  <p className="text-[#2A2420]/60 leading-7">{tx.teacherPassword}</p>
                  <input
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && unlockTest()}
                    placeholder={tx.teacherPassword}
                    className="w-full rounded-2xl border border-[#2A2420]/15 bg-white px-4 py-3 text-[#2A2420] placeholder:text-[#2A2420]/35 outline-none focus:border-[#A3382E] focus:ring-2 focus:ring-[#A3382E]/15"
                  />
                  <Button onClick={unlockTest}>{tx.unlockTest}</Button>
                  {statusMessage ? <p className="text-sm text-[#2A2420]/65">{statusMessage}</p> : null}
                </div>
              </Card>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  // SUBJECTS PAGE
  if (page === "subjects" && selectedSubject) {
    return (
      <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
        <div className="mx-auto max-w-6xl">
          <Button variant="ghost" onClick={() => setPage("grade")}>← {tx.back}</Button>
          <div className="mt-8 space-y-4 border-b border-[#2A2420]/10 pb-8">
            <Badge>{selectedSubject.id}</Badge>
            <h1 className="text-4xl font-black font-serif text-[#2A2420]">{selectedSubject.name[language]}</h1>
            <p className="max-w-3xl text-[#2A2420]/65 leading-8">{tx.selectTopic}</p>
          </div>
          <div className="mt-10 grid gap-5">
            {selectedSubject.topics.map((topic, index) => (
              <TopicCard
                key={topic.id}
                topic={topic}
                index={index}
                language={language}
                completed={Boolean(completedTopics[topic.id])}
                tx={tx}
                onSelect={() => {
                  setSelectedTopic(topic);
                  setPage("topic");
                }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // TOPIC PAGE
  if (page === "topic" && selectedTopic) {
    return (
      <TopicDetail
        topic={selectedTopic}
        language={language}
        lesson={lesson}
        onBack={() => setPage("subjects")}
        onMarkComplete={() => markCompleted(selectedTopic.id)}
        completed={Boolean(completedTopics[selectedTopic.id])}
        tx={tx}
        progress={progress}
      />
    );
  }

  // COMPLETED PAGE - Updated to use updatedGrades
  if (page === "completed") {
    const allTopicsFromGrades = Object.values(updatedGrades).flatMap((grade) => 
      grade.subjects.flatMap((subject) => subject.topics)
    );
    return (
      <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
        <div className="mx-auto max-w-6xl">
          <Button variant="ghost" onClick={() => setPage("main")}>← {tx.back}</Button>
          <div className="mt-8 space-y-4 border-b border-[#2A2420]/10 pb-8">
            <h1 className="text-4xl font-black font-serif text-[#2A2420]">{tx.completedTopics}</h1>
          </div>
          <div className="mt-8 grid gap-5">
            {allTopicsFromGrades.filter((topic) => completedTopics[topic.id]).map((topic, index) => (
              <Card key={topic.id} className="p-6">
                <PlateNumber n={index + 1} />
                <h2 className="mt-2 text-2xl font-semibold font-serif text-[#2A2420]">{topic.name[language]}</h2>
                <p className="mt-3 text-[#2A2420]/60 leading-7">{topic.description[language]}</p>
              </Card>
            ))}
            {allTopicsFromGrades.filter((topic) => completedTopics[topic.id]).length === 0 ? (
              <p className="text-[#2A2420]/55">{tx.notCompleted}</p>
            ) : null}
          </div>
        </div>
      </div>
    );
  }

  // DEVELOPERS PAGE
  if (page === "developers") {
    return (
      <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
        <div className="mx-auto max-w-5xl">
          <Button variant="ghost" onClick={() => setPage("main")}>← {tx.back}</Button>
          <Card className="mt-8 p-10">
            <Badge className="mb-4">CAMU</Badge>
            <h1 className="text-4xl font-black font-serif text-[#2A2420]">{tx.developersTitle}</h1>
            <p className="mt-5 text-lg font-serif leading-8 text-[#2A2420]/75">{tx.developersList}</p>
            <p className="mt-8 text-[#2A2420]/55">{tx.developerInfo}</p>
            <p className="mt-2 text-[#2A2420]/55">{tx.developedBy}</p>
            <div className="mt-10 grid gap-5 border-t border-[#2A2420]/8 pt-10 sm:grid-cols-3">
              {teamMembers.map((member, index) => (
                <Card key={member.name} className="p-6">
                  <PlateNumber n={index + 1} />
                  <h3 className="mt-3 text-lg font-semibold font-serif leading-snug text-[#2A2420]">{member.name}</h3>
                  <p className="mt-1 font-mono text-xs uppercase tracking-[0.18em] text-[#2A2420]/45">{member.born}</p>
                  <p className="mt-4 text-sm leading-7 text-[#2A2420]/65">{member.role[language]}</p>
                </Card>
              ))}
            </div>
            <div className="mt-10 flex flex-wrap gap-3 border-t border-[#2A2420]/8 pt-8">
              <Button onClick={() => setPage("main")}>{tx.returnHome}</Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  // TEST PAGE
  if (page === "test") {
    return (
      <div className="min-h-screen bg-[#F4EEE2] px-6 py-10 text-[#2A2420]">
        <div className="mx-auto max-w-4xl">
          <Button variant="ghost" onClick={() => setPage("grade")}>← {tx.back}</Button>
          <Card className="mt-12 p-14 text-center">
            <Badge className="mb-6">CAMU · Test</Badge>
            <h1 className="text-5xl font-black font-serif text-[#2A2420]">
              {language === "ru" ? "Тест" : language === "uz" ? "Test" : "Test"}
            </h1>
            <div className="mx-auto mt-6 h-px w-24 bg-[#A3382E]/40" />
            <div className="mt-10 flex flex-col items-center gap-4">
              <div className="flex h-20 w-20 items-center justify-center rounded-full border-2 border-[#A3382E]/30 bg-[#A3382E]/8">
                <span className="text-3xl">⏳</span>
              </div>
              <p className="mt-4 text-xl font-serif text-[#2A2420]">
                {language === "ru"
                  ? "Тест находится в разработке"
                  : language === "uz"
                  ? "Test tayyorlanmoqda"
                  : "Test is being prepared"}
              </p>
              <p className="mt-2 max-w-md text-[#2A2420]/55 leading-7">
                {language === "ru"
                  ? "Пожалуйста, проверьте позже. Мы работаем над созданием теста."
                  : language === "uz"
                  ? "Iltimos, keyinroq tekshiring. Biz test ustida ishlamoqdamiz."
                  : "Please check back soon. We are working on putting together the test."}
              </p>
            </div>
            <div className="mt-12">
              <Button variant="ghost" onClick={() => setPage("grade")}>{tx.back}</Button>
            </div>
          </Card>
        </div>
      </div>
    );
  }

  return null;
}