import {useState,useEffect} from "react";

export type Language = "en" | "fa";

const dictionary: Record<string,string> = {
  "Solar system": "منظومه شمسی",
  "Star atlas": "نقشه ستارگان",
  "Telescope": "تلسکوپ",
  "Black hole": "سیاه‌چاله",
  "Gravity lab": "آزمایشگاه جاذبه",
  "Planet archive": "دایرةالمعارف سیارات",
  "Size comparison": "مقایسه اندازه‌ها",
  "Galaxies": "کهکشان‌ها",
  "NASA archive": "آرشیو ناسا",
  "Mission history": "تاریخچه مأموریت‌ها",
  "Signal receiver": "دریافت سیگنال",
  "Expeditions": "اکتشافات",
  "Asteroid game": "بازی سیارک",
  "Terminal": "ترمینال",
  "OBSERVATORY": "رصدخانه",
  "DEEP SPACE": "اعماق فضا",
  "EARTH TELEMETRY": "اطلاعات زمین",
  "SIGNAL ANALYZER": "تحلیلگر سیگنال",
  "ORBITAL TRACKING": "ردیابی مداری",
  "OBSERVATORY CLOCK": "ساعت رصدخانه",
  "SYSTEM TERMINAL": "ترمینال سیستم",
  "SYSTEM ONLINE": "سیستم آنلاین",
  "MISSION CONTROL": "مرکز کنترل مأموریت",
  "OPEN NASA ARCHIVE": "باز کردن آرشیو ناسا",
  "SCAN SIGNAL": "اسکن سیگنال",
  "TILE WINDOWS": "مرتب‌سازی پنجره‌ها",
  "PHOTO": "تصویر",
  "VIDEO": "ویدیو",
  "PREV": "قبلی",
  "NEXT": "بعدی",
  "SOURCE": "منبع",
  "SEARCH APPS": "جستجوی برنامه‌ها",
  "THE UNKNOWN": "ناشناخته‌ها",
  "BEGIN MISSION": "شروع مأموریت",
  "CLASSIFIED ARCHIVE": "آرشیو محرمانه",
  "DECODE SIGNAL": "رمزگشایی سیگنال",
  "VIEW ALERT": "نمایش هشدار",
  "ARRANGE": "مرتب‌سازی",
  "ACCESS DENIED": "دسترسی غیرمجاز",
  "AUTHENTICATE": "ورود به سیستم",
  "ACCESS CODE": "رمز عبور",
  "BACK TO V2": "بازگشت به نسخه قبلی",
  "SPACE BLUE": "آبی فضایی",
  "GREEN CRT": "سبز کلاسیک",
  "WINDOWS 95": "ویندوز ۹۵",
  "SOUND ON": "صدا روشن",
  "SOUND OFF": "صدا خاموش",
  "UNIVERSAL TIME": "زمان جهانی",
  "INCOMING TRANSMISSION": "پیام دریافتی",
  "RESEARCHER NOTEBOOK": "دفترچه محقق",
  "RUN SIMULATION": "اجرای شبیه‌سازی",
  "RESTART": "شروع مجدد",
  "TRANSMIT": "ارسال پیام",
  "DECODE": "رمزگشایی",
  "ACKNOWLEDGE": "تأیید هشدار",
  "PLAY AMBIENT": "پخش موسیقی فضایی",
  "STOP AMBIENT": "توقف موسیقی"
};

let currentLanguage: Language =
  localStorage.getItem("astral-language") === "fa" ? "fa" : "en";

const listeners = new Set<() => void>();

export function setAstralLanguage(language: Language) {
  currentLanguage = language;

  try {
    localStorage.setItem("astral-language", language);
  } catch {}

  document.documentElement.lang = language;

  listeners.forEach(listener => listener());
}

export function useLanguage() {
  const [language, update] = useState<Language>(currentLanguage);

  useEffect(() => {
    const sync = () => update(currentLanguage);

    listeners.add(sync);
    sync();

    document.documentElement.lang = currentLanguage;

    return () => {
      listeners.delete(sync);
    };
  }, []);

  const t = (text: string) =>
    language === "fa" ? dictionary[text] || text : text;

  const toggle = () =>
    setAstralLanguage(currentLanguage === "en" ? "fa" : "en");

  return {
    language,
    setLanguage: setAstralLanguage,
    t,
    toggle
  };
}