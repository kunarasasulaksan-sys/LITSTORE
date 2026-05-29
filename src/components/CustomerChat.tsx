import React, { useState, useEffect } from "react";
import { MessageCircle, X, Send, PhoneCall } from "lucide-react";
import { Language } from "../types"; // Wait, we imported from "../types" directly

interface CustomerChatProps {
  lang: Language;
  whatsappNumber: string; // e.g. "94771234567"
  shopName: string;
  customWelcomeEn?: string;
  customWelcomeTa?: string;
}

interface Message {
  sender: "customer" | "bot";
  text: string;
  time: string;
}

export default function CustomerChat({
  lang,
  whatsappNumber,
  shopName,
  customWelcomeEn,
  customWelcomeTa,
}: CustomerChatProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputText, setInputText] = useState("");
  const [messages, setMessages] = useState<Message[]>([]);

  useEffect(() => {
    setMessages([
      {
        sender: "bot",
        text:
          lang === "ta"
            ? (customWelcomeTa || "வணக்கம்! LIT வாடிக்கையாளர் உதவிக்கு வரவேற்கிறோம். நாங்கள் உங்களுக்கு எவ்வாறு உதவலாம்? தயாரிப்புகள், டெலிவரி அல்லது 3D பரிசுப் பெட்டிகள் பற்றி கேட்கலாம்.")
            : (customWelcomeEn || "Hello! Welcome to LIT customer support. How can we assist you today? Feel free to ask about custom 3D gift boxes, products, or delivery rates."),
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      },
    ]);
  }, [lang, customWelcomeEn, customWelcomeTa]);

  const toggleChat = () => setIsOpen(!isOpen);

  // Auto FAQ response bot logic in both Tamil and English
  const getBotResponse = (txt: string): string => {
    const query = txt.toLowerCase();

    if (lang === "ta") {
      if (query.includes("பெட்டி") || query.includes("பரிசு") || query.includes("box") || query.includes("gift")) {
        return "🎁 நமது 3D Combo Gift Box மூலம் நீங்கள் ஆடைகள், அழகு சாதனங்கள் மற்றும் இயற்கை உணவுகளைத் தேர்ந்தெடுத்து, பெட்டிக்கு மேல் உங்கள் பெயரை எழுதி, வாழ்த்து அட்டை சேர்த்து அனுப்பலாம்! இதன் 3D மாதிரியை நீங்கள் திரையிலேயே பார்க்கலாம்.";
      }
      if (query.includes("ஆட") || query.includes("துணி") || query.includes("டிரெஸ்") || query.includes("dress") || query.includes("size")) {
        return "👕 ஆடைகளில் ஆண்கள், பெண்கள் மற்றும் குழந்தைகளுக்கான பட்டு மற்றும் பாரம்பரிய சட்டைகள் உள்ளன. S, M, L, XL, XXL அளவுகளில் நீங்கள் தேர்வு செய்யலாம்!";
      }
      if (query.includes("டெலிவரி") || query.includes("அனுப்ப") || query.includes("கட்டணம்") || query.includes("delivery") || query.includes("charge")) {
        return "🚚 மாவட்டத்திற்கு தகுந்தாற்போல் டெலிவரி கட்டணங்கள் தானாக கணக்கிடப்படும். ஆர்டர் செய்தவுடன் 2-3 நாட்களில் முகவரியை வந்தடையும்.";
      }
      if (query.includes("வாட்ஸ்அப்") || query.includes("whatsapp") || query.includes("தொடர்பு")) {
        return `📞 எங்களின் வாட்ஸ்அப் உதவிப் பொத்தானை அழுத்துவதன் மூலம் (+${whatsappNumber}) நீங்கள் எங்களை நேரடியாக வாட்ஸ்அப்பில் தொடர்பு கொள்ளலாம்.`;
      }
      if (query.includes("நிர்வாக") || query.includes("admin")) {
        return "🔐 நிர்வாகி உள்நுழைவு பக்கத்தில் எங்களின் பிரத்யேக கடவுச்சொல்லைப் பயன்படுத்தி நீங்கள் தளத்தை நிர்வகிக்கலாம்.";
      }
      return "👍 அருமையான கேள்வி! எங்களின் வாட்ஸ்அப் பொத்தானை அழுத்தி நேரடியாக எங்களை தொடர்பு கொண்டு கூடுதல் விபரங்களை பெற்றுக்கொள்ளுங்கள்.";
    } else {
      if (query.includes("box") || query.includes("gift") || query.includes("combo")) {
        return "🎁 With our 3D Combo Gift Box, you can combine items from all 3 categories (Dresses, Beauty, Organic), type a custom name on the box, write a wish-card, and preview your gorgeous gift box in real-time 3D before checkout!";
      }
      if (query.includes("dress") || query.includes("male") || query.includes("female") || query.includes("size") || query.includes("cloth")) {
        return "👕 We offer silk sarees, traditional veshtis, and kidswear. Sizes range from XS, S, M, L, XL to XXL with size selectors.";
      }
      if (query.includes("delivery") || query.includes("charge") || query.includes("district") || query.includes("ship")) {
        return "🚚 Delivery fees depend on your district (configured in the billing form) and will automatically be calculated and displayed clearly. Expect delivery within 2-3 business days.";
      }
      if (query.includes("whatsapp") || query.includes("contact") || query.includes("phone")) {
        return `📞 Click the glowing WhatsApp button to directly contact our live manager (+${whatsappNumber}) for any fast resolution.`;
      }
      if (query.includes("admin") || query.includes("password")) {
        return "🔐 Our secure admin portal lets shop owners list products, modify delivery charges, edit about-us information and view real-time feedback.";
      }
      return "👍 Great question! Please use the 'One-Click WhatsApp' button below or text us your order code to assist you personally.";
    }
  };

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inputText.trim()) return;

    const userMsg: Message = {
      sender: "customer",
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputText("");

    // Simulate bot thinking shortly
    setTimeout(() => {
      const replyText = getBotResponse(userMsg.text);
      const botMsg: Message = {
        sender: "bot",
        text: replyText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages((prev) => [...prev, botMsg]);
    }, 600);
  };

  // Pre-configured global whatsapp direct link
  const constructWhatsAppLink = () => {
    const greetText =
      lang === "ta"
        ? `ஹலோ ${shopName}, நான் உங்களின் இணையத்தளம் மூலம் பொருட்களை வாங்க விரும்புகிறேன்.`
        : `Hello ${shopName}, I would like to inquire about products from your shop!`;
    return `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(greetText)}`;
  };

  return (
    <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-3 font-sans">
      
      {/* Floating Action WhatsApp Button */}
      <a
        href={constructWhatsAppLink()}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center gap-2 bg-[#25D366] hover:bg-[#20ba56] text-white px-4 py-3 rounded-full shadow-lg shadow-green-200/50 hover:scale-105 transition-all text-xs font-bold leading-none ring-4 ring-green-100/50 hover:ring-green-100"
        title="WhatsApp Support"
        id="whatsapp-floater"
      >
        <span className="w-2.5 h-2.5 bg-white rounded-full animate-ping block" />
        WhatsApp
      </a>

      {/* Floating Customer Help Assistant Toggle */}
      <button
        onClick={toggleChat}
        className="flex items-center justify-center bg-black hover:bg-neutral-900 border border-neutral-800 text-white w-14 h-14 rounded-full shadow-xl hover:scale-105 transition-all outline-none ring-4 ring-gray-100"
        title="Customer Chat"
        id="chat-toggle-button"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageCircle className="w-6 h-6 text-pink-400" />}
      </button>

      {/* Chat Windows Dialog */}
      {isOpen && (
        <div 
          className="bg-white border border-gray-200 shadow-2xl rounded-2xl w-[335px] sm:w-[360px] h-[460px] flex flex-col overflow-hidden animate-in fade-in slide-in-from-bottom-6 duration-300"
          id="chat-widget-box"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-black via-zinc-900 to-rose-950 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-rose-600 flex items-center justify-center font-bold text-sm tracking-widest text-white border border-rose-400/50 shadow-inner">
                LIT
              </div>
              <div>
                <h4 className="text-xs font-bold tracking-wide">
                  {lang === "ta" ? "LIT நேரடி அரட்டை" : "LIT Support Bot"}
                </h4>
                <p className="text-[10px] text-zinc-400 font-medium flex items-center gap-1">
                  <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                  {lang === "ta" ? "ஆன்லைனில் உள்ளார்" : "Active Service"}
                </p>
              </div>
            </div>
            <button 
              onClick={toggleChat} 
              className="text-zinc-400 hover:text-white p-1 rounded-full hover:bg-white/10 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages Logs Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-zinc-50" id="chat-messages-container">
            {messages.map((msg, i) => (
              <div
                key={i}
                className={`flex flex-col max-w-[82%] ${
                  msg.sender === "customer" ? "ml-auto" : "mr-auto"
                }`}
              >
                <div
                  className={`px-3.5 py-2.5 rounded-2xl text-[12.5px] leading-relaxed shadow-sm ${
                    msg.sender === "customer"
                      ? "bg-rose-600 text-white rounded-tr-none"
                      : "bg-white border border-zinc-200 text-zinc-800 rounded-tl-none font-medium"
                  }`}
                >
                  {msg.text}
                </div>
                <span className={`text-[9px] text-zinc-400 mt-1 px-1 ${msg.sender === "customer" ? "text-right" : "text-left"}`}>
                  {msg.time}
                </span>
              </div>
            ))}
          </div>

          {/* Preassigned clickable helper suggestions */}
          <div className="bg-zinc-50/50 px-3 py-2 border-t border-zinc-100 flex gap-1.5 overflow-x-auto whitespace-nowrap scrollbar-none">
            <button
              onClick={() => { setInputText(lang === "ta" ? "ஆடைகள் அளவுகள் என்னென்ன?" : "What are the dress sizes?"); }}
              className="px-2.5 py-1 bg-white border border-zinc-200 text-[10.5px] text-zinc-600 rounded-full hover:border-pink-300 hover:text-pink-600 transition-colors"
            >
              👕 {lang === "ta" ? "அளவுகள்" : "Sizes"}
            </button>
            <button
              onClick={() => { setInputText(lang === "ta" ? "3D அன்புப் பெட்டி என்றால் என்ன?" : "What is the 3D Combo box?"); }}
              className="px-2.5 py-1 bg-white border border-zinc-200 text-[10.5px] text-zinc-600 rounded-full hover:border-pink-300 hover:text-pink-600 transition-colors"
            >
              🎁 {lang === "ta" ? "3D பெட்டி" : "3D Gift Box"}
            </button>
            <button
              onClick={() => { setInputText(lang === "ta" ? "டெலிவரி கட்டணம் எவ்வளவு?" : "What are shipping charges?"); }}
              className="px-2.5 py-1 bg-white border border-zinc-200 text-[10.5px] text-zinc-600 rounded-full hover:border-pink-300 hover:text-pink-600 transition-colors"
            >
              🚚 {lang === "ta" ? "விநியோகம்" : "Delivery Rate"}
            </button>
          </div>

          {/* Form Input Footer */}
          <form onSubmit={handleSend} className="p-3 bg-white border-t border-zinc-200 flex gap-2">
            <input
              type="text"
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              placeholder={lang === "ta" ? "எப்படி உதவலாம்..." : "Type your query..."}
              className="flex-1 bg-zinc-100 border border-zinc-200 rounded-xl px-3 text-xs outline-none focus:bg-white focus:border-rose-500 font-medium py-2.5"
              id="chat-input-text-field"
            />
            <button
              type="submit"
              className="bg-black hover:bg-neutral-900 text-white rounded-xl py-2 px-3 flex items-center justify-center transition-colors shadow-sm outline-none"
              id="chat-send-submit"
            >
              <Send className="w-4 h-4 text-pink-400" />
            </button>
          </form>

        </div>
      )}

    </div>
  );
}
