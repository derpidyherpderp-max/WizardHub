export class DesktopWebSocket {
  private ws: WebSocket | null = null;
  private reconnectTimer: NodeJS.Timeout | null = null;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 5;
  private reconnectDelay = 2000;
  private password: string;

  constructor(
    private url: string,
    password: string,
    private onFrame: (frameData: string) => void,
    private onStatusChange: (status: "connected" | "connecting" | "disconnected" | "error", message?: string) => void,
    private onStats: (stats: { latency: number; fps: number }) => void
  ) {
    this.password = password;
  }

  connect(): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      return;
    }

    this.onStatusChange("connecting");
    this.ws = new WebSocket(this.url);

    this.ws.onopen = () => {
      console.log("WebSocket connected");
      this.reconnectAttempts = 0;
      this.startPingInterval();
    };

    this.ws.onmessage = (event) => {
      try {
        const message = JSON.parse(event.data);
        this.handleMessage(message);
      } catch (error) {
        console.error("Error parsing WebSocket message:", error);
      }
    };

    this.ws.onerror = (error) => {
      console.error("WebSocket error:", error);
      this.onStatusChange("error", "Connection error");
    };

    this.ws.onclose = () => {
      console.log("WebSocket disconnected");
      this.onStatusChange("disconnected");
      this.stopPingInterval();
      this.attemptReconnect();
    };
  }

  private handleMessage(message: any): void {
    switch (message.type) {
      case "auth-required":
        if (this.password) {
          this.sendMessage({ type: "authenticate", password: this.password });
        } else {
          this.onStatusChange("error", "Password required");
          this.disconnect();
        }
        break;

      case "auth-success":
        console.log("Authentication successful");
        this.sendMessage({ type: "start-stream", fps: 30 });
        break;

      case "auth-failed":
        this.onStatusChange("error", "Invalid password");
        this.disconnect();
        break;

      case "frame":
        this.onFrame(message.data);
        this.updateStats();
        break;
      
      case "status":
        this.onStatusChange(message.status, message.message);
        if (message.status === "connected") {
          this.sendMessage({ type: "start-stream", fps: 30 });
        }
        break;
      
      case "pong":
        const latency = Date.now() - message.timestamp;
        this.lastPongTime = Date.now();
        break;
      
      case "error":
        console.error("Server error:", message.message);
        this.onStatusChange("error", message.message);
        break;
    }
  }

  private lastFrameTime = 0;
  private frameCount = 0;
  private lastPongTime = 0;

  private updateStats(): void {
    this.frameCount++;
    const now = Date.now();
    
    if (now - this.lastFrameTime >= 1000) {
      const fps = this.frameCount;
      const latency = now - this.lastPongTime;
      
      this.onStats({ latency, fps });
      
      this.frameCount = 0;
      this.lastFrameTime = now;
    }
  }

  private pingInterval: NodeJS.Timeout | null = null;

  private startPingInterval(): void {
    this.pingInterval = setInterval(() => {
      if (this.ws?.readyState === WebSocket.OPEN) {
        this.sendMessage({ type: "ping", timestamp: Date.now() });
      }
    }, 1000);
  }

  private stopPingInterval(): void {
    if (this.pingInterval) {
      clearInterval(this.pingInterval);
      this.pingInterval = null;
    }
  }

  private attemptReconnect(): void {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.onStatusChange("error", "Maximum reconnection attempts reached");
      return;
    }

    this.reconnectAttempts++;
    this.onStatusChange("connecting", `Reconnecting (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})...`);

    this.reconnectTimer = setTimeout(() => {
      this.connect();
    }, this.reconnectDelay);
  }

  sendMouseEvent(event: { type: string; x: number; y: number; button?: string }): void {
    this.sendMessage({
      type: "mouse-event",
      event,
    });
  }

  sendKeyboardEvent(event: { type: string; key: string; modifiers?: any }): void {
    this.sendMessage({
      type: "keyboard-event",
      event,
    });
  }

  sendCtrlAltDel(): void {
    this.sendMessage({ type: "ctrl-alt-del" });
  }

  refreshScreen(): void {
    this.sendMessage({ type: "stop-stream" });
    setTimeout(() => {
      this.sendMessage({ type: "start-stream", fps: 30 });
    }, 100);
  }

  private sendMessage(message: any): void {
    if (this.ws?.readyState === WebSocket.OPEN) {
      this.ws.send(JSON.stringify(message));
    }
  }

  disconnect(): void {
    this.stopPingInterval();
    
    if (this.reconnectTimer) {
      clearTimeout(this.reconnectTimer);
      this.reconnectTimer = null;
    }

    if (this.ws) {
      this.sendMessage({ type: "stop-stream" });
      this.ws.close();
      this.ws = null;
    }
  }
}
