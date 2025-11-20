import { Monitor } from "node-screenshots";

export class ScreenCapture {
  private isCapturing: boolean = false;
  private captureInterval: NodeJS.Timeout | null = null;

  async captureScreen(): Promise<Buffer> {
    try {
      const monitors = Monitor.all();
      if (monitors.length === 0) {
        throw new Error("No displays found");
      }
      
      const primaryMonitor = monitors.find(m => m.isPrimary) || monitors[0];
      const image = await primaryMonitor.captureImage();
      const jpegBuffer = await image.toJpeg();
      return jpegBuffer;
    } catch (error) {
      console.error("Screen capture error:", error);
      throw error;
    }
  }

  startCapture(callback: (imageBuffer: Buffer) => void, fps: number = 30): void {
    if (this.isCapturing) {
      return;
    }

    this.isCapturing = true;
    const interval = 1000 / fps;

    const captureFrame = async () => {
      if (!this.isCapturing) return;

      try {
        const buffer = await this.captureScreen();
        callback(buffer);
      } catch (error) {
        console.error("Error capturing frame:", error);
      }
    };

    this.captureInterval = setInterval(captureFrame, interval);
    captureFrame();
  }

  stopCapture(): void {
    this.isCapturing = false;
    if (this.captureInterval) {
      clearInterval(this.captureInterval);
      this.captureInterval = null;
    }
  }

  isActive(): boolean {
    return this.isCapturing;
  }
}
