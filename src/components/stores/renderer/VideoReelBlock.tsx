"use client";

import React, { useState } from "react";
import { Play, Eye, ShoppingBag, Volume2, VolumeX } from "lucide-react";
import type { VideoReelConfig, StorefrontThemeSettings } from "@/types/storefront-builder";

interface VideoReelBlockProps {
  config: VideoReelConfig;
  theme: StorefrontThemeSettings;
  onSelectSku?: (sku: string) => void;
}

export function VideoReelBlock({ config, theme, onSelectSku }: VideoReelBlockProps) {
  const [playingReelId, setPlayingReelId] = useState<string | null>(null);
  const [isMuted, setIsMuted] = useState<boolean>(true);

  return (
    <section dir="rtl" className="w-full my-8 space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-white/[0.08] pb-4">
        <div>
          <h2 className="text-2xl sm:text-3xl font-bold text-white">
            {config.sectionTitleAr}
          </h2>
          <p className="text-sm text-white/65 mt-1">{config.sectionSubtitleAr}</p>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono text-[#FFA586]">
          <span>REELS &amp; LIVE DEMOS</span>
        </div>
      </div>

      {/* Reels Horizontal Scroll / Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {config.reels.map((reel) => {
          const isPlaying = playingReelId === reel.id;

          return (
            <div
              key={reel.id}
              className="relative aspect-[9/16] rounded-3xl overflow-hidden bg-[#121418] border border-white/[0.1] shadow-2xl group"
            >
              {/* Video or Poster */}
              {isPlaying ? (
                <video
                  src={reel.videoUrl}
                  autoPlay
                  loop
                  muted={isMuted}
                  playsInline
                  className="w-full h-full object-cover"
                />
              ) : (
                <img
                  src={reel.posterUrl}
                  alt={reel.titleAr}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />
              )}

              {/* Gradient Overlays */}
              <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-transparent to-black/40 pointer-events-none" />

              {/* Play / Pause Overlay Button */}
              <button
                type="button"
                onClick={() => setPlayingReelId(isPlaying ? null : reel.id)}
                className="absolute inset-0 m-auto h-14 w-14 rounded-full bg-black/60 backdrop-blur-md border border-white/20 flex items-center justify-center text-white transition-transform hover:scale-110 active:scale-95 cursor-pointer shadow-xl z-10"
              >
                <Play className={`h-6 w-6 fill-white ml-0.5 ${isPlaying ? "opacity-40" : "opacity-100"}`} />
              </button>

              {/* Top Bar: View Count & Mute Toggle */}
              <div className="absolute top-4 right-4 left-4 flex items-center justify-between z-20">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-black/50 backdrop-blur-md border border-white/10 px-3 py-1 text-[11px] font-mono text-white/90">
                  <Eye className="h-3.5 w-3.5 text-[#FFA586]" />
                  <span>{reel.viewsCountText}</span>
                </span>

                {isPlaying && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      setIsMuted(!isMuted);
                    }}
                    className="h-8 w-8 rounded-full bg-black/50 backdrop-blur-md border border-white/10 flex items-center justify-center text-white"
                  >
                    {isMuted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                  </button>
                )}
              </div>

              {/* Bottom Content: Title & Linked SKU */}
              <div className="absolute bottom-4 right-4 left-4 space-y-2 z-20">
                <h3 className="text-sm font-bold text-white leading-snug drop-shadow-md">
                  {reel.titleAr}
                </h3>

                {reel.linkedSku && (
                  <button
                    type="button"
                    onClick={() => onSelectSku?.(reel.linkedSku!)}
                    className="w-full inline-flex items-center justify-between gap-2 rounded-xl bg-white/15 backdrop-blur-md hover:bg-white/25 border px-3 py-2 text-xs font-semibold text-white transition-colors cursor-pointer"
                    style={{ borderColor: `${theme.accentColor || "#B51A2B"}66` }}
                  >
                    <span className="flex items-center gap-1.5">
                      <ShoppingBag className="h-3.5 w-3.5 text-[#FFA586]" />
                      <span>اطلبي المنتج من الفيديو</span>
                    </span>
                    <span dir="ltr" className="font-mono text-[10px] text-white/70">
                      {reel.linkedSku}
                    </span>
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
