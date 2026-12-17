
import React, { useState, useEffect, useRef } from "react";

import {
  Menu, Plus, MessageSquare, Image, Code2, Globe,
  Mic, Send, Paperclip, Sparkles, BrainCircuit,
  Sun, Moon, User, Zap, Copy, Check, Trash2,
  GraduationCap, FileText, ChevronRight, X,
  WandSparkles, History, Command, ShieldCheck,
  Volume2, VolumeX, Square
} from "lucide-react";

import "./style.css";

const AI_SERVER =
  "https://my-ai-2027.zainabwahman932-60e.workers.dev";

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
    id: Date.now().toString(),
    title: "محادثة جديدة",
    messages: [],
    updatedAt: Date.now()
  };
}

function isImageRequest(text) {
  return /ارسم|ارسم لي|أنشئ صورة|انشئ صورة|اصنع صورة|ولد صورة|توليد صورة|اعمل صورة|صمم صورة|صورة ل|صورة عن|generate image|create image|draw an image|make an image/i.test(text);
}

function normalizeImage(image) {
  if (!image) return null;

  if (typeof image === "string") {
    if (image.startsWith("data:") || image.startsWith("https://") || image.startsWith("http://")) {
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

  const [chats, setChats] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("nexus_chats")) || [makeChat()];
    } catch {
      return [makeChat()];
    }
  });

  const [activeId, setActiveId] = useState(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("nexus_chats"));
      return saved?.[0]?.id || null;
    } catch {
      return null;
    }
  });

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionRef = useRef(null);
  const transcriptRef = useRef("");
  const activeChatRef = useRef(null);

  const activeChat =
    chats.find(chat => chat.id === activeId) || chats[0];

  useEffect(() => {
    activeChatRef.current = activeChat;
  }, [activeChat]);

  // حفظ المحادثات النصية دون تخزين الصور الكبيرة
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
      console.warn("تعذر حفظ سجل المحادثات:", error);
    }
  }, [chats]);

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
      if (recognitionRef.current) {
        recognitionRef.current.onresult = null;
        recognitionRef.current.onend = null;
        recognitionRef.current.stop();
      }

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
    if ("speechSynthesis" in window) {
      window.speechSynthesis.cancel();
    }
    setSpeaking(false);
  }

  function speakText(text) {
    if (!voiceEnabled || !("speechSynthesis" in window)) return;

    stopSpeaking();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "ar-EG";
    utterance.rate = 0.95;
    utterance.pitch = 1;
    utterance.volume = 1;

    const voices = window.speechSynthesis.getVoices();
    const arabicVoice = voices.find(voice =>
      voice.lang.toLowerCase().startsWith("ar")
    );

    if (arabicVoice) {
      utterance.voice = arabicVoice;
    }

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
          data.error ||
          data.reply ||
          "لم تصل صورة من الخادم. تأكد من تفعيل خدمة توليد الصور في Cloudflare."
        );
      }

      if (!data.reply && !generatedImage) {
        throw new Error("لم يصل رد من الذكاء الاصطناعي");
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

  function startListening() {
    const SpeechRecognition =
      window.SpeechRecognition ||
      window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setVoiceStatus("المتصفح لا يدعم التعرف على الصوت. جرّب Google Chrome.");
      return;
    }

    if (loading) {
      setVoiceStatus("انتظر حتى ينتهي المساعد من الرد.");
      return;
    }

    stopSpeaking();

    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

    const recognition = new SpeechRecognition();

    recognition.lang = "ar-EG";
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.maxAlternatives = 1;

    transcriptRef.current = "";
    recognitionRef.current = recognition;

    recognition.onstart = () => {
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
      setListening(false);

      if (event.error === "not-allowed") {
        setVoiceStatus("اسمح للتطبيق باستخدام الميكروفون.");
      } else if (event.error === "no-speech") {
        setVoiceStatus("لم أسمع صوتًا. حاول مرة أخرى.");
      } else {
        setVoiceStatus("حدثت مشكلة في الميكروفون: " + event.error);
      }
    };

    recognition.onend = () => {
      setListening(false);

      const spokenText = transcriptRef.current.trim();

      if (spokenText) {
        setInput("");
        setVoiceStatus("تم التعرف على كلامك، جارٍ إرسال الرسالة...");
        sendMessage(spokenText);
      } else {
        setVoiceStatus("انتهى الاستماع. حاول مرة أخرى.");
      }

      recognitionRef.current = null;
    };

    try {
      recognition.start();
    } catch {
      setListening(false);
      setVoiceStatus("تعذر تشغيل الميكروفون. حاول مرة أخرى.");
    }
  }

  function stopListening() {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }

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

          {page === "tools" ? (
            <section className="tools-page">
              <div className="page-heading">
                <div className="welcome-tag">
                  <Sparkles size={14} />
                  NEXUS INTELLIGENCE CENTER
                </div>

                <h1>مركز <span>الأدوات الذكية</span></h1>
                <p>اكتشف أدوات NEXUS المصممة لمساعدتك في كل شيء.</p>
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
                      <div className="tool-icon"><Icon size={25} /></div>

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
                          <div style={{
                            marginTop: "14px",
                            maxWidth: "100%"
                          }}>
                            <img
                              src={message.image}
                              alt="الصورة التي أنشأها MY AI"
                              style={{
                                display: "block",
                                width: "100%",
                                maxWidth: "560px",
                                height: "auto",
                                borderRadius: "16px",
                                border: "1px solid rgba(150,150,150,0.2)"
                              }}
                            />

                            <a
                              href={message.image}
                              download="MY-AI-Generated-Image.png"
                              target="_blank"
                              rel="noreferrer"
                              style={{
                                display: "inline-block",
                                marginTop: "10px",
                                color: "inherit"
                              }}
                            >
                              <Image size={15} style={{ verticalAlign: "middle" }} />
                              {" "}فتح الصورة أو حفظها
                            </a>
                          </div>
                        )}

                        {message.role === "assistant" && (
                          <div className="message-actions">
                            <button
                              className="tool-btn"
                              onClick={() => copyMessage(message.content, message.id)}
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
                    title="إرفاق ملف - قيد التطوير"
                    onClick={() => alert("رفع الملفات وتحليلها قيد التطوير.")}
                  >
                    <Paperclip size={19} />
                  </button>

                  <button
                    className="icon-btn"
                    title={listening ? "إيقاف الاستماع" : "المحادثة الصوتية"}
                    onClick={toggleListening}
                    disabled={loading}
                    style={{
                      color: listening ? "#ff5252" : undefined,
                      background: listening
                        ? "rgba(255,70,70,0.12)"
                        : undefined
                    }}
                  >
                    {listening ? <Square size={19} /> : <Mic size={19} />}
                  </button>

                  <button
                    className="icon-btn"
                    title={voiceEnabled ? "إيقاف الرد الصوتي" : "تشغيل الرد الصوتي"}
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
                  marginTop: "8px",
                  color: listening ? "#31c48d" : "var(--text-muted, #999)"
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
