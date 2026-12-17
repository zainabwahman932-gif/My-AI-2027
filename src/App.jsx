
import React, { useState, useEffect, useRef } from "react";
import {
  Menu, Plus, MessageSquare, Image, Code2, Globe,
  Mic, Send, Paperclip, Sparkles, BrainCircuit,
  Sun, Moon, User, Zap, Copy, Check, Trash2,
  GraduationCap, FileText, ChevronRight, X,
  WandSparkles, History, Command, ShieldCheck,
  Volume2, VolumeX, Square, Download, Images
} from "lucide-react";

import "./style.css";

const AI_SERVER =
  "https://my-ai-2027.zainabwahman932-c9a.workers.dev";

const toolsList = [
  { id: "images", title: "استوديو الصور", desc: "إنشاء الصور بالذكاء الاصطناعي", icon: Image, color: "purple" },
  { id: "coding", title: "مختبر البرمجة", desc: "كتابة الأكواد وتصحيحها", icon: Code2, color: "blue" },
  { id: "search", title: "البحث الذكي", desc: "البحث وتحليل المعلومات", icon: Globe, color: "cyan" },
  { id: "study", title: "المعلم الذكي", desc: "شرح الدروس وحل المسائل", icon: GraduationCap, color: "orange" },
  { id: "files", title: "مركز الملفات", desc: "العمل على المستندات", icon: FileText, color: "green" },
  { id: "creative", title: "المساعد الإبداعي", desc: "الأفكار والكتابة والإبداع", icon: WandSparkles, color: "pink" }
];

const starterPrompts = [
  { icon: Code2, title: "اكتب لي كودًا", text: "ساعدني في كتابة كود احترافي" },
  { icon: GraduationCap, title: "علّمني شيئًا", text: "اشرح لي موضوعًا جديدًا بطريقة سهلة" },
  { icon: BrainCircuit, title: "حلّل فكرة", text: "ساعدني في تحليل فكرة وتطويرها" },
  { icon: Image, title: "أنشئ صورة", text: "أنشئ صورة لمدينة مستقبلية مذهلة" }
];

function makeChat() {
  return {
    id: Date.now().toString() + Math.random().toString(36).slice(2),
    title: "محادثة جديدة",
    messages: [],
    updatedAt: Date.now()
  };
}

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function isImageRequest(text) {
  return /ارسم|أنشئ صورة|انشئ صورة|اصنع صورة|ولد صورة|توليد صورة|اعمل صورة|صمم صورة|صورة ل|صورة عن|generate image|create image|draw an image|make an image/i.test(text);
}

function normalizeImage(image) {
  if (!image) return null;

  if (typeof image === "string") {
    if (
      image.startsWith("data:") ||
      image.startsWith("https://") ||
      image.startsWith("http://")
    ) {
      return image;
    }

    return `data:image/png;base64,${image}`;
  }

  return null;
}

