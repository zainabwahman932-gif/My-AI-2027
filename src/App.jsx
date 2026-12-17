
import React, { useEffect, useRef, useState } from "react";
import {
  Send, Camera, Image as ImageIcon, Paperclip, X,
  Copy, Check, Bot, User, Plus, Trash2, Menu,
  Sparkles, FileText, Download, MessageSquare,
  ImagePlus, Loader2
} from "lucide-react";

const AI_SERVER =
  "https://my-ai-2027.zainabwahman932-c9a.workers.dev";

const MAX_SIZE = 8 * 1024 * 1024;
const MAX_ATTACHMENTS = 5;

export default function App() {
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState("");
  const [attachments, setAttachments] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState("chat");
  const [menu, setMenu] = useState(false);
  const [copied, setCopied] = useState("");
  const [imagePrompt, setImagePrompt] = useState("");
  const [generatedImage, setGeneratedImage] = useState("");

  const cameraRef = useRef(null);
  const galleryRef = useRef(null);
  const filesRef = useRef(null);
  const bottomRef = useRef(null);

  useEffect(() => {
    try {
      const saved = localStorage.getItem("myai_messages");
      if (saved) setMessages(JSON.parse(saved));
    } catch {}
  }, []);

  useEffect(() => {
    localStorage.setItem("myai_messages", JSON.stringify(messages));
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  const copyText = async (text, id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopied(id);
      setTimeout(() => setCopied(""), 1800);
    } catch {
      alert("تعذر النسخ. حاول مرة أخرى.");
    }
  };

  const readFiles = async (fileList) => {
    const selected = Array.from(fileList || []);

    if (!selected.length) return;

    const remaining = MAX_ATTACHMENTS - attachments.length;

    if (remaining <= 0) {
      alert("الحد الأقصى خمسة مرفقات.");
      return;
    }

    const accepted = selected.slice(0, remaining);
    const newFiles = [];

    for (const file of accepted) {
      if (file.size > MAX_SIZE) {
        alert(`الملف ${file.name} أكبر من 8 ميجابايت.`);
        continue;
      }

      const isImage = file.type.startsWith("image/");
      const allowed = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "application/pdf",
        "text/plain",
        "text/csv",
        "text/markdown",
        "application/json"
      ];

      if (!allowed.includes(file.type)) {
        alert(`نوع الملف غير مدعوم حاليًا: ${file.name}`);
        continue;
      }

      try {
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = reject;
          reader.readAsDataURL(file);
        });

        newFiles.push({
          id: `${Date.now()}-${Math.random()}`,
          name: file.name,
          type: file.type,
          size: file.size,
          data,
          isImage
        });
      } catch {
        alert(`تعذرت قراءة الملف: ${file.name}`);
      }
    }

    setAttachments(prev => [...prev, ...newFiles]);
  };

  const removeAttachment = (id) => {
    setAttachments(prev => prev.filter(file => file.id !== id));
  };

  const sendMessage = async () => {
    if (loading) return;

    const text = input.trim();

    if (!text && attachments.length === 0) return;

    const currentFiles = [...attachments];

    const userMessage = {
      role: "user",
      text,
      files: currentFiles.map(file => ({
        name: file.name,
        type: file.type,
        data: file.data
      })),
      id: Date.now()
    };

    const updated = [...messages, userMessage];

    setMessages(updated);
    setInput("");
    setAttachments([]);
    setLoading(true);

    try {
      const history = messages.slice(-10).map(message => ({
        role: message.role,
        text: message.text || ""
      }));

      const response = await fetch(AI_SERVER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          message: text,
          history,
          attachments: currentFiles.map(file => ({
            name: file.name,
            type: file.type,
            data: file.data
          }))
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "فشل الاتصال بالخادم");
      }

      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          text: result.reply || "لم يصل رد.",
          id: Date.now() + 1
        }
      ]);
    } catch (error) {
      setMessages(prev => [
        ...prev,
        {
          role: "assistant",
          text: `حدث خطأ: ${error.message}`,
          id: Date.now() + 2
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const generateImage = async () => {
    if (!imagePrompt.trim() || loading) return;

    setLoading(true);
    setGeneratedImage("");

    try {
      const response = await fetch(AI_SERVER, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "image",
          prompt: imagePrompt
        })
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(result.error || "تعذر إنشاء الصورة");
      }

      setGeneratedImage(result.image);
    } catch (error) {
      alert(error.message);
    } finally {
      setLoading(false);
    }
  };

  const newChat = () => {
    if (!window.confirm("هل تريد بدء محادثة جديدة؟")) return;
    setMessages([]);
    setAttachments([]);
    localStorage.removeItem("myai_messages");
    setPage("chat");
    setMenu(false);
  };

  const renderMessage = (message) => {
    const parts = (message.text || "").split(/```/g);

    return (
      <div className="message-content">
        {parts.map((part, index) => {
          if (index % 2 === 1) {
            const lines = part.split("\n");
            const language = lines[0].trim();
            const code = lines.slice(1).join("\n");

            return (
              <div className="code-card" key={index}>
                <div className="code-head">
                  <span>{language || "Code"}</span>
                  <button
                    onClick={() => copyText(code, message.id + "-" + index)}
                  >
                    {copied === message.id + "-" + index
                      ? <Check size={16} />
                      : <Copy size={16} />}
                    نسخ الكود
                  </button>
                </div>
                <pre><code>{code}</code></pre>
              </div>
            );
          }

          return (
            <div className="message-text" key={index}>
              {part}
            </div>
          );
        })}
      </div>
    );
  };

  const styles = `
    * { box-sizing: border-box; }
    body {
      margin: 0;
      font-family: Arial, sans-serif;
      background: #07101f;
      color: #f3f6ff;
    }
    button, textarea { font-family: inherit; }
    button { cursor: pointer; }
    .app {
      min-height: 100vh;
      display: flex;
      background: #07101f;
    }
    .sidebar {
      width: 260px;
      background: #0b1629;
      border-left: 1px solid #20304b;
      padding: 20px;
      display: flex;
      flex-direction: column;
      gap: 12px;
    }
    .brand {
      font-size: 22px;
      font-weight: bold;
      color: #8fc8ff;
      padding: 12px 5px 22px;
    }
    .side-button {
      border: 1px solid #263752;
      background: #12213a;
      color: white;
      padding: 13px;
      border-radius: 12px;
      display: flex;
      align-items: center;
      gap: 10px;
      text-align: right;
      width: 100%;
    }
    .side-button:hover { background: #1b3153; }
    .main {
      flex: 1;
      min-width: 0;
      display: flex;
      flex-direction: column;
      height: 100vh;
    }
    .topbar {
      min-height: 68px;
      padding: 12px 18px;
      display: flex;
      align-items: center;
      justify-content: space-between;
      border-bottom: 1px solid #20304b;
      background: #0b1629;
    }
    .top-title { font-weight: bold; font-size: 18px; }
    .online { color: #56d99c; font-size: 12px; }
    .content {
      flex: 1;
      overflow-y: auto;
      padding: 22px 14px 30px;
    }
    .welcome {
      max-width: 650px;
      margin: 50px auto;
      text-align: center;
    }
    .welcome-icon {
      width: 76px;
      height: 76px;
      border-radius: 24px;
      margin: auto;
      display: grid;
      place-items: center;
      background: linear-gradient(135deg,#125b9b,#7146bd);
    }
    .welcome h1 { font-size: 29px; }
    .welcome p { color: #aab8cc; line-height: 1.8; }
    .messages {
      max-width: 850px;
      margin: auto;
      display: flex;
      flex-direction: column;
      gap: 22px;
    }
    .message {
      display: flex;
      gap: 12px;
      align-items: flex-start;
    }
    .message.user { flex-direction: row-reverse; }
    .avatar {
      width: 35px;
      height: 35px;
      min-width: 35px;
      border-radius: 12px;
      display: grid;
      place-items: center;
      background: #18365b;
    }
    .assistant .avatar { background: #49337b; }
    .bubble {
      max-width: 88%;
      min-width: 0;
      padding: 14px;
      border-radius: 16px;
      background: #14243c;
      line-height: 1.8;
      overflow-wrap: anywhere;
    }
    .user .bubble {
      background: #174d79;
    }
    .message-text { white-space: pre-wrap; }
    .message-content { min-width: 0; }
    .code-card {
      margin: 12px 0;
      background: #060d18;
      border: 1px solid #34445e;
      border-radius: 12px;
      overflow: hidden;
    }
    .code-head {
      padding: 9px 12px;
      background: #15243b;
      display: flex;
      justify-content: space-between;
      align-items: center;
      font-size: 12px;
    }
    .code-head button {
      border: 0;
      background: #23466c;
      color: white;
      padding: 7px 10px;
      border-radius: 8px;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    pre {
      overflow-x: auto;
      padding: 14px;
      margin: 0;
      direction: ltr;
      text-align: left;
      font-size: 13px;
      color: #d3e6ff;
    }
    .attachments {
      display: flex;
      flex-wrap: wrap;
      gap: 9px;
      margin-top: 12px;
    }
    .attachment {
      position: relative;
      width: 110px;
      min-height: 90px;
      border-radius: 12px;
      background: #0c1b30;
      border: 1px solid #38516f;
      padding: 8px;
      overflow: hidden;
    }
    .attachment img {
      width: 100%;
      height: 72px;
      object-fit: cover;
      border-radius: 8px;
    }
    .attachment-name {
      font-size: 11px;
      overflow-wrap: anywhere;
      color: #d5e2f2;
      margin-top: 5px;
    }
    .remove-file {
      position: absolute;
      top: 3px;
      left: 3px;
      border: 0;
      border-radius: 50%;
      background: #a92f48;
      color: white;
      width: 23px;
      height: 23px;
      display: grid;
      place-items: center;
    }
    .composer-wrap {
      padding: 12px 14px 18px;
      background: #091426;
      border-top: 1px solid #20304b;
    }
    .composer {
      max-width: 850px;
      margin: auto;
      border: 1px solid #354b6b;
      background: #12213a;
      border-radius: 18px;
      padding: 12px;
    }
    textarea {
      width: 100%;
      min-height: 48px;
      max-height: 150px;
      resize: vertical;
      background: transparent;
      color: white;
      border: 0;
      outline: 0;
      font-size: 15px;
      padding: 8px;
    }
    textarea::placeholder { color: #8799b1; }
    .tools {
      display: flex;
      align-items: center;
      gap: 8px;
      flex-wrap: wrap;
      margin-top: 8px;
    }
    .tool-button {
      border: 1px solid #354d6e;
      background: #1a2c48;
      color: #d9e9ff;
      padding: 9px 11px;
      border-radius: 10px;
      display: flex;
      align-items: center;
      gap: 6px;
      font-size: 12px;
    }
    .send-button {
      margin-right: auto;
      border: 0;
      background: #277bd1;
      color: white;
      border-radius: 11px;
      padding: 11px 17px;
      display: flex;
      gap: 7px;
      align-items: center;
    }
    .send-button:disabled { opacity: .5; }
    .hidden-input { display: none; }
    .typing { color: #9db8d9; padding: 12px; }
    .tool-page {
      max-width: 700px;
      margin: 35px auto;
      background: #12213a;
      border: 1px solid #304563;
      border-radius: 20px;
      padding: 22px;
    }
    .tool-page h2 { margin-top: 0; }
    .tool-page input {
      width: 100%;
      padding: 14px;
      border-radius: 10px;
      border: 1px solid #435a79;
      background: #091426;
      color: white;
      margin: 12px 0;
    }
    .primary {
      border: 0;
      border-radius: 11px;
      padding: 13px 18px;
      color: white;
      background: #287dd3;
      display: inline-flex;
      align-items: center;
      gap: 8px;
    }
    .generated {
      width: 100%;
      border-radius: 14px;
      margin-top: 18px;
    }
    .mobile-menu { display: none; }
    @media(max-width:700px) {
      .sidebar { display: none; }
      .mobile-menu { display: inline-flex; }
      .main { height: 100dvh; }
      .content { padding: 12px 9px; }
      .bubble { max-width: 92%; }
      .welcome { margin: 65px 10px; }
      .tool-button { padding: 9px; }
    }
  `;

  return (
    <>
      <style>{styles}</style>

      <div className="app">
        {menu && (
          <div className="sidebar">
            <div className="brand">MY AI 2027</div>
            <button className="side-button" onClick={newChat}>
              <Plus size={18} /> محادثة جديدة
            </button>
            <button className="side-button" onClick={() => { setPage("chat"); setMenu(false); }}>
              <MessageSquare size={18} /> الدردشة
            </button>
            <button className="side-button" onClick={() => { setPage("images"); setMenu(false); }}>
              <ImageIcon size={18} /> توليد الصور
            </button>
            <button className="side-button" onClick={() => { setPage("chat"); setMenu(false); }}>
              <FileText size={18} /> تحليل الملفات
            </button>
          </div>
        )}

        <main className="main">
          <header className="topbar">
            <button
              className="tool-button mobile-menu"
              onClick={() => setMenu(!menu)}
            >
              <Menu size={18} />
            </button>
            <div>
              <div className="top-title">MY AI 2027 NEXUS</div>
              <div className="online">● متصل بالمساعد</div>
            </div>
            <button className="tool-button" onClick={newChat}>
              <Plus size={17} /> جديد
            </button>
          </header>

          <section className="content">
            {page === "chat" && (
              <>
                {messages.length === 0 ? (
                  <div className="welcome">
                    <div className="welcome-icon">
                      <Sparkles size={38} />
                    </div>
                    <h1>مرحباً بك في MY AI 2027</h1>
                    <p>
                      مساعدك الذكي للدردشة والكتابة والبرمجة.
                      أرسل صورة أو ملف PDF واسألني عنه.
                    </p>
                  </div>
                ) : (
                  <div className="messages">
                    {messages.map(message => (
                      <div
                        className={`message ${message.role === "user" ? "user" : "assistant"}`}
                        key={message.id}
                      >
                        <div className="avatar">
                          {message.role === "user"
                            ? <User size={19} />
                            : <Bot size={19} />}
                        </div>
                        <div className="bubble">
                          {renderMessage(message)}

                          {message.files?.length > 0 && (
                            <div className="attachments">
                              {message.files.map((file, index) => (
                                <div className="attachment" key={index}>
                                  {file.type.startsWith("image/") ? (
                                    <img src={file.data} alt={file.name} />
                                  ) : (
                                    <FileText size={30} />
                                  )}
                                  <div className="attachment-name">{file.name}</div>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                    {loading && (
                      <div className="typing">
                        <Loader2 size={17} className="spin" />
                        جاري التفكير وتحليل المرفقات...
                      </div>
                    )}
                    <div ref={bottomRef} />
                  </div>
                )}
              </>
            )}

            {page === "images" && (
              <div className="tool-page">
                <h2><ImagePlus size={22} /> توليد الصور بالذكاء الاصطناعي</h2>
                <p>اكتب وصف الصورة التي تريد إنشاءها.</p>
                <input
                  value={imagePrompt}
                  onChange={e => setImagePrompt(e.target.value)}
                  placeholder="مثلاً: مدينة مستقبلية جميلة..."
                />
                <button
                  className="primary"
                  onClick={generateImage}
                  disabled={loading}
                >
                  {loading ? <Loader2 size={18} /> : <Sparkles size={18} />}
                  إنشاء الصورة
                </button>

                {generatedImage && (
                  <>
                    <img className="generated" src={generatedImage} alt="الصورة المنشأة" />
                    <a
                      className="primary"
                      href={generatedImage}
                      download="my-ai-image.png"
                    >
                      <Download size={18} /> حفظ الصورة
                    </a>
                  </>
                )}
              </div>
            )}
          </section>

          {page === "chat" && (
            <footer className="composer-wrap">
              <div className="composer">
                {attachments.length > 0 && (
                  <div className="attachments">
                    {attachments.map(file => (
                      <div className="attachment" key={file.id}>
                        <button
                          className="remove-file"
                          onClick={() => removeAttachment(file.id)}
                        >
                          <X size={14} />
                        </button>
                        {file.isImage ? (
                          <img src={file.data} alt={file.name} />
                        ) : (
                          <FileText size={30} />
                        )}
                        <div className="attachment-name">{file.name}</div>
                      </div>
                    ))}
                  </div>
                )}

                <textarea
                  value={input}
                  onChange={e => setInput(e.target.value)}
                  onKeyDown={e => {
                    if (e.key === "Enter" && !e.shiftKey) {
                      e.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="اكتب رسالتك إلى MY AI..."
                />

                <div className="tools">
                  <button
                    className="tool-button"
                    onClick={() => cameraRef.current?.click()}
                  >
                    <Camera size={17} /> الكاميرا
                  </button>

                  <button
                    className="tool-button"
                    onClick={() => galleryRef.current?.click()}
                  >
                    <ImageIcon size={17} /> الصور
                  </button>

                  <button
                    className="tool-button"
                    onClick={() => filesRef.current?.click()}
                  >
                    <Paperclip size={17} /> الملفات
                  </button>

                  <button
                    className="send-button"
                    onClick={sendMessage}
                    disabled={loading || (!input.trim() && !attachments.length)}
                  >
                    <Send size={17} /> إرسال
                  </button>
                </div>
              </div>

              <input
                ref={cameraRef}
                className="hidden-input"
                type="file"
                accept="image/*"
                capture="environment"
                onChange={e => {
                  readFiles(e.target.files);
                  e.target.value = "";
                }}
              />

              <input
                ref={galleryRef}
                className="hidden-input"
                type="file"
                accept="image/jpeg,image/png,image/webp"
                multiple
                onChange={e => {
                  readFiles(e.target.files);
                  e.target.value = "";
                }}
              />

              <input
                ref={filesRef}
                className="hidden-input"
                type="file"
                accept=".pdf,.txt,.csv,.json,.md,application/pdf,text/plain,text/csv,application/json"
                multiple
                onChange={e => {
                  readFiles(e.target.files);
                  e.target.value = "";
                }}
              />
            </footer>
          )}
        </main>
      </div>
    </>
  );
}
