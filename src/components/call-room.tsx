"use client";
import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { LiveKitRoom, RoomAudioRenderer, VideoConference } from "@livekit/components-react";
import "@livekit/components-styles";
import { Circle, LogOut, PhoneOff, ShieldAlert } from "lucide-react";
import { Button } from "@/components/ui/button";
import { StopDialog } from "./trust";

export interface JoinTicket {
  serverUrl: string;
  token: string;
  room: string;
  label: string;
  plannedMinutes: number;
  startedAt: string;
}

// same-origin path from meeting-service -> websocket url on this host
function wsUrl(serverUrl: string) {
  if (/^wss?:\/\//.test(serverUrl)) return serverUrl;
  const proto = window.location.protocol === "https:" ? "wss" : "ws";
  return `${proto}://${window.location.host}${serverUrl}`;
}

export function CallRoom({ ticket, onLeave, onEnd, onStop, quote, recorded = true }: { ticket: JoinTicket; onLeave: () => void; onEnd?: () => Promise<void>; onStop?: (reason: string, details: string) => Promise<void>; quote?: string; recorded?: boolean }) {
  const [elapsed, setElapsed] = useState(0);
  const [stopping, setStopping] = useState(false);
  const [ending, setEnding] = useState(false);
  useEffect(() => {
    const start = new Date(ticket.startedAt).getTime();
    const tick = () => setElapsed(Math.max(0, Math.floor((Date.now() - start) / 1000)));
    tick();
    const t = setInterval(tick, 1000);
    return () => clearInterval(t);
  }, [ticket.startedAt]);
  const over = elapsed > ticket.plannedMinutes * 60;
  const mm = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, "0")}`;

  // portalled to <body>: an animated (transformed) ancestor would otherwise trap position:fixed
  return createPortal(
    <div className="fixed inset-0 z-[100] flex flex-col bg-[#14110f]" data-lk-theme="default" data-testid="call-room">
      <div className="flex items-center gap-3 border-b border-white/10 px-4 py-3 text-white">
        {recorded && (
          <span className="inline-flex items-center gap-1.5 rounded-full bg-red-500/20 px-2 py-0.5 text-xs font-medium text-red-300">
            <Circle className="size-2 fill-red-400 text-red-400" /> Recording
          </span>
        )}
        <div className="min-w-0">
          <div className="truncate text-sm font-semibold">{ticket.label}</div>
          {quote && <div className="hidden truncate text-xs text-white/60 sm:block">{quote}</div>}
        </div>
        <div className={`ml-auto font-mono text-sm ${over ? "text-amber-300" : "text-white/80"}`} data-testid="call-timer">
          {mm(elapsed)} / {ticket.plannedMinutes}:00
        </div>
        {onStop && (
          <Button size="sm" variant="ghost" className="text-red-300 hover:bg-red-500/20 hover:text-red-200" onClick={() => setStopping(true)} data-testid="stop-sitting">
            <ShieldAlert className="size-4" /> Stop for safety
          </Button>
        )}
        {onEnd && (
          <Button
            size="sm"
            variant="destructive"
            disabled={ending}
            data-testid="end-sitting"
            onClick={async () => {
              setEnding(true);
              try {
                await onEnd();
              } finally {
                setEnding(false);
              }
            }}
          >
            <PhoneOff className="size-4" /> End sitting
          </Button>
        )}
        <Button size="sm" variant="secondary" onClick={onLeave} data-testid="leave-call">
          <LogOut className="size-4" /> Leave
        </Button>
      </div>
      <div className="min-h-0 flex-1">
        <LiveKitRoom serverUrl={wsUrl(ticket.serverUrl)} token={ticket.token} connect video audio onDisconnected={onLeave} style={{ height: "100%" }}>
          <VideoConference />
          <RoomAudioRenderer />
        </LiveKitRoom>
      </div>
      {stopping && onStop && <StopDialog onStop={onStop} onClose={() => setStopping(false)} />}
    </div>,
    document.body,
  );
}
