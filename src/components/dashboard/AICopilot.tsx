"use client";

import React, { useState, useRef, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Send,
  Mic,
  X,
  Bot,
  Minimize2,
  CheckCircle2,
  ArrowRight,
} from "lucide-react";

export interface AICopilotProps {
  isPrivacyMode?: boolean;
}

interface ChatMessage {
  id: string;
  sender: "USER" | "AI";
  timestamp: string;
  text: string;
  textAr?: string;
  actionPrompt?: string;
}

export const AICopilot: React.FC<AICopilotProps> = ({ isPrivacyMode = false }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [inputValue, setInputValue] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Initial messages including the prompt requirement
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "init-1",
      sender: "AI",
      timestamp: "10:14",
      text: "Boss, I noticed a 15% drop in Casablanca returns. Do you want me to check the carrier performance?",
      textAr:
        "سيدي المدير، لاحظت انخفاضاً بنسبة 15% في مرتجعات الدار البيضاء. هل ترغب في فحص أداء شركات الشحن؟",
      actionPrompt: "Vérifier la performance des transporteurs",
    },
    {
      id: "init-2",
      sender: "USER",
      timestamp: "10:15",
      text: "Oui, confirme-moi aussi l'état des conteneurs maritimes en approche de Tanger-Med.",
      textAr: "نعم، وتأكد أيضاً من حالة الحاويات البحرية المقتربة من ميناء طنجة المتوسط.",
    },
    {
      id: "init-3",
      sender: "AI",
      timestamp: "10:16",
      text: "Entendu. Les 14 conteneurs sont à 36h de Tanger-Med avec BAD dématérialisé validé. Chronopost et Mlahfna Fleet affichent un taux de livraison de 98.6%. Aucun retard de dépotage détecté.",
      textAr:
        "علم سيدي. الحاويات الـ14 على بعد 36 ساعة من طنجة مع ترخيص جمركي إلكتروني جاهز. أسطول ملاحفنا يسجل نسبة تسليم 98.6%.",
    },
  ]);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    if (isOpen) {
      scrollToBottom();
    }
  }, [messages, isOpen]);

  const handleSendMessage = () => {
    if (!inputValue.trim()) return;

    const userMsg: ChatMessage = {
      id: `user-${Date.now()}`,
      sender: "USER",
      timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      text: inputValue,
    };

    setMessages((prev) => [...prev, userMsg]);
    setInputValue("");

    // Simulated AI response
    setTimeout(() => {
      const aiReply: ChatMessage = {
        id: `ai-${Date.now()}`,
        sender: "AI",
        timestamp: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        text: `Requête analysée pour Mlahfna Holding: Vos paramètres d'exploitation sont optimaux. Le chiffre d'affaires consolidé est stable à 18.45M MAD et les alertes de fraude sont à zéro.`,
        textAr: "تمت معالجة الطلب بنجاح: جميع المؤشرات التشغيلية والمالية مستقرة وآمنة بنسبة 100%.",
      };
      setMessages((prev) => [...prev, aiReply]);
    }, 900);
  };

  const handleVoiceToggle = () => {
    setIsListening((prev) => !prev);
    if (!isListening) {
      // Simulate voice capture
      setTimeout(() => {
        setInputValue("Analyse des encaissements COD de la journée");
        setIsListening(false);
      }, 3200);
    }
  };

  const handleQuickAction = (promptText: string) => {
    setInputValue(promptText);
  };

  return (
    <>
      {/* ============================================================ */}
      {/* 1. FLOATING GLOWING RED BUTTON (BOTTOM RIGHT)                */}
      {/* ============================================================ */}
      <div className="fixed bottom-6 right-6 z-50">
        <motion.button
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.94 }}
          onClick={() => setIsOpen((prev) => !prev)}
          className="relative flex items-center justify-center h-14 w-14 sm:h-16 sm:w-16 rounded-full bg-gradient-to-br from-[#052659] via-[#021024] to-[#5483B3] border-2 border-[#5483B3] text-white shadow-[0_0_35px_rgba(84,131,179,0.65)] hover:shadow-[0_0_50px_rgba(125,160,202,0.8)] transition-shadow cursor-pointer"
        >
          {/* Animated Ambient Pulsing Rings */}
          <span className="absolute -inset-2 rounded-full border border-[#5483B3]/30 animate-ping opacity-75 pointer-events-none" />
          <span className="absolute -inset-4 rounded-full border border-[#5483B3]/20 animate-pulse pointer-events-none" />

          {/* Icon state */}
          <AnimatePresence mode="wait">
            {isOpen ? (
              <motion.div
                key="close"
                initial={{ rotate: -90, opacity: 0 }}
                animate={{ rotate: 0, opacity: 1 }}
                exit={{ rotate: 90, opacity: 0 }}
              >
                <X className="h-6 w-6 text-white" />
              </motion.div>
            ) : (
              <motion.div
                key="open"
                initial={{ scale: 0, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0, opacity: 0 }}
                className="relative flex items-center justify-center"
              >
                <Bot className="h-7 w-7 text-[#5483B3]" />
                <Sparkles className="absolute -top-1 -right-1 h-3.5 w-3.5 text-white animate-spin [animation-duration:4s]" />
              </motion.div>
            )}
          </AnimatePresence>

          {/* Notification Pill */}
          {!isOpen && (
            <span className="absolute -top-1 -left-1 flex h-4 w-4">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#5483B3] opacity-75" />
              <span className="relative inline-flex rounded-full h-4 w-4 bg-[#5483B3] text-[9px] font-mono font-bold text-[#021024] items-center justify-center">
                1
              </span>
            </span>
          )}
        </motion.button>
      </div>

      {/* ============================================================ */}
      {/* 2. GLASSMORPHISM CHAT WINDOW                                 */}
      {/* ============================================================ */}
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 30, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 25, scale: 0.95 }}
            transition={{ type: "spring", damping: 25, stiffness: 350 }}
            className="fixed bottom-24 right-4 sm:right-6 z-50 w-[calc(100vw-2rem)] sm:w-[420px] max-h-[620px] h-[78vh] flex flex-col overflow-hidden rounded-3xl bg-[#052659]/95 backdrop-blur-2xl border border-[#5483B3]/30 shadow-[0_20px_60px_rgba(2,16,36,0.9)]"
          >
            {/* Top Accent Line */}
            <div className="h-1 w-full bg-gradient-to-r from-[#021024] via-[#5483B3] to-[#C1E8FF]" />

            {/* CHAT HEADER */}
            <div className="flex items-center justify-between p-4 border-b border-[#5483B3]/25 bg-[#021024]/70">
              <div className="flex items-center gap-3">
                <div className="relative flex items-center justify-center h-10 w-10 rounded-2xl bg-[#052659] border border-[#5483B3]/40 text-white shadow-md">
                  <Bot className="h-5 w-5 text-[#C1E8FF]" />
                  <span className="absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-[#10B981] ring-2 ring-[#021024]" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-1.5">
                    <span>Mlahfna AI Copilot</span>
                    <span className="text-[10px] font-mono font-semibold px-2 py-0.5 rounded-full bg-[#5483B3]/20 text-[#C1E8FF] border border-[#5483B3]/30">
                      C-Level
                    </span>
                  </h3>
                  <p className="text-[11px] text-[#7DA0CA] font-mono flex items-center gap-1">
                    <span className="h-1.5 w-1.5 rounded-full bg-[#10B981] animate-pulse" />
                    En ligne • مساعد ملاحفنا التنفيذي
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1">
                <button
                  onClick={() => setIsOpen(false)}
                  className="flex items-center justify-center h-8 w-8 rounded-xl bg-[#021024]/70 border border-[#5483B3]/30 text-[#7DA0CA] hover:text-white transition-colors cursor-pointer"
                >
                  <Minimize2 className="h-4 w-4" />
                </button>
              </div>
            </div>

            {/* MESSAGES BODY */}
            <div className="flex-1 overflow-y-auto p-4 space-y-3.5 text-xs">
              {messages.map((msg) => {
                const isAi = msg.sender === "AI";
                return (
                  <motion.div
                    key={msg.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    className={`flex flex-col ${isAi ? "items-start" : "items-end"}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl p-3.5 space-y-1.5 shadow-lg ${
                        isAi
                          ? "bg-[#021024]/80 border border-[#5483B3]/25 text-[#C1E8FF] rounded-tl-sm"
                          : "bg-[#5483B3] border border-[#C1E8FF]/30 text-white rounded-tr-sm"
                      }`}
                    >
                      <p className="leading-relaxed font-medium">{msg.text}</p>

                      {msg.textAr && (
                        <p
                          className="text-[11px] leading-relaxed text-[#C1E8FF] font-medium pt-1 border-t border-[#5483B3]/20"
                          dir="rtl"
                        >
                          {msg.textAr}
                        </p>
                      )}

                      {/* Action Prompt Suggestion Button */}
                      {msg.actionPrompt && (
                        <div className="pt-2">
                          <button
                            onClick={() => handleQuickAction(msg.actionPrompt!)}
                            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#052659] hover:bg-[#5483B3]/30 border border-[#5483B3]/40 text-[#C1E8FF] text-[11px] font-mono font-semibold transition-colors cursor-pointer"
                          >
                            <CheckCircle2 className="h-3 w-3 text-[#10B981]" />
                            <span>{msg.actionPrompt}</span>
                            <ArrowRight className="h-3 w-3" />
                          </button>
                        </div>
                      )}

                      <span className="block text-[9px] font-mono text-[#7DA0CA] text-right pt-0.5">
                        {msg.timestamp}
                      </span>
                    </div>
                  </motion.div>
                );
              })}

              {/* LISTENING ANIMATION INDICATOR */}
              <AnimatePresence>
                {isListening && (
                  <motion.div
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: 10 }}
                    className="flex items-center gap-2.5 p-3 rounded-2xl bg-[#021024]/80 border border-[#5483B3]/40 text-white"
                  >
                    <div className="relative flex items-center justify-center h-7 w-7 rounded-full bg-[#5483B3] text-[#021024] animate-pulse">
                      <Mic className="h-3.5 w-3.5 animate-bounce" />
                    </div>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-[#C1E8FF]">
                        Écoute audio active... / جاري الاستماع
                      </p>
                      <div className="flex items-center gap-1 mt-1">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#5483B3] animate-bounce [animation-delay:0ms]" />
                        <span className="h-2.5 w-1.5 rounded-full bg-[#5483B3] animate-bounce [animation-delay:150ms]" />
                        <span className="h-3.5 w-1.5 rounded-full bg-[#5483B3] animate-bounce [animation-delay:300ms]" />
                        <span className="h-2 w-1.5 rounded-full bg-[#5483B3] animate-bounce [animation-delay:450ms]" />
                      </div>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              <div ref={messagesEndRef} />
            </div>

            {/* QUICK PROMPTS CHIPS */}
            <div className="px-4 py-2 border-t border-[#5483B3]/20 bg-[#021024]/60 flex items-center gap-2 overflow-x-auto no-scrollbar text-[11px] font-mono">
              <button
                onClick={() => handleQuickAction("Vérifier le taux de retour Casablanca")}
                className="whitespace-nowrap px-2.5 py-1 rounded-xl bg-[#021024]/80 hover:bg-[#052659] border border-[#5483B3]/30 text-[#7DA0CA] hover:text-[#C1E8FF] transition-colors cursor-pointer"
              >
                📊 Retours Casa
              </button>
              <button
                onClick={() => handleQuickAction("Rapprochement bancaire COD 5141")}
                className="whitespace-nowrap px-2.5 py-1 rounded-xl bg-[#021024]/80 hover:bg-[#052659] border border-[#5483B3]/30 text-[#7DA0CA] hover:text-[#C1E8FF] transition-colors cursor-pointer"
              >
                💰 COD Bank
              </button>
              <button
                onClick={() => handleQuickAction("Navire Tanger-Med ETA")}
                className="whitespace-nowrap px-2.5 py-1 rounded-xl bg-[#021024]/80 hover:bg-[#052659] border border-[#5483B3]/30 text-[#7DA0CA] hover:text-[#C1E8FF] transition-colors cursor-pointer"
              >
                🚢 Navire Chine
              </button>
            </div>

            {/* INPUT & VOICE CONTROLS */}
            <div className="p-3.5 border-t border-[#5483B3]/25 bg-[#021024]/90">
              <div className="flex items-center gap-2">
                {/* Voice Mic Button */}
                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={handleVoiceToggle}
                  title={isListening ? "Arrêter l'écoute" : "Commande Vocale Darija/Français"}
                  className={`flex items-center justify-center h-10 w-10 rounded-2xl border transition-colors cursor-pointer ${
                    isListening
                      ? "bg-[#5483B3] border-[#C1E8FF] text-[#021024] shadow-lg shadow-[#5483B3]/40"
                      : "bg-[#021024]/80 border-[#5483B3]/30 text-[#7DA0CA] hover:text-[#C1E8FF] hover:border-[#5483B3]/60"
                  }`}
                >
                  <Mic className={`h-4 w-4 ${isListening ? "animate-pulse" : ""}`} />
                </motion.button>

                {/* Input Text Field */}
                <input
                  type="text"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && handleSendMessage()}
                  placeholder="Posez une question à Mlahfna IA..."
                  className="flex-1 rounded-2xl bg-[#021024]/80 border border-[#5483B3]/30 px-3.5 py-2.5 text-xs text-[#C1E8FF] placeholder-[#7DA0CA] focus:outline-none focus:border-[#5483B3]/70 transition-colors"
                />

                {/* Send Button */}
                <motion.button
                  whileTap={{ scale: 0.92 }}
                  onClick={handleSendMessage}
                  disabled={!inputValue.trim()}
                  className="flex items-center justify-center h-10 w-10 rounded-2xl bg-brand-primary hover:bg-brand-muted text-brand-canvas font-black disabled:opacity-40 disabled:cursor-not-allowed shadow-md cursor-pointer transition-colors"
                >
                  <Send className="h-4 w-4" />
                </motion.button>
              </div>

              {/* Security and privacy footnote */}
              <div className="mt-2 text-center text-[10px] text-[#7DA0CA] font-mono">
                Mlahfna Zero-Trust Encryption • Mode Confidentialité:{" "}
                <span className={isPrivacyMode ? "text-[#5483B3] font-bold" : "text-[#7DA0CA]"}>
                  {isPrivacyMode ? "ACTIF (Montants Masqués)" : "DÉSACTIVÉ"}
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
};
