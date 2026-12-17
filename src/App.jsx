
import React, { useState, useEffect, useRef } from "react";
import { Capacitor } from "@capacitor/core";
import { SpeechRecognition } from "@capacitor-community/speech-recognition";
import { TextToSpeech } from "@capacitor-community/text-to-speech";
import {
  Send, Copy, Check, Bot, User, Image as ImageIcon,
  Mic, MicOff, Volume2, VolumeX, Plus, Trash2,
  Menu, X, Moon, Sun, Home, MessageSquare,
  Code2, Music, Wrench, Settings, Download,
  ExternalLink, Sparkles, Paperclip, RefreshCw,
  GalleryHorizontal, ChevronLeft
} from "lucide-react";

const AI_SERVER =
  "https://my-ai-2027.zainabwahman932-c9a.workers.dev";

const MUSIC_URL = "https://heartmula.com/";

const STORAGE = {
  chats: "myai_nexus_chats_v3",
  gallery: "myai_nexus_gallery_v3",
  theme: "myai_nexus_theme_v3"
};

function readStorage(key, fallback) {
  try {
    const value = localStorage.getItem(key);
    return value ? JSON.parse(value) : fallback;
  } catch {
    return fallback;
  }
}

function saveStorage(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch (error) {
    console.error("Storage error:", error);
  }
}

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    try {
      const area = document.createElement("textarea");
      area.value = text;
      area.style.position = "fixed";
      area.style.opacity = "0";
      document.body.appendChild(area);
      area.select();
      const result = document.execCommand("copy");
      area.remove();
      return result;
    } catch {
      return false;
    }
  }
}

