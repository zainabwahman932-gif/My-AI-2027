
import React, { useState, useEffect, useRef } from "react";
import {
  Menu, Plus, MessageSquare, Image, Code2, Globe, Mic, Send,
  Paperclip, Sparkles, BrainCircuit, Sun, Moon, User, Zap,
  Copy, Check, Trash2, GraduationCap, FileText, ChevronRight,
  X, History, ShieldCheck, Volume2, VolumeX, Square, Download,
  Images, Settings, Search, PenLine, StopCircle, Loader2
} from "lucide-react";

import { Capacitor } from "@capacitor/core";
import { SpeechRecognition } from "@capacitor-community/speech-recognition";
import { TextToSpeech } from "@capacitor-community/text-to-speech";

const AI_SERVER =
  "https://my-ai-2027.zainabwahman932-c9a.workers.dev";

const STORAGE_KEY = "my_ai_2027_nexus_ultra";

const styles = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap');

*{box-sizing:border-box}
:root{
 --bg:#0b1020;--panel:#111a2d;--panel2:#172238;
 --text:#f1f5f9;--muted:#91a0b8;--line:#26344b;
 --primary:#7357ff;--primary2:#9a82ff;--green:#19c995;
}
body{margin:0;font-family:Cairo,sans-serif;background:var(--bg);color:var(--text)}
button,input,textarea{font-family:inherit}
button{cursor:pointer}
.app{height:100dvh;display:flex;overflow:hidden;background:var(--bg);direction:rtl}
.sidebar{width:280px;background:#0e1628;border-left:1px solid var(--line);display:flex;flex-direction:column;padding:16px;flex-shrink:0;transition:.25s}
.brand{display:flex;align-items:center;gap:12px;padding:8px 4px 22px}
.brand-icon{width:43px;height:43px;border-radius:15px;background:linear-gradient(135deg,#7255ff,#19c995);display:grid;place-items:center}
.brand h2{font-size:17px;margin:0;font-weight:900}
.brand small{color:var(--muted);font-size:10px}
.new-chat{width:100%;border:1px solid #5542ae;background:#211b45;color:white;border-radius:13px;padding:12px;display:flex;align-items:center;justify-content:center;gap:9px;font-weight:700}
.nav-title{font-size:11px;color:var(--muted);margin:24px 8px 10px}
.nav-item{width:100%;border:0;background:transparent;color:#c3cee0;display:flex;align-items:center;gap:12px;padding:12px;border-radius:11px;text-align:right;font-size:13px;margin:3px 0}
.nav-item:hover,.nav-item.active{background:#22234a;color:white}
.nav-item.active svg{color:#a997ff}
.chat-list{overflow:auto;flex:1}
.chat-row{display:flex;align-items:center;gap:8px;padding:9px;border-radius:9px;color:#aab6ca;font-size:12px;cursor:pointer}
.chat-row:hover,.chat-row.selected{background:#1b2940;color:white}
.chat-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;flex:1}
.delete-chat{background:none;border:0;color:#77849a;padding:4px}
.sidebar-bottom{border-top:1px solid var(--line);padding-top:12px}
.main{flex:1;min-width:0;display:flex;flex-direction:column;position:relative}
.topbar{height:65px;border-bottom:1px solid var(--line);display:flex;align-items:center;justify-content:space-between;padding:0 20px;flex-shrink:0;background:#0d1526}
.top-left,.top-actions{display:flex;align-items:center;gap:12px}
.icon-btn{width:38px;height:38px;border:1px solid var(--line);background:var(--panel);color:var(--text);border-radius:11px;display:grid;place-items:center}
.top-title{font-weight:800;font-size:14px}
.status{font-size:10px;color:var(--green);display:flex;align-items:center;gap:5px}
.status:before{content:'';width:7px;height:7px;border-radius:50%;background:var(--green)}
.content{flex:1;overflow:auto;padding:25px 16px 150px}
.welcome{max-width:800px;margin:8vh auto 25px;text-align:center}
.logo-big{width:75px;height:75px;margin:auto;border-radius:25px;background:linear-gradient(135deg,#7357ff,#19c995);display:grid;place-items:center;box-shadow:0 12px 45px #7357ff33}
.welcome h1{font-size:30px;margin:20px 0 5px;font-weight:900}
.gradient{background:linear-gradient(90deg,#a58aff,#45dbb5);background-clip:text;-webkit-background-clip:text;color:transparent}
.welcome p{color:var(--muted);font-size:13px}
.prompt-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px;margin:28px auto;max-width:650px}
.prompt-card{border:1px solid var(--line);background:var(--panel);color:var(--text);padding:16px;border-radius:15px;text-align:right;display:flex;gap:12px;align-items:center}
.prompt-card:hover{border-color:#806aff;background:#1b2340}
.prompt-card small{display:block;color:var(--muted);font-size:10px;margin-top:3px}
.messages{max-width:850px;margin:auto;display:flex;flex-direction:column;gap:23px}
.message{display:flex;gap:11px;align-items:flex-start}
.avatar{width:34px;height:34px;border-radius:11px;display:grid;place-items:center;flex-shrink:0;background:#29234f;color:#b6a5ff}
.avatar.user{background:#174c43;color:#7be7c4}
.message-body{min-width:0;flex:1}
.message-name{font-size:11px;color:var(--muted);margin:0 0 7px}
.message-text{font-size:14px;line-height:1.95;white-space:pre-wrap;overflow-wrap:anywhere}
.message-text pre{direction:ltr;text-align:left;white-space:pre;overflow:auto;background:#080e1b;padding:14px;border-radius:12px}
.message-text code{background:#26334b;padding:2px 5px;border-radius:5px}
.message-image{max-width:100%;width:430px;border-radius:15px;margin-top:10px;display:block}
.message-tools{display:flex;gap:7px;margin-top:8px}
.message-tools button{background:transparent;border:0;color:#8998b0;padding:6px}
.composer-wrap{position:absolute;bottom:0;left:0;right:0;padding:15px 16px 20px;background:linear-gradient(transparent,var(--bg) 20%)}
.composer{max-width:850px;margin:auto;border:1px solid #35415c;background:#131d31;border-radius:19px;padding:10px;box-shadow:0 12px 40px #0005}
.composer textarea{width:100%;resize:none;max-height:150px;min-height:45px;background:transparent;color:white;border:0;outline:0;padding:8px;font-size:13px;direction:rtl}
.composer-bottom{display:flex;align-items:center;justify-content:space-between}
.composer-tools{display:flex;gap:7px}
.tool-btn{width:35px;height:35px;border:0;border-radius:10px;background:transparent;color:#9aa9bf;display:grid;place-items:center}
.tool-btn:hover{background:#26334b;color:white}
.send-btn{width:39px;height:39px;border:0;border-radius:12px;background:linear-gradient(135deg,#7659ff,#5540d9);color:white;display:grid;place-items:center}
.send-btn:disabled{opacity:.4}
.hint{text-align:center;color:#75839a;font-size:10px;margin-top:8px}
.page-heading{max-width:850px;margin:10px auto 25px}
.page-heading h1{font-size:24px;margin:0 0 5px}
.page-heading p{font-size:12px;color:var(--muted)}
.tool-grid,.gallery-grid{max-width:850px;margin:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(180px,1fr));gap:13px}
.tool-card{background:var(--panel);border:1px solid var(--line);padding:20px;border-radius:16px;color:white;text-align:right}
.tool-card:hover{border-color:#806aff}
.tool-card svg{color:#a997ff}
.tool-card h3{font-size:14px;margin:13px 0 4px}
.tool-card p{font-size:11px;color:var(--muted);margin:0}
.gallery-card{border:1px solid var(--line);border-radius:14px;overflow:hidden;background:var(--panel)}
.gallery-card img{width:100%;aspect-ratio:1;object-fit:cover;display:block}
.gallery-card div{padding:9px;font-size:11px;display:flex;justify-content:space-between;gap:5px}
.empty{color:var(--muted);text-align:center;padding:65px 15px;font-size:13px}
.loading-dots{display:flex;gap:5px;padding:10px}
.loading-dots span{width:7px;height:7px;background:#9b87ff;border-radius:50%;animation:bounce .8s infinite alternate}
.loading-dots span:nth-child(2){animation-delay:.2s}.loading-dots span:nth-child(3){animation-delay:.4s}
@keyframes bounce{to{transform:translateY(-6px);opacity:.4}}
.mobile-only{display:none}
.recording{color:#ff6464!important;animation:pulse 1s infinite}
@keyframes pulse{50%{opacity:.35}}
@media(max-width:760px){
 .sidebar{position:absolute;z-index:20;top:0;bottom:0;right:0;box-shadow:-15px 0 40px #0008}
 .sidebar.closed{transform:translateX(110%)}
 .mobile-only{display:grid}
 .topbar{padding:0 12px}
 .content{padding:18px 12px 145px}
 .welcome{margin-top:5vh}
 .welcome h1{font-size:25px}
 .prompt-grid{gap:8px}
 .prompt-card{padding:12px;font-size:11px}
 .composer-wrap{padding:10px 10px 15px}
}
`;

const makeChat = () => ({
  id: Date.now().toString(),
  title: "محادثة جديدة",
  messages: [],
  updated: Date.now()
});

function readStorage() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
  } catch {
    return {};
  }
}

function getImage(data) {
  if (!data) return null;
  if (typeof data === "string") return data;
  return data.url || data.imageUrl || data.image_url ||
    data.image || data.dataUrl || data.data || null;
}

export default function App() {
  const saved = useRef(readStorage()).current;

  const [dark, setDark] = useState(true);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [page, setPage] = useState("chat");
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [chats, setChats] = useState(saved.chats || []);
  const [activeId, setActiveId] = useState(saved.activeId || null);
  const [gallery, setGallery] = useState(saved.gallery || []);
  const [error, setError] = useState("");

  const bottomRef = useRef(null);
  const textareaRef = useRef(null);
  const recognitionListener = useRef(null);
  const activeChat = chats.find(c => c.id === activeId);

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify({
      chats, activeId, gallery
    }));
  }, [chats, activeId, gallery]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages, loading]);

  useEffect(() => {
    return () => {
      try {
        recognitionListener.current?.remove();
        SpeechRecognition.stop();
        TextToSpeech.stop();
      } catch {}
    };
  }, []);

  function createChat() {
    const chat = makeChat();
    setChats(prev => [chat, ...prev]);
    setActiveId(chat.id);
    setPage("chat");
    setInput("");
    setSidebarOpen(false);
  }

  function updateMessages(id, messages, title) {
    setChats(prev => prev.map(c => c.id === id ? {
      ...c,
      messages,
      title: title || c.title,
      updated: Date.now()
    } : c));
  }

  function stopSpeaking() {
    try {
      TextToSpeech.stop();
      window.speechSynthesis?.cancel();
    } catch {}
    setSpeaking(false);
  }

  async function speakText(text) {
    if (!voiceEnabled || !text) return;
    const clean = String(text).replace(/```[\s\S]*?```/g, "تم إرسال كود برمجي.")
      .replace(/[*#_`]/g, "").slice(0, 3500);

    try {
      stopSpeaking();
      setSpeaking(true);

      if (Capacitor.isNativePlatform()) {
        await TextToSpeech.speak({
          text: clean,
          lang: "ar-EG",
          rate: 0.95,
          pitch: 1,
          volume: 1
        });
      } else if ("speechSynthesis" in window) {
        const utterance = new SpeechSynthesisUtterance(clean);
        utterance.lang = "ar-EG";
        utterance.rate = 0.95;
        utterance.onend = () => setSpeaking(false);
        utterance.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(utterance);
        return;
      }
    } catch (e) {
      console.error("TTS:", e);
    }
    setSpeaking(false);
  }

  async function sendMessage(text = input, forcedImage = false) {
    const message = String(text || "").trim();
    if (!message || loading) return;

    let chat = activeChat;
    if (!chat) {
      chat = makeChat();
      setChats(prev => [chat, ...prev]);
      setActiveId(chat.id);
    }

    const id = chat.id;
    const oldMessages = chat.messages || [];
    const userMessage = {
      role: "user",
      content: message,
      time: Date.now()
    };
    const nextMessages = [...oldMessages, userMessage];

    updateMessages(
      id,
      nextMessages,
      oldMessages.length ? chat.title : message.slice(0, 35)
    );

    setInput("");
    setError("");
    setPage("chat");
    setLoading(true);
    stopSpeaking();

    const imageRequest = forcedImage ||
      /ارسم|صمم صورة|ولد صورة|توليد صورة|انشئ صورة|أنشئ صورة|generate image|draw/i.test(message);

    try {
      const response = await fetch(AI_SERVER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: imageRequest ? "image" : "chat",
          message,
          prompt: message,
          history: oldMessages.slice(-20).map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || "حدث خطأ في الاتصال بالسيرفر");
      }

      const image = getImage(
        data.image || data.imageUrl || data.image_url ||
        data.dataUrl || data.result
      );

      const reply = data.reply || data.response || data.text ||
        data.message || (image ? "تم إنشاء الصورة بنجاح." : "");

      if (!reply && !image) {
        throw new Error("السيرفر لم يرجع ردًا مفهومًا.");
      }

      const assistantMessage = {
        role: "assistant",
        content: reply || "تم إنشاء الصورة.",
        image: image,
        time: Date.now()
      };

      updateMessages(id, [...nextMessages, assistantMessage]);

      if (image) {
        setGallery(prev => [{
          id: Date.now().toString(),
          url: image,
          prompt: message,
          time: Date.now()
        }, ...prev]);
      }

      if (reply) speakText(reply);
    } catch (e) {
      console.error(e);
      const failed = {
        role: "assistant",
        content: "تعذر تنفيذ الطلب: " + (e.message || "تحقق من اتصال الإنترنت والسيرفر."),
        time: Date.now(),
        isError: true
      };
      updateMessages(id, [...nextMessages, failed]);
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function startListening() {
    if (listening) {
      stopListening();
      return;
    }

    setError("");

    try {
      if (Capacitor.isNativePlatform()) {
        const available = await SpeechRecognition.available();
        if (!available.available) {
          throw new Error("خدمة التعرف على الصوت غير متاحة على هذا الجهاز.");
        }

        let permission = await SpeechRecognition.checkPermissions();

        if (permission.speechRecognition !== "granted") {
          permission = await SpeechRecognition.requestPermissions();
        }

        if (permission.speechRecognition !== "granted") {
          throw new Error("يجب السماح للتطبيق باستخدام التعرف على الصوت.");
        }

        setListening(true);

        recognitionListener.current =
          await SpeechRecognition.addListener("partialResults", result => {
            const spoken = result.matches?.[0];
            if (spoken) setInput(spoken);
          });

        await SpeechRecognition.start({
          language: "ar-EG",
          maxResults: 1,
          prompt: "تحدث إلى MY AI 2027",
          popup: true,
          partialResults: true
        });

        setListening(false);
        try {
          await recognitionListener.current?.remove();
        } catch {}
        recognitionListener.current = null;
        return;
      }

      const SpeechAPI =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!SpeechAPI) {
        throw new Error("المتصفح لا يدعم التعرف على الصوت.");
      }

      const recognition = new SpeechAPI();
      recognition.lang = "ar-EG";
      recognition.continuous = false;
      recognition.interimResults = true;

      recognition.onresult = event => {
        let finalText = "";
        for (let i = event.resultIndex; i < event.results.length; i++) {
          finalText += event.results[i][0].transcript;
        }
        setInput(finalText);
      };

      recognition.onend = () => setListening(false);
      recognition.onerror = () => {
        setListening(false);
        setError("تعذر التعرف على صوتك. تحقق من إذن الميكروفون.");
      };

      recognition.start();
      window._myAIRecognition = recognition;
      setListening(true);
    } catch (e) {
      setListening(false);
      setError(e.message || "تعذر تشغيل الميكروفون.");
    }
  }

  async function stopListening() {
    try {
      if (Capacitor.isNativePlatform()) {
        await SpeechRecognition.stop();
        await recognitionListener.current?.remove();
        recognitionListener.current = null;
      } else {
        window._myAIRecognition?.stop();
      }
    } catch {}
    setListening(false);
  }

  function deleteChat(id) {
    const updated = chats.filter(c => c.id !== id);
    setChats(updated);
    if (activeId === id) {
      setActiveId(updated[0]?.id || null);
    }
  }

  function copyText(text) {
    navigator.clipboard?.writeText(text).catch(() => {});
  }

  function choosePage(nextPage) {
    setPage(nextPage);
    setSidebarOpen(false);
    if (nextPage === "chat" && !activeId) createChat();
  }

  const prompts = [
    { icon: Code2, title: "اكتب لي كودًا", sub: "برمجة وتطوير التطبيقات", text: "ساعدني في كتابة كود برمجي احترافي" },
    { icon: GraduationCap, title: "ساعدني في الدراسة", sub: "شرح وحل المسائل", text: "اشرح لي درسًا بطريقة سهلة" },
    { icon: Image, title: "أنشئ صورة", sub: "حوّل أفكارك إلى صور", text: "أنشئ صورة احترافية عن " },
    { icon: Globe, title: "ابحث وحلل", sub: "تحليل المعلومات والأفكار", text: "ساعدني في البحث عن " }
  ];

  const tools = [
    { icon: Code2, name: "مساعد البرمجة", desc: "اكتب وصحح الأكواد", prompt: "أريد مساعدتك في البرمجة: " },
    { icon: GraduationCap, name: "المعلم الذكي", desc: "شرح الدروس وحل الأسئلة", prompt: "اشرح لي بطريقة سهلة: " },
    { icon: PenLine, name: "الكاتب الذكي", desc: "كتابة وتحرير النصوص", prompt: "اكتب لي نصًا احترافيًا عن: " },
    { icon: Globe, name: "البحث والتحليل", desc: "تحليل الأسئلة والمعلومات", prompt: "حلل الموضوع التالي: " },
    { icon: Image, name: "توليد الصور", desc: "إنشاء صور بالذكاء الاصطناعي", prompt: "أنشئ صورة: " },
    { icon: FileText, name: "تلخيص النصوص", desc: "تلخيص وشرح المحتوى", prompt: "لخص واشرح هذا النص: " }
  ];

  return (
    <>
      <style>{styles}</style>
      <div className="app" data-theme={dark ? "dark" : "dark"}>
        <aside className={`sidebar ${sidebarOpen ? "" : "closed"}`}>
          <div className="brand">
            <div className="brand-icon"><BrainCircuit size={25} /></div>
            <div>
              <h2>MY AI 2027</h2>
              <small>NEXUS ULTRA · SMART ASSISTANT</small>
            </div>
            <button className="icon-btn mobile-only" style={{ marginRight: "auto" }}
              onClick={() => setSidebarOpen(false)}><X size={18} /></button>
          </div>

          <button className="new-chat" onClick={createChat}>
            <Plus size={18} /> محادثة جديدة
          </button>

          <div className="nav-title">القائمة الرئيسية</div>
          <button className={`nav-item ${page === "chat" ? "active" : ""}`} onClick={() => choosePage("chat")}>
            <MessageSquare size={18} /> الدردشة الذكية
          </button>
          <button className={`nav-item ${page === "gallery" ? "active" : ""}`} onClick={() => choosePage("gallery")}>
            <Images size={18} /> معرض الصور
          </button>
          <button className={`nav-item ${page === "tools" ? "active" : ""}`} onClick={() => choosePage("tools")}>
            <Zap size={18} /> مركز الأدوات
          </button>

          <div className="nav-title">المحادثات السابقة</div>
          <div className="chat-list">
            {chats.map(chat => (
              <div key={chat.id}
                className={`chat-row ${activeId === chat.id ? "selected" : ""}`}
                onClick={() => {
                  setActiveId(chat.id);
                  setPage("chat");
                  setSidebarOpen(false);
                }}>
                <MessageSquare size={14} />
                <span>{chat.title}</span>
                <button className="delete-chat"
                  onClick={e => { e.stopPropagation(); deleteChat(chat.id); }}>
                  <Trash2 size={14} />
                </button>
              </div>
            ))}
          </div>

          <div className="sidebar-bottom">
            <button className="nav-item" onClick={() => setDark(!dark)}>
              {dark ? <Sun size={18} /> : <Moon size={18} />}
              تغيير المظهر
            </button>
            <div className="nav-item">
              <ShieldCheck size={18} /> MY AI · الإصدار 2027
            </div>
          </div>
        </aside>

        <main className="main">
          <header className="topbar">
            <div className="top-left">
              <button className="icon-btn mobile-only" onClick={() => setSidebarOpen(true)}>
                <Menu size={19} />
              </button>
              <div>
                <div className="top-title">
                  {page === "chat" ? "الدردشة الذكية" : page === "gallery" ? "معرض الصور" : "مركز الأدوات"}
                </div>
                <div className="status">متصل بالمساعد الذكي</div>
              </div>
            </div>
            <div className="top-actions">
              <button className="icon-btn" title="إيقاف الصوت" onClick={stopSpeaking}>
                <VolumeX size={17} />
              </button>
              <button className="icon-btn" title="محادثة جديدة" onClick={createChat}>
                <Plus size={18} />
              </button>
            </div>
          </header>

          <section className="content">
            {page === "chat" && (
              <>
                {!activeChat?.messages?.length ? (
                  <div className="welcome">
                    <div className="logo-big"><BrainCircuit size={38} /></div>
                    <h1>مرحبًا بك في <span className="gradient">MY AI 2027</span></h1>
                    <p>مساعدك الذكي للكتابة والبرمجة والتعلم والإبداع وتوليد الصور.</p>
                    <div className="prompt-grid">
                      {prompts.map((p, i) => (
                        <button className="prompt-card" key={i}
                          onClick={() => {
                            if (p.title === "أنشئ صورة") {
                              setInput(p.text);
                              textareaRef.current?.focus();
                            } else {
                              setInput(p.text);
                              textareaRef.current?.focus();
                            }
                          }}>
                          <p.icon size={22} color="#a997ff" />
                          <span>{p.title}<small>{p.sub}</small></span>
                        </button>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="messages">
                    {activeChat.messages.map((m, i) => (
                      <div className="message" key={i}>
                        <div className={`avatar ${m.role === "user" ? "user" : ""}`}>
                          {m.role === "user" ? <User size={18} /> : <BrainCircuit size={19} />}
                        </div>
                        <div className="message-body">
                          <div className="message-name">
                            {m.role === "user" ? "أنت" : "MY AI 2027"}
                          </div>
                          <div className="message-text">{m.content}</div>
                          {m.image && (
                            <img className="message-image" src={m.image} alt="صورة تم إنشاؤها"
                              onError={e => { e.currentTarget.style.display = "none"; }} />
                          )}
                          <div className="message-tools">
                            <button title="نسخ" onClick={() => copyText(m.content)}><Copy size={15} /></button>
                            {m.role === "assistant" && (
                              <button title="استمع للرد" onClick={() => speakText(m.content)}>
                                <Volume2 size={15} />
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                    {loading && (
                      <div className="message">
                        <div className="avatar"><BrainCircuit size={19} /></div>
                        <div className="message-body">
                          <div className="message-name">MY AI 2027 يفكر الآن...</div>
                          <div className="loading-dots"><span /><span /><span /></div>
                        </div>
                      </div>
                    )}
                    <div ref={bottomRef} />
                  </div>
                )}
              </>
            )}

            {page === "tools" && (
              <>
                <div className="page-heading">
                  <h1>مركز الأدوات الذكية</h1>
                  <p>اختر الأداة التي تريد استخدامها مع المساعد.</p>
                </div>
                <div className="tool-grid">
                  {tools.map((tool, i) => (
                    <button className="tool-card" key={i}
                      onClick={() => {
                        setPage("chat");
                        if (!activeChat) createChat();
                        setInput(tool.prompt);
                        setTimeout(() => textareaRef.current?.focus(), 100);
                      }}>
                      <tool.icon size={25} />
                      <h3>{tool.name}</h3>
                      <p>{tool.desc}</p>
                    </button>
                  ))}
                </div>
              </>
            )}

            {page === "gallery" && (
              <>
                <div className="page-heading">
                  <h1>معرض الصور</h1>
                  <p>كل الصور التي أنشأتها محفوظة هنا على جهازك.</p>
                </div>
                {gallery.length === 0 ? (
                  <div className="empty">
                    <Images size={45} style={{ opacity: .5 }} />
                    <p>لا توجد صور حتى الآن.</p>
                    <button className="new-chat" style={{ maxWidth: 210, margin: "15px auto" }}
                      onClick={() => { setPage("chat"); setInput("أنشئ صورة "); }}>
                      <Sparkles size={16} /> أنشئ أول صورة
                    </button>
                  </div>
                ) : (
                  <div className="gallery-grid">
                    {gallery.map(item => (
                      <div className="gallery-card" key={item.id}>
                        <img src={item.url} alt={item.prompt} />
                        <div>
                          <span>{item.prompt}</span>
                          <a href={item.url} download="my-ai-image.png" style={{ color: "#a997ff" }}>
                            <Download size={17} />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {error && <div style={{ maxWidth: 850, margin: "15px auto", color: "#ff8c8c", fontSize: 12 }}>{error}</div>}
          </section>

          {page === "chat" && (
            <div className="composer-wrap">
              <div className="composer">
                <textarea
                  ref={textareaRef}
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  placeholder="اكتب رسالتك إلى MY AI 2027..."
                  rows={2}
                  onKeyDown={e => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                />
                <div className="composer-bottom">
                  <div className="composer-tools">
                    <button className={`tool-btn ${listening ? "recording" : ""}`}
                      title="التحدث بالصوت" onClick={startListening}>
                      <Mic size={19} />
                    </button>
                    <button className="tool-btn" title="توليد صورة"
                      onClick={() => {
                        if (input.trim()) sendMessage(input, true);
                        else setInput("أنشئ صورة ");
                      }}>
                      <Image size={19} />
                    </button>
                    <button className="tool-btn" title="الرد الصوتي"
                      onClick={() => setVoiceEnabled(v => !v)}>
                      {voiceEnabled ? <Volume2 size={19} /> : <VolumeX size={19} />}
                    </button>
                    {speaking && (
                      <button className="tool-btn recording" onClick={stopSpeaking}>
                        <Square size={16} />
                      </button>
                    )}
                  </div>
                  <button className="send-btn" disabled={!input.trim() || loading}
                    onClick={() => sendMessage()}>
                    {loading ? <Loader2 size={18} /> : <Send size={18} />}
                  </button>
                </div>
              </div>
              <div className="hint">
                MY AI 2027 · قد تحتاج بعض الميزات إلى اتصال بالإنترنت.
              </div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
