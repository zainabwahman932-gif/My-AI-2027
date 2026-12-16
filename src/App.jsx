
import React, { useState, useRef, useEffect } from "react";

import {
  Menu, Plus, MessageSquare, Image, Code2, Globe,
  Mic, Send, Paperclip, Settings, Sparkles,
  BrainCircuit, Bot, ChevronDown, PanelLeftClose,
  Sun, Moon, User, Zap, Copy, Check, Trash2
} from "lucide-react";

const AI_SERVER =
  "https://my-ai-2027.zainabwahman932-dfe.workers.dev";

export default function App() {
  const [sidebar, setSidebar] = useState(true);
  const [dark, setDark] = useState(true);
  const [message, setMessage] = useState("");
  const [messages, setMessages] = useState([]);
  const [mode, setMode] = useState("ذكي");
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(-1);

  const inputRef = useRef(null);
  const messagesEndRef = useRef(null);

  const modes = [
    { name: "ذكي", icon: BrainCircuit },
    { name: "برمجة", icon: Code2 },
    { name: "بحث", icon: Globe },
    { name: "إبداع", icon: Sparkles }
  ];

  const suggestions = [
    { icon: Code2, title: "اكتب لي كوداً", desc: "برمج تطبيقاً أو موقعاً" },
    { icon: Image, title: "إنشاء الصور", desc: "حوّل أفكارك إلى صور" },
    { icon: Globe, title: "ابحث عن معلومة", desc: "اكتشف معلومات جديدة" },
    { icon: Sparkles, title: "أطلق إبداعك", desc: "اكتب وصمم وابتكر" }
  ];

  function newChat() {
    setMessages([]);
    setMessage("");
    setCopied(-1);
    inputRef.current?.focus();
  }

  async function copyMessage(content, index) {
    try {
      await navigator.clipboard.writeText(content);
      setCopied(index);
      setTimeout(() => setCopied(-1), 1800);
    } catch {
      const area = document.createElement("textarea");
      area.value = content;
      document.body.appendChild(area);
      area.select();
      document.execCommand("copy");
      document.body.removeChild(area);
      setCopied(index);
      setTimeout(() => setCopied(-1), 1800);
    }
  }

  async function sendMessage(e) {
    e?.preventDefault();

    const text = message.trim();
    if (!text || loading) return;

    const previousMessages = [...messages];

    setMessages(prev => [
      ...prev,
      { role: "user", content: text }
    ]);

    setMessage("");
    setLoading(true);

    try {
      const response = await fetch(AI_SERVER, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          message: text,
          mode,
          history: previousMessages.map(item => ({
            role: item.role === "assistant" ? "model" : "user",
            content: item.content
          }))
        })
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.error || "حدث خطأ أثناء الاتصال."
        );
      }

      if (!data.reply) {
        throw new Error("لم يصل رد من Gemini.");
      }

      setMessages(prev => [
        ...prev,
        { role: "assistant", content: data.reply }
      ]);

    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          content: "⚠️ " + (
            error.message || "تعذر الاتصال بالخادم."
          )
        }
      ]);
    } finally {
      setLoading(false);
      inputRef.current?.focus();
    }
  }

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({
      behavior: "smooth"
    });
  }, [messages, loading]);

  function chooseSuggestion(title) {
    setMessage(title + ": ");
    inputRef.current?.focus();
  }

  return (
    <div className={`app ${dark ? "dark" : "light"}`} dir="rtl">

      {sidebar && (
        <aside className="sidebar">

          <div className="brand">
            <div className="brand-icon">
              <BrainCircuit size={27} />
            </div>
            <div>
              <h2>My AI</h2>
              <span>2027 NEXUS</span>
            </div>
            <button
              className="icon-btn close-sidebar"
              onClick={() => setSidebar(false)}
            >
              <PanelLeftClose size={20} />
            </button>
          </div>

          <button className="new-chat" onClick={newChat}>
            <Plus size={19} />
            محادثة جديدة
          </button>

          <div className="side-label">مساحة العمل</div>

          <button className="side-link active" onClick={newChat}>
            <MessageSquare size={18} />
            المحادثات
          </button>

          <button className="side-link">
            <Image size={18} />
            إنشاء الصور
          </button>

          <button className="side-link">
            <Code2 size={18} />
            مساعد البرمجة
          </button>

          <button className="side-link">
            <Globe size={18} />
            البحث الذكي
          </button>

          <div className="side-label">الأدوات</div>

          <button className="side-link">
            <Paperclip size={18} />
            ملفاتي
          </button>

          <button className="side-link">
            <Settings size={18} />
            الإعدادات
          </button>

          <div className="sidebar-bottom">
            <div className="profile">
              <div className="avatar">
                <User size={20} />
              </div>
              <div className="profile-info">
                <strong>مستخدم My AI</strong>
                <span>الحساب الشخصي</span>
              </div>
              <ChevronDown size={17} />
            </div>
          </div>

        </aside>
      )}

      <main className="main">

        <header className="topbar">
          <div className="top-right">

            {!sidebar && (
              <button
                className="icon-btn"
                onClick={() => setSidebar(true)}
              >
                <Menu size={21} />
              </button>
            )}

            <span className="top-title">
              My AI <span>2027</span>
            </span>

            <div className="model-select">
              <Sparkles size={15} />
              {mode}
              <ChevronDown size={15} />
            </div>
          </div>

          <div className="top-left">
            <button
              className="icon-btn"
              onClick={() => setDark(!dark)}
              title="تغيير المظهر"
            >
              {dark ? <Sun size={20} /> : <Moon size={20} />}
            </button>

            <button
              className="icon-btn"
              onClick={newChat}
              title="محادثة جديدة"
            >
              <Plus size={21} />
            </button>
          </div>
        </header>

        <section className="workspace">

          {messages.length === 0 ? (
            <div className="welcome">

              <div className="welcome-logo">
                <div className="logo-glow">
                  <BrainCircuit size={43} />
                </div>
                <span className="spark spark-one">✦</span>
                <span className="spark spark-two">✧</span>
              </div>

              <div className="welcome-tag">
                <Zap size={13} />
                مستقبل الذكاء الاصطناعي
              </div>

              <h1>
                أهلاً بك في <span>My AI</span>
              </h1>

              <p className="welcome-desc">
                مساعدك الذكي للإبداع والتعلم والبرمجة.
                <br />
                ماذا تريد أن ننجز اليوم؟
              </p>

              <div className="suggestions">
                {suggestions.map((item, index) => {
                  const Icon = item.icon;

                  return (
                    <button
                      className="suggestion"
                      key={index}
                      onClick={() => chooseSuggestion(item.title)}
                    >
                      <div className="suggestion-icon">
                        <Icon size={21} />
                      </div>
                      <div>
                        <strong>{item.title}</strong>
                        <span>{item.desc}</span>
                      </div>
                    </button>
                  );
                })}
              </div>

            </div>
          ) : (

            <div className="chat-messages">

              {messages.map((msg, index) => (
                <div
                  className={`message-row ${msg.role}`}
                  key={index}
                >

                  {msg.role === "assistant" && (
                    <div className="message-avatar">
                      <Bot size={19} />
                    </div>
                  )}

                  <div className="message-content">

                    <div className="message-author">
                      {msg.role === "user" ? "أنت" : "My AI"}
                    </div>

                    <div className="message-text">
                      {msg.content}
                    </div>

                    {msg.role === "assistant" && (
                      <button
                        className="tool-btn copy-btn"
                        type="button"
                        title="نسخ الرد"
                        onClick={() => copyMessage(msg.content, index)}
                      >
                        {copied === index ? (
                          <>
                            <Check size={17} />
                            تم النسخ
                          </>
                        ) : (
                          <>
                            <Copy size={17} />
                            نسخ
                          </>
                        )}
                      </button>
                    )}

                  </div>
                </div>
              ))}

              {loading && (
                <div className="loading">
                  <Sparkles size={17} />
                  My AI يفكر...
                </div>
              )}

              <div ref={messagesEndRef} />
            </div>
          )}

        </section>

        <footer className="composer-area">

          <div className="composer">
            <form onSubmit={sendMessage}>

              <textarea
                ref={inputRef}
                value={message}
                onChange={e => setMessage(e.target.value)}
                placeholder="اسأل My AI أي شيء..."
                rows={1}
                disabled={loading}
                onKeyDown={e => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendMessage();
                  }
                }}
              />

              <div className="composer-tools">

                <div className="tools-right">

                  <button
                    type="button"
                    className="tool-btn"
                    title="إرفاق ملف"
                  >
                    <Paperclip size={19} />
                  </button>

                  <button
                    type="button"
                    className="tool-btn"
                    title="إنشاء صورة"
                  >
                    <Image size={19} />
                  </button>

                  <div className="mode-wrapper">
                    <select
                      value={mode}
                      onChange={e => setMode(e.target.value)}
                    >
                      {modes.map(m => (
                        <option key={m.name} value={m.name}>
                          {m.name}
                        </option>
                      ))}
                    </select>
                  </div>

                </div>

                <div className="tools-left">

                  <button
                    type="button"
                    className="tool-btn"
                    title="الصوت"
                  >
                    <Mic size={19} />
                  </button>

                  <button
                    type="submit"
                    className="send-btn"
                    disabled={!message.trim() || loading}
                  >
                    <Send size={19} />
                  </button>

                </div>

              </div>
            </form>
          </div>

          <p className="disclaimer">
            MY AI 2027 NEXUS · مساعدك الذكي في كل وقت
          </p>

        </footer>

      </main>
    </div>
  );
}
