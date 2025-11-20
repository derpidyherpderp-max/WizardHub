import type { Express } from "express";
import { createServer, type Server } from "http";
import { WebSocketServer, WebSocket } from "ws";
import { ScreenCapture } from "./screen-capture";
import { InputControl } from "./input-control";
import { mouseEventSchema, keyboardEventSchema } from "@shared/schema";

const REMOTE_PASSWORD = process.env.REMOTE_PASSWORD || "";

export async function registerRoutes(app: Express): Promise<Server> {
  const httpServer = createServer(app);
  const wss = new WebSocketServer({ 
    server: httpServer,
    path: "/desktop-ws"
  });

  const screenCapture = new ScreenCapture();
  const inputControl = new InputControl();

  wss.on("connection", (ws: WebSocket) => {
    console.log("Client attempting to connect");
    let isAuthenticated = !REMOTE_PASSWORD;

    if (!isAuthenticated) {
      ws.send(JSON.stringify({
        type: "auth-required",
        message: "Authentication required",
      }));
    } else {
      ws.send(JSON.stringify({
        type: "status",
        status: "connected",
        message: "Connected to remote desktop",
      }));
    }

    ws.on("message", async (data: Buffer) => {
      try {
        const message = JSON.parse(data.toString());

        switch (message.type) {
          case "authenticate":
            if (REMOTE_PASSWORD && message.password === REMOTE_PASSWORD) {
              isAuthenticated = true;
              console.log("Client authenticated successfully");
              ws.send(JSON.stringify({
                type: "auth-success",
                message: "Authentication successful",
              }));
              ws.send(JSON.stringify({
                type: "status",
                status: "connected",
                message: "Connected to remote desktop",
              }));
            } else {
              console.log("Authentication failed");
              ws.send(JSON.stringify({
                type: "auth-failed",
                message: "Invalid password",
              }));
              ws.close();
            }
            break;

          case "start-stream":
            if (!isAuthenticated) {
              ws.send(JSON.stringify({
                type: "error",
                message: "Not authenticated",
              }));
              return;
            }
            console.log("Starting screen capture stream");
            screenCapture.startCapture((imageBuffer) => {
              if (ws.readyState === WebSocket.OPEN) {
                const base64Image = imageBuffer.toString("base64");
                ws.send(JSON.stringify({
                  type: "frame",
                  data: base64Image,
                  timestamp: Date.now(),
                }));
              }
            }, message.fps || 30);
            break;

          case "stop-stream":
            if (!isAuthenticated) return;
            console.log("Stopping screen capture stream");
            screenCapture.stopCapture();
            break;

          case "mouse-event":
            if (!isAuthenticated) return;
            const mouseEvent = mouseEventSchema.parse(message.event);
            await inputControl.handleMouseEvent(mouseEvent);
            break;

          case "keyboard-event":
            if (!isAuthenticated) return;
            const keyboardEvent = keyboardEventSchema.parse(message.event);
            await inputControl.handleKeyboardEvent(keyboardEvent);
            break;

          case "ctrl-alt-del":
            if (!isAuthenticated) return;
            await inputControl.sendCtrlAltDel();
            break;

          case "ping":
            ws.send(JSON.stringify({ type: "pong", timestamp: Date.now() }));
            break;

          default:
            console.log("Unknown message type:", message.type);
        }
      } catch (error) {
        console.error("Error processing message:", error);
        ws.send(JSON.stringify({
          type: "error",
          message: error instanceof Error ? error.message : "Unknown error",
        }));
      }
    });

    ws.on("close", () => {
      console.log("Client disconnected");
      screenCapture.stopCapture();
    });

    ws.on("error", (error) => {
      console.error("WebSocket error:", error);
    });
  });

  return httpServer;
}
