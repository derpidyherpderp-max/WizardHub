import { useState } from "react";
import TopToolbar from "@/components/TopToolbar";
import DesktopViewer from "@/components/DesktopViewer";
import ConnectionSetup from "@/components/ConnectionSetup";
import ControlPanel from "@/components/ControlPanel";
import { useDesktopStream } from "@/hooks/useDesktopStream";

export default function RemoteDesktop() {
  const [isConnected, setIsConnected] = useState(false);
  const [connectionConfig, setConnectionConfig] = useState({ host: "", port: "", password: "" });
  const [showControlPanel, setShowControlPanel] = useState(false);
  const [resolution, setResolution] = useState("auto");
  const [quality, setQuality] = useState(80);
  const [keyboardCapture, setKeyboardCapture] = useState(true);
  const [clipboardSync, setClipboardSync] = useState(false);

  const {
    canvasRef,
    connectionStatus,
    errorMessage,
    stats,
    sendMouseEvent,
    sendKeyboardEvent,
    sendCtrlAltDel,
    refreshScreen,
  } = useDesktopStream({
    host: connectionConfig.host,
    port: connectionConfig.port,
    password: connectionConfig.password,
    enabled: isConnected,
  });

  const handleConnect = (config: { host: string; port: string; password: string }) => {
    console.log("Connecting with config:", config);
    setConnectionConfig({ host: config.host, port: config.port, password: config.password });
    setIsConnected(true);
  };

  const handleDisconnect = () => {
    console.log("Disconnecting...");
    setIsConnected(false);
    setConnectionConfig({ host: "", port: "", password: "" });
  };

  const handleFullscreen = () => {
    console.log("Entering fullscreen mode");
    if (document.documentElement.requestFullscreen) {
      document.documentElement.requestFullscreen();
    }
  };

  const handleRetry = () => {
    console.log("Retrying connection...");
    setIsConnected(false);
    setTimeout(() => {
      setIsConnected(true);
    }, 100);
  };

  if (!isConnected && connectionStatus === "idle") {
    return (
      <div className="h-screen flex flex-col">
        <ConnectionSetup onConnect={handleConnect} />
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col relative">
      <TopToolbar
        connectionStatus={
          connectionStatus === "connecting"
            ? "connecting"
            : connectionStatus === "connected"
            ? "connected"
            : "disconnected"
        }
        latency={stats.latency}
        fps={stats.fps}
        onSettingsClick={() => setShowControlPanel(!showControlPanel)}
        onFullscreenClick={handleFullscreen}
        onDisconnectClick={handleDisconnect}
      />
      
      <DesktopViewer
        status={connectionStatus}
        errorMessage={errorMessage}
        onRetry={handleRetry}
        canvasRef={canvasRef}
        onMouseEvent={keyboardCapture ? sendMouseEvent : undefined}
        onKeyboardEvent={keyboardCapture ? sendKeyboardEvent : undefined}
      />

      <ControlPanel
        isOpen={showControlPanel}
        onClose={() => setShowControlPanel(false)}
        resolution={resolution}
        onResolutionChange={setResolution}
        quality={quality}
        onQualityChange={setQuality}
        keyboardCapture={keyboardCapture}
        onKeyboardCaptureChange={setKeyboardCapture}
        clipboardSync={clipboardSync}
        onClipboardSyncChange={setClipboardSync}
        latency={stats.latency}
        fps={stats.fps}
        bandwidth="2.4 MB/s"
        onSendCtrlAltDel={sendCtrlAltDel}
        onRefreshScreen={refreshScreen}
      />
    </div>
  );
}
