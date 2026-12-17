
import React, { useEffect, useMemo, useRef, useState } from "react";
import {
  Capacitor
} from "@capacitor/core";
import {
  MessageCircle, Image as ImageIcon, Languages, Mic, Volume2,
  Copy, Check, Send, Plus, Trash2, Download, Settings, Moon,
  Sun, Music, Wand2, Home, Menu, X, Globe, ArrowRightLeft,
  Loader2, Code2, StopCircle, ExternalLink, Sparkles
} from "lucide-react";
import { SpeechRecognition } from "@capacitor-community/speech-recognition";
import { TextToSpeech } from "@capacitor-community/text-to-speech";

const AI_SERVER =
  "https://my-ai-2027.zainabwahman932-c9a.workers.dev";

const MUSIC_URL = "https://heartmula.com/";

const LANGUAGES = [
  ["ar", "العربية"], ["en", "English"], ["fr", "Français"],
  ["es", "Español"], ["de", "Deutsch"], ["it", "Italiano"],
  ["pt", "Português"], ["tr", "Türkçe"], ["ru", "Русский"],
  ["zh", "中文"], ["ja", "日本語"], ["ko", "한국어"],
  ["hi", "हिन्दी"], ["ur", "اردو"], ["fa", "فارسی"],
  ["id", "Bahasa Indonesia"], ["ms", "Bahasa Melayu"],
  ["bn", "বাংলা"], ["ta", "தமிழ்"], ["th", "ไทย"],
  ["vi", "Tiếng Việt"], ["nl", "Nederlands"], ["pl", "Polski"],
  ["uk", "Українська"], ["sv", "Svenska"], ["no", "Norsk"],
  ["da", "Dansk"], ["fi", "Suomi"], ["el", "Ελληνικά"],
  ["he", "עברית"], ["sw", "Kiswahili"], ["am", "አማርኛ"],
  ["ro", "Română"], ["hu", "Magyar"], ["cs", "Čeština"],
  ["sr", "Српски"], ["hr", "Hrvatski"], ["bg", "Български"],
  ["fil", "Filipino"], ["ne", "नेपाली"], ["ps", "پښتو"],
  ["ku", "Kurdî"], ["az", "Azərbaycanca"], ["uz", "O‘zbek"],
  ["kk", "Қазақша"], ["my", "မြန်မာ"], ["km", "ខ្មែរ"],
  ["lo", "ລາວ"], ["et", "Eesti"], ["lt", "Lietuvių"],
  ["lv", "Latviešu"], ["ga", "Gaeilge"], ["ca", "Català"]
];