/* تنسيق النص وإظهار كل كود في مربع مستقل */
function InlineText({ text }) {
  const parts = text.split(/(\*\*.*?\*\*|`[^`]+`)/g);

  return (
    <>
      {parts.map((part, index) => {
        if (part.startsWith("**") && part.endsWith("**")) {
          return <strong key={index}>{part.slice(2, -2)}</strong>;
        }
        if (part.startsWith("`") && part.endsWith("`")) {
          return <code className="inline-code" key={index}>
            {part.slice(1, -1)}
          </code>;
        }
        return <React.Fragment key={index}>{part}</React.Fragment>;
      })}
    </>
  );
}

function CodeMessage({ content, onCopy }) {
  const segments = [];
  const regex = /```([a-zA-Z0-9_+#.-]*)\s*\n?([\s\S]*?)```/g;
  let lastIndex = 0;
  let match;
  let codeNumber = 0;

  while ((match = regex.exec(content)) !== null) {
    if (match.index > lastIndex) {
      segments.push({
        type: "text",
        value: content.slice(lastIndex, match.index)
      });
    }

    segments.push({
      type: "code",
      language: match[1] || "code",
      value: match[2].replace(/\n$/, ""),
      id: codeNumber++
    });

    lastIndex = regex.lastIndex;
  }

  if (lastIndex < content.length) {
    segments.push({
      type: "text",
      value: content.slice(lastIndex)
    });
  }

  return (
    <div className="message-content">
      {segments.map((segment, index) => {
        if (segment.type === "code") {
          return (
            <CodeBox
              key={index}
              language={segment.language}
              code={segment.value}
              onCopy={onCopy}
            />
          );
        }

        return (
          <div className="text-segment" key={index}>
            {segment.value.split("\n").map((line, lineIndex) => {
              const trimmed = line.trim();

              if (!trimmed) {
                return <div className="small-space" key={lineIndex} />;
              }

              if (/^#{1,3}\s/.test(trimmed)) {
                return (
                  <h3 key={lineIndex}>
                    <InlineText text={trimmed.replace(/^#{1,3}\s/, "")} />
                  </h3>
                );
              }

              if (/^[-*]\s/.test(trimmed)) {
                return (
                  <div className="text-list" key={lineIndex}>
                    <span>•</span>
                    <InlineText text={trimmed.slice(2)} />
                  </div>
                );
              }

              return (
                <p key={lineIndex}>
                  <InlineText text={line} />
                </p>
              );
            })}
          </div>
        );
      })}
    </div>
  );
}

function CodeBox({ language, code, onCopy }) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const success = await copyText(code);
    if (success) {
      setCopied(true);
      onCopy?.();
      setTimeout(() => setCopied(false), 1800);
    }
  }

  return (
    <div className="code-box" dir="ltr">
      <div className="code-header">
        <span className="code-language">
          <Code2 size={15} />
          {language}
        </span>
        <button className="copy-code-button" onClick={handleCopy}>
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "تم النسخ" : "نسخ الكود"}
        </button>
      </div>
      <pre>
        <code>{code}</code>
      </pre>
    </div>
  );
}

export default function App() {
  const [page, setPage] = useState("home");
  const [dark, setDark] = useState(
    () => readStorage(STORAGE.theme, false)
  );

  const [chats, setChats] = useState(
    () => readStorage(STORAGE.chats, [])
  );

  const [gallery, setGallery] = useState(
    () => readStorage(STORAGE.gallery, [])
  );

  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [imageLoading, setImageLoading] = useState(false);
  const [listening, setListening] = useState(false);
  const [speaking, setSpeaking] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [toast, setToast] = useState("");
  const [musicLyrics, setMusicLyrics] = useState("");
  const [musicPrompt, setMusicPrompt] = useState("");
  const [musicGenre, setMusicGenre] = useState("Pop");
  const [musicVoice, setMusicVoice] = useState("Male");
  const [musicMode, setMusicMode] = useState("ai");

  const fileInput = useRef(null);
  const messagesEnd = useRef(null);
  const recognitionRef = useRef(null);

  useEffect(() => {
    saveStorage(STORAGE.chats, chats);
  }, [chats]);

  useEffect(() => {
    saveStorage(STORAGE.gallery, gallery);
  }, [gallery]);

  useEffect(() => {
    saveStorage(STORAGE.theme, dark);
  }, [dark]);

  useEffect(() => {
    messagesEnd.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  function notify(message) {
    setToast(message);
    setTimeout(() => setToast(""), 2200);
  }

  function changePage(nextPage) {
    setPage(nextPage);
    setMenuOpen(false);
  }

  function newChat() {
    setMessages([]);
    changePage("chat");
  }

  function saveCurrentChat(nextMessages) {
    if (!nextMessages.length) return;

    const firstUserMessage =
      nextMessages.find(item => item.role === "user")?.content || "محادثة جديدة";

    setChats(previous => {
      const id = Date.now();
      return [
        {
          id,
          title: firstUserMessage.slice(0, 45),
          messages: nextMessages,
          date: new Date().toISOString()
        },
        ...previous
      ].slice(0, 50);
    });
  }

  function openSavedChat(chat) {
    setMessages(chat.messages || []);
    changePage("chat");
  }

  function deleteChat(id) {
    setChats(previous => previous.filter(chat => chat.id !== id));
    notify("تم حذف المحادثة");
  }

  async function sendToAI(text, history = messages) {
    const response = await fetch(AI_SERVER, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "chat",
        message: text,
        prompt: text,
        history: history.map(item => ({
          role: item.role,
          content: item.content
        }))
      })
    });

    const data = await response.json();

    if (!response.ok || data.error) {
      throw new Error(data.error || "حدث خطأ في الاتصال بالمساعد");
    }

    return data.reply || data.response || data.text || data.message ||
      "لم يصل رد من المساعد.";
  }

  async function sendMessage(customText) {
    const text = (customText ?? input).trim();
    if (!text || loading) return;

    const userMessage = {
      role: "user",
      content: text,
      id: Date.now()
    };

    const nextMessages = [...messages, userMessage];

    setMessages(nextMessages);
    setInput("");
    setLoading(true);
    changePage("chat");

    try {
      const answer = await sendToAI(text, messages);

      const aiMessage = {
        role: "assistant",
        content: answer,
        id: Date.now() + 1
      };

      const completed = [...nextMessages, aiMessage];
      setMessages(completed);
      saveCurrentChat(completed);
    } catch (error) {
      const errorMessage = {
        role: "assistant",
        content: "حدث خطأ: " + error.message,
        id: Date.now() + 1
      };
      setMessages([...nextMessages, errorMessage]);
    } finally {
      setLoading(false);
    }
  }

  async function generateImage() {
    const prompt = input.trim();
    if (!prompt || imageLoading) return;

    setImageLoading(true);
    setInput("");
    changePage("chat");

    const userMessage = {
      role: "user",
      content: "🎨 أنشئ صورة: " + prompt,
      id: Date.now()
    };

    setMessages(previous => [...previous, userMessage]);

    try {
      const response = await fetch(AI_SERVER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "image",
          prompt,
          message: prompt
        })
      });

      const data = await response.json();

      if (!response.ok || data.error) {
        throw new Error(data.error || "فشل توليد الصورة");
      }

      let image =
        data.image ||
        data.imageUrl ||
        data.image_url ||
        data.dataUrl ||
        data.result;

      if (typeof image === "object" && image !== null) {
        image = image.url || image.image || image.data;
      }

      if (image && !image.startsWith("data:") &&
          !image.startsWith("http")) {
        image = "data:image/png;base64," + image;
      }

      if (!image) {
        throw new Error("لم يتم استلام رابط الصورة من الخادم");
      }

      const imageMessage = {
        role: "assistant",
        content: "تم إنشاء الصورة المطلوبة.",
        image,
        id: Date.now() + 1
      };

      setMessages(previous => [...previous, imageMessage]);

      setGallery(previous => [
        { id: Date.now(), image, prompt, date: new Date().toISOString() },
        ...previous
      ]);
    } catch (error) {
      setMessages(previous => [
        ...previous,
        {
          role: "assistant",
          content: "تعذر إنشاء الصورة: " + error.message,
          id: Date.now() + 1
        }
      ]);
    } finally {
      setImageLoading(false);
    }
  }

  async function startVoice() {
    if (listening) {
      stopVoice();
      return;
    }

    try {
      if (Capacitor.isNativePlatform()) {
        const permission = await SpeechRecognition.requestPermissions();

        if (permission.speechRecognition !== "granted") {
          notify("يرجى السماح باستخدام الميكروفون");
          return;
        }

        setListening(true);

        const result = await SpeechRecognition.start({
          language: "ar-EG",
          maxResults: 1,
          partialResults: false,
          popup: false
        });

        const spokenText = result.matches?.[0] || "";
        if (spokenText) {
          setInput(previous =>
            previous ? previous + " " + spokenText : spokenText
          );
        }

        setListening(false);
        return;
      }

      const SpeechRecognitionAPI =
        window.SpeechRecognition || window.webkitSpeechRecognition;

      if (!SpeechRecognitionAPI) {
        notify("التعرف على الصوت غير مدعوم في هذا المتصفح");
        return;
      }

      const recognition = new SpeechRecognitionAPI();
      recognition.lang = "ar-EG";
      recognition.interimResults = false;
      recognition.maxAlternatives = 1;

      recognitionRef.current = recognition;
      setListening(true);

      recognition.onresult = event => {
        const spokenText = event.results[0][0].transcript;
        setInput(previous =>
          previous ? previous + " " + spokenText : spokenText
        );
      };

      recognition.onerror = () => {
        setListening(false);
        notify("حدث خطأ في الميكروفون");
      };

      recognition.onend = () => setListening(false);
      recognition.start();
    } catch (error) {
      setListening(false);
      notify("تعذر تشغيل الميكروفون: " + error.message);
    }
  }

  async function stopVoice() {
    try {
      if (Capacitor.isNativePlatform()) {
        await SpeechRecognition.stop();
      } else {
        recognitionRef.current?.stop();
      }
    } catch {}
    setListening(false);
  }

  async function speakText(text) {
    try {
      if (speaking) {
        await TextToSpeech.stop();
        setSpeaking(false);
        return;
      }

      setSpeaking(true);
      await TextToSpeech.speak({
        text,
        lang: "ar-EG",
        rate: 1.0,
        pitch: 1.0,
        volume: 1.0
      });
      setSpeaking(false);
    } catch {
      setSpeaking(false);
      notify("تعذر تشغيل الصوت");
    }
  }

  async function generateLyrics() {
    if (!musicPrompt.trim() && musicMode === "user") {
      notify("اكتب كلمات الأغنية أولاً");
      return;
    }

    setLoading(true);

    try {
      const prompt = musicMode === "ai"
        ? `اكتب كلمات أغنية أصلية باللغة العربية عن: ${musicPrompt || "الأمل والحياة"}. النوع الموسيقي: ${musicGenre}. اجعلها مقسمة إلى مقاطع وكورس. لا تقلد فناناً بعينه.`
        : `حسّن ورتب كلمات الأغنية التالية لتصبح مناسبة للغناء بنوع ${musicGenre}:\n${musicPrompt}`;

      const result = await sendToAI(prompt, []);
      setMusicLyrics(result);
      notify("تم تجهيز كلمات الأغنية");
    } catch (error) {
      notify("تعذر كتابة الكلمات: " + error.message);
    } finally {
      setLoading(false);
    }
  }

  async function openMusicService() {
    const text = musicLyrics || musicPrompt;

    if (text) {
      await copyText(
        `Genre: ${musicGenre}\nVoice: ${musicVoice}\nLyrics:\n${text}`
      );
      notify("تم نسخ وصف الأغنية والكلمات");
    }

    window.open(MUSIC_URL, "_blank", "noopener,noreferrer");
  }

  function downloadImage(image, name = "my-ai-image.png") {
    const link = document.createElement("a");
    link.href = image;
    link.download = name;
    document.body.appendChild(link);
    link.click();
    link.remove();
  }

  function removeGalleryImage(id) {
    setGallery(previous => previous.filter(item => item.id !== id));
    notify("تم حذف الصورة");
  }

  const navItems = [
    { id: "home", label: "الرئيسية", icon: Home },
    { id: "chat", label: "الدردشة", icon: MessageSquare },
    { id: "gallery", label: "الصور", icon: GalleryHorizontal },
    { id: "music", label: "الأغاني", icon: Music },
    { id: "tools", label: "الأدوات", icon: Wrench }
  ];

  return (
    <div className={dark ? "app dark" : "app"} dir="rtl">
      <style>{css}</style>

      <header className="topbar">
        <button className="icon-button" onClick={() => setMenuOpen(!menuOpen)}>
          {menuOpen ? <X /> : <Menu />}
        </button>

        <div className="brand">
          <div className="brand-logo"><Sparkles size={22} /></div>
          <div>
            <strong>MY AI 2027</strong>
            <small>NEXUS ULTRA</small>
          </div>
        </div>

        <button className="icon-button" onClick={() => setDark(!dark)}>
          {dark ? <Sun /> : <Moon />}
        </button>
      </header>

      {menuOpen && (
        <div className="side-menu">
          <div className="side-menu-title">القائمة الرئيسية</div>
          {navItems.map(item => {
            const Icon = item.icon;
            return (
              <button key={item.id} onClick={() => changePage(item.id)}>
                <Icon size={19} />
                {item.label}
              </button>
            );
          })}
          <button onClick={() => changePage("history")}>
            <MessageSquare size={19} /> المحادثات المحفوظة
          </button>
          <button onClick={() => changePage("settings")}>
            <Settings size={19} /> الإعدادات
          </button>
        </div>
      )}

      <main className="main">
        {page === "home" && (
          <section className="home-page">
            <div className="hero">
              <div className="hero-icon"><Sparkles size={36} /></div>
              <h1>مرحباً بك في MY AI</h1>
              <h2>NEXUS ULTRA 2027</h2>
              <p>مساعدك الذكي للدردشة والبرمجة والإبداع وتوليد الصور.</p>
              <button className="primary-button" onClick={newChat}>
                <MessageSquare size={19} /> ابدأ محادثة جديدة
              </button>
            </div>

            <h3 className="section-title">ماذا تريد أن تفعل؟</h3>
            <div className="feature-grid">
              <Feature icon={<MessageSquare />} title="الدردشة الذكية"
                desc="اسأل واحصل على إجابات" onClick={newChat} />
              <Feature icon={<ImageIcon />} title="توليد الصور"
                desc="حوّل أفكارك إلى صور" onClick={() => {
                  changePage("chat");
                  notify("اكتب وصف الصورة ثم اضغط زر الصورة");
                }} />
              <Feature icon={<Code2 />} title="كتابة الأكواد"
                desc="برمجة وشرح ونسخ الأكواد" onClick={newChat} />
              <Feature icon={<Music />} title="استوديو الأغاني"
                desc="كتابة كلمات الأغاني" onClick={() => changePage("music")} />
              <Feature icon={<GalleryHorizontal />} title="معرض الصور"
                desc="صورك التي أنشأتها" onClick={() => changePage("gallery")} />
              <Feature icon={<Wrench />} title="الأدوات"
                desc="أدوات المساعد الذكي" onClick={() => changePage("tools")} />
            </div>
          </section>
        )}

        {page === "chat" && (
          <section className="chat-page">
            <div className="chat-heading">
              <div>
                <h2>المساعد الذكي</h2>
                <small>اسألني أي شيء، أنا هنا لمساعدتك</small>
              </div>
              <button className="new-chat-button" onClick={newChat}>
                <Plus size={17} /> جديد
              </button>
            </div>

            <div className="messages">
              {messages.length === 0 && (
                <div className="empty-chat">
                  <div className="empty-icon"><Bot size={38} /></div>
                  <h3>كيف أستطيع مساعدتك؟</h3>
                  <p>اكتب سؤالك أو اطلب كوداً أو صورة.</p>
                </div>
              )}

              {messages.map(message => (
                <div
                  key={message.id}
                  className={`message ${message.role === "user" ? "user-message" : "ai-message"}`}
                >
                  <div className="message-avatar">
                    {message.role === "user" ? <User size={18} /> : <Bot size={18} />}
                  </div>

                  <div className="message-body">
                    <div className="message-name">
                      {message.role === "user" ? "أنت" : "MY AI"}
                    </div>

                    <CodeMessage
                      content={message.content}
                      onCopy={() => notify("تم نسخ الكود")}
                    />

                    {message.image && (
                      <div className="generated-image">
                        <img src={message.image} alt="الصورة التي تم إنشاؤها" />
                        <button
                          className="image-download"
                          onClick={() => downloadImage(message.image)}
                        >
                          <Download size={17} /> تحميل الصورة
                        </button>
                      </div>
                    )}

                    {message.role === "assistant" && (
                      <div className="message-actions">
                        <button onClick={async () => {
                          const ok = await copyText(message.content);
                          notify(ok ? "تم نسخ الرسالة" : "تعذر النسخ");
                        }}>
                          <Copy size={15} /> نسخ الرسالة
                        </button>
                        <button onClick={() => speakText(message.content)}>
                          <Volume2 size={15} /> استمع
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {(loading || imageLoading) && (
                <div className="loading-message">
                  <div className="loader" />
                  <span>{imageLoading ? "يتم إنشاء الصورة..." : "MY AI يفكر..."}</span>
                </div>
              )}
              <div ref={messagesEnd} />
            </div>

            <div className="chat-composer">
              <textarea
                value={input}
                onChange={event => setInput(event.target.value)}
                placeholder="اكتب رسالتك هنا..."
                rows={2}
                onKeyDown={event => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
              />

              <div className="composer-actions">
                <button title="توليد صورة" onClick={generateImage}
                  disabled={imageLoading || !input.trim()}>
                  <ImageIcon size={20} />
                </button>

                <button title="الميكروفون" onClick={startVoice}
                  className={listening ? "recording" : ""}>
                  {listening ? <MicOff size={20} /> : <Mic size={20} />}
                </button>

                <span className="composer-spacer" />

                <button className="send-button" onClick={() => sendMessage()}
                  disabled={loading || !input.trim()}>
                  <Send size={19} />
                </button>
              </div>
            </div>
          </section>
        )}

        {page === "gallery" && (
          <section className="content-page">
            <PageTitle title="معرض الصور" subtitle="كل الصور التي أنشأتها" />
            {gallery.length === 0 ? (
              <EmptyState icon={<ImageIcon />} text="لا توجد صور حتى الآن" />
            ) : (
              <div className="gallery-grid">
                {gallery.map(item => (
                  <div className="gallery-item" key={item.id}>
                    <img src={item.image} alt={item.prompt} />
                    <div className="gallery-caption">{item.prompt}</div>
                    <div className="gallery-actions">
                      <button onClick={() => downloadImage(item.image)}>
                        <Download size={16} /> تحميل
                      </button>
                      <button onClick={() => removeGalleryImage(item.id)}>
                        <Trash2 size={16} /> حذف
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {page === "music" && (
          <section className="content-page">
            <PageTitle title="استوديو الأغاني" subtitle="اكتب كلمات أغنيتك وجهزها للغناء" />

            <div className="music-card">
              <div className="music-banner">
                <Music size={34} />
                <h3>Music Studio</h3>
                <p>اصنع كلمات أغنيتك بأسلوبك الخاص</p>
              </div>

              <label>طريقة كتابة الكلمات</label>
              <div className="choice-row">
                <button
                  className={musicMode === "ai" ? "choice active" : "choice"}
                  onClick={() => setMusicMode("ai")}
                >
                  الذكاء الاصطناعي يكتب
                </button>
                <button
                  className={musicMode === "user" ? "choice active" : "choice"}
                  onClick={() => setMusicMode("user")}
                >
                  لدي كلمات جاهزة
                </button>
              </div>

              <label>{musicMode === "ai" ? "موضوع الأغنية" : "كلمات الأغنية"}</label>
              <textarea
                className="music-textarea"
                value={musicPrompt}
                onChange={event => setMusicPrompt(event.target.value)}
                placeholder={musicMode === "ai"
                  ? "مثلاً: أغنية عن النجاح والأمل..."
                  : "اكتب كلمات أغنيتك هنا..."}
              />

              <label>النوع الموسيقي</label>
              <select value={musicGenre}
                onChange={event => setMusicGenre(event.target.value)}>
                <option value="Pop">Pop</option>
                <option value="Rap">Rap</option>
                <option value="Rock">Rock</option>
                <option value="Romantic">Romantic</option>
                <option value="Arabic">Arabic</option>
                <option value="Sad">Sad</option>
              </select>

              <label>نوع الصوت</label>
              <select value={musicVoice}
                onChange={event => setMusicVoice(event.target.value)}>
                <option value="Male">رجالي</option>
                <option value="Female">نسائي</option>
              </select>

              <button className="primary-button full-button"
                onClick={generateLyrics} disabled={loading}>
                <Sparkles size={18} />
                {loading ? "جارٍ تجهيز الكلمات..." : "إنشاء كلمات الأغنية"}
              </button>

              {musicLyrics && (
                <div className="lyrics-result">
                  <div className="lyrics-title">
                    <strong>كلمات أغنيتك</strong>
                    <button onClick={async () => {
                      const ok = await copyText(musicLyrics);
                      notify(ok ? "تم نسخ الكلمات" : "تعذر النسخ");
                    }}>
                      <Copy size={16} /> نسخ
                    </button>
                  </div>
                  <pre>{musicLyrics}</pre>
                  <button className="primary-button full-button"
                    onClick={openMusicService}>
                    <Music size={18} /> فتح خدمة توليد الأغاني
                    <ExternalLink size={16} />
                  </button>
                  <small className="note">
                    سيتم فتح HeartMuLa خارج التطبيق. قد تتغير حدود الاستخدام المجاني
                    وفق سياسة الموقع.
                  </small>
                </div>
              )}

              {!musicLyrics && (
                <p className="note">
                  كتابة الكلمات تتم داخل التطبيق. أما تحويلها إلى أغنية بصوت وموسيقى
                  فيتم عبر خدمة خارجية.
                </p>
              )}
            </div>
          </section>
        )}

        {page === "tools" && (
          <section className="content-page">
            <PageTitle title="الأدوات الذكية" subtitle="أدوات تساعدك في مهامك اليومية" />
            <div className="tools-list">
              <ToolItem icon={<Code2 />} title="مساعد البرمجة"
                desc="كتابة وشرح وتصحيح الأكواد"
                onClick={() => sendMessage("أنت مساعد برمجة محترف. ساعدني في كتابة وتصحيح الأكواد.")} />
              <ToolItem icon={<Sparkles />} title="الكتابة الإبداعية"
                desc="كتابة المقالات والأفكار والقصص"
                onClick={() => sendMessage("ساعدني في الكتابة الإبداعية.")} />
              <ToolItem icon={<ImageIcon />} title="إنشاء الصور"
                desc="اكتب وصف الصورة في الدردشة"
                onClick={() => changePage("chat")} />
              <ToolItem icon={<Music />} title="استوديو الأغاني"
                desc="كتابة كلمات الأغاني"
                onClick={() => changePage("music")} />
            </div>
          </section>
        )}

        {page === "history" && (
          <section className="content-page">
            <PageTitle title="المحادثات المحفوظة" subtitle="ارجع إلى محادثاتك السابقة" />
            {chats.length === 0 ? (
              <EmptyState icon={<MessageSquare />} text="لا توجد محادثات محفوظة" />
            ) : (
              <div className="history-list">
                {chats.map(chat => (
                  <div className="history-item" key={chat.id}>
                    <button className="history-open" onClick={() => openSavedChat(chat)}>
                      <MessageSquare size={19} />
                      <span>{chat.title}</span>
                    </button>
                    <button className="delete-button" onClick={() => deleteChat(chat.id)}>
                      <Trash2 size={17} />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {page === "settings" && (
          <section className="content-page">
            <PageTitle title="الإعدادات" subtitle="إعدادات MY AI 2027" />
            <div className="settings-card">
              <div className="setting-row">
                <div>
                  <strong>الوضع الليلي</strong>
                  <small>تغيير مظهر التطبيق</small>
                </div>
                <button className="toggle-button" onClick={() => setDark(!dark)}>
                  {dark ? <Sun /> : <Moon />}
                  {dark ? "فاتح" : "داكن"}
                </button>
              </div>
              <div className="setting-row">
                <div>
                  <strong>حذف جميع المحادثات</strong>
                  <small>لا يمكن التراجع عن الحذف</small>
                </div>
                <button className="danger-button" onClick={() => {
                  setChats([]);
                  setMessages([]);
                  notify("تم حذف المحادثات");
                }}>
                  <Trash2 size={17} /> حذف
                </button>
              </div>
              <div className="setting-row">
                <div>
                  <strong>حول التطبيق</strong>
                  <small>MY AI 2027 NEXUS ULTRA</small>
                </div>
                <Sparkles />
              </div>
            </div>
          </section>
        )}
      </main>

      <nav className="bottom-nav">
        {navItems.map(item => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              className={page === item.id ? "nav-item selected" : "nav-item"}
              onClick={() => changePage(item.id)}
            >
              <Icon size={21} />
              <span>{item.label}</span>
            </button>
          );
        })}
      </nav>

      {toast && <div className="toast">{toast}</div>}
    </div>
  );
}

function Feature({ icon, title, desc, onClick }) {
  return (
    <button className="feature-card" onClick={onClick}>
      <div className="feature-icon">{icon}</div>
      <strong>{title}</strong>
      <small>{desc}</small>
      <ChevronLeft size={17} className="feature-arrow" />
    </button>
  );
}

function PageTitle({ title, subtitle }) {
  return (
    <div className="page-title">
      <h2>{title}</h2>
      <p>{subtitle}</p>
    </div>
  );
}

function EmptyState({ icon, text }) {
  return (
    <div className="empty-state">
      {icon}
      <p>{text}</p>
    </div>
  );
}

function ToolItem({ icon, title, desc, onClick }) {
  return (
    <button className="tool-item" onClick={onClick}>
      <div className="tool-icon">{icon}</div>
      <div>
        <strong>{title}</strong>
        <small>{desc}</small>
      </div>
      <ChevronLeft size={18} />
    </button>
  );
}

const css = `
@import url('https://fonts.googleapis.com/css2?family=Cairo:wght@400;500;600;700;800&display=swap');

*{box-sizing:border-box}
body{margin:0;font-family:'Cairo',sans-serif}
button,textarea,select{font-family:inherit}
button{cursor:pointer}
.app{
  --bg:#f4f6fb;--surface:#fff;--text:#172033;
  --muted:#7b8496;--primary:#4968e8;--border:#e7eaf1;
  --soft:#eef1ff;--shadow:0 5px 22px rgba(30,45,90,.06);
  min-height:100vh;background:var(--bg);color:var(--text);
  padding-bottom:78px;transition:.2s
}
.app.dark{
  --bg:#101522;--surface:#1a2232;--text:#f2f4fa;
  --muted:#a3aec0;--primary:#8298ff;--border:#30394c;
  --soft:#252f4c;--shadow:0 5px 22px rgba(0,0,0,.16)
}
.topbar{
  height:66px;background:var(--surface);border-bottom:1px solid var(--border);
  display:flex;align-items:center;justify-content:space-between;
  padding:0 15px;position:sticky;top:0;z-index:20
}
.brand{display:flex;align-items:center;gap:10px;margin-right:auto;margin-left:auto}
.brand-logo{
  width:40px;height:40px;border-radius:13px;background:linear-gradient(135deg,#4968e8,#8b55e9);
  color:white;display:grid;place-items:center
}
.brand strong{display:block;font-size:15px;letter-spacing:.4px}
.brand small{display:block;color:var(--muted);font-size:10px;letter-spacing:1.5px}
.icon-button{
  border:0;background:transparent;color:var(--text);width:40px;height:40px;
  display:grid;place-items:center;border-radius:12px
}
.icon-button:active{background:var(--soft)}
.main{max-width:900px;margin:auto;padding:18px 15px 25px}
.side-menu{
  position:fixed;z-index:30;top:66px;right:10px;width:min(290px,85vw);
  padding:14px;background:var(--surface);border:1px solid var(--border);
  box-shadow:var(--shadow);border-radius:17px
}
.side-menu-title{font-weight:800;margin:4px 10px 12px}
.side-menu button{
  display:flex;align-items:center;gap:12px;width:100%;padding:13px;
  border:0;background:transparent;color:var(--text);border-radius:11px;text-align:right
}
.side-menu button:hover{background:var(--soft)}
.hero{
  text-align:center;padding:35px 18px 30px;border-radius:25px;
  background:linear-gradient(135deg,#172d69,#536de6 65%,#8d64e8);
  color:white;box-shadow:0 12px 35px rgba(60,85,190,.18)
}
.hero-icon{
  width:72px;height:72px;border-radius:23px;margin:auto auto 15px;
  background:rgba(255,255,255,.15);display:grid;place-items:center
}
.hero h1{font-size:25px;margin:5px 0}
.hero h2{font-size:13px;letter-spacing:3px;margin:0 0 12px;opacity:.85}
.hero p{font-size:13px;opacity:.88;margin-bottom:23px}
.primary-button{
  border:0;background:linear-gradient(135deg,#4968e8,#7455df);
  color:white;border-radius:13px;padding:13px 19px;font-weight:800;
  display:inline-flex;align-items:center;justify-content:center;gap:9px
}
.hero .primary-button{background:white;color:#334fc0}
.section-title{font-size:17px;margin:25px 3px 14px}
.feature-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.feature-card{
  position:relative;text-align:right;background:var(--surface);color:var(--text);
  border:1px solid var(--border);border-radius:17px;padding:17px 14px;
  min-height:135px;box-shadow:var(--shadow)
}
.feature-icon{
  width:39px;height:39px;border-radius:12px;background:var(--soft);
  color:var(--primary);display:grid;place-items:center;margin-bottom:10px
}
.feature-card strong{display:block;font-size:14px}
.feature-card small{display:block;color:var(--muted);font-size:11px;margin-top:4px}
.feature-arrow{position:absolute;left:12px;top:18px;color:var(--muted)}
.chat-page{display:flex;flex-direction:column;height:calc(100dvh - 160px);min-height:470px}
.chat-heading{display:flex;justify-content:space-between;align-items:center;padding:2px 0 13px}
.chat-heading h2{font-size:18px;margin:0}
.chat-heading small{color:var(--muted);font-size:11px}
.new-chat-button{
  display:flex;align-items:center;gap:5px;background:var(--soft);color:var(--primary);
  border:0;border-radius:11px;padding:9px 12px;font-weight:700
}
.messages{flex:1;overflow-y:auto;padding:12px 0 18px}
.empty-chat{text-align:center;margin:70px 0;color:var(--muted)}
.empty-icon{
  width:70px;height:70px;border-radius:23px;background:var(--soft);
  color:var(--primary);display:grid;place-items:center;margin:auto
}
.empty-chat h3{color:var(--text);font-size:17px;margin-bottom:5px}
.empty-chat p{font-size:12px}
.message{display:flex;gap:10px;margin:15px 0;align-items:flex-start}
.message-avatar{
  width:34px;height:34px;flex-shrink:0;border-radius:11px;
  background:var(--soft);color:var(--primary);display:grid;place-items:center
}
.user-message .message-avatar{background:#e5ebff}
.message-body{min-width:0;flex:1}
.message-name{font-weight:800;font-size:12px;margin:1px 0 7px}
.message-content{font-size:13px;line-height:1.9;overflow-wrap:anywhere}
.message-content p{margin:3px 0 8px;white-space:pre-wrap}
.message-content h3{font-size:15px;margin:10px 0 5px}
.text-list{display:flex;gap:8px;margin:4px 0}
.text-list span{color:var(--primary)}
.small-space{height:5px}
.inline-code{background:var(--soft);padding:2px 5px;border-radius:5px;direction:ltr}
.message-actions{display:flex;gap:13px;margin-top:9px}
.message-actions button{
  display:flex;align-items:center;gap:5px;background:transparent;
  color:var(--muted);border:0;font-size:11px;padding:4px 0
}
.code-box{
  border:1px solid var(--border);border-radius:13px;overflow:hidden;
  background:#111827;margin:12px 0;max-width:100%;color:#f8fafc
}
.code-header{
  background:#202b3c;display:flex;align-items:center;justify-content:space-between;
  padding:9px 11px;gap:10px
}
.code-language{display:flex;align-items:center;gap:7px;color:#c8d1e0;font-size:11px}
.copy-code-button{
  display:flex;align-items:center;gap:6px;border:1px solid #58667d;
  background:#344258;color:white;border-radius:8px;padding:6px 10px;font-size:11px
}
.code-box pre{
  direction:ltr;text-align:left;white-space:pre;overflow-x:auto;
  padding:14px;margin:0;font-size:12px;line-height:1.75;
  font-family:Consolas,monospace;tab-size:2
}
.chat-composer{
  background:var(--surface);border:1px solid var(--border);
  border-radius:17px;padding:10px;box-shadow:var(--shadow)
}
.chat-composer textarea{
  width:100%;resize:none;border:0;outline:0;background:transparent;
  color:var(--text);font-size:13px;padding:5px;min-height:48px
}
.composer-actions{display:flex;align-items:center;gap:8px}
.composer-actions button{
  border:0;background:var(--soft);color:var(--primary);
  width:37px;height:37px;border-radius:11px;display:grid;place-items:center
}
.composer-actions .send-button{
  background:var(--primary);color:white
}
.composer-actions button:disabled{opacity:.4}
.composer-spacer{flex:1}
.recording{background:#ffe7e7!important;color:#e33!important;animation:pulse 1s infinite}
@keyframes pulse{50%{opacity:.5}}
.loading-message{display:flex;align-items:center;gap:10px;color:var(--muted);font-size:12px;padding:10px}
.loader{
  width:18px;height:18px;border:2px solid var(--border);
  border-top-color:var(--primary);border-radius:50%;animation:spin .8s linear infinite
}
@keyframes spin{to{transform:rotate(360deg)}}
.generated-image{margin-top:12px}
.generated-image img{width:100%;max-width:520px;border-radius:13px;display:block}
.image-download{
  display:flex;align-items:center;gap:7px;background:var(--soft);
  color:var(--primary);border:0;border-radius:9px;padding:9px 12px;margin-top:8px
}
.content-page{padding:7px 0}
.page-title{margin-bottom:19px}
.page-title h2{font-size:21px;margin:0}
.page-title p{font-size:12px;color:var(--muted);margin:4px 0}
.empty-state{
  text-align:center;color:var(--muted);padding:55px 10px;
  background:var(--surface);border:1px solid var(--border);border-radius:16px
}
.empty-state svg{width:35px;height:35px;color:var(--primary)}
.gallery-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:12px}
.gallery-item{
  background:var(--surface);border:1px solid var(--border);
  border-radius:14px;overflow:hidden
}
.gallery-item img{width:100%;aspect-ratio:1;object-fit:cover;display:block}
.gallery-caption{font-size:11px;padding:9px 9px 3px}
.gallery-actions{display:flex;justify-content:space-around;padding:8px}
.gallery-actions button{
  display:flex;align-items:center;gap:5px;background:transparent;
  border:0;color:var(--muted);font-size:11px
}
.music-card,.settings-card{
  background:var(--surface);border:1px solid var(--border);
  padding:17px;border-radius:17px;box-shadow:var(--shadow)
}
.music-banner{
  text-align:center;background:linear-gradient(135deg,#32235e,#8052b9);
  color:white;padding:25px 10px;border-radius:15px;margin-bottom:20px
}
.music-banner h3{margin:8px 0 3px}
.music-banner p{font-size:11px;opacity:.8;margin:0}
.music-card label{display:block;font-size:12px;font-weight:800;margin:15px 0 7px}
.music-card select,.music-textarea{
  width:100%;border:1px solid var(--border);border-radius:11px;
  padding:11px;background:var(--bg);color:var(--text);outline:0
}
.music-textarea{min-height:115px;resize:vertical}
.choice-row{display:flex;gap:8px}
.choice{
  flex:1;padding:10px 5px;border:1px solid var(--border);
  border-radius:10px;background:var(--bg);color:var(--text);font-size:11px
}
.choice.active{border-color:var(--primary);background:var(--soft);color:var(--primary)}
.full-button{width:100%;margin-top:18px}
.lyrics-result{margin-top:20px;border-top:1px solid var(--border);padding-top:15px}
.lyrics-title{display:flex;justify-content:space-between;align-items:center}
.lyrics-title button{
  border:0;background:var(--soft);color:var(--primary);
  border-radius:8px;padding:7px 10px;display:flex;gap:5px
}
.lyrics-result pre{
  white-space:pre-wrap;line-height:1.9;font-family:inherit;
  font-size:13px;background:var(--bg);padding:13px;border-radius:11px
}
.note{display:block;color:var(--muted);font-size:10px;line-height:1.8;margin-top:12px}
.tools-list,.history-list{display:flex;flex-direction:column;gap:10px}
.tool-item,.history-item{
  display:flex;align-items:center;gap:12px;background:var(--surface);
  border:1px solid var(--border);border-radius:13px;padding:13px;color:var(--text)
}
.tool-item{width:100%;text-align:right}
.tool-icon{
  width:40px;height:40px;border-radius:12px;background:var(--soft);
  color:var(--primary);display:grid;place-items:center
}
.tool-item div:nth-child(2){flex:1}
.tool-item strong,.tool-item small{display:block}
.tool-item strong{font-size:13px}
.tool-item small{font-size:10px;color:var(--muted);margin-top:3px}
.history-item{justify-content:space-between}
.history-open{
  display:flex;align-items:center;gap:10px;flex:1;text-align:right;
  border:0;background:transparent;color:var(--text);min-width:0
}
.history-open span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.delete-button,.danger-button{border:0;color:#e05252;background:transparent}
.setting-row{
  display:flex;align-items:center;justify-content:space-between;
  padding:14px 0;border-bottom:1px solid var(--border)
}
.setting-row:last-child{border:0}
.setting-row strong,.setting-row small{display:block}
.setting-row strong{font-size:13px}
.setting-row small{font-size:10px;color:var(--muted);margin-top:4px}
.toggle-button,.danger-button{
  display:flex;align-items:center;gap:6px;padding:8px 11px;
  border-radius:9px;background:var(--soft);color:var(--primary);border:0
}
.bottom-nav{
  position:fixed;z-index:15;bottom:0;left:0;right:0;
  height:68px;background:var(--surface);border-top:1px solid var(--border);
  display:flex;justify-content:space-around;align-items:center;
  padding-bottom:env(safe-area-inset-bottom)
}
.nav-item{
  flex:1;height:100%;border:0;background:transparent;color:var(--muted);
  display:flex;flex-direction:column;align-items:center;justify-content:center;gap:3px
}
.nav-item span{font-size:9px}
.nav-item.selected{color:var(--primary)}
.nav-item.selected svg{stroke-width:2.7}
.toast{
  position:fixed;z-index:50;bottom:85px;left:50%;transform:translateX(-50%);
  background:#202b3c;color:white;padding:11px 18px;border-radius:12px;
  font-size:12px;box-shadow:var(--shadow);white-space:nowrap
}
@media(min-width:700px){
  .main{padding-top:25px}
  .feature-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
  .gallery-grid{grid-template-columns:repeat(3,minmax(0,1fr))}
  .chat-page{height:calc(100dvh - 165px)}
}
`;
