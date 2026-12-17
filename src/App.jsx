
import React, { useState, useEffect, useRef } from "react";
import {
  Menu, Plus, MessageSquare, Image, Code2, Globe, Mic, Send,
  Sparkles, BrainCircuit, Sun, Moon, User, Zap, Copy, Check,
  Trash2, GraduationCap, FileText, X, Volume2, VolumeX,
  Square, Download, Images, Music, Play, ExternalLink,
  WandSparkles, Headphones, Mic2, Loader2, PenLine
} from "lucide-react";

import { Capacitor } from "@capacitor/core";
import { SpeechRecognition } from "@capacitor-community/speech-recognition";
import { TextToSpeech } from "@capacitor-community/text-to-speech";

const AI_SERVER =
  "https://my-ai-2027.zainabwahman932-c9a.workers.dev";

const MUSIC_URL = "https://heartmula.com/";
const STORAGE = "my_ai_2027_nexus_ultra";

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800;900&display=swap');

*{box-sizing:border-box}
:root{
--bg:#090f1e;--panel:#111b2e;--panel2:#192640;
--text:#f3f5ff;--muted:#94a3ba;--line:#283650;
--purple:#795cff;--green:#20d3a0
}
body{margin:0;background:var(--bg);color:var(--text);font-family:Cairo,sans-serif}
button,input,textarea,select{font:inherit}
button{cursor:pointer}
.app{height:100dvh;display:flex;direction:rtl;overflow:hidden;background:var(--bg)}
.sidebar{width:275px;flex-shrink:0;background:#0e1729;border-left:1px solid var(--line);padding:16px;display:flex;flex-direction:column;z-index:10}
.brand{display:flex;align-items:center;gap:11px;margin-bottom:22px}
.brand-logo{width:44px;height:44px;border-radius:15px;background:linear-gradient(135deg,#795cff,#20d3a0);display:grid;place-items:center}
.brand h2{font-size:16px;margin:0;font-weight:900}
.brand small{font-size:9px;color:var(--muted)}
.newchat{background:linear-gradient(120deg,#7658ff,#5941d0);color:white;border:0;border-radius:13px;padding:12px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:9px}
.section-label{font-size:11px;color:var(--muted);margin:22px 8px 9px}
.nav{border:0;background:transparent;color:#b7c3d7;width:100%;padding:11px;border-radius:11px;display:flex;align-items:center;gap:12px;text-align:right;font-size:12px;margin:2px 0}
.nav.active,.nav:hover{background:#25234c;color:white}
.nav.active svg{color:#b5a4ff}
.history{flex:1;overflow:auto}
.history-item{display:flex;align-items:center;gap:8px;padding:9px;border-radius:9px;color:#aab6ca;font-size:11px;cursor:pointer}
.history-item:hover{background:#202d44}
.history-item span{flex:1;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.history-item button{background:none;border:0;color:#8290a6}
.side-bottom{border-top:1px solid var(--line);padding-top:10px}
.main{flex:1;min-width:0;display:flex;flex-direction:column;position:relative}
.topbar{height:65px;flex-shrink:0;border-bottom:1px solid var(--line);background:#0d1628;display:flex;align-items:center;justify-content:space-between;padding:0 18px}
.top-title{font-size:14px;font-weight:800}
.online{font-size:10px;color:var(--green)}
.top-actions{display:flex;gap:8px}
.icon-btn{width:37px;height:37px;border:1px solid var(--line);border-radius:11px;background:var(--panel);color:white;display:grid;place-items:center}
.content{flex:1;overflow:auto;padding:22px 15px 145px}
.welcome{max-width:780px;margin:7vh auto 25px;text-align:center}
.big-logo{width:76px;height:76px;border-radius:25px;margin:auto;background:linear-gradient(135deg,#795cff,#20d3a0);display:grid;place-items:center;box-shadow:0 12px 40px #795cff35}
.welcome h1{font-size:28px;margin:18px 0 5px;font-weight:900}
.gradient{background:linear-gradient(90deg,#b59bff,#48e0b6);background-clip:text;-webkit-background-clip:text;color:transparent}
.welcome p,.subtext{color:var(--muted);font-size:12px}
.prompt-grid{max-width:650px;margin:25px auto;display:grid;grid-template-columns:repeat(2,1fr);gap:10px}
.prompt{background:var(--panel);border:1px solid var(--line);color:white;border-radius:14px;padding:14px;text-align:right;display:flex;align-items:center;gap:11px}
.prompt:hover,.tile:hover{border-color:#826aff}
.prompt small{display:block;color:var(--muted);font-size:10px}
.messages{max-width:850px;margin:auto;display:flex;flex-direction:column;gap:22px}
.message{display:flex;gap:10px;align-items:flex-start}
.avatar{width:34px;height:34px;flex-shrink:0;border-radius:11px;background:#29234e;color:#b6a5ff;display:grid;place-items:center}
.avatar.user{background:#174c43;color:#72e6c1}
.message-body{flex:1;min-width:0}
.message-name{font-size:11px;color:var(--muted);margin-bottom:6px}
.message-text{font-size:13px;line-height:2;white-space:pre-wrap;overflow-wrap:anywhere}
.message-text pre{direction:ltr;text-align:left;overflow:auto;background:#080d18;padding:13px;border-radius:10px}
.message-image{max-width:100%;width:430px;border-radius:14px;margin-top:10px}
.message-actions{display:flex;gap:8px;margin-top:7px}
.message-actions button{background:none;border:0;color:#8e9db5;padding:5px}
.composer-wrap{position:absolute;bottom:0;left:0;right:0;padding:13px 15px 17px;background:linear-gradient(transparent,var(--bg) 20%)}
.composer{max-width:850px;margin:auto;background:#131e32;border:1px solid #35435f;border-radius:18px;padding:10px}
.composer textarea{width:100%;min-height:48px;max-height:140px;resize:none;border:0;outline:0;background:transparent;color:white;padding:8px;font-size:13px}
.composer-bottom{display:flex;align-items:center;justify-content:space-between}
.composer-tools{display:flex;gap:6px}
.toolbtn{width:36px;height:35px;border:0;background:transparent;color:#9cabc2;border-radius:9px;display:grid;place-items:center}
.toolbtn:hover{background:#26334a}
.send{width:39px;height:39px;border:0;border-radius:12px;background:linear-gradient(135deg,#795cff,#5941d0);color:white;display:grid;place-items:center}
.send:disabled{opacity:.4}
.hint{text-align:center;font-size:9px;color:#71819a;margin-top:7px}
.heading{max-width:850px;margin:8px auto 22px}
.heading h1{font-size:23px;margin:0 0 5px}
.heading p{font-size:11px;color:var(--muted)}
.grid{max-width:850px;margin:auto;display:grid;grid-template-columns:repeat(auto-fill,minmax(175px,1fr));gap:12px}
.tile{background:var(--panel);border:1px solid var(--line);border-radius:15px;padding:18px;color:white;text-align:right}
.tile svg{color:#aa96ff}
.tile h3{font-size:13px;margin:12px 0 4px}
.tile p{font-size:10px;color:var(--muted);margin:0}
.gallery-card{background:var(--panel);border:1px solid var(--line);border-radius:13px;overflow:hidden}
.gallery-card img{width:100%;aspect-ratio:1;object-fit:cover}
.gallery-card div{padding:9px;font-size:10px;display:flex;justify-content:space-between;gap:6px}
.empty{text-align:center;color:var(--muted);padding:55px 15px}
.music-panel{max-width:700px;margin:auto;background:var(--panel);border:1px solid var(--line);border-radius:18px;padding:20px}
.music-hero{text-align:center;padding:15px 0 22px}
.music-icon{width:65px;height:65px;margin:auto;border-radius:21px;background:linear-gradient(135deg,#9a54ff,#e34d9c);display:grid;place-items:center}
.music-hero h2{font-size:21px;margin:12px 0 4px}
.field-label{font-size:12px;font-weight:700;margin:15px 0 7px;display:block}
.field,.music-panel textarea,.music-panel select{width:100%;background:#0b1425;border:1px solid var(--line);border-radius:11px;color:white;padding:12px;outline:none;font-size:12px}
.music-panel textarea{min-height:110px;resize:vertical}
.music-panel select{appearance:auto}
.music-actions{display:flex;flex-wrap:wrap;gap:9px;margin-top:17px}
.primary-btn,.secondary-btn{border:0;border-radius:11px;padding:11px 15px;font-size:12px;font-weight:800;display:flex;align-items:center;justify-content:center;gap:8px}
.primary-btn{background:linear-gradient(120deg,#795cff,#a14bda);color:white;flex:1}
.secondary-btn{background:#26334c;color:white;border:1px solid #394762}
.note{background:#18243a;border:1px solid var(--line);border-radius:11px;padding:12px;color:#b4c1d5;font-size:10px;line-height:1.9;margin-top:15px}
.recording{color:#ff6d78!important}
.loading{display:flex;gap:5px;padding:12px}
.loading i{width:7px;height:7px;border-radius:50%;background:#a994ff;animation:bounce .7s infinite alternate}
.loading i:nth-child(2){animation-delay:.2s}.loading i:nth-child(3){animation-delay:.4s}
@keyframes bounce{to{transform:translateY(-6px);opacity:.4}}
.mobile{display:none}
@media(max-width:760px){
.sidebar{position:absolute;top:0;bottom:0;right:0;box-shadow:-15px 0 40px #0009;transition:.2s}
.sidebar.closed{transform:translateX(110%)}
.mobile{display:grid}
.topbar{padding:0 11px}
.content{padding:17px 11px 140px}
.welcome{margin-top:5vh}
.welcome h1{font-size:24px}
.prompt{padding:11px;font-size:10px}
.composer-wrap{padding:9px 9px 14px}
.music-panel{padding:14px}
}
`;

function readSaved() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE)) || {};
  } catch {
    return {};
  }
}

function newChat() {
  return {
    id: Date.now().toString(),
    title: "محادثة جديدة",
    messages: []
  };
}

function extractImage(data) {
  if (!data) return null;
  if (typeof data === "string") return data;
  return data.url || data.imageUrl || data.image_url ||
    data.dataUrl || data.image || data.data || null;
}

export default function App() {
  const saved = useRef(readSaved()).current;

  const [page, setPage] = useState("chat");
  const [sidebar, setSidebar] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [voice, setVoice] = useState(true);
  const [chats, setChats] = useState(saved.chats || []);
  const [activeId, setActiveId] = useState(saved.activeId || null);
  const [gallery, setGallery] = useState(saved.gallery || []);
  const [lyrics, setLyrics] = useState("");
  const [musicIdea, setMusicIdea] = useState("");
  const [genre, setGenre] = useState("Pop");
  const [musicVoice, setMusicVoice] = useState("Male");
  const [musicMode, setMusicMode] = useState("write");
  const [notice, setNotice] = useState("");

  const textareaRef = useRef(null);
  const bottomRef = useRef(null);
  const listenerRef = useRef(null);

  const activeChat = chats.find(c => c.id === activeId);

  useEffect(() => {
    localStorage.setItem(STORAGE, JSON.stringify({
      chats, activeId, gallery
    }));
  }, [chats, activeId, gallery]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [activeChat?.messages, loading]);

  function createChat() {
    const c = newChat();
    setChats(old => [c, ...old]);
    setActiveId(c.id);
    setPage("chat");
    setSidebar(false);
    setInput("");
  }

  function updateChat(id, messages, title) {
    setChats(old => old.map(c => c.id === id
      ? { ...c, messages, title: title || c.title }
      : c
    ));
  }

  function stopSpeaking() {
    try {
      TextToSpeech.stop();
      window.speechSynthesis?.cancel();
    } catch {}
    setSpeaking(false);
  }

  async function speakText(text) {
    if (!voice || !text) return;
    const clean = String(text)
      .replace(/```[\s\S]*?```/g, "تم إرسال كود برمجي.")
      .replace(/[*#_`]/g, "")
      .slice(0, 3000);

    try {
      stopSpeaking();
      setSpeaking(true);
      if (Capacitor.isNativePlatform()) {
        await TextToSpeech.speak({
          text: clean,
          lang: "ar-EG",
          rate: 0.95,
          pitch: 1
        });
      } else if ("speechSynthesis" in window) {
        const u = new SpeechSynthesisUtterance(clean);
        u.lang = "ar-EG";
        u.onend = () => setSpeaking(false);
        u.onerror = () => setSpeaking(false);
        window.speechSynthesis.speak(u);
        return;
      }
    } catch (e) {
      console.log(e);
    }
    setSpeaking(false);
  }

  async function sendMessage(text = input, forceImage = false) {
    const message = String(text || "").trim();
    if (!message || loading) return;

    let chat = activeChat;
    if (!chat) {
      chat = newChat();
      setChats(old => [chat, ...old]);
      setActiveId(chat.id);
    }

    const id = chat.id;
    const previous = chat.messages || [];
    const userMsg = { role: "user", content: message };
    const updated = [...previous, userMsg];

    updateChat(
      id,
      updated,
      previous.length ? chat.title : message.slice(0, 35)
    );

    setInput("");
    setPage("chat");
    setLoading(true);
    stopSpeaking();

    const imageRequest = forceImage ||
      /ارسم|أنشئ صورة|انشئ صورة|ولد صورة|توليد صورة|generate image|draw/i.test(message);

    try {
      const response = await fetch(AI_SERVER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: imageRequest ? "image" : "chat",
          message,
          prompt: message,
          history: previous.slice(-20).map(m => ({
            role: m.role,
            content: m.content
          }))
        })
      });

      const data = await response.json();
      if (!response.ok || data.error) {
        throw new Error(data.error || "تعذر الاتصال بالسيرفر");
      }

      const image = extractImage(
        data.image || data.imageUrl || data.image_url ||
        data.dataUrl || data.result
      );

      const answer = data.reply || data.response || data.text ||
        data.message || (image ? "تم إنشاء الصورة." : "");

      if (!answer && !image) {
        throw new Error("لم يصل رد مفهوم من السيرفر.");
      }

      const assistantMsg = {
        role: "assistant",
        content: answer || "تم إنشاء الصورة بنجاح.",
        image
      };

      updateChat(id, [...updated, assistantMsg]);

      if (image) {
        setGallery(old => [{
          id: Date.now().toString(),
          url: image,
          prompt: message
        }, ...old]);
      }

      if (answer) speakText(answer);
    } catch (e) {
      updateChat(id, [...updated, {
        role: "assistant",
        content: "حدث خطأ: " + (e.message || "تحقق من الإنترنت والسيرفر.")
      }]);
    } finally {
      setLoading(false);
    }
  }

  async function generateLyrics() {
    if (!musicIdea.trim() && !lyrics.trim()) {
      setNotice("اكتب فكرة الأغنية أو كلماتها أولًا.");
      return;
    }

    if (musicMode === "write") {
      const prompt =
        "اكتب كلمات أغنية عربية أصلية قابلة للغناء. " +
        "الفكرة: " + musicIdea +
        ". النوع الموسيقي: " + genre +
        ". اجعل الكلمات منظمة إلى مقاطع ولا تشرح خارج الأغنية.";

      setPage("chat");
      await sendMessage(prompt);
    } else {
      const prompt =
        "حسّن ونظم كلمات الأغنية التالية لتصبح قابلة للغناء، " +
        "مع الحفاظ على معناها:\n" + lyrics;

      setPage("chat");
      await sendMessage(prompt);
    }
  }

  function openMusicService() {
    const text = musicMode === "write"
      ? musicIdea
      : lyrics;

    const details = [
      "Arabic song",
      "Genre: " + genre,
      "Voice: " + musicVoice,
      text
    ].filter(Boolean).join("\n");

    try {
      navigator.clipboard?.writeText(details);
    } catch {}

    window.open(MUSIC_URL, "_blank", "noopener,noreferrer");
    setNotice("فتحنا خدمة الأغاني. يمكنك لصق وصفك أو كلماتك هناك.");
  }

  async function startListening() {
    if (listening) {
      stopListening();
      return;
    }

    try {
      if (Capacitor.isNativePlatform()) {
        const available = await SpeechRecognition.available();
        if (!available.available) {
          throw new Error("التعرف على الصوت غير متاح على الجهاز.");
        }

        let permission = await SpeechRecognition.checkPermissions();
        if (permission.speechRecognition !== "granted") {
          permission = await SpeechRecognition.requestPermissions();
        }

        if (permission.speechRecognition !== "granted") {
          throw new Error("اسمح للتطبيق باستخدام التعرف على الصوت.");
        }

        setListening(true);
        listenerRef.current = await SpeechRecognition.addListener(
          "partialResults",
          result => {
            if (result.matches?.[0]) setInput(result.matches[0]);
          }
        );

        await SpeechRecognition.start({
          language: "ar-EG",
          maxResults: 1,
          prompt: "تحدث إلى MY AI 2027",
          popup: true,
          partialResults: true
        });

        setListening(false);
        await listenerRef.current?.remove();
        listenerRef.current = null;
      } else {
        const API = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (!API) throw new Error("المتصفح لا يدعم التعرف على الصوت.");

        const recognition = new API();
        recognition.lang = "ar-EG";
        recognition.interimResults = true;
        recognition.onresult = e => {
          let result = "";
          for (let i = e.resultIndex; i < e.results.length; i++) {
            result += e.results[i][0].transcript;
          }
          setInput(result);
        };
        recognition.onend = () => setListening(false);
        recognition.onerror = () => setListening(false);
        recognition.start();
        window._myAIRecognition = recognition;
        setListening(true);
      }
    } catch (e) {
      setListening(false);
      setNotice(e.message);
    }
  }

  async function stopListening() {
    try {
      if (Capacitor.isNativePlatform()) {
        await SpeechRecognition.stop();
        await listenerRef.current?.remove();
      } else {
        window._myAIRecognition?.stop();
      }
    } catch {}
    setListening(false);
  }

  function deleteChat(id) {
    const remaining = chats.filter(c => c.id !== id);
    setChats(remaining);
    if (activeId === id) setActiveId(remaining[0]?.id || null);
  }

  function copyText(text) {
    navigator.clipboard?.writeText(text).catch(() => {});
    setNotice("تم نسخ النص.");
  }

  const prompts = [
    { icon: Code2, title: "مساعد البرمجة", sub: "كتابة وتصحيح الأكواد", text: "ساعدني في البرمجة: " },
    { icon: GraduationCap, title: "المعلم الذكي", sub: "شرح الدروس وحل الأسئلة", text: "اشرح لي بطريقة سهلة: " },
    { icon: Image, title: "توليد الصور", sub: "إنشاء صور بالذكاء الاصطناعي", text: "أنشئ صورة احترافية عن " },
    { icon: Globe, title: "البحث والتحليل", sub: "تحليل الأفكار والمعلومات", text: "حلل هذا الموضوع: " }
  ];

  const tools = [
    { icon: Code2, name: "البرمجة", desc: "كتابة الأكواد وتصحيحها", text: "ساعدني في البرمجة: " },
    { icon: GraduationCap, name: "الدراسة", desc: "شرح الدروس وحل المسائل", text: "اشرح لي: " },
    { icon: PenLine, name: "الكتابة", desc: "كتابة وتحرير النصوص", text: "اكتب لي: " },
    { icon: Globe, name: "البحث", desc: "تحليل المعلومات", text: "ابحث وحلل: " },
    { icon: Image, name: "الصور", desc: "إنشاء صور جديدة", text: "أنشئ صورة عن: " },
    { icon: FileText, name: "التلخيص", desc: "تلخيص النصوص", text: "لخص هذا النص: " }
  ];

  return (
    <>
      <style>{css}</style>

      <div className="app">
        <aside className={`sidebar ${sidebar ? "" : "closed"}`}>
          <div className="brand">
            <div className="brand-logo"><BrainCircuit size={25} /></div>
            <div>
              <h2>MY AI 2027</h2>
              <small>NEXUS ULTRA</small>
            </div>
            <button className="icon-btn mobile" style={{ marginRight: "auto" }}
              onClick={() => setSidebar(false)}>
              <X size={17} />
            </button>
          </div>

          <button className="newchat" onClick={createChat}>
            <Plus size={18} /> محادثة جديدة
          </button>

          <div className="section-label">القائمة الرئيسية</div>

          <button className={`nav ${page === "chat" ? "active" : ""}`}
            onClick={() => { setPage("chat"); setSidebar(false); }}>
            <MessageSquare size={18} /> الدردشة الذكية
          </button>

          <button className={`nav ${page === "gallery" ? "active" : ""}`}
            onClick={() => { setPage("gallery"); setSidebar(false); }}>
            <Images size={18} /> معرض الصور
          </button>

          <button className={`nav ${page === "tools" ? "active" : ""}`}
            onClick={() => { setPage("tools"); setSidebar(false); }}>
            <Zap size={18} /> مركز الأدوات
          </button>

          <button className={`nav ${page === "music" ? "active" : ""}`}
            onClick={() => { setPage("music"); setSidebar(false); }}>
            <Music size={18} /> استوديو الأغاني
          </button>

          <div className="section-label">المحادثات السابقة</div>

          <div className="history">
            {chats.map(c => (
              <div className="history-item" key={c.id}
                onClick={() => {
                  setActiveId(c.id);
                  setPage("chat");
                  setSidebar(false);
                }}>
                <MessageSquare size={14} />
                <span>{c.title}</span>
                <button onClick={e => {
                  e.stopPropagation();
                  deleteChat(c.id);
                }}>
                  <Trash2 size={13} />
                </button>
              </div>
            ))}
          </div>

          <div className="side-bottom">
            <button className="nav" onClick={() => setVoice(v => !v)}>
              {voice ? <Volume2 size={18} /> : <VolumeX size={18} />}
              {voice ? "الصوت مفعل" : "الصوت متوقف"}
            </button>
            <div className="nav"><BrainCircuit size={17} /> إصدار 2027 NEXUS</div>
          </div>
        </aside>

        <main className="main">
          <header className="topbar">
            <div style={{ display: "flex", alignItems: "center", gap: 11 }}>
              <button className="icon-btn mobile" onClick={() => setSidebar(true)}>
                <Menu size={19} />
              </button>
              <div>
                <div className="top-title">
                  {page === "chat" ? "الدردشة الذكية" :
                   page === "gallery" ? "معرض الصور" :
                   page === "tools" ? "مركز الأدوات" : "استوديو الأغاني"}
                </div>
                <div className="online">● المساعد متصل</div>
              </div>
            </div>

            <div className="top-actions">
              <button className="icon-btn" onClick={stopSpeaking} title="إيقاف الصوت">
                <VolumeX size={17} />
              </button>
              <button className="icon-btn" onClick={createChat} title="محادثة جديدة">
                <Plus size={18} />
              </button>
            </div>
          </header>

          <section className="content">

            {page === "chat" && (
              <>
                {!activeChat?.messages?.length ? (
                  <div className="welcome">
                    <div className="big-logo"><BrainCircuit size={39} /></div>
                    <h1>مرحبًا بك في <span className="gradient">MY AI 2027</span></h1>
                    <p>مساعدك الذكي للبرمجة والتعلم والكتابة والصور والإبداع.</p>

                    <div className="prompt-grid">
                      {prompts.map((p, i) => (
                        <button className="prompt" key={i}
                          onClick={() => {
                            setInput(p.text);
                            textareaRef.current?.focus();
                          }}>
                          <p.icon size={22} color="#aa96ff" />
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
                            <img className="message-image" src={m.image} alt="صورة مولدة" />
                          )}
                          <div className="message-actions">
                            <button onClick={() => copyText(m.content)}><Copy size={15} /></button>
                            {m.role === "assistant" && (
                              <button onClick={() => speakText(m.content)}><Volume2 size={15} /></button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}

                    {loading && (
                      <div className="message">
                        <div className="avatar"><BrainCircuit size={18} /></div>
                        <div className="message-body">
                          <div className="message-name">MY AI يفكر الآن...</div>
                          <div className="loading"><i /><i /><i /></div>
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
                <div className="heading">
                  <h1>مركز الأدوات الذكية</h1>
                  <p>اختر الأداة التي تريد استخدامها.</p>
                </div>
                <div className="grid">
                  {tools.map((t, i) => (
                    <button className="tile" key={i}
                      onClick={() => {
                        setPage("chat");
                        setInput(t.text);
                      }}>
                      <t.icon size={25} />
                      <h3>{t.name}</h3>
                      <p>{t.desc}</p>
                    </button>
                  ))}
                </div>
              </>
            )}

            {page === "gallery" && (
              <>
                <div className="heading">
                  <h1>معرض الصور</h1>
                  <p>الصور التي تم إنشاؤها في محادثاتك.</p>
                </div>

                {gallery.length === 0 ? (
                  <div className="empty">
                    <Images size={45} />
                    <p>لم تنشئ أي صور بعد.</p>
                    <button className="primary-btn"
                      style={{ margin: "15px auto", maxWidth: 200 }}
                      onClick={() => {
                        setPage("chat");
                        setInput("أنشئ صورة ");
                      }}>
                      <Sparkles size={16} /> إنشاء صورة
                    </button>
                  </div>
                ) : (
                  <div className="grid">
                    {gallery.map(item => (
                      <div className="gallery-card" key={item.id}>
                        <img src={item.url} alt={item.prompt} />
                        <div>
                          <span>{item.prompt}</span>
                          <a href={item.url} download="my-ai-image.png">
                            <Download size={17} />
                          </a>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </>
            )}

            {page === "music" && (
              <>
                <div className="heading">
                  <h1>استوديو الأغاني</h1>
                  <p>جهّز فكرتك أو كلماتك وأنشئ أغنيتك عبر خدمة التوليد المجانية.</p>
                </div>

                <div className="music-panel">
                  <div className="music-hero">
                    <div className="music-icon"><Headphones size={32} /></div>
                    <h2>اصنع أغنيتك بنفسك</h2>
                    <div className="subtext">كلماتك، فكرتك، وموسيقاك</div>
                  </div>

                  <label className="field-label">طريقة إنشاء الأغنية</label>
                  <select className="field" value={musicMode}
                    onChange={e => setMusicMode(e.target.value)}>
                    <option value="write">الذكاء الاصطناعي يكتب الكلمات</option>
                    <option value="own">لدي كلمات أغنيتي الخاصة</option>
                  </select>

                  {musicMode === "write" ? (
                    <>
                      <label className="field-label">فكرة الأغنية</label>
                      <textarea className="field" value={musicIdea}
                        onChange={e => setMusicIdea(e.target.value)}
                        placeholder="مثلاً: أغنية عربية عن النجاح والأمل والحياة..." />
                    </>
                  ) : (
                    <>
                      <label className="field-label">كلمات أغنيتك</label>
                      <textarea className="field" value={lyrics}
                        onChange={e => setLyrics(e.target.value)}
                        placeholder="اكتب كلمات الأغنية هنا..." />
                    </>
                  )}

                  <label className="field-label">نوع الموسيقى</label>
                  <select className="field" value={genre}
                    onChange={e => setGenre(e.target.value)}>
                    <option>Pop</option>
                    <option>Rap</option>
                    <option>Hip Hop</option>
                    <option>Rock</option>
                    <option>Romantic</option>
                    <option>Classical</option>
                    <option>Electronic</option>
                    <option>Arabic</option>
                    <option>Shaabi</option>
                    <option>Calm</option>
                  </select>

                  <label className="field-label">نوع الصوت المطلوب</label>
                  <select className="field" value={musicVoice}
                    onChange={e => setMusicVoice(e.target.value)}>
                    <option value="Male">صوت رجالي</option>
                    <option value="Female">صوت نسائي</option>
                    <option value="Duet">ثنائي</option>
                    <option value="Instrumental">موسيقى بدون غناء</option>
                  </select>

                  <div className="music-actions">
                    <button className="secondary-btn" onClick={generateLyrics}>
                      <WandSparkles size={17} />
                      {musicMode === "write" ? "اكتب الكلمات بالذكاء الاصطناعي" : "حسّن كلماتي"}
                    </button>

                    <button className="primary-btn" onClick={openMusicService}>
                      <Music size={17} /> انتقل لتوليد الأغنية
                      <ExternalLink size={15} />
                    </button>
                  </div>

                  <div className="note">
                    <strong>ملاحظة مهمة:</strong>
                    زر توليد الكلمات يستخدم مساعد Gemini داخل التطبيق.
                    زر توليد الأغنية يفتح موقع HeartMuLa الخارجي.
                    قد تحتاج إلى حساب أو رصيد مجاني حسب سياسة الموقع.
                    لا يتم توليد ملف الأغنية داخل التطبيق مباشرة، ولا نضمن
                    توفر الاستخدام المجاني أو دعم الغناء العربي في كل مرة.
                  </div>

                  {notice && (
                    <div className="note" style={{ color: "#80e8c2" }}>
                      {notice}
                    </div>
                  )}

                  <button className="secondary-btn"
                    style={{ width: "100%", marginTop: 12 }}
                    onClick={() => {
                      const text = musicMode === "write" ? musicIdea : lyrics;
                      navigator.clipboard?.writeText(text).catch(() => {});
                      setNotice("تم نسخ النص.");
                    }}>
                    <Copy size={16} /> نسخ الفكرة أو الكلمات
                  </button>
                </div>
              </>
            )}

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
                    <button className={`toolbtn ${listening ? "recording" : ""}`}
                      onClick={startListening} title="الميكروفون">
                      <Mic size={19} />
                    </button>

                    <button className="toolbtn" title="توليد صورة"
                      onClick={() => {
                        if (input.trim()) sendMessage(input, true);
                        else setInput("أنشئ صورة ");
                      }}>
                      <Image size={19} />
                    </button>

                    <button className="toolbtn" title="تشغيل الصوت"
                      onClick={() => setVoice(v => !v)}>
                      {voice ? <Volume2 size={19} /> : <VolumeX size={19} />}
                    </button>

                    {speaking && (
                      <button className="toolbtn recording" onClick={stopSpeaking}>
                        <Square size={16} />
                      </button>
                    )}
                  </div>

                  <button className="send" disabled={!input.trim() || loading}
                    onClick={() => sendMessage()}>
                    {loading ? <Loader2 size={18} /> : <Send size={18} />}
                  </button>
                </div>
              </div>
              <div className="hint">MY AI 2027 · NEXUS ULTRA</div>
            </div>
          )}
        </main>
      </div>
    </>
  );
}