const WORDS = {
  ar: {
    home: "الرئيسية", chat: "الدردشة", images: "الصور",
    translate: "الترجمة", music: "استوديو الأغاني",
    gallery: "معرض الصور", settings: "الإعدادات",
    welcome: "مرحبًا بك في MY AI 2027",
    subtitle: "مساعدك الذكي للدردشة والإبداع والتعلم",
    message: "اكتب رسالتك هنا...", send: "إرسال",
    newChat: "محادثة جديدة", chooseLanguage: "لغة التطبيق",
    source: "النص الأصلي", target: "ترجم إلى",
    translateNow: "ترجم الآن", copy: "نسخ",
    copied: "تم النسخ", listening: "أستمع إليك...",
    promptImage: "اكتب وصف الصورة التي تريد إنشاءها",
    generate: "إنشاء", promptMusic: "اكتب فكرة الأغنية",
    dark: "الوضع الداكن", light: "الوضع الفاتح",
    clear: "مسح", stop: "إيقاف", loading: "جارٍ العمل...",
    auto: "اكتشاف تلقائي", result: "النتيجة",
    languageSaved: "تم تغيير لغة التطبيق"
  },
  en: {
    home: "Home", chat: "Chat", images: "Images",
    translate: "Translator", music: "Music Studio",
    gallery: "Gallery", settings: "Settings",
    welcome: "Welcome to MY AI 2027",
    subtitle: "Your smart assistant for chat, creativity and learning",
    message: "Type your message...", send: "Send",
    newChat: "New chat", chooseLanguage: "App language",
    source: "Original text", target: "Translate to",
    translateNow: "Translate", copy: "Copy",
    copied: "Copied", listening: "Listening...",
    promptImage: "Describe the image you want to create",
    generate: "Generate", promptMusic: "Describe your song idea",
    dark: "Dark mode", light: "Light mode",
    clear: "Clear", stop: "Stop", loading: "Working...",
    auto: "Auto detect", result: "Result",
    languageSaved: "App language changed"
  },
  fr: {
    home: "Accueil", chat: "Discussion", images: "Images",
    translate: "Traduction", music: "Studio musical",
    gallery: "Galerie", settings: "Paramètres",
    welcome: "Bienvenue sur MY AI 2027",
    subtitle: "Votre assistant intelligent",
    message: "Écrivez votre message...", send: "Envoyer",
    newChat: "Nouvelle discussion", chooseLanguage: "Langue de l’application",
    source: "Texte original", target: "Traduire en",
    translateNow: "Traduire", copy: "Copier",
    copied: "Copié", listening: "Écoute...",
    promptImage: "Décrivez l’image à créer",
    generate: "Générer", promptMusic: "Décrivez votre chanson",
    dark: "Mode sombre", light: "Mode clair",
    clear: "Effacer", stop: "Arrêter", loading: "Chargement...",
    auto: "Détection automatique", result: "Résultat",
    languageSaved: "Langue modifiée"
  },
  es: {
    home: "Inicio", chat: "Chat", images: "Imágenes",
    translate: "Traductor", music: "Estudio musical",
    gallery: "Galería", settings: "Configuración",
    welcome: "Bienvenido a MY AI 2027",
    subtitle: "Tu asistente inteligente",
    message: "Escribe tu mensaje...", send: "Enviar",
    newChat: "Nuevo chat", chooseLanguage: "Idioma de la aplicación",
    source: "Texto original", target: "Traducir a",
    translateNow: "Traducir", copy: "Copiar",
    copied: "Copiado", listening: "Escuchando...",
    promptImage: "Describe la imagen que quieres crear",
    generate: "Generar", promptMusic: "Describe tu canción",
    dark: "Modo oscuro", light: "Modo claro",
    clear: "Borrar", stop: "Detener", loading: "Procesando...",
    auto: "Detectar automáticamente", result: "Resultado",
    languageSaved: "Idioma cambiado"
  },
  de: {
    home: "Startseite", chat: "Chat", images: "Bilder",
    translate: "Übersetzer", music: "Musikstudio",
    gallery: "Galerie", settings: "Einstellungen",
    welcome: "Willkommen bei MY AI 2027",
    subtitle: "Dein intelligenter Assistent",
    message: "Nachricht eingeben...", send: "Senden",
    newChat: "Neuer Chat", chooseLanguage: "App-Sprache",
    source: "Originaltext", target: "Übersetzen nach",
    translateNow: "Übersetzen", copy: "Kopieren",
    copied: "Kopiert", listening: "Höre zu...",
    promptImage: "Beschreibe das gewünschte Bild",
    generate: "Erstellen", promptMusic: "Beschreibe dein Lied",
    dark: "Dunkelmodus", light: "Hellmodus",
    clear: "Löschen", stop: "Stopp", loading: "Wird geladen...",
    auto: "Automatisch erkennen", result: "Ergebnis",
    languageSaved: "Sprache geändert"
  },
  it: {
    home: "Home", chat: "Chat", images: "Immagini",
    translate: "Traduttore", music: "Studio musicale",
    gallery: "Galleria", settings: "Impostazioni",
    welcome: "Benvenuto su MY AI 2027",
    subtitle: "Il tuo assistente intelligente",
    message: "Scrivi il tuo messaggio...", send: "Invia",
    newChat: "Nuova chat", chooseLanguage: "Lingua dell'app",
    source: "Testo originale", target: "Traduci in",
    translateNow: "Traduci", copy: "Copia",
    copied: "Copiato", listening: "In ascolto...",
    promptImage: "Descrivi l'immagine da creare",
    generate: "Genera", promptMusic: "Descrivi la tua canzone",
    dark: "Modalità scura", light: "Modalità chiara",
    clear: "Cancella", stop: "Ferma", loading: "Elaborazione...",
    auto: "Rilevamento automatico", result: "Risultato",
    languageSaved: "Lingua cambiata"
  },
  tr: {
    home: "Ana sayfa", chat: "Sohbet", images: "Görseller",
    translate: "Çeviri", music: "Müzik stüdyosu",
    gallery: "Galeri", settings: "Ayarlar",
    welcome: "MY AI 2027'ye hoş geldiniz",
    subtitle: "Akıllı asistanınız",
    message: "Mesajınızı yazın...", send: "Gönder",
    newChat: "Yeni sohbet", chooseLanguage: "Uygulama dili",
    source: "Orijinal metin", target: "Şu dile çevir",
    translateNow: "Çevir", copy: "Kopyala",
    copied: "Kopyalandı", listening: "Dinliyorum...",
    promptImage: "Oluşturulacak resmi açıklayın",
    generate: "Oluştur", promptMusic: "Şarkınızı açıklayın",
    dark: "Koyu mod", light: "Açık mod",
    clear: "Temizle", stop: "Durdur", loading: "Yükleniyor...",
    auto: "Otomatik algıla", result: "Sonuç",
    languageSaved: "Dil değiştirildi"
  },
  ru: {
    home: "Главная", chat: "Чат", images: "Изображения",
    translate: "Переводчик", music: "Музыкальная студия",
    gallery: "Галерея", settings: "Настройки",
    welcome: "Добро пожаловать в MY AI 2027",
    subtitle: "Ваш умный помощник",
    message: "Введите сообщение...", send: "Отправить",
    newChat: "Новый чат", chooseLanguage: "Язык приложения",
    source: "Исходный текст", target: "Перевести на",
    translateNow: "Перевести", copy: "Копировать",
    copied: "Скопировано", listening: "Слушаю...",
    promptImage: "Опишите изображение",
    generate: "Создать", promptMusic: "Опишите песню",
    dark: "Тёмная тема", light: "Светлая тема",
    clear: "Очистить", stop: "Стоп", loading: "Загрузка...",
    auto: "Определить автоматически", result: "Результат",
    languageSaved: "Язык изменён"
  },
  zh: {
    home: "首页", chat: "聊天", images: "图片",
    translate: "翻译", music: "音乐工作室",
    gallery: "图库", settings: "设置",
    welcome: "欢迎使用 MY AI 2027",
    subtitle: "您的智能助手",
    message: "输入您的消息...", send: "发送",
    newChat: "新聊天", chooseLanguage: "应用语言",
    source: "原文", target: "翻译成",
    translateNow: "翻译", copy: "复制",
    copied: "已复制", listening: "正在聆听...",
    promptImage: "描述您想创建的图片",
    generate: "生成", promptMusic: "描述您的歌曲",
    dark: "深色模式", light: "浅色模式",
    clear: "清除", stop: "停止", loading: "处理中...",
    auto: "自动检测", result: "结果",
    languageSaved: "语言已更改"
  },
  ja: {
    home: "ホーム", chat: "チャット", images: "画像",
    translate: "翻訳", music: "音楽スタジオ",
    gallery: "ギャラリー", settings: "設定",
    welcome: "MY AI 2027へようこそ",
    subtitle: "あなたのスマートアシスタント",
    message: "メッセージを入力...", send: "送信",
    newChat: "新しいチャット", chooseLanguage: "アプリの言語",
    source: "原文", target: "翻訳先",
    translateNow: "翻訳", copy: "コピー",
    copied: "コピーしました", listening: "聞いています...",
    promptImage: "作成したい画像を説明してください",
    generate: "作成", promptMusic: "曲の内容を説明してください",
    dark: "ダークモード", light: "ライトモード",
    clear: "クリア", stop: "停止", loading: "処理中...",
    auto: "自動検出", result: "結果",
    languageSaved: "言語を変更しました"
  },
  ko: {
    home: "홈", chat: "채팅", images: "이미지",
    translate: "번역", music: "음악 스튜디오",
    gallery: "갤러리", settings: "설정",
    welcome: "MY AI 2027에 오신 것을 환영합니다",
    subtitle: "스마트 AI 비서",
    message: "메시지를 입력하세요...", send: "보내기",
    newChat: "새 채팅", chooseLanguage: "앱 언어",
    source: "원문", target: "번역 언어",
    translateNow: "번역", copy: "복사",
    copied: "복사됨", listening: "듣는 중...",
    promptImage: "만들 이미지 설명",
    generate: "생성", promptMusic: "노래 설명",
    dark: "다크 모드", light: "라이트 모드",
    clear: "지우기", stop: "중지", loading: "처리 중...",
    auto: "자동 감지", result: "결과",
    languageSaved: "언어가 변경되었습니다"
  },
  hi: {
    home: "होम", chat: "चैट", images: "चित्र",
    translate: "अनुवाद", music: "म्यूजिक स्टूडियो",
    gallery: "गैलरी", settings: "सेटिंग्स",
    welcome: "MY AI 2027 में आपका स्वागत है",
    subtitle: "आपका स्मार्ट सहायक",
    message: "अपना संदेश लिखें...", send: "भेजें",
    newChat: "नई चैट", chooseLanguage: "ऐप की भाषा",
    source: "मूल पाठ", target: "इसमें अनुवाद करें",
    translateNow: "अनुवाद करें", copy: "कॉपी",
    copied: "कॉपी हो गया", listening: "सुन रहा हूँ...",
    promptImage: "चित्र का वर्णन करें",
    generate: "बनाएँ", promptMusic: "अपने गाने का वर्णन करें",
    dark: "डार्क मोड", light: "लाइट मोड",
    clear: "मिटाएँ", stop: "रोकें", loading: "काम हो रहा है...",
    auto: "स्वतः पहचानें", result: "परिणाम",
    languageSaved: "भाषा बदल गई"
  },
  ur: {
    home: "ہوم", chat: "چیٹ", images: "تصاویر",
    translate: "ترجمہ", music: "موسیقی اسٹوڈیو",
    gallery: "گیلری", settings: "ترتیبات",
    welcome: "MY AI 2027 میں خوش آمدید",
    subtitle: "آپ کا ذہین معاون",
    message: "اپنا پیغام لکھیں...", send: "بھیجیں",
    newChat: "نئی چیٹ", chooseLanguage: "ایپ کی زبان",
    source: "اصل متن", target: "ترجمہ کریں",
    translateNow: "ترجمہ", copy: "کاپی",
    copied: "کاپی ہوگیا", listening: "سن رہا ہوں...",
    promptImage: "تصویر کی وضاحت کریں",
    generate: "بنائیں", promptMusic: "اپنے گانے کی وضاحت کریں",
    dark: "ڈارک موڈ", light: "لائٹ موڈ",
    clear: "صاف کریں", stop: "روکیں", loading: "کام جاری ہے...",
    auto: "خودکار شناخت", result: "نتیجہ",
    languageSaved: "زبان تبدیل ہوگئی"
  },
  fa: {
    home: "خانه", chat: "گفتگو", images: "تصاویر",
    translate: "ترجمه", music: "استودیو موسیقی",
    gallery: "گالری", settings: "تنظیمات",
    welcome: "به MY AI 2027 خوش آمدید",
    subtitle: "دستیار هوشمند شما",
    message: "پیام خود را بنویسید...", send: "ارسال",
    newChat: "گفتگوی جدید", chooseLanguage: "زبان برنامه",
    source: "متن اصلی", target: "ترجمه به",
    translateNow: "ترجمه", copy: "کپی",
    copied: "کپی شد", listening: "در حال گوش دادن...",
    promptImage: "تصویر مورد نظر را توصیف کنید",
    generate: "ایجاد", promptMusic: "آهنگ خود را توصیف کنید",
    dark: "حالت تاریک", light: "حالت روشن",
    clear: "پاک کردن", stop: "توقف", loading: "در حال پردازش...",
    auto: "تشخیص خودکار", result: "نتیجه",
    languageSaved: "زبان تغییر کرد"
  }
};

