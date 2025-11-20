import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import { X } from "lucide-react";

interface ControlPanelProps {
  isOpen: boolean;
  onClose: () => void;
  resolution: string;
  onResolutionChange: (value: string) => void;
  quality: number;
  onQualityChange: (value: number) => void;
  keyboardCapture: boolean;
  onKeyboardCaptureChange: (value: boolean) => void;
  clipboardSync: boolean;
  onClipboardSyncChange: (value: boolean) => void;
  latency: number;
  fps: number;
  bandwidth: string;
  onSendCtrlAltDel: () => void;
  onRefreshScreen: () => void;
}

export default function ControlPanel({
  isOpen,
  onClose,
  resolution,
  onResolutionChange,
  quality,
  onQualityChange,
  keyboardCapture,
  onKeyboardCaptureChange,
  clipboardSync,
  onClipboardSyncChange,
  latency,
  fps,
  bandwidth,
  onSendCtrlAltDel,
  onRefreshScreen,
}: ControlPanelProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-y-0 right-0 w-80 bg-background border-l shadow-lg z-50 overflow-y-auto">
      <div className="sticky top-0 bg-background border-b p-4 flex items-center justify-between z-10">
        <h2 className="font-semibold text-foreground">Control Panel</h2>
        <Button
          size="icon"
          variant="ghost"
          onClick={onClose}
          data-testid="button-close-panel"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="p-6 space-y-6">
        <div className="space-y-4">
          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">
              Display Settings
            </h3>
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="resolution" className="text-sm">
                  Resolution
                </Label>
                <Select value={resolution} onValueChange={onResolutionChange}>
                  <SelectTrigger id="resolution" data-testid="select-resolution">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="auto">Auto</SelectItem>
                    <SelectItem value="1920x1080">1920×1080 (Full HD)</SelectItem>
                    <SelectItem value="1280x720">1280×720 (HD)</SelectItem>
                    <SelectItem value="1024x768">1024×768</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="quality" className="text-sm">
                  Quality: {quality}%
                </Label>
                <Slider
                  id="quality"
                  value={[quality]}
                  onValueChange={(value) => onQualityChange(value[0])}
                  min={10}
                  max={100}
                  step={10}
                  data-testid="slider-quality"
                />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">
              Input Controls
            </h3>
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <Label htmlFor="keyboard" className="text-sm font-normal">
                  Keyboard Capture
                </Label>
                <Switch
                  id="keyboard"
                  checked={keyboardCapture}
                  onCheckedChange={onKeyboardCaptureChange}
                  data-testid="switch-keyboard"
                />
              </div>
              <div className="flex items-center justify-between">
                <Label htmlFor="clipboard" className="text-sm font-normal">
                  Clipboard Sync
                </Label>
                <Switch
                  id="clipboard"
                  checked={clipboardSync}
                  onCheckedChange={onClipboardSyncChange}
                  data-testid="switch-clipboard"
                />
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">
              Performance
            </h3>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Latency</span>
                <span className="font-medium text-foreground" data-testid="text-panel-latency">
                  {latency}ms
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">FPS</span>
                <span className="font-medium text-foreground" data-testid="text-panel-fps">
                  {fps}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Bandwidth</span>
                <span className="font-medium text-foreground" data-testid="text-panel-bandwidth">
                  {bandwidth}
                </span>
              </div>
            </div>
          </div>

          <Separator />

          <div>
            <h3 className="text-sm font-medium text-foreground mb-3">
              Quick Actions
            </h3>
            <div className="space-y-2">
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={onSendCtrlAltDel}
                data-testid="button-ctrl-alt-del"
              >
                Send Ctrl+Alt+Del
              </Button>
              <Button
                variant="outline"
                className="w-full justify-start"
                onClick={onRefreshScreen}
                data-testid="button-refresh"
              >
                Refresh Screen
              </Button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
