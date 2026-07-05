"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { spinAction } from "@/app/actions/spin";
import { SPIN_SEGMENTS, SPIN_COOLDOWN_MS, pickSpinSegmentIndex } from "@/lib/spin";

const SEGMENT_ANGLE = 360 / SPIN_SEGMENTS.length;
const SEGMENT_COLORS = [
  "#7c3aed",
  "#9d6bf0",
  "#c4b5fd",
  "#f2b134",
  "#e879f9",
  "#f43f5e",
];

function formatDuration(ms: number) {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds].map((n) => String(n).padStart(2, "0")).join(":");
}

function computeNextRotation(current: number, segmentIndex: number) {
  const segmentCenter = segmentIndex * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
  const desiredMod = (360 - segmentCenter + 360) % 360;
  const currentMod = ((current % 360) + 360) % 360;
  const delta = (desiredMod - currentMod + 360) % 360;
  return current + 1800 + delta;
}

const wheelBackground = `conic-gradient(${SPIN_SEGMENTS.map((_, i) => {
  const from = i * SEGMENT_ANGLE;
  const to = from + SEGMENT_ANGLE;
  return `${SEGMENT_COLORS[i]} ${from}deg ${to}deg`;
}).join(", ")})`;

export function SpinWheelButton({
  isAuthenticated,
  initialWaitMs,
}: {
  isAuthenticated: boolean;
  initialWaitMs: number;
}) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [rotation, setRotation] = useState(0);
  const [waitMs, setWaitMs] = useState(initialWaitMs);
  const [prevInitialWaitMs, setPrevInitialWaitMs] = useState(initialWaitMs);
  const [spinning, setSpinning] = useState(false);
  const [isPending, startTransition] = useTransition();

  if (initialWaitMs !== prevInitialWaitMs) {
    setPrevInitialWaitMs(initialWaitMs);
    setWaitMs(initialWaitMs);
  }

  const isOnCooldown = waitMs > 0;
  useEffect(() => {
    if (!isOnCooldown) return;
    const interval = setInterval(() => {
      setWaitMs((prev) => Math.max(0, prev - 1000));
    }, 1000);
    return () => clearInterval(interval);
  }, [isOnCooldown]);

  function handleSpin() {
    if (!isAuthenticated) {
      const segmentIndex = pickSpinSegmentIndex();
      setSpinning(true);
      setRotation((prev) => computeNextRotation(prev, segmentIndex));
      setTimeout(() => {
        setSpinning(false);
        toast.info("Bu shunchaki namoyish. Kiberon yutish uchun ro'yxatdan o'ting!");
      }, 4000);
      return;
    }

    startTransition(async () => {
      const result = await spinAction(undefined, new FormData());
      if (!result) return;

      if ("error" in result) {
        toast.error(result.error);
        if (result.waitMs) setWaitMs(result.waitMs);
        return;
      }

      setSpinning(true);
      setRotation((prev) => computeNextRotation(prev, result.segmentIndex));
      setWaitMs(SPIN_COOLDOWN_MS);

      setTimeout(() => {
        setSpinning(false);
        toast.success(`Tabriklaymiz! Siz ${result.reward} kiberon yutdingiz! 🎉`);
        router.refresh();
      }, 4000);
    });
  }

  const canSpin = !isPending && !spinning && (!isAuthenticated || waitMs <= 0);

  return (
    <>
      <Button
        type="button"
        variant="outline"
        size="icon"
        title="Kiberon barabani"
        onClick={() => setOpen(true)}
        className="border-kiberon/40 bg-kiberon/10 text-lg hover:bg-kiberon/20"
      >
        🎡
      </Button>

      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="sm:max-w-sm">
          <DialogHeader>
            <DialogTitle>Kiberon barabani</DialogTitle>
            <DialogDescription>
              {isAuthenticated
                ? "Har 24 soatda 1 marta bepul aylantiring: 5, 10, 20, 40, 70 yoki 100 kiberon yutib oling!"
                : "Baraban hammaga ochiq! Lekin kiberon yutib olish uchun avval ro'yxatdan o'ting."}
            </DialogDescription>
          </DialogHeader>

          <div className="flex flex-col items-center gap-5 py-2">
            <div className="relative h-64 w-64">
              <div
                className="absolute left-1/2 top-0 z-10 -translate-x-1/2 -translate-y-1"
                style={{
                  width: 0,
                  height: 0,
                  borderLeft: "10px solid transparent",
                  borderRight: "10px solid transparent",
                  borderTop: "16px solid var(--foreground)",
                }}
              />
              <div
                className="h-full w-full rounded-full border-4 border-border shadow-lg"
                style={{
                  background: wheelBackground,
                  transform: `rotate(${rotation}deg)`,
                  transition: "transform 4s cubic-bezier(0.17, 0.67, 0.12, 0.99)",
                }}
              >
                {SPIN_SEGMENTS.map((segment, i) => {
                  const angle = i * SEGMENT_ANGLE + SEGMENT_ANGLE / 2;
                  return (
                    <span
                      key={segment.value}
                      className="absolute left-1/2 top-1/2 text-sm font-bold text-white drop-shadow"
                      style={{
                        transform: `rotate(${angle}deg) translate(-50%, -92px)`,
                        transformOrigin: "0 0",
                      }}
                    >
                      {segment.value}
                    </span>
                  );
                })}
              </div>
              <div className="absolute left-1/2 top-1/2 h-4 w-4 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-background bg-foreground" />
            </div>

            <Button
              type="button"
              onClick={handleSpin}
              disabled={!canSpin}
              className="w-full bg-gradient-to-r from-primary to-fuchsia-500 text-primary-foreground hover:opacity-90 disabled:opacity-40"
            >
              {spinning || isPending
                ? "Aylanmoqda..."
                : isAuthenticated && waitMs > 0
                  ? `Keyingi aylantirish: ${formatDuration(waitMs)}`
                  : "Aylantirish"}
            </Button>

            {!isAuthenticated && (
              <p className="text-center text-sm text-muted-foreground">
                <Link href="/register" className="font-medium text-primary hover:underline">
                  Ro&apos;yxatdan o&apos;ting
                </Link>{" "}
                va kiberon yutib olishni boshlang.
              </p>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
