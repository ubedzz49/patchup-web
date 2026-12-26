"use client";
import { useEffect, useRef, useState } from "react";
import { Mic, Pause, Play, RotateCcw, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const MAX_S = 600;
const fmt = (s: number) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, "0")}`;

function pickType() {
  if (typeof MediaRecorder === "undefined") return "";
  return ["audio/webm", "audio/mp4", "audio/ogg"].find((t) => MediaRecorder.isTypeSupported(t)) ?? "";
}

// record with pause/resume so people can collect their thoughts; up to 10 minutes
export function VoiceRecorder({ value, onChange }: { value: Blob | null; onChange: (b: Blob | null) => void }) {
  const [state, setState] = useState<"idle" | "recording" | "paused" | "done">(value ? "done" : "idle");
  const [secs, setSecs] = useState(0);
  const [err, setErr] = useState<string | null>(null);
  const rec = useRef<MediaRecorder | null>(null);
  const chunks = useRef<Blob[]>([]);
  const timer = useRef<ReturnType<typeof setInterval> | null>(null);
  const url = value ? URL.createObjectURL(value) : null;

  useEffect(() => () => stopTimer(), []);
  useEffect(() => {
    if (secs >= MAX_S && state === "recording") stop();
  });

  function startTimer() {
    stopTimer();
    timer.current = setInterval(() => setSecs((s) => s + 1), 1000);
  }
  function stopTimer() {
    if (timer.current) clearInterval(timer.current);
  }

  async function start() {
    setErr(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const type = pickType();
      const r = new MediaRecorder(stream, type ? { mimeType: type } : undefined);
      chunks.current = [];
      r.ondataavailable = (e) => e.data.size && chunks.current.push(e.data);
      r.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        onChange(new Blob(chunks.current, { type: (r.mimeType || "audio/webm").split(";")[0] }));
        setState("done");
      };
      r.start(1000);
      rec.current = r;
      setSecs(0);
      setState("recording");
      startTimer();
    } catch {
      setErr("We couldn't use your microphone. Allow microphone access, or type instead.");
    }
  }
  function pause() {
    rec.current?.pause();
    stopTimer();
    setState("paused");
  }
  function resume() {
    rec.current?.resume();
    startTimer();
    setState("recording");
  }
  function stop() {
    stopTimer();
    rec.current?.stop();
  }
  function reset() {
    onChange(null);
    setSecs(0);
    setState("idle");
  }

  return (
    <div className="rounded-2xl border bg-card p-4" data-testid="voice-recorder">
      <div className="flex items-center gap-4">
        <span className={cn("grid size-12 shrink-0 place-items-center rounded-full", state === "recording" ? "animate-pulse bg-primary text-primary-foreground" : "bg-primary/10 text-primary")}>
          <Mic className="size-5" />
        </span>
        <div className="min-w-0 flex-1">
          <div className="text-sm font-semibold">{state === "idle" ? "Prefer to speak? Record a voice note" : state === "done" ? "Your voice note" : state === "paused" ? "Paused. Take your time" : "Recording…"}</div>
          <div className="text-xs text-muted-foreground">{state === "done" ? "Listen back before sending, or record again" : `${fmt(secs)} / 10:00 · You can pause any time`}</div>
        </div>
        <div className="flex gap-2">
          {state === "idle" && <Button onClick={start} data-testid="rec-start"><Mic className="size-4" /> Record</Button>}
          {state === "recording" && (
            <>
              <Button variant="outline" onClick={pause} data-testid="rec-pause"><Pause className="size-4" /> Pause</Button>
              <Button onClick={stop} data-testid="rec-stop"><Square className="size-4" /> Done</Button>
            </>
          )}
          {state === "paused" && (
            <>
              <Button variant="outline" onClick={resume} data-testid="rec-resume"><Play className="size-4" /> Resume</Button>
              <Button onClick={stop} data-testid="rec-stop"><Square className="size-4" /> Done</Button>
            </>
          )}
          {state === "done" && <Button variant="outline" onClick={reset} data-testid="rec-reset"><RotateCcw className="size-4" /> Record again</Button>}
        </div>
      </div>
      {state === "done" && url && <audio controls src={url} className="mt-4 w-full" data-testid="rec-audio" />}
      {err && <p className="mt-3 text-sm text-destructive">{err}</p>}
    </div>
  );
}
