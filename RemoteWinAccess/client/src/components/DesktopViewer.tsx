import { Loader2, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useEffect, useRef } from "react";

interface DesktopViewerProps {
  status: "idle" | "connecting" | "connected" | "disconnected" | "error";
  errorMessage?: string;
  onRetry?: () => void;
  canvasRef?: React.RefObject<HTMLCanvasElement>;
  onMouseEvent?: (event: { type: string; x: number; y: number; button?: string }) => void;
  onKeyboardEvent?: (event: { type: string; key: string; modifiers?: { ctrl?: boolean; alt?: boolean; shift?: boolean } }) => void;
}

export default function DesktopViewer({
  status,
  errorMessage,
  onRetry,
  canvasRef,
  onMouseEvent,
  onKeyboardEvent,
}: DesktopViewerProps) {
  const localCanvasRef = useRef<HTMLCanvasElement>(null);
  const activeCanvasRef = canvasRef || localCanvasRef;

  useEffect(() => {
    const canvas = activeCanvasRef.current;
    if (!canvas || !onMouseEvent) return;

    const handleMouseMove = (e: MouseEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor((e.clientX - rect.left) * (canvas.width / rect.width));
      const y = Math.floor((e.clientY - rect.top) * (canvas.height / rect.height));
      onMouseEvent({ type: "move", x, y });
    };

    const handleClick = (e: MouseEvent) => {
      e.preventDefault();
      const rect = canvas.getBoundingClientRect();
      const x = Math.floor((e.clientX - rect.left) * (canvas.width / rect.width));
      const y = Math.floor((e.clientY - rect.top) * (canvas.height / rect.height));
      const button = e.button === 0 ? "left" : e.button === 2 ? "right" : "middle";
      onMouseEvent({ type: "click", x, y, button });
    };

    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    canvas.addEventListener("mousemove", handleMouseMove);
    canvas.addEventListener("click", handleClick);
    canvas.addEventListener("contextmenu", handleContextMenu);

    return () => {
      canvas.removeEventListener("mousemove", handleMouseMove);
      canvas.removeEventListener("click", handleClick);
      canvas.removeEventListener("contextmenu", handleContextMenu);
    };
  }, [onMouseEvent, activeCanvasRef]);

  useEffect(() => {
    if (!onKeyboardEvent) return;

    const handleKeyDown = (e: KeyboardEvent) => {
      e.preventDefault();
      const modifiers = {
        ctrl: e.ctrlKey,
        alt: e.altKey,
        shift: e.shiftKey,
      };
      onKeyboardEvent({ type: "keydown", key: e.key, modifiers });
    };

    const handleKeyUp = (e: KeyboardEvent) => {
      e.preventDefault();
      const modifiers = {
        ctrl: e.ctrlKey,
        alt: e.altKey,
        shift: e.shiftKey,
      };
      onKeyboardEvent({ type: "keyup", key: e.key, modifiers });
    };

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("keyup", handleKeyUp);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("keyup", handleKeyUp);
    };
  }, [onKeyboardEvent]);

  if (status === "connecting") {
    return (
      <div className="flex-1 flex items-center justify-center bg-muted/20" data-testid="viewer-connecting">
        <div className="flex flex-col items-center gap-4">
          <Loader2 className="h-8 w-8 animate-spin text-primary" />
          <p className="text-sm text-muted-foreground">
            Connecting to desktop...
          </p>
        </div>
      </div>
    );
  }

  if (status === "error" || status === "disconnected") {
    return (
      <div className="flex-1 flex items-center justify-center bg-muted/20" data-testid="viewer-error">
        <div className="flex flex-col items-center gap-4 max-w-md text-center">
          <AlertCircle className="h-12 w-12 text-destructive" />
          <div className="space-y-2">
            <h3 className="font-semibold text-foreground">Connection Failed</h3>
            <p className="text-sm text-muted-foreground">
              {errorMessage || "Unable to connect to the remote desktop. Please check your connection settings and try again."}
            </p>
          </div>
          {onRetry && (
            <Button onClick={onRetry} data-testid="button-retry">
              Retry Connection
            </Button>
          )}
        </div>
      </div>
    );
  }

  if (status === "connected") {
    return (
      <div className="flex-1 relative bg-black overflow-hidden" data-testid="viewer-canvas">
        <div className="absolute inset-0 flex items-center justify-center">
          <canvas
            ref={activeCanvasRef}
            className="max-w-full max-h-full object-contain cursor-crosshair"
            style={{ imageRendering: "auto" }}
          />
        </div>
      </div>
    );
  }

  return null;
}
