import { Button } from "@/components/ui/button";
import { Settings, Maximize2, Power, Monitor } from "lucide-react";
import { Badge } from "@/components/ui/badge";

interface TopToolbarProps {
  connectionStatus: "connected" | "connecting" | "disconnected";
  latency?: number;
  fps?: number;
  onSettingsClick: () => void;
  onFullscreenClick: () => void;
  onDisconnectClick: () => void;
}

export default function TopToolbar({
  connectionStatus,
  latency,
  fps,
  onSettingsClick,
  onFullscreenClick,
  onDisconnectClick,
}: TopToolbarProps) {
  return (
    <header className="h-14 border-b bg-background flex items-center justify-between px-4 flex-shrink-0">
      <div className="flex items-center gap-3">
        <Monitor className="h-5 w-5 text-muted-foreground" />
        <span className="font-semibold text-foreground">Remote Desktop</span>
        <div className="flex items-center gap-2">
          {connectionStatus === "connected" && (
            <>
              <div className="h-2 w-2 rounded-full bg-green-500" data-testid="status-connected" />
              <span className="text-sm font-medium text-foreground" data-testid="text-connection-status">
                Connected
              </span>
            </>
          )}
          {connectionStatus === "connecting" && (
            <>
              <div className="h-2 w-2 rounded-full bg-yellow-500 animate-pulse" data-testid="status-connecting" />
              <span className="text-sm font-medium text-muted-foreground" data-testid="text-connection-status">
                Connecting...
              </span>
            </>
          )}
          {connectionStatus === "disconnected" && (
            <>
              <div className="h-2 w-2 rounded-full bg-red-500" data-testid="status-disconnected" />
              <span className="text-sm font-medium text-muted-foreground" data-testid="text-connection-status">
                Disconnected
              </span>
            </>
          )}
        </div>
      </div>

      {connectionStatus === "connected" && (
        <div className="flex items-center gap-6">
          <div className="flex items-center gap-4 text-sm text-muted-foreground">
            <span data-testid="text-latency">Latency: {latency}ms</span>
            <span data-testid="text-fps">FPS: {fps}</span>
          </div>
        </div>
      )}

      <div className="flex items-center gap-2">
        <Button
          size="icon"
          variant="ghost"
          onClick={onSettingsClick}
          data-testid="button-settings"
        >
          <Settings className="h-5 w-5" />
        </Button>
        {connectionStatus === "connected" && (
          <>
            <Button
              size="icon"
              variant="ghost"
              onClick={onFullscreenClick}
              data-testid="button-fullscreen"
            >
              <Maximize2 className="h-5 w-5" />
            </Button>
            <Button
              variant="destructive"
              onClick={onDisconnectClick}
              data-testid="button-disconnect"
            >
              <Power className="h-4 w-4 mr-2" />
              Disconnect
            </Button>
          </>
        )}
      </div>
    </header>
  );
}
