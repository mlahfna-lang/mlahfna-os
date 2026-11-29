"use client";

import React, { useState, useEffect } from "react";
import { Mic, MicOff, Volume2, Sparkles, AlertCircle, Check } from "lucide-react";
import {
  useVoiceAssistant,
  UseVoiceAssistantOptions,
  ParsedVoiceCommand,
} from "@/hooks/useVoiceAssistant";

export interface FloatingVoiceAssistantButtonProps {
  onReceive?: () => void;
  onConfirm?: () => void;
  onQuantityChange?: (qty: number) => void;
  onClear?: () => void;
  onCancel?: () => void;
  className?: string;
  customConfirmationSpeech?: string;
}

export function FloatingVoiceAssistantButton({
  onReceive,
  onConfirm,
  onQuantityChange,
  onClear,
  onCancel,
  className = "",
  customConfirmationSpeech = "Carton received successfully. Next.",
}: FloatingVoiceAssistantButtonProps) {
  const [lastFeedback, setLastFeedback] = useState<string | null>(null);

  // Clear feedback after 4 seconds
  useEffect(() => {
    if (!lastFeedback) return;
    const t = setTimeout(() => setLastFeedback(null), 4000);
    return () => clearTimeout(t);
  }, [lastFeedback]);

  const handleCommand = (cmd: ParsedVoiceCommand) => {
    if (cmd.intent === "RECEIVE") {
      setLastFeedback("وضع الاستلام (Receive Mode)");
    } else if (cmd.intent === "CONFIRM") {
      setLastFeedback(`تأكيد الإرسال: "${customConfirmationSpeech}"`);
    } else if (cmd.intent === "QUANTITY") {
      setLastFeedback(`تحديد الكمية: ${cmd.quantity}`);
    } else if (cmd.intent === "CLEAR") {
      setLastFeedback("تفريغ القائمة (Clear)");
    } else if (cmd.intent === "CANCEL") {
      setLastFeedback("إلغاء (Cancel)");
    } else {
      setLastFeedback(`أمر غير معروف: "${cmd.rawTranscript}"`);
    }
  };

  const handleConfirmWrap = async () => {
    if (onConfirm) onConfirm();
    // Audio speech feedback requested by user:
    await speak(customConfirmationSpeech);
  };

  const handleReceiveWrap = async () => {
    if (onReceive) onReceive();
    await speak("Ready for receiving. Scan barcodes now.");
  };

  const handleQuantityWrap = async (qty: number) => {
    if (onQuantityChange) onQuantityChange(qty);
    await speak(`Quantity set to ${qty}.`);
  };

  const {
    isListening,
    isSupported,
    transcript,
    interimTranscript,
    lastCommand,
    error,
    toggleListening,
    speak,
  } = useVoiceAssistant({
    continuous: true,
    interimResults: true,
    feedbackAudio: true,
    onCommand: handleCommand,
    onReceive: handleReceiveWrap,
    onConfirm: handleConfirmWrap,
    onQuantityChange: handleQuantityWrap,
    onClear,
    onCancel,
  });

  return (
    <div
      className={`fixed bottom-6 right-6 z-50 flex flex-col items-end gap-2.5 ${className}`}
      dir="ltr"
    >
      {/* Dynamic Voice Status & Transcript Bubble */}
      {(isListening || transcript || interimTranscript || lastFeedback || error) && (
        <div className="max-w-[280px] sm:max-w-xs rounded-2xl bg-[#052659]/95 backdrop-blur-xl border border-[#00F0FF]/40 p-3 shadow-[0_10px_30px_rgba(0,0,0,0.6)] animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center justify-between gap-2 border-b border-[#5483B3]/25 pb-1.5 mb-1.5">
            <div className="flex items-center gap-1.5">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  isListening
                    ? "bg-[#00F0FF] animate-ping"
                    : error
                    ? "bg-[#EF4444]"
                    : "bg-[#10B981]"
                }`}
              />
              <span className="text-[11px] font-mono font-bold text-[#C1E8FF]">
                {isListening ? "Listening for commands..." : "Voice Assistant"}
              </span>
            </div>
            <span className="text-[10px] font-mono text-[#7DA0CA] bg-[#021024]/80 px-2 py-0.5 rounded-full">
              WMS Hands-Free
            </span>
          </div>

          {/* Active Hearing Transcript */}
          {isListening && (interimTranscript || transcript) && (
            <div className="text-xs font-mono text-[#00F0FF] italic py-1 break-words">
              "{interimTranscript || transcript}"
            </div>
          )}

          {/* Parsed Action Feedback */}
          {lastFeedback && (
            <div className="flex items-center gap-1.5 text-xs font-mono font-semibold text-[#10B981] bg-[#10B981]/15 border border-[#10B981]/30 px-2.5 py-1.5 rounded-xl mt-1">
              <Check className="h-3.5 w-3.5 shrink-0" />
              <span>{lastFeedback}</span>
            </div>
          )}

          {/* Error Message */}
          {error && (
            <div className="flex items-center gap-1.5 text-[11px] font-mono text-[#EF4444] bg-[#EF4444]/15 border border-[#EF4444]/30 px-2.5 py-1.5 rounded-xl mt-1">
              <AlertCircle className="h-3.5 w-3.5 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Command Cheat-Sheet Hints */}
          {isListening && !interimTranscript && !transcript && (
            <div className="text-[10px] font-mono text-[#7DA0CA] space-y-0.5 pt-1">
              <p>🗣️ Try: <span className="text-[#C1E8FF] font-bold">"Receive"</span></p>
              <p>🗣️ Try: <span className="text-[#C1E8FF] font-bold">"Quantity 10"</span></p>
              <p>🗣️ Try: <span className="text-[#C1E8FF] font-bold">"Confirm"</span></p>
            </div>
          )}
        </div>
      )}

      {/* Floating Glowing Microphone Trigger Button (Min 56px touch target) */}
      <div className="relative group">
        {/* Pulsing Neon Wave Rings when active */}
        {isListening && (
          <>
            <span className="absolute -inset-2 rounded-full bg-[#00F0FF]/30 animate-ping pointer-events-none" />
            <span className="absolute -inset-4 rounded-full border border-[#00F0FF]/40 animate-pulse pointer-events-none" />
          </>
        )}

        <button
          type="button"
          onClick={toggleListening}
          disabled={!isSupported}
          aria-label={isListening ? "Stop voice assistant" : "Activate voice assistant"}
          className={`relative min-h-[56px] min-w-[56px] h-14 w-14 sm:h-16 sm:w-16 rounded-full flex items-center justify-center transition-all duration-300 shadow-2xl active:scale-95 cursor-pointer ${
            isListening
              ? "bg-gradient-to-tr from-[#00F0FF] to-[#10B981] text-[#021024] shadow-[0_0_30px_rgba(0,240,255,0.7)] ring-4 ring-[#00F0FF]/30 scale-105"
              : "bg-[#052659] hover:bg-[#5483B3] text-[#C1E8FF] hover:text-white border-2 border-[#5483B3]/50 shadow-[0_0_20px_rgba(84,131,179,0.3)] hover:shadow-[0_0_25px_rgba(0,240,255,0.4)]"
          } ${!isSupported ? "opacity-50 cursor-not-allowed" : ""}`}
          title={
            !isSupported
              ? "Web Speech API is not supported in this browser"
              : isListening
              ? "انقر لإيقاف المساعد الصوتي"
              : "انقر لتفعيل المساعد الصوتي (أوامر صوتية: Receive, Confirm, Quantity 10)"
          }
        >
          {isListening ? (
            <div className="relative flex items-center justify-center">
              <Mic className="h-6 w-6 sm:h-7 sm:w-7 animate-pulse text-[#021024]" />
              {/* Audio Soundwaves Icon Badge */}
              <span className="absolute -bottom-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-[#021024] text-[#00F0FF] text-[8px] font-bold">
                ●
              </span>
            </div>
          ) : (
            <Mic className="h-6 w-6 sm:h-7 sm:w-7 transition-transform group-hover:scale-110" />
          )}
        </button>
      </div>
    </div>
  );
}
