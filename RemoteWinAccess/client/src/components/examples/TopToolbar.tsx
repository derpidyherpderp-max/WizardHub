import TopToolbar from "../TopToolbar";

export default function TopToolbarExample() {
  return (
    <TopToolbar
      connectionStatus="connected"
      latency={23}
      fps={60}
      onSettingsClick={() => console.log("Settings clicked")}
      onFullscreenClick={() => console.log("Fullscreen clicked")}
      onDisconnectClick={() => console.log("Disconnect clicked")}
    />
  );
}
