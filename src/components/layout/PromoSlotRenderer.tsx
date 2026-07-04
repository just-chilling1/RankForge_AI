"use client";

import { motion } from "framer-motion";
import { ExternalLink } from "lucide-react";
import type { PromoSlot } from "@/config/promos.config";
import { getNavIcon } from "@/lib/nav-icons";

interface PromoSlotRendererProps {
  slot: PromoSlot;
  onClose?: () => void;
  compact?: boolean;
}

export function PromoSlotRenderer({ slot, onClose, compact = false }: PromoSlotRendererProps) {
  const { template, content } = slot;
  const Icon = content.icon ? getNavIcon(content.icon) : null;
  const bodies = Array.isArray(content.body) ? content.body : content.body ? [content.body] : [];

  if (template === "horizontal-banner") {
    return (
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full pt-2 sm:pt-4 pb-4 -mt-2 sm:-mt-4 group mb-4 sm:mb-6"
      >
        <div className="promo-banner-top p-4 sm:p-6 lg:p-7 shadow-lg">
          <div className="flex flex-col md:flex-row items-start md:items-center gap-6 relative z-10 w-full max-w-5xl">
            {Icon && (
              <div className="hidden md:flex relative shrink-0">
                <Icon size={56} className="text-white/90" strokeWidth={1.5} />
              </div>
            )}
            <div className="flex flex-col gap-3 flex-1">
              <h2 className="text-xl sm:text-2xl font-bold text-white tracking-tight">
                {content.headline}
              </h2>
              {bodies.length > 0 && (
                <div className="text-white/85 text-[15px] space-y-1.5 leading-relaxed font-medium">
                  {bodies.map((p, i) => (
                    <p key={i}>{p}</p>
                  ))}
                </div>
              )}
              {content.ctaLabel && content.ctaUrl && (
                <div className="mt-2">
                  <button
                    type="button"
                    onClick={() => window.open(content.ctaUrl, "_blank")}
                    className="promo-banner-cta"
                  >
                    {content.ctaLabel}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </motion.div>
    );
  }

  if (template === "footer-card") {
    return (
      <motion.div
        initial={{ opacity: 0, y: 10 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className={
          compact
            ? "flex flex-col gap-3 rounded-[12px] border border-white/5 bg-[#090b0f] p-3 w-full shrink-0"
            : "flex flex-col gap-4 px-4 sm:px-6 py-4 sm:py-5 rounded-[14px] border border-white/5 bg-[#090b0f] transition-all duration-300 w-full mt-6 sm:mt-8 shrink-0"
        }
      >
        <div
          className={
            compact
              ? "flex flex-col gap-3"
              : "flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-5"
          }
        >
          <div className="flex items-center gap-3 min-w-0">
            {Icon && (
              <div
                className={
                  compact
                    ? "w-10 h-10 rounded-full flex items-center justify-center shrink-0 border border-accent/30 bg-accent/5"
                    : "w-[52px] h-[52px] rounded-full flex items-center justify-center shrink-0 border border-accent/30 bg-accent/5"
                }
              >
                <Icon size={compact ? 18 : 24} strokeWidth={1.5} className="text-accent" />
              </div>
            )}
            <div className="flex flex-col gap-0.5 min-w-0">
              <h3
                className={
                  compact
                    ? "text-sm font-bold text-white tracking-tight"
                    : "text-[17px] font-bold text-white tracking-tight"
                }
              >
                {content.title ?? content.headline}
              </h3>
              {content.subtitle && (
                <p className={compact ? "text-[12px] text-[#848795] leading-snug" : "text-[#848795] text-[14px]"}>
                  {content.subtitle}
                </p>
              )}
            </div>
          </div>
          {content.ctaLabel && content.ctaUrl && (
            <a
              href={content.ctaUrl}
              className={
                compact
                  ? "bg-accent hover:bg-[#e6a800] transition-colors rounded-full h-9 px-4 w-full text-black font-bold text-[12px] flex items-center justify-center shrink-0"
                  : "bg-accent hover:bg-[#e6a800] transition-colors rounded-full h-[42px] px-6 sm:px-7 w-full sm:w-auto text-black font-bold text-[14px] flex items-center justify-center shrink-0"
              }
            >
              {content.ctaLabel}
            </a>
          )}
        </div>
        {content.stats && content.stats.length > 0 && (
          <div
            className={
              compact
                ? "flex flex-col gap-1.5 pt-2 border-t border-white/5"
                : "flex flex-wrap items-center gap-4 pt-3 border-t border-white/5"
            }
          >
            {content.stats.map((stat, i) => (
              <div key={i} className="flex items-center gap-1.5 text-[10px] text-text-muted">
                <span>
                  {stat.text}
                  {stat.highlight && (
                    <>
                      {" "}
                      <strong className="text-green-400">{stat.highlight}</strong>
                    </>
                  )}
                </span>
              </div>
            ))}
          </div>
        )}
      </motion.div>
    );
  }

  if (template === "sidebar-card") {
    return (
      <a
        href={content.ctaUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-center justify-between gap-3 p-3.5 rounded-xl bg-[#0A0A0B] border border-accent/25 hover:border-accent/50 transition-all duration-300 group"
      >
        <div className="flex flex-col gap-0.5 min-w-0">
          <span className="brand-font text-[13px] font-semibold text-accent leading-tight">
            {content.headline}
          </span>
          <span className="text-[10px] text-text-muted font-medium">
            {content.sidebarSubtitle ?? "Claim Now"}
          </span>
        </div>
        <div className="w-8 h-8 rounded-lg border border-accent/30 flex items-center justify-center shrink-0 group-hover:bg-accent/10 transition-colors">
          <ExternalLink size={14} className="text-accent" />
        </div>
      </a>
    );
  }

  if (template === "modal") {
    return (
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-[9999] flex items-end sm:items-center justify-center p-0 sm:p-4 bg-black/80"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.98, opacity: 0, y: 16 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          className="relative w-full sm:max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-2xl sm:rounded-2xl border border-white/10 bg-[#111] p-5 sm:p-8 shadow-2xl safe-bottom"
          onClick={(e) => e.stopPropagation()}
        >
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              className="absolute top-4 right-4 text-text-muted hover:text-white"
              aria-label="Close"
            >
              ×
            </button>
          )}
          {content.badge && (
            <span className="text-xs font-black text-accent uppercase tracking-widest">
              {content.badge}
            </span>
          )}
          <h2 className="text-2xl font-bold text-white mt-2">{content.headline}</h2>
          {bodies[0] && <p className="text-text-secondary mt-2">{bodies[0]}</p>}
          {content.bullets && (
            <ul className="mt-4 space-y-2">
              {content.bullets.map((b, i) => (
                <li key={i} className="text-sm text-text-secondary flex gap-2">
                  <span className="text-accent">✓</span> {b}
                </li>
              ))}
            </ul>
          )}
          {content.scarcity && (
            <div className="mt-4 text-xs text-text-muted">
              {content.scarcity.current}/{content.scarcity.total} {content.scarcity.label}
            </div>
          )}
          {content.ctaLabel && content.ctaUrl && (
            <button
              type="button"
              onClick={() => {
                window.open(content.ctaUrl, "_blank");
                onClose?.();
              }}
              className="btn-primary w-full mt-6"
            >
              {content.ctaLabel}
            </button>
          )}
        </motion.div>
      </motion.div>
    );
  }

  if (template === "toast") {
    return (
      <motion.div
        initial={{ opacity: 0, x: 48, scale: 0.96 }}
        animate={{ opacity: 1, x: 0, scale: 1 }}
        exit={{ opacity: 0, x: 48, scale: 0.96 }}
        transition={{ type: "spring", stiffness: 380, damping: 28 }}
        className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-[60] w-[min(340px,calc(100vw-2rem))] safe-bottom"
      >
        <div className="relative overflow-hidden rounded-xl border border-white/10 bg-[#0d1117]/95 backdrop-blur-xl shadow-[0_8px_32px_rgba(0,0,0,0.45),0_0_0_1px_rgba(0,208,132,0.08)]">
          <div className="absolute inset-x-0 top-0 h-px bg-linear-to-r from-transparent via-[#00D084]/40 to-transparent" />
          <div className="flex items-start gap-3 p-4 pr-10">
            <div className="mt-1 flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#00D084]/10 border border-[#00D084]/25">
              <span className="h-2 w-2 rounded-full bg-[#00D084] shadow-[0_0_8px_rgba(0,208,132,0.8)] animate-pulse" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-white leading-snug truncate">
                {content.headline}
              </p>
              {(content.toastMessage || content.toastAmount) && (
                <p className="text-xs text-[#8b9bb5] mt-1 leading-relaxed">
                  {content.toastMessage}{" "}
                  {content.toastAmount && (
                    <span className="text-[#00D084] font-bold">{content.toastAmount}</span>
                  )}
                </p>
              )}
              {content.ctaLabel && content.ctaUrl && (
                <button
                  type="button"
                  onClick={() => window.open(content.ctaUrl, "_blank")}
                  className="mt-2.5 text-xs font-bold text-[#00D084] hover:text-[#22D3EE] transition-colors"
                >
                  {content.ctaLabel} →
                </button>
              )}
            </div>
          </div>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Dismiss"
              className="absolute top-3 right-3 flex h-6 w-6 items-center justify-center rounded-md text-[#4a6080] hover:text-white hover:bg-white/5 transition-colors text-sm leading-none"
            >
              ×
            </button>
          )}
        </div>
      </motion.div>
    );
  }

  return null;
}
