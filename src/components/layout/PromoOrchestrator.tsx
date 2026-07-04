"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence } from "framer-motion";
import { getPromosByPlacement, type PromoSlot } from "@/config/promos.config";
import { socialProof } from "@/config/social-proof.config";
import { isFeatureEnabled } from "@/config/features.config";
import { PromoSlotRenderer } from "./PromoSlotRenderer";

interface ActiveToast {
  slot: PromoSlot;
  id: string;
}

const TOAST_VISIBLE_MS = 3000;

export function PromoOrchestrator() {
  const [modalSlot, setModalSlot] = useState<PromoSlot | null>(null);
  const [activeToast, setActiveToast] = useState<ActiveToast | null>(null);
  const [withdrawVisible, setWithdrawVisible] = useState(false);

  const dopamineOn = isFeatureEnabled("dopamine");
  const modalSlots = useMemo(() => getPromosByPlacement("modal"), []);
  const toastSlots = useMemo(
    () =>
      getPromosByPlacement("toast-br").sort(
        (a, b) => (b.behavior?.priority ?? 0) - (a.behavior?.priority ?? 0)
      ),
    []
  );
  const scheduleSocialNextRef = useRef<(() => void) | null>(null);

  const dismissToast = (slotId: string) => {
    setActiveToast(null);
    if (slotId === "toast-withdraw") setWithdrawVisible(false);
    if (slotId === "toast-social") scheduleSocialNextRef.current?.();
  };

  useEffect(() => {
    if (!dopamineOn || !activeToast) return;
    const slotId = activeToast.slot.id;
    const timer = setTimeout(() => dismissToast(slotId), TOAST_VISIBLE_MS);
    return () => clearTimeout(timer);
  }, [dopamineOn, activeToast?.id, activeToast?.slot.id]);

  useEffect(() => {
    for (const slot of modalSlots) {
      const key = slot.behavior?.sessionKey;
      if (key && sessionStorage.getItem(key)) continue;
      const delay = slot.behavior?.delayMs ?? 800;
      const timer = setTimeout(() => {
        if (key) sessionStorage.setItem(key, "1");
        setModalSlot(slot);
      }, delay);
      return () => clearTimeout(timer);
    }
  }, [modalSlots]);

  useEffect(() => {
    if (!dopamineOn) return;

    const withdrawSlot = toastSlots.find((s) => s.id === "toast-withdraw");
    if (!withdrawSlot) return;
    const key = withdrawSlot.behavior?.sessionKey;
    if (key && sessionStorage.getItem(key)) return;
    const timer = setTimeout(() => {
      if (key) sessionStorage.setItem(key, "1");
      setActiveToast({ slot: withdrawSlot, id: withdrawSlot.id });
      setWithdrawVisible(true);
    }, withdrawSlot.behavior?.delayMs ?? 2500);
    return () => clearTimeout(timer);
  }, [dopamineOn, toastSlots]);

  useEffect(() => {
    if (!dopamineOn || withdrawVisible) return;

    const socialSlot = toastSlots.find((s) => s.id === "toast-social");
    if (!socialSlot || !socialProof.enabled) return;

    const messages = socialProof.toast.messages;
    if (messages.length === 0) return;

    let idx = 0;
    let showTimer: ReturnType<typeof setTimeout>;

    const scheduleNext = () => {
      const min = socialSlot.behavior?.intervalMinMs ?? socialProof.toast.intervalMinMs;
      const max = socialSlot.behavior?.intervalMaxMs ?? socialProof.toast.intervalMaxMs;
      const gap = min + Math.random() * (max - min);
      showTimer = setTimeout(showToast, gap);
    };

    const showToast = () => {
      const msg = messages[idx % messages.length];
      setActiveToast({
        slot: {
          ...socialSlot,
          content: {
            ...socialSlot.content,
            headline: msg.name,
            toastMessage: msg.action,
            toastAmount: msg.amount,
          },
        },
        id: `${socialSlot.id}-${idx}`,
      });
      idx += 1;
    };

    scheduleSocialNextRef.current = scheduleNext;

    const initialDelay = socialSlot.behavior?.delayMs ?? 3000;
    showTimer = setTimeout(showToast, initialDelay);

    return () => {
      clearTimeout(showTimer);
      scheduleSocialNextRef.current = null;
    };
  }, [dopamineOn, withdrawVisible, toastSlots]);

  return (
    <>
      <AnimatePresence>
        {modalSlot && (
          <PromoSlotRenderer slot={modalSlot} onClose={() => setModalSlot(null)} />
        )}
      </AnimatePresence>
      <AnimatePresence>
        {dopamineOn && activeToast && (
          <PromoSlotRenderer
            key={activeToast.id}
            slot={activeToast.slot}
            onClose={() => dismissToast(activeToast.slot.id)}
          />
        )}
      </AnimatePresence>
    </>
  );
}

export function GlobalTopPromo() {
  const slots = getPromosByPlacement("global-top");
  if (slots.length === 0) return null;
  return <PromoSlotRenderer slot={slots[0]} />;
}

export function GlobalFooterPromo() {
  const slots = getPromosByPlacement("global-footer");
  if (slots.length === 0) return null;
  return <PromoSlotRenderer slot={slots[0]} />;
}

export function SidebarSupportPromo() {
  const slots = getPromosByPlacement("global-footer");
  if (slots.length === 0) return null;
  return (
    <div className="mx-0.5 mb-3">
      <PromoSlotRenderer slot={slots[0]} compact />
    </div>
  );
}

export function SidebarPromos() {
  const slots = getPromosByPlacement("sidebar");
  return (
    <div className="flex flex-col mx-2 mt-2 gap-2.5">
      {slots.map((slot) => (
        <PromoSlotRenderer key={slot.id} slot={slot} />
      ))}
    </div>
  );
}
