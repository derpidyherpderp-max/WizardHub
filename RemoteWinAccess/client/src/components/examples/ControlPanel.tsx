import ControlPanel from "../ControlPanel";

export default function ControlPanelExample() {
  return (
    <ControlPanel
      isOpen={true}
      onClose={() => console.log("Close panel")}
      resolution="auto"
      onResolutionChange={(value) => console.log("Resolution changed:", value)}
      quality={80}
      onQualityChange={(value) => console.log("Quality changed:", value)}
      keyboardCapture={true}
      onKeyboardCaptureChange={(value) => console.log("Keyboard capture:", value)}
      clipboardSync={false}
      onClipboardSyncChange={(value) => console.log("Clipboard sync:", value)}
      latency={23}
      fps={60}
      bandwidth="2.4 MB/s"
      onSendCtrlAltDel={() => console.log("Ctrl+Alt+Del sent")}
      onRefreshScreen={() => console.log("Screen refreshed")}
    />
  );
}