export default function App() {
  const [dark, setDark] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState("chat");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [loadingType, setLoadingType] = useState("chat");
  const [copied, setCopied] = useState(null);

  const [listening, setListening] = useState(false);
  const [voiceStatus, setVoiceStatus] = useState("");
  const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);

  const [chats, setChats] = useState(() =>
    readStorage("nexus_chats", [makeChat()])
  );

  const [activeId, setActiveId] = useState(() => {
    const saved = readStorage("nexus_chats", []);
    return saved?.[0]?.id || null;
  });

  const [gallery, setGallery] = useState(() =>
    readStorage("nexus_gallery", [])
  );

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef("");
  const recognitionFailedRef = useRef(false);
  const activeChatRef = useRef(null);

  const activeChat =
    chats.find(chat => chat.id === activeId) || chats[0];

  useEffect(() => {
    activeChatRef.current = activeChat;
  }, [activeChat]);

  // حفظ المحادثات
  useEffect(() => {
    try {
      const safeChats = chats.map(chat => ({
        ...chat,
        messages: chat.messages.map(message => {
          const { image, ...safeMessage } = message;
          return safeMessage;
        })
      }));

      localStorage.setItem("nexus_chats", JSON.stringify(safeChats));
    } catch (error) {
      console.warn("تعذر حفظ المحادثات:", error);
    }
  }, [chats]);

  // حفظ معرض الصور
  useEffect(() => {
    try {
      localStorage.setItem("nexus_gallery", JSON.stringify(gallery));
    } catch (error) {
      console.warn("مساحة التخزين لا تكفي لحفظ الصور:", error);
    }
  }, [gallery]);

  useEffect(() => {
    if (!activeId && chats.length) {
      setActiveId(chats[0].id);
    }
  }, [activeId, chats]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages, loading]);

  useEffect(() => {
    return () => {
      try {
        recognitionRef.current?.stop();
      } catch {}
      window.speechSynthesis?.cancel();
    };
  }, []);

  function updateChat(id, updater) {
    setChats(old =>
      old.map(chat =>
        chat.id === id
          ? { ...updater(chat), updatedAt: Date.now() }
          : chat
      )
    );
  }

  function stopSpeaking() {
    window.speechSynthesis?.cancel();
    setSpeaking(false);
  }

  function speakText(text) {
    if (!voiceEnabled || !("speechSynthesis" in window)) return;

    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ar-EG";
    utterance.rate = 0.95;

    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find(voice =>
      voice.lang.toLowerCase().startsWith("ar")
    );

    if (arabicVoice) utterance.voice = arabicVoice;

    utterance.onstart = () => setSpeaking(true);
    utterance.onend = () => setSpeaking(false);
    utterance.onerror = () => setSpeaking(false);

    window.speechSynthesis.speak(utterance);
  }

  function newChat() {
    stopListening();
    stopSpeaking();

    const chat = makeChat();

    setChats(old => [chat, ...old]);
    setActiveId(chat.id);
    setPage("chat");
    setSidebarOpen(false);
    setInput("");
    setVoiceStatus("");
  }

  function deleteChat(id) {
    const remaining = chats.filter(chat => chat.id !== id);
    const next = remaining.length ? remaining : [makeChat()];

    setChats(next);

    if (activeId === id) {
      setActiveId(next[0].id);
    }
  }

  function selectChat(id) {
    stopListening();
    stopSpeaking();

    setActiveId(id);
    setPage("chat");
    setSidebarOpen(false);
  }

  function deleteImage(id) {
    setGallery(old => old.filter(item => item.id !== id));
  }

  async function sendMessage(text = input) {
    const clean = text.trim();
    const chat = activeChatRef.current;

    if (!clean || loading || !chat) return;

    const chatId = chat.id;
    const previousMessages = chat.messages;
    const imageRequest = isImageRequest(clean);
    const action = imageRequest ? "image" : "chat";

    const userMessage = {
      id: Date.now().toString(),
      role: "user",
      content: clean
    };

    updateChat(chatId, current => ({
      ...current,
      title: current.messages.length
        ? current.title
        : clean.slice(0, 32),
      messages: [...current.messages, userMessage]
    }));

    setInput("");
    setLoading(true);
    setLoadingType(action);
    setPage("chat");
    setVoiceStatus("");

    try {
      const response = await fetch(AI_SERVER, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          action,
          message: clean,
          prompt: clean,
          history: previousMessages.map(item => ({
            role: item.role === "assistant" ? "model" : "user",
            content: item.content
          }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.details || data.error || "حدث خطأ في الاتصال بالخادم"
        );
      }

      const generatedImage = normalizeImage(
        data.image || data.imageUrl || data.generatedImage
      );

      if (imageRequest && !generatedImage) {
        throw new Error(
          data.error || data.reply || "لم تصل الصورة من الخادم."
        );
      }

      if (!data.reply && !generatedImage) {
        throw new Error("لم يصل رد من الذكاء الاصطناعي");
      }

      // إضافة الصور إلى المعرض المستقل
      if (generatedImage) {
        setGallery(old => [
          {
            id: Date.now().toString(),
            image: generatedImage,
            prompt: clean,
            date: new Date().toLocaleDateString("ar-EG")
          },
          ...old
        ]);
      }

      const assistantMessage = {
        id: (Date.now() + 1).toString(),
        role: "assistant",
        content: data.reply || "تم إنشاء الصورة بنجاح.",
        image: generatedImage
      };

      updateChat(chatId, current => ({
        ...current,
        messages: [...current.messages, assistantMessage]
      }));

      if (!imageRequest && data.reply) {
        speakText(data.reply);
      }

    } catch (error) {
      updateChat(chatId, current => ({
        ...current,
        messages: [
          ...current.messages,
          {
            id: (Date.now() + 2).toString(),
            role: "assistant",
            content: "تعذر تنفيذ طلبك: " + error.message
          }
        ]
      }));
    } finally {
      setLoading(false);
      setLoadingType("chat");
    }
  }

  // تشغيل الميكروفون والتأكد من الإذن
  async function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceStatus(
        "التعرف على الصوت غير مدعوم هنا. جرّب فتح التطبيق من Google Chrome."
      );
      return;
    }

    if (loading) {
      setVoiceStatus("انتظر حتى ينتهي المساعد من الرد.");
      return;
    }

    stopSpeaking();

    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }

    // طلب إذن الميكروفون
    try {
      if (
        navigator.mediaDevices &&
        navigator.mediaDevices.getUserMedia
      ) {
        const stream = await navigator.mediaDevices.getUserMedia({
          audio: true
        });

        stream.getTracks().forEach(track => track.stop());
      }
    } catch (error) {
      let message = "تعذر الوصول إلى الميكروفون.";

      if (
        error.name === "NotAllowedError" ||
        error.name === "PermissionDeniedError"
      ) {
        message =
          "إذن الميكروفون مرفوض. اسمح للتطبيق باستخدام الميكروفون من إعدادات الهاتف.";
      } else if (error.name === "NotFoundError") {
        message = "لم يتم العثور على ميكروفون متاح.";
      }

      setListening(false);
      setVoiceStatus(message);
      return;
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "ar-EG";
    recognition.continuous = false;
    recognition.interimResults = true;

    transcriptRef.current = "";
    recognitionFailedRef.current = false;
    recognitionRef.current = recognition;

    recognition.onstart = () => {
      recognitionFailedRef.current = false;
      setListening(true);
      setVoiceStatus("أنا أستمع إليك الآن...");
    };

    recognition.onresult = event => {
      let finalText = "";
      let interimText = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;

        if (event.results[i].isFinal) {
          finalText += transcript;
        } else {
          interimText += transcript;
        }
      }

      if (finalText) {
        transcriptRef.current += finalText;
      }

      setInput(
        (transcriptRef.current + " " + interimText).trim()
      );
    };

    recognition.onerror = event => {
      recognitionFailedRef.current = true;
      setListening(false);

      const errors = {
        "not-allowed":
          "إذن الميكروفون مرفوض. فعّل إذن الميكروفون للتطبيق من إعدادات الهاتف.",
        "service-not-allowed":
          "خدمة التعرف على الصوت غير مسموح بها. جرّب Google Chrome.",
        "audio-capture":
          "لم يتمكن الهاتف من الوصول إلى الميكروفون.",
        "no-speech":
          "لم أسمع صوتًا. اضغط على الميكروفون وتحدث بوضوح.",
        "network":
          "تعذر الاتصال بخدمة التعرف على الصوت. تحقق من الإنترنت."
      };

      setVoiceStatus(
        errors[event.error] ||
        ("تعذر تشغيل الميكروفون: " + event.error)
      );
    };

    recognition.onend = () => {
      setListening(false);
      recognitionRef.current = null;

      if (recognitionFailedRef.current) return;

      const spokenText = transcriptRef.current.trim();

      if (spokenText) {
        setInput("");
        sendMessage(spokenText);
      } else {
        setVoiceStatus(
          "لم يتم التقاط كلام. اضغط على الميكروفون وحاول مرة أخرى."
        );
      }
    };

    try {
      recognition.start();
    } catch {
      recognitionFailedRef.current = true;
      recognitionRef.current = null;
      setListening(false);
      setVoiceStatus(
        "لم يبدأ الميكروفون. أغلق التطبيق وافتحه مرة أخرى وتحقق من الإذن."
      );
    }
  }

  function stopListening() {
    try {
      recognitionRef.current?.stop();
    } catch {}

    setListening(false);
  }

  function toggleListening() {
    if (listening) {
      stopListening();
    } else {
      startListening();
    }
  }

  async function copyMessage(message, id) {
    try {
      await navigator.clipboard.writeText(message);
      setCopied(id);
      setTimeout(() => setCopied(null), 1800);
    } catch {
      setCopied(null);
    }
  }

  function openTool(id) {
    if (id === "images") {
      setPage("chat");
      setInput("أنشئ صورة ");
    } else if (id === "coding") {
      setPage("chat");
      setInput("أريد مساعدتك في البرمجة وكتابة الأكواد وتصحيح الأخطاء.");
    } else if (id === "study") {
      setPage("chat");
      setInput("أريدك أن تكون معلمي الذكي وتشرح لي خطوة بخطوة.");
    } else if (id === "search") {
      setPage("chat");
      setInput("ساعدني في البحث عن المعلومات المتعلقة بـ ");
    } else if (id === "creative") {
      setPage("chat");
      setInput("أريد مساعدتك الإبداعية في ");
    } else {
      alert("مركز الملفات قيد التطوير.");
    }

    setSidebarOpen(false);
    setTimeout(() => textareaRef.current?.focus(), 100);
  }

  const currentMessages = activeChat?.messages || [];

  return (
    <div className={`app nexus-app ${dark ? "dark" : "light"}`} dir="rtl">

      {sidebarOpen && (
        <div
          className="sidebar-overlay"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <aside className={`sidebar ${sidebarOpen ? "sidebar-open" : ""}`}>

        <div className="brand">
          <div className="brand-icon">
            <BrainCircuit size={25} />
          </div>

          <div className="brand-text">
            <strong>MY AI <span>2027</span></strong>
            <small>NEXUS ULTRA</small>
          </div>

          <button
            className="icon-btn mobile-close"
            onClick={() => setSidebarOpen(false)}
          >
            <X size={19} />
          </button>
        </div>

        <button className="new-chat" onClick={newChat}>
          <Plus size={19} />
          <span>محادثة جديدة</span>
          <Command size={15} className="new-chat-command" />
        </button>

        <div className="side-section">
          <div className="side-label">مساحة العمل</div>

          <button
            className={`side-link ${page === "chat" ? "active" : ""}`}
            onClick={() => {
              setPage("chat");
              setSidebarOpen(false);
            }}
          >
            <MessageSquare size={18} />
            <span>المحادثات</span>
          </button>

          <button
            className={`side-link ${page === "tools" ? "active" : ""}`}
            onClick={() => {
              setPage("tools");
              setSidebarOpen(false);
            }}
          >
            <Sparkles size={18} />
            <span>مركز الأدوات</span>
          </button>

          <button
            className={`side-link ${page === "gallery" ? "active" : ""}`}
            onClick={() => {
              setPage("gallery");
              setSidebarOpen(false);
            }}
          >
            <Images size={18} />
            <span>معرض الصور</span>
            <span style={{ marginRight: "auto" }}>{gallery.length}</span>
          </button>
        </div>

        <div className="side-section">
          <div className="side-label">
            <History size={14} />
            سجل المحادثات
          </div>

          <div className="chat-history">
            {chats.map(chat => (
              <div
                key={chat.id}
                className={`history-item ${activeId === chat.id ? "selected" : ""}`}
              >
                <button
                  className="history-select"
                  onClick={() => selectChat(chat.id)}
                >
                  <MessageSquare size={15} />
                  <span>{chat.title}</span>
                </button>

                <button
                  className="history-delete"
                  onClick={() => deleteChat(chat.id)}
                  title="حذف المحادثة"
                >
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className="sidebar-bottom">
          <div className="connection-status">
            <span className="online-dot" />
            <span>نظام NEXUS متصل</span>
          </div>

          <button className="side-link" onClick={() => setDark(!dark)}>
            {dark ? <Sun size={18} /> : <Moon size={18} />}
            <span>{dark ? "الوضع النهاري" : "الوضع الليلي"}</span>
          </button>

          <div className="profile">
            <div className="avatar"><User size={20} /></div>
            <div className="profile-info">
              <strong>مستخدم NEXUS</strong>
              <small>الإصدار ULTRA</small>
            </div>
            <ShieldCheck size={18} className="profile-shield" />
          </div>
        </div>
      </aside>

      <main className="main">

        <header className="topbar">
          <div className="top-right">
            <button
              className="icon-btn menu-button"
              onClick={() => setSidebarOpen(true)}
            >
              <Menu size={21} />
            </button>

            <div className="top-title">
              <span className="top-title-main">MY AI</span>
              <span className="top-title-sub">NEXUS ULTRA</span>
            </div>
          </div>

          <div className="top-left">
            <div className="model-select">
              <span className="model-dot" />
              <span>Gemini AI</span>
              <ChevronRight size={14} />
            </div>

            <button className="icon-btn" onClick={() => setDark(!dark)}>
              {dark ? <Sun size={19} /> : <Moon size={19} />}
            </button>
          </div>
        </header>

        <div className="workspace">

          {page === "gallery" ? (
            <section className="tools-page">
              <div className="page-heading">
                <div className="welcome-tag">
                  <Images size={14} />
                  NEXUS IMAGE GALLERY
                </div>

                <h1>معرض <span>الصور</span></h1>

                <p>جميع الصور التي أنشأتها في مكان واحد.</p>
              </div>

              {gallery.length === 0 ? (
                <div className="welcome">
                  <div className="welcome-logo">
                    <div className="logo-core">
                      <Images size={43} />
                    </div>
                  </div>

                  <h2>معرضك فارغ حاليًا</h2>
                  <p className="welcome-desc">
                    أنشئ صورتك الأولى وستظهر هنا تلقائيًا.
                  </p>

                  <button
                    className="new-chat"
                    onClick={() => {
                      setPage("chat");
                      setInput("أنشئ صورة ");
                    }}
                  >
                    <Image size={18} />
                    إنشاء صورة جديدة
                  </button>
                </div>
              ) : (
                <>
                  <p className="tools-note">
                    عدد الصور: {gallery.length}
                  </p>

                  <div className="tools-grid">
                    {gallery.map(item => (
                      <div
                        key={item.id}
                        className="tool-card"
                        style={{ display: "block" }}
                      >
                        <a
                          href={item.image}
                          target="_blank"
                          rel="noreferrer"
                        >
                          <img
                            src={item.image}
                            alt={item.prompt}
                            style={{
                              width: "100%",
                              display: "block",
                              borderRadius: "14px"
                            }}
                          />
                        </a>

                        <p style={{ marginTop: "12px" }}>
                          {item.prompt}
                        </p>

                        <small>{item.date}</small>

                        <div
                          style={{
                            display: "flex",
                            gap: "10px",
                            marginTop: "12px",
                            flexWrap: "wrap"
                          }}
                        >
                          <a
                            href={item.image}
                            download={`MY-AI-${item.id}.png`}
                          >
                            <Download size={15} />
                            حفظ الصورة
                          </a>

                          <button
                            className="tool-btn"
                            onClick={() => deleteImage(item.id)}
                          >
                            <Trash2 size={15} />
                            حذف
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </section>

          ) : page === "tools" ? (

            <section className="tools-page">
              <div className="page-heading">
                <div className="welcome-tag">
                  <Sparkles size={14} />
                  NEXUS INTELLIGENCE CENTER
                </div>

                <h1>مركز <span>الأدوات الذكية</span></h1>

                <p>
                  اكتشف أدوات NEXUS المصممة لمساعدتك في كل شيء.
                </p>
              </div>

              <div className="tools-grid">
                {toolsList.map(tool => {
                  const Icon = tool.icon;

                  return (
                    <button
                      key={tool.id}
                      className={`tool-card tool-${tool.color}`}
                      onClick={() => openTool(tool.id)}
                    >
                      <div className="tool-icon">
                        <Icon size={25} />
                      </div>

                      <div className="tool-card-text">
                        <strong>{tool.title}</strong>
                        <span>{tool.desc}</span>
                      </div>

                      <ChevronRight size={18} className="tool-arrow" />
                    </button>
                  );
                })}
              </div>

              <p className="tools-note">
                أدوات NEXUS الذكية في مكان واحد.
              </p>
            </section>

          ) : (
            <>
              {currentMessages.length === 0 ? (
                <section className="welcome">
                  <div className="welcome-logo">
                    <div className="logo-glow" />

                    <div className="logo-core">
                      <BrainCircuit size={43} />
                    </div>

                    <span className="orbit orbit-one" />
                    <span className="orbit orbit-two" />
                    <span className="spark spark-one">✦</span>
                    <span className="spark spark-two">✧</span>
                  </div>

                  <div className="welcome-tag">
                    <Zap size={13} />
                    NEXT GENERATION INTELLIGENCE
                  </div>

                  <h1>مرحبًا بك في <span>NEXUS</span></h1>

                  <p className="welcome-desc">
                    عقلك الرقمي الجديد. اسأل، اكتشف، تعلّم، وابتكر بلا حدود.
                  </p>

                  <div className="suggestions">
                    {starterPrompts.map((item, index) => {
                      const Icon = item.icon;

                      return (
                        <button
                          className="suggestion"
                          key={index}
                          onClick={() => setInput(item.text)}
                        >
                          <div className="suggestion-icon">
                            <Icon size={20} />
                          </div>

                          <div>
                            <strong>{item.title}</strong>
                            <span>{item.text}</span>
                          </div>

                          <ChevronRight size={16} />
                        </button>
                      );
                    })}
                  </div>
                </section>

              ) : (
                <section className="chat-messages">
                  {currentMessages.map(message => (
                    <div
                      key={message.id}
                      className={`message-row ${message.role === "user" ? "user-message" : "assistant-message"}`}
                    >
                      <div className="message-avatar">
                        {message.role === "user"
                          ? <User size={18} />
                          : <BrainCircuit size={19} />}
                      </div>

                      <div className="message-content">
                        <div className="message-author">
                          {message.role === "user" ? "أنت" : "NEXUS AI"}
                        </div>

                        <div className="message-text">
                          {message.content}
                        </div>

                        {message.image && (
                          <div style={{ marginTop: "14px" }}>
                            <a
                              href={message.image}
                              target="_blank"
                              rel="noreferrer"
                            >
                              <img
                                src={message.image}
                                alt="صورة MY AI"
                                style={{
                                  display: "block",
                                  width: "100%",
                                  maxWidth: "560px",
                                  height: "auto",
                                  borderRadius: "16px"
                                }}
                              />
                            </a>
                          </div>
                        )}

                        {message.role === "assistant" && (
                          <div className="message-actions">
                            <button
                              className="tool-btn"
                              onClick={() =>
                                copyMessage(message.content, message.id)
                              }
                            >
                              {copied === message.id
                                ? <Check size={15} />
                                : <Copy size={15} />}
                              {copied === message.id ? "تم النسخ" : "نسخ"}
                            </button>

                            {!message.image && (
                              <button
                                className="tool-btn"
                                onClick={() => speakText(message.content)}
                              >
                                <Volume2 size={15} />
                                استمع
                              </button>
                            )}
                          </div>
                        )}
                      </div>
                    </div>
                  ))}

                  {loading && (
                    <div className="message-row assistant-message">
                      <div className="message-avatar">
                        <BrainCircuit size={19} />
                      </div>

                      <div className="message-content">
                        <div className="message-author">NEXUS AI</div>

                        <div className="loading">
                          <span /><span /><span />
                          <small>
                            {loadingType === "image"
                              ? "جاري إنشاء الصورة..."
                              : "جاري التفكير..."}
                          </small>
                        </div>
                      </div>
                    </div>
                  )}

                  <div ref={bottomRef} />
                </section>
              )}
            </>
          )}

        </div>

        {page === "chat" && (
          <footer className="composer-area">
            <div className="composer">
              <textarea
                ref={textareaRef}
                value={input}
                onChange={e => setInput(e.target.value)}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder="اكتب رسالتك أو اطلب إنشاء صورة..."
                rows={1}
                disabled={loading}
              />

              <div className="composer-tools">
                <div className="tools-right">

                  <button
                    className="icon-btn"
                    title="إرفاق ملف"
                    onClick={() => alert("رفع الملفات قيد التطوير.")}
                  >
                    <Paperclip size={19} />
                  </button>

                  <button
                    className="icon-btn"
                    title="المحادثة الصوتية"
                    onClick={toggleListening}
                    disabled={loading}
                    style={{
                      color: listening ? "#ff5252" : undefined
                    }}
                  >
                    {listening ? <Square size={19} /> : <Mic size={19} />}
                  </button>

                  <button
                    className="icon-btn"
                    title="الرد الصوتي"
                    onClick={() => {
                      if (voiceEnabled) {
                        stopSpeaking();
                        setVoiceEnabled(false);
                      } else {
                        setVoiceEnabled(true);
                      }
                    }}
                  >
                    {voiceEnabled
                      ? <Volume2 size={19} />
                      : <VolumeX size={19} />}
                  </button>

                  <span className="composer-hint">
                    {listening
                      ? "أتحدث إليك الآن..."
                      : "Shift + Enter لسطر جديد"}
                  </span>
                </div>

                <div className="tools-left">
                  <button
                    className="send-btn"
                    onClick={() => sendMessage()}
                    disabled={!input.trim() || loading}
                    title="إرسال"
                  >
                    {loading
                      ? <Sparkles size={19} />
                      : <Send size={19} />}
                  </button>
                </div>
              </div>
            </div>

            {voiceStatus && (
              <div
                style={{
                  textAlign: "center",
                  fontSize: "12px",
                  marginTop: "8px"
                }}
              >
                {voiceStatus}
              </div>
            )}

            <div className="disclaimer">
              <ShieldCheck size={13} />
              قد يخطئ الذكاء الاصطناعي. تحقق من المعلومات المهمة.
            </div>
          </footer>
        )}

      </main>
    </div>
  );
}
