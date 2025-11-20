import { z } from "zod";

export const connectionConfigSchema = z.object({
  host: z.string(),
  port: z.string(),
  password: z.string().optional(),
});

export type ConnectionConfig = z.infer<typeof connectionConfigSchema>;

export const mouseEventSchema = z.object({
  type: z.enum(["move", "click", "scroll"]),
  x: z.number(),
  y: z.number(),
  button: z.enum(["left", "right", "middle"]).optional(),
  scrollDelta: z.number().optional(),
});

export type MouseEvent = z.infer<typeof mouseEventSchema>;

export const keyboardEventSchema = z.object({
  type: z.enum(["keydown", "keyup"]),
  key: z.string(),
  modifiers: z.object({
    ctrl: z.boolean().optional(),
    alt: z.boolean().optional(),
    shift: z.boolean().optional(),
  }).optional(),
});

export type KeyboardEvent = z.infer<typeof keyboardEventSchema>;

export const streamFrameSchema = z.object({
  type: z.literal("frame"),
  data: z.string(),
  timestamp: z.number(),
});

export type StreamFrame = z.infer<typeof streamFrameSchema>;

export const connectionStatusSchema = z.object({
  type: z.literal("status"),
  status: z.enum(["connected", "disconnected", "error"]),
  message: z.string().optional(),
});

export type ConnectionStatus = z.infer<typeof connectionStatusSchema>;
