import { exec } from "child_process";
import { promisify } from "util";
import type { MouseEvent, KeyboardEvent } from "@shared/schema";

const execAsync = promisify(exec);

export class InputControl {
  private platform: string;

  constructor() {
    this.platform = process.platform;
  }

  async handleMouseEvent(event: MouseEvent): Promise<void> {
    try {
      if (this.platform === "win32") {
        await this.handleWindowsMouseEvent(event);
      } else {
        console.log("Mouse event received but not on Windows:", event);
      }
    } catch (error) {
      console.error("Error handling mouse event:", error);
    }
  }

  private async handleWindowsMouseEvent(event: MouseEvent): Promise<void> {
    const { type, x, y, button } = event;

    if (type === "move") {
      const script = `
        Add-Type -TypeDefinition @"
        using System;
        using System.Runtime.InteropServices;
        public class Mouse {
          [DllImport("user32.dll")]
          public static extern bool SetCursorPos(int X, int Y);
        }
"@
        [Mouse]::SetCursorPos(${x}, ${y})
      `;
      await execAsync(`powershell -Command "${script.replace(/"/g, '\\"')}"`);
    } else if (type === "click") {
      const mouseButton = button === "right" ? "Right" : "Left";
      const script = `
        Add-Type -AssemblyName System.Windows.Forms
        [System.Windows.Forms.Cursor]::Position = New-Object System.Drawing.Point(${x}, ${y})
        Start-Sleep -Milliseconds 10
        Add-Type -TypeDefinition @"
        using System;
        using System.Runtime.InteropServices;
        public class MouseClick {
          [DllImport("user32.dll")]
          public static extern void mouse_event(int dwFlags, int dx, int dy, int cButtons, int dwExtraInfo);
        }
"@
        ${mouseButton === "Left" ? "[MouseClick]::mouse_event(0x02, 0, 0, 0, 0); [MouseClick]::mouse_event(0x04, 0, 0, 0, 0)" : "[MouseClick]::mouse_event(0x08, 0, 0, 0, 0); [MouseClick]::mouse_event(0x10, 0, 0, 0, 0)"}
      `;
      await execAsync(`powershell -Command "${script.replace(/"/g, '\\"')}"`);
    }
  }

  async handleKeyboardEvent(event: KeyboardEvent): Promise<void> {
    try {
      if (this.platform === "win32") {
        await this.handleWindowsKeyboardEvent(event);
      } else {
        console.log("Keyboard event received but not on Windows:", event);
      }
    } catch (error) {
      console.error("Error handling keyboard event:", error);
    }
  }

  private async handleWindowsKeyboardEvent(event: KeyboardEvent): Promise<void> {
    const { type, key, modifiers } = event;
    
    let keys = [];
    
    if (modifiers?.ctrl) keys.push("^");
    if (modifiers?.alt) keys.push("%");
    if (modifiers?.shift) keys.push("+");
    
    keys.push(this.mapKey(key));
    
    const keyString = keys.join("");
    
    if (type === "keydown") {
      const script = `
        Add-Type -AssemblyName System.Windows.Forms
        [System.Windows.Forms.SendKeys]::SendWait("${keyString}")
      `;
      await execAsync(`powershell -Command "${script.replace(/"/g, '\\"')}"`);
    }
  }

  private mapKey(key: string): string {
    const keyMap: { [key: string]: string } = {
      "Enter": "{ENTER}",
      "Tab": "{TAB}",
      "Backspace": "{BACKSPACE}",
      "Delete": "{DELETE}",
      "Escape": "{ESC}",
      "ArrowUp": "{UP}",
      "ArrowDown": "{DOWN}",
      "ArrowLeft": "{LEFT}",
      "ArrowRight": "{RIGHT}",
      "Home": "{HOME}",
      "End": "{END}",
      "PageUp": "{PGUP}",
      "PageDown": "{PGDN}",
      "F1": "{F1}",
      "F2": "{F2}",
      "F3": "{F3}",
      "F4": "{F4}",
      "F5": "{F5}",
      "F6": "{F6}",
      "F7": "{F7}",
      "F8": "{F8}",
      "F9": "{F9}",
      "F10": "{F10}",
      "F11": "{F11}",
      "F12": "{F12}",
    };

    return keyMap[key] || key;
  }

  async sendCtrlAltDel(): Promise<void> {
    console.log("Ctrl+Alt+Del requested - this requires special privileges on Windows");
  }
}
