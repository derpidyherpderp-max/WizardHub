import { useEffect, useRef, useState } from "react";
import { DesktopWebSocket } from "@/lib/websocket";

interface UseDesktopStreamOptions {
  host: string;
  port: string;
  password: string;
  enabled: boolean;
}

export function useDesktopStream({ host, port, password, enabled }: UseDesktopStreamOptions) {
  const [connectionStatus, setConnectionStatus] = useState<"idle" | "connecting" | "connected" | "disconnected" | "error">("idle");
  const [errorMessage, setErrorMessage] = useState<string | undefined>();
  const [stats, setStats] = useState({ latency: 0, fps: 0 });
  
  const wsRef = useRef<DesktopWebSocket | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (!enabled || !host || !port) {
      if (wsRef.current) {
        wsRef.current.disconnect();
        wsRef.current = null;
      }
      return;
    }

    const protocol = window.location.protocol === "https:" ? "wss:" : "ws:";
    const wsUrl = `${protocol}//${host}:${port}/desktop-ws`;

    wsRef.current = new DesktopWebSocket(
      wsUrl,
      password,
      (frameData: string) => {
        if (canvasRef.current) {
          const ctx = canvasRef.current.getContext("2d");
          if (ctx) {
            const img = new Image();
            img.onload = () => {
              canvasRef.current!.width = img.width;
              canvasRef.current!.height = img.height;
              ctx.drawImage(img, 0, 0);
            };
            img.src = `data:image/jpeg;base64,${frameData}`;
          }
        }
      },
      (status, message) => {
        setConnectionStatus(status);
        if (message) {
          setErrorMessage(message);
        }
      },
      (newStats) => {
        setStats(newStats);
      }
    );

    wsRef.current.connect();

    return () => {
      if (wsRef.current) {
        wsRef.current.disconnect();
        wsRef.current = null;
      }
    };
  }, [host, port, enabled]);

  const sendMouseEvent = (event: { type: string; x: number; y: number; button?: string }) => {
    wsRef.current?.sendMouseEvent(event);
  };

  const sendKeyboardEvent = (event: { type: string; key: string; modifiers?: any }) => {
    wsRef.current?.sendKeyboardEvent(event);
  };

  const sendCtrlAltDel = () => {
    wsRef.current?.sendCtrlAltDel();
  };

  const refreshScreen = () => {
    wsRef.current?.refreshScreen();
  };

  return {
    canvasRef,
    connectionStatus,
    errorMessage,
    stats,
    sendMouseEvent,
    sendKeyboardEvent,
    sendCtrlAltDel,
    refreshScreen,
  };
}