const rtlLanguages = new Set(["ar", "fa", "ur", "he", "ps", "ku"]);

function getSaved(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function App() {
  const [language, setLanguage] = useState(
    () => getSaved("myai_language", "ar")
  );
  const [dark, setDark] = useState(
    () => getSaved("myai_dark", false)
  );
  const [page, setPage] = useState("home");
  const [messages, setMessages] = useState(
    () => getSaved("myai_messages", [])
  );
  const [input, setInput] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");
  const [images, setImages] = useState(
    () => getSaved("myai_gallery", [])
  );
  const [imagePrompt, setImagePrompt] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [translatedText, setTranslatedText] = useState("");
  const [targetLanguage, setTargetLanguage] = useState("en");
  const [sourceLanguage, setSourceLanguage] = useState("auto");
  const [musicIdea, setMusicIdea] = useState("");
  const [lyrics, setLyrics] = useState("");
  const [musicMode, setMusicMode] = useState("ai");
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  const t = (key) =>
    WORDS[language]?.[key] || WORDS.en[key] || key;

  const isRTL = rtlLanguages.has(language);
  const native = Capacitor.isNativePlatform();

  useEffect(() => {
    localStorage.setItem("myai_language", JSON.stringify(language));
    document.documentElement.lang = language;
    document.documentElement.dir = isRTL ? "rtl" : "ltr";
  }, [language, isRTL]);

  useEffect(() => {
    localStorage.setItem("myai_dark", JSON.stringify(dark));
  }, [dark]);

  useEffect(() => {
    localStorage.setItem("myai_messages", JSON.stringify(messages));
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  useEffect(() => {
    localStorage.setItem("myai_gallery", JSON.stringify(images));
  }, [images]);

  const notify = (message) => {
    setNotice(message);
    window.setTimeout(() => setNotice(""), 2300);
  };

  async function copyText(text) {
    try {
      await navigator.clipboard.writeText(String(text || ""));
      notify(t("copied"));
    } catch {
      const area = document.createElement("textarea");
      area.value = String(text || "");
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      area.remove();
      notify(t("copied"));
    }
  }

  async function callAI(body) {
    const response = await fetch(AI_SERVER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body)
    });

    const raw = await response.text();
    if (!raw) throw new Error("الخادم أعاد استجابة فارغة");
    let data;
    try {
      data = JSON.parse(raw);
    } catch {
      throw new Error("استجابة الخادم ليست JSON صالحًا: " + raw.slice(0, 180));
    }
    if (!response.ok || data.type === "error" || data.error) {
      throw new Error(data.error || "حدث خطأ في الاتصال بالخادم");
    }
    return data;
  }

  async function sendMessage(text = input) {
    const message = text.trim();
    if (!message || busy) return;

    const updated = [...messages, { role: "user", content: message }];
    setMessages(updated);
    setInput("");
    setBusy(true);

    try {
      const data = await callAI({
        action: "chat",
        message,
        history: updated.slice(-20).map((item) => ({
          role: item.role === "assistant" ? "model" : "user",
          content: item.content
        }))
      });
      setMessages((old) => [
        ...old,
        { role: "assistant", content: data.reply || "لم يصل رد من الخادم." }
      ]);
    } catch (error) {
      setMessages((old) => [
        ...old,
        { role: "assistant", content: "حدث خطأ: " + error.message }
      ]);
    } finally {
      setBusy(false);
    }
  }

  async function translateText() {
    if (!sourceText.trim() || busy) return;
    setBusy(true);
    setTranslatedText("");

    const targetName =
      LANGUAGES.find((item) => item[0] === targetLanguage)?.[1] ||
      targetLanguage;
    const sourceName = sourceLanguage === "auto"
      ? "اكتشف لغة النص تلقائيًا"
      : LANGUAGES.find((item) => item[0] === sourceLanguage)?.[1];

    try {
      const prompt = [
        "Translate the following text.",
        "Source language: " + sourceName,
        "Target language: " + targetName,
        "Detect the source language automatically if requested.",
        "Return only the translated text. Do not explain.",
        "Preserve meaning, formatting, names and code.",
        "TEXT:",
        sourceText
      ].join("\n");

      const data = await callAI({
        action: "chat",
        message: prompt,
        history: []
      });
      setTranslatedText(data.reply || "");
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function generateImage() {
    if (!imagePrompt.trim() || busy) return;
    setBusy(true);
    try {
      const data = await callAI({
        action: "image",
        prompt: imagePrompt,
        message: imagePrompt,
        history: []
      });

      const imageData =
        data.image || data.imageUrl || data.generatedImage;

      if (!imageData) {
        throw new Error(data.reply || "لم يتم استلام صورة من الخادم");
      }

      setImages((old) => [
        { id: Date.now(), src: imageData, prompt: imagePrompt },
        ...old
      ]);
      notify("تم إنشاء الصورة");
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function generateLyrics() {
    if (!musicIdea.trim() || busy) return;
    setBusy(true);
    try {
      const prompt = musicMode === "ai"
        ? `اكتب كلمات أغنية أصلية كاملة باللغة المناسبة لهذه الفكرة: ${musicIdea}. لا تقلد فنانًا بعينه. أعد الكلمات فقط مع تقسيم المقاطع.`
        : `حسّن هذه الكلمات لغويًا وفنيًا مع الحفاظ على معناها وأسلوبها:\n${lyrics}`;

      const data = await callAI({
        action: "chat",
        message: prompt,
        history: []
      });
      setLyrics(data.reply || "");
    } catch (error) {
      notify(error.message);
    } finally {
      setBusy(false);
    }
  }

  async function startListening() {
    if (listening) return;
    try {
      setListening(true);
      if (native) {
        const permission = await SpeechRecognition.requestPermissions();
        if (permission.speechRecognition !== "granted") {
          throw new Error("يرجى السماح باستخدام الميكروفون");
        }
        const result = await SpeechRecognition.start({
          language: language,
          maxResults: 1,
          partialResults: false,
          popup: true
        });
        const spoken = result.matches?.[0] || "";
        if (spoken) setInput((old) => old ? old + " " + spoken : spoken);
      } else if ("webkitSpeechRecognition" in window || "SpeechRecognition" in window) {
        const Speech =
          window.SpeechRecognition || window.webkitSpeechRecognition;
        const recognition = new Speech();
        recognition.lang = language;
        recognition.onresult = (event) => {
          const spoken = event.results[0][0].transcript;
          setInput((old) => old ? old + " " + spoken : spoken);
        };
        recognition.onerror = () => notify("تعذر تشغيل الميكروفون");
        recognition.onend = () => setListening(false);
        recognition.start();
        return;
      } else {
        throw new Error("التعرف على الصوت غير مدعوم في هذا المتصفح");
      }
    } catch (error) {
      notify(error.message);
    } finally {
      setListening(false);
    }
  }

  async function speakText(text) {
    if (!text) return;
    try {
      setSpeaking(true);
      if (native) {
        await TextToSpeech.speak({
          text,
          lang: language,
          rate: 1.0,
          pitch: 1.0,
          volume: 1.0
        });
      } else {
        const utterance = new SpeechSynthesisUtterance(text);
        utterance.lang = language;
        utterance.onend = () => setSpeaking(false);
        speechSynthesis.speak(utterance);
        return;
      }
    } catch (error) {
      notify("تعذر تشغيل الصوت: " + error.message);
    } finally {
      setSpeaking(false);
    }
  }

  function openMusicService() {
    copyText(musicIdea || lyrics || "Create an original song");
    window.open(MUSIC_URL, "_blank", "noopener,noreferrer");
  }

  function newChat() {
    setMessages([]);
    setPage("chat");
  }

  function deleteImage(id) {
    setImages((old) => old.filter((image) => image.id !== id));
  }

  const codePattern = /```([\w+-]*)\n?([\s\S]*?)```/g;

  function renderMessage(content) {
    const parts = [];
    let last = 0;
    let match;
    let index = 0;

    while ((match = codePattern.exec(content)) !== null) {
      if (match.index > last) {
        parts.push(
          <span key={"text-" + index}>
            {content.slice(last, match.index)}
          </span>
        );
      }

      parts.push(
        <div className="code-card" key={"code-" + index}>
          <div className="code-head">
            <span><Code2 size={14} /> {match[1] || "CODE"}</span>
            <button onClick={() => copyText(match[2])}>
              <Copy size={14} /> {t("copy")}
            </button>
          </div>
          <pre dir="ltr"><code>{match[2]}</code></pre>
        </div>
      );
      last = match.index + match[0].length;
      index++;
    }

    if (last < content.length) {
      parts.push(<span key="tail">{content.slice(last)}</span>);
    }

    return parts.length ? parts : content;
  }

  const pageTitle = useMemo(() => ({
    home: t("home"),
    chat: t("chat"),
    images: t("images"),
    translate: t("translate"),
    music: t("music"),
    gallery: t("gallery"),
    settings: t("settings")
  }[page] || t("home")), [page, language]);

  const navItems = [
    ["home", Home, t("home")],
    ["chat", MessageCircle, t("chat")],
    ["images", ImageIcon, t("images")],
    ["translate", Languages, t("translate")],
    ["music", Music, t("music")],
    ["gallery", ImageIcon, t("gallery")],
    ["settings", Settings, t("settings")]
  ];

  return (
    <div className={dark ? "app dark" : "app"} dir={isRTL ? "rtl" : "ltr"}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&family=Inter:wght@400;500;600;700;800&display=swap');
        *{box-sizing:border-box}
        body{margin:0}
        .app{--bg:#f3f5fb;--panel:#fff;--text:#172033;--muted:#758097;--line:#e5e9f2;--primary:#5267ed;--soft:#edf0ff;min-height:100vh;background:var(--bg);color:var(--text);font-family:Cairo,Inter,sans-serif;display:flex}
        .app.dark{--bg:#101522;--panel:#192234;--text:#f1f4fb;--muted:#a4afc3;--line:#2b3850;--primary:#8190ff;--soft:#293453}
        button,input,textarea,select{font:inherit}
        button{cursor:pointer}
        .sidebar{width:245px;background:var(--panel);border-inline-end:1px solid var(--line);padding:20px 14px;display:flex;flex-direction:column;gap:10px;flex-shrink:0}
        .brand{display:flex;align-items:center;gap:11px;padding:7px 8px 22px}
        .brand-icon{width:43px;height:43px;border-radius:14px;background:linear-gradient(135deg,#5267ed,#9c65e8);color:white;display:grid;place-items:center;font-size:22px;font-weight:800}
        .brand strong{display:block;font-size:16px}
        .brand small{color:var(--muted);font-size:11px}
        .nav-btn{border:0;background:transparent;color:var(--muted);padding:12px 13px;border-radius:12px;display:flex;align-items:center;gap:12px;text-align:start;width:100%;font-weight:700;font-size:13px}
        .nav-btn.active,.nav-btn:hover{background:var(--soft);color:var(--primary)}
        .side-bottom{margin-top:auto;display:grid;gap:8px}
        .main{min-width:0;flex:1;display:flex;flex-direction:column;min-height:100vh}
        .topbar{height:72px;background:var(--panel);border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 25px;position:sticky;top:0;z-index:5}
        .topbar h2{font-size:17px;margin:0}
        .top-actions{display:flex;align-items:center;gap:9px}
        .icon-btn{width:39px;height:39px;border:1px solid var(--line);border-radius:12px;background:var(--panel);color:var(--text);display:grid;place-items:center}
        .content{padding:26px;max-width:1100px;width:100%;margin:0 auto;flex:1}
        .welcome{background:linear-gradient(120deg,#4359e8,#8958d8);color:white;border-radius:22px;padding:28px;margin-bottom:22px;position:relative;overflow:hidden}
        .welcome h1{font-size:26px;margin:0 0 7px}
        .welcome p{margin:0;opacity:.85;font-size:13px}
        .welcome-mark{position:absolute;inset-inline-end:22px;top:20px;opacity:.18}
        .grid-cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}
        .feature{border:1px solid var(--line);background:var(--panel);border-radius:18px;padding:19px;text-align:start;color:var(--text);display:flex;gap:14px;align-items:center;min-height:95px}
        .feature:hover{border-color:var(--primary);transform:translateY(-1px)}
        .feature-icon{width:45px;height:45px;border-radius:14px;background:var(--soft);color:var(--primary);display:grid;place-items:center;flex-shrink:0}
        .feature strong{display:block;font-size:14px}
        .feature small{color:var(--muted);font-size:11px}
        .panel{background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:18px;margin-bottom:16px}
        .panel h3{margin:0 0 13px;font-size:15px}
        .field{width:100%;background:var(--bg);border:1px solid var(--line);color:var(--text);border-radius:12px;padding:13px;outline:none;resize:vertical;min-height:48px}
        .field:focus{border-color:var(--primary)}
        .primary{border:0;background:var(--primary);color:white;border-radius:12px;padding:12px 17px;font-weight:700;display:inline-flex;align-items:center;justify-content:center;gap:8px}
        .secondary{border:1px solid var(--line);background:var(--panel);color:var(--text);border-radius:11px;padding:10px 13px;display:inline-flex;align-items:center;gap:7px}
        .full{width:100%;margin-top:12px}
        .chat-wrap{display:flex;flex-direction:column;gap:14px}
        .messages{display:flex;flex-direction:column;gap:13px}
        .bubble{max-width:90%;padding:14px 16px;border-radius:17px;background:var(--panel);border:1px solid var(--line);font-size:13px;line-height:1.9;white-space:pre-wrap;overflow-wrap:anywhere}
        .bubble.user{align-self:flex-end;background:var(--soft);border-color:transparent}
        .bubble.assistant{align-self:flex-start}
        .bubble-actions{display:flex;gap:7px;margin-top:9px}
        .bubble-actions button,.code-head button{border:0;background:transparent;color:var(--muted);font-size:11px;display:inline-flex;align-items:center;gap:5px}
        .chat-input{display:flex;gap:8px;align-items:flex-end;background:var(--panel);border:1px solid var(--line);border-radius:16px;padding:9px}
        .chat-input textarea{flex:1;border:0;background:transparent;color:var(--text);outline:0;resize:none;max-height:130px;padding:9px;min-height:42px}
        .code-card{background:#101827;color:#e6edf8;border-radius:12px;overflow:hidden;margin:10px 0;direction:ltr;text-align:left}
        .code-head{background:#1c293d;padding:9px 12px;display:flex;align-items:center;justify-content:space-between;color:#b7c5dc;font-size:11px}
        .code-head span{display:flex;align-items:center;gap:7px}
        .code-head button{color:#dce5f5}
        .code-card pre{padding:13px;margin:0;overflow:auto;white-space:pre;max-height:360px;font:12px/1.7 monospace}
        .two-fields{display:grid;grid-template-columns:1fr 1fr;gap:12px}
        .field-label{display:block;font-size:12px;font-weight:700;margin-bottom:7px}
        .result-box{background:var(--soft);border-radius:13px;padding:14px;white-space:pre-wrap;line-height:1.9;font-size:13px;overflow-wrap:anywhere}
        .image-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:13px}
        .image-card{background:var(--panel);border:1px solid var(--line);border-radius:15px;overflow:hidden}
        .image-card img{width:100%;aspect-ratio:1/1;object-fit:cover;display:block}
        .image-card p{font-size:11px;padding:0 10px;color:var(--muted)}
        .image-actions{display:flex;justify-content:space-between;padding:9px}
        .image-actions button{border:0;background:transparent;color:var(--muted)}
        .empty{text-align:center;color:var(--muted);padding:35px 10px;font-size:13px}
        .notice{position:fixed;bottom:20px;left:50%;transform:translateX(-50%);background:#18243a;color:white;border-radius:12px;padding:11px 17px;z-index:20;font-size:12px;box-shadow:0 6px 25px #0003}
        .loading{display:inline-flex;align-items:center;gap:8px;color:var(--muted);font-size:12px}
        .mobile-menu{display:none}
        @media(max-width:760px){
          .sidebar{position:fixed;z-index:15;inset-block:0;inset-inline-start:0;transform:translateX(-110%);transition:.2s;box-shadow:0 0 30px #0002}
          [dir=rtl] .sidebar{transform:translateX(110%)}
          .sidebar.open{transform:translateX(0)!important}
          .mobile-menu{display:grid}
          .topbar{padding:0 13px;height:62px}
          .content{padding:15px}
          .welcome{padding:22px}
          .welcome h1{font-size:21px}
          .grid-cards{gap:9px}
          .feature{padding:12px;gap:9px;min-height:83px}
          .feature-icon{width:37px;height:37px}
          .feature strong{font-size:12px}
          .feature small{font-size:10px}
          .two-fields{grid-template-columns:1fr}
        }
      `}</style>

      <aside className={menuOpen ? "sidebar open" : "sidebar"}>
        <div className="brand">
          <div className="brand-icon">AI</div>
          <div>
            <strong>MY AI 2027</strong>
            <small>NEXUS ULTRA</small>
          </div>
        </div>

        {navItems.map(([id, Icon, label]) => (
          <button
            key={id}
            className={"nav-btn " + (page === id ? "active" : "")}
            onClick={() => { setPage(id); setMenuOpen(false); }}
          >
            <Icon size={18} /> {label}
          </button>
        ))}

        <div className="side-bottom">
          <button className="nav-btn" onClick={() => setDark(!dark)}>
            {dark ? <Sun size={18} /> : <Moon size={18} />}
            {dark ? t("light") : t("dark")}
          </button>
          <small style={{ color: "var(--muted)", padding: 9 }}>
            MY AI 2027 • NEXUS ULTRA
          </small>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button className="icon-btn mobile-menu" onClick={() => setMenuOpen(!menuOpen)}>
              {menuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
            <h2>{pageTitle}</h2>
          </div>
          <div className="top-actions">
            <button className="icon-btn" title={t("dark")} onClick={() => setDark(!dark)}>
              {dark ? <Sun size={17} /> : <Moon size={17} />}
            </button>
            <button className="icon-btn" title={t("newChat")} onClick={newChat}>
              <Plus size={18} />
            </button>
          </div>
        </header>

        <section className="content">
          {page === "home" && (
            <>
              <div className="welcome">
                <Sparkles className="welcome-mark" size={105} />
                <h1>{t("welcome")}</h1>
                <p>{t("subtitle")}</p>
              </div>
              <div className="grid-cards">
                {[
                  ["chat", MessageCircle, "دردشة الذكاء الاصطناعي", "تحدث واسأل واكتب الأكواد"],
                  ["images", ImageIcon, "توليد الصور", "حوّل وصفك إلى صورة"],
                  ["translate", Languages, "ترجمة اللغات", "ترجم النصوص بين لغات كثيرة"],
                  ["music", Music, "استوديو الأغاني", "اكتب كلمات أغنيتك"],
                  ["gallery", ImageIcon, "معرض الصور", "شاهد الصور التي أنشأتها"],
                  ["settings", Settings, "إعدادات التطبيق", "تحكم في اللغة والمظهر"]
                ].map(([id, Icon, title, desc]) => (
                  <button className="feature" key={id} onClick={() => setPage(id)}>
                    <span className="feature-icon"><Icon size={21} /></span>
                    <span><strong>{title}</strong><small>{desc}</small></span>
                  </button>
                ))}
              </div>
            </>
          )}

          {page === "chat" && (
            <div className="chat-wrap">
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <h3>{t("chat")}</h3>
                <button className="secondary" onClick={newChat}><Plus size={15} /> {t("newChat")}</button>
              </div>

              <div className="messages">
                {messages.length === 0 && (
                  <div className="empty">
                    <MessageCircle size={34} />
                    <p>{t("welcome")}</p>
                    <small>{t("subtitle")}</small>
                  </div>
                )}
                {messages.map((item, index) => (
                  <div key={index} className={"bubble " + item.role}>
                    {renderMessage(item.content)}
                    {item.role === "assistant" && (
                      <div className="bubble-actions">
                        <button onClick={() => copyText(item.content)}><Copy size={13} /> {t("copy")}</button>
                        <button onClick={() => speakText(item.content)}><Volume2 size={13} /> <span>صوت</span></button>
                      </div>
                    )}
                  </div>
                ))}
                {busy && <div className="loading"><Loader2 size={16} /> {t("loading")}</div>}
                <div ref={chatEndRef} />
              </div>

              <div className="chat-input">
                <button className="icon-btn" onClick={startListening} title="Microphone">
                  {listening ? <StopCircle size={18} /> : <Mic size={18} />}
                </button>
                <textarea
                  ref={inputRef}
                  value={input}
                  onChange={(event) => setInput(event.target.value)}
                  placeholder={t("message")}
                  rows={1}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" && !event.shiftKey) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                />
                <button className="primary" disabled={busy || !input.trim()} onClick={() => sendMessage()}>
                  <Send size={17} />
                </button>
              </div>
            </div>
          )}

          {page === "translate" && (
            <>
              <div className="panel">
                <h3><Languages size={18} style={{ verticalAlign: "middle" }} /> {t("translate")}</h3>
                <div className="two-fields">
                  <div>
                    <label className="field-label">{t("source")}</label>
                    <select className="field" value={sourceLanguage} onChange={(e) => setSourceLanguage(e.target.value)}>
                      <option value="auto">{t("auto")}</option>
                      {LANGUAGES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="field-label">{t("target")}</label>
                    <select className="field" value={targetLanguage} onChange={(e) => setTargetLanguage(e.target.value)}>
                      {LANGUAGES.map(([code, name]) => <option key={code} value={code}>{name}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ marginTop: 14 }}>
                  <textarea
                    className="field"
                    rows={7}
                    value={sourceText}
                    onChange={(e) => setSourceText(e.target.value)}
                    placeholder={t("source") + "..."}
                  />
                </div>
                <button className="primary full" onClick={translateText} disabled={busy || !sourceText.trim()}>
                  {busy ? <Loader2 size={17} /> : <Languages size={17} />}
                  {t("translateNow")}
                </button>
              </div>
              {translatedText && (
                <div className="panel">
                  <h3>{t("result")}</h3>
                  <div className="result-box">{translatedText}</div>
                  <div className="bubble-actions">
                    <button className="secondary" onClick={() => copyText(translatedText)}>
                      <Copy size={14} /> {t("copy")}
                    </button>
                    <button className="secondary" onClick={() => speakText(translatedText)}>
                      <Volume2 size={14} /> صوت
                    </button>
                  </div>
                </div>
              )}
            </>
          )}

          {page === "images" && (
            <div className="panel">
              <h3><Wand2 size={18} style={{ verticalAlign: "middle" }} /> {t("images")}</h3>
              <textarea
                className="field"
                rows={5}
                value={imagePrompt}
                onChange={(e) => setImagePrompt(e.target.value)}
                placeholder={t("promptImage")}
              />
              <button className="primary full" onClick={generateImage} disabled={busy || !imagePrompt.trim()}>
                {busy ? <Loader2 size={17} /> : <ImageIcon size={17} />}
                {t("generate")}
              </button>
              <p style={{ color: "var(--muted)", fontSize: 11 }}>
                يتم إرسال وصف الصورة إلى خادم الذكاء الاصطناعي المتصل بالتطبيق.
              </p>
            </div>
          )}

          {page === "gallery" && (
            <>
              <h3>{t("gallery")}</h3>
              {images.length === 0 ? (
                <div className="empty"><ImageIcon size={35} /><p>لا توجد صور حتى الآن</p></div>
              ) : (
                <div className="image-grid">
                  {images.map((image) => (
                    <div className="image-card" key={image.id}>
                      <img src={image.src} alt={image.prompt} />
                      <p>{image.prompt}</p>
                      <div className="image-actions">
                        <button onClick={() => {
                          const link = document.createElement("a");
                          link.href = image.src;
                          link.download = "my-ai-image.png";
                          link.click();
                        }}><Download size={17} /></button>
                        <button onClick={() => copyText(image.prompt)}><Copy size={17} /></button>
                        <button onClick={() => deleteImage(image.id)}><Trash2 size={17} /></button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </>
          )}

          {page === "music" && (
            <div className="panel">
              <h3><Music size={18} style={{ verticalAlign: "middle" }} /> {t("music")}</h3>
              <p style={{ color: "var(--muted)", fontSize: 12 }}>
                اكتب فكرة أغنيتك، أو أدخل كلماتك لتحسينها.
              </p>
              <div className="two-fields">
                <button className={musicMode === "ai" ? "primary" : "secondary"} onClick={() => setMusicMode("ai")}>
                  الذكاء الاصطناعي يكتب الكلمات
                </button>
                <button className={musicMode === "own" ? "primary" : "secondary"} onClick={() => setMusicMode("own")}>
                  لدي كلمات جاهزة
                </button>
              </div>
              <textarea
                className="field"
                rows={3}
                style={{ marginTop: 13 }}
                value={musicIdea}
                onChange={(e) => setMusicIdea(e.target.value)}
                placeholder={t("promptMusic")}
              />
              {musicMode === "own" && (
                <textarea
                  className="field"
                  rows={5}
                  style={{ marginTop: 12 }}
                  value={lyrics}
                  onChange={(e) => setLyrics(e.target.value)}
                  placeholder="اكتب كلمات الأغنية هنا..."
                />
              )}
              <button className="primary full" onClick={generateLyrics} disabled={busy || !musicIdea.trim()}>
                {busy ? <Loader2 size={17} /> : <Wand2 size={17} />}
                إنشاء أو تحسين الكلمات
              </button>
              {lyrics && (
                <div style={{ marginTop: 17 }}>
                  <h3>كلمات الأغنية</h3>
                  <div className="result-box">{lyrics}</div>
                  <div className="bubble-actions">
                    <button className="secondary" onClick={() => copyText(lyrics)}><Copy size={14} /> نسخ الكلمات</button>
                    <button className="secondary" onClick={openMusicService}><ExternalLink size={14} /> إنشاء أغنية بصوت وموسيقى</button>
                  </div>
                  <p style={{ fontSize: 11, color: "var(--muted)" }}>
                    إنشاء الصوت والموسيقى يتم عبر خدمة HeartMuLa الخارجية. قد تتغير حدود الاستخدام المجاني.
                  </p>
                </div>
              )}
              {!lyrics && (
                <button className="secondary full" onClick={openMusicService}>
                  <ExternalLink size={16} /> فتح HeartMuLa
                </button>
              )}
            </div>
          )}

          {page === "settings" && (
            <div className="panel">
              <h3><Globe size={18} style={{ verticalAlign: "middle" }} /> {t("settings")}</h3>
              <label className="field-label">{t("chooseLanguage")}</label>
              <select
                className="field"
                value={language}
                onChange={(e) => {
                  setLanguage(e.target.value);
                  notify(WORDS[e.target.value]?.languageSaved || "Language changed");
                }}
              >
                {LANGUAGES.map(([code, name]) => (
                  <option key={code} value={code}>{name}</option>
                ))}
              </select>
              <p style={{ color: "var(--muted)", fontSize: 12, lineHeight: 1.8 }}>
                يتم تغيير اتجاه الواجهة تلقائيًا عند اختيار لغة من اللغات التي تُكتب من اليمين إلى اليسار.
                الترجمة النصية تستخدم مساعد الذكاء الاصطناعي المتصل بالتطبيق.
              </p>
              <button className="secondary full" onClick={() => setDark(!dark)}>
                {dark ? <Sun size={17} /> : <Moon size={17} />}
                {dark ? t("light") : t("dark")}
              </button>
              <button className="secondary full" onClick={() => {
                if (window.confirm("هل تريد حذف سجل المحادثات؟")) {
                  setMessages([]);
                  localStorage.removeItem("myai_messages");
                }
              }}>
                <Trash2 size={17} /> حذف سجل المحادثات
              </button>
            </div>
          )}
        </section>
      </main>

      {notice && <div className="notice">{notice}</div>}
    </div>
  );
}

export default App;
