# Remote Desktop Application

## Overview

This is a web-based remote desktop solution that enables users to access and control their Windows 11 PC from any device on the local network through a browser. The application streams the desktop screen in real-time and allows mouse and keyboard control, with configurable quality settings and performance monitoring.

The system is built as a client-server application where the Windows PC runs a Node.js server that captures the screen and processes input events, while any device with a modern web browser can connect as a client to view and control the desktop.

## Recent Changes (November 20, 2025)

- **Authentication System**: Added password-based authentication via `REMOTE_PASSWORD` environment variable
- **Performance Optimization**: Changed from PNG to JPEG compression for screen frames
- **Input Improvements**: Added modifier key support (Ctrl, Alt, Shift), keyup events, and contextmenu prevention
- **Security Documentation**: Enhanced README with critical security warnings and deployment recommendations
- **WebSocket Path**: Configured dedicated `/desktop-ws` path to avoid conflicts with Vite HMR
- **Known Limitations**: Documented critical limitations for production use (input handling, performance, security)

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

**Technology Stack:**
- React with TypeScript for the UI framework
- Vite as the build tool and development server
- Wouter for client-side routing
- TanStack Query (React Query) for server state management
- shadcn/ui component library built on Radix UI primitives
- Tailwind CSS for styling with a custom design system based on Fluent Design principles

**Key Design Decisions:**
- Single-page application with minimal routing (main remote desktop view + 404 page)
- Real-time WebSocket communication for screen streaming and input control
- Canvas-based rendering for displaying the remote desktop stream
- Component-based architecture with separation of concerns (ConnectionSetup, DesktopViewer, TopToolbar, ControlPanel)
- Custom hook (`useDesktopStream`) to encapsulate WebSocket connection logic and state management
- Responsive design that maximizes screen real estate for the desktop viewer

**Rationale:**
The SPA architecture provides a seamless user experience for remote desktop access. WebSockets enable low-latency bidirectional communication essential for real-time screen streaming and input control. Canvas rendering offers efficient display of JPEG-encoded frames from the server.

### Backend Architecture

**Technology Stack:**
- Express.js as the HTTP server framework
- WebSocket (ws library) for real-time communication
- node-screenshots library for screen capture on Windows
- PowerShell execution for Windows mouse and keyboard control
- TypeScript with ESM module system

**Key Components:**

1. **Screen Capture (`server/screen-capture.ts`):**
   - Uses node-screenshots to capture primary monitor
   - Converts frames to JPEG format for efficient transmission
   - Configurable frame rate (default 30 FPS)
   - Handles multi-monitor setups by prioritizing the primary display

2. **Input Control (`server/input-control.ts`):**
   - Translates browser events to Windows system calls via PowerShell
   - Supports mouse movement, clicks, and keyboard events
   - Platform detection for Windows-specific implementations

3. **WebSocket Server (`server/routes.ts`):**
   - Dedicated WebSocket endpoint at `/desktop-ws`
   - Optional password authentication
   - Message-based protocol for frames, input events, and status updates
   - Connection state management

**Rationale:**
Express provides a solid foundation for serving the web client and handling WebSocket upgrades. The separation of screen capture and input control into distinct modules allows for platform-specific implementations and easier testing. WebSockets are chosen over HTTP polling for their low latency and efficiency in streaming scenarios.

### Data Storage

**Current Implementation:**
- In-memory storage only (`server/storage.ts` defines `MemStorage` interface)
- No persistent data storage currently implemented
- Session state managed entirely in memory

**Database Configuration:**
- Drizzle ORM configured with PostgreSQL dialect (`drizzle.config.ts`)
- Schema defined in `shared/schema.ts` (currently only TypeScript types for WebSocket messages)
- Database provisioning expected via `DATABASE_URL` environment variable

**Rationale:**
The application currently operates statelessly with no need for persistent storage. The Drizzle configuration suggests future extensibility for storing user preferences, session history, or connection profiles. The choice of PostgreSQL (via Neon serverless) aligns with scalable cloud deployment scenarios.

### Authentication & Authorization

**Current Implementation:**
- Simple password-based authentication via `REMOTE_PASSWORD` environment variable
- No user accounts or session management
- Authentication occurs at WebSocket connection time
- Single shared password for all connections

**Security Considerations:**
- Designed for local network use only
- No HTTPS enforcement in current implementation
- Password transmitted as plain text over WebSocket connection
- No rate limiting or brute force protection

**Rationale:**
The simple authentication model is appropriate for a local network utility where the primary security boundary is network access itself. The system assumes trusted local network usage rather than internet-facing deployment.

### Communication Protocol

**WebSocket Message Types:**

Client to Server:
- `authenticate` - Password authentication
- `mouse` - Mouse movement and clicks
- `keyboard` - Keyboard events
- `start-stream` - Begin screen capture
- `stop-stream` - End screen capture

Server to Client:
- `auth-required` - Request authentication
- `auth-success` - Authentication successful
- `status` - Connection status updates
- `frame` - JPEG-encoded screen frame (base64)
- `stats` - Performance metrics (latency, FPS)

**Rationale:**
JSON-based messaging provides flexibility and ease of debugging. Base64 encoding of JPEG frames allows transmission over the text-based WebSocket protocol while maintaining reasonable efficiency for local network scenarios.

## External Dependencies

### Third-Party UI Libraries
- **Radix UI**: Headless UI components for accessibility and functionality
- **shadcn/ui**: Pre-built component patterns using Radix primitives
- **Lucide React**: Icon library for consistent iconography
- **cmdk**: Command palette component

### Build Tools & Development
- **Vite**: Fast build tool with HMR for development
- **Replit plugins**: Development banner, error overlay, and cartographer for Replit environment
- **TypeScript**: Type safety across the entire codebase
- **esbuild**: Used for production server bundling

### Runtime Libraries
- **node-screenshots**: Native screen capture for Windows
- **ws**: WebSocket server implementation
- **wouter**: Lightweight routing for React
- **zod**: Runtime type validation and schema definition
- **date-fns**: Date manipulation utilities

### Styling
- **Tailwind CSS**: Utility-first CSS framework
- **tailwind-merge**: Utility for merging Tailwind classes
- **class-variance-authority**: Type-safe component variants
- **PostCSS**: CSS processing with Autoprefixer

### Database (Configured but Not Currently Used)
- **Drizzle ORM**: TypeScript-first ORM
- **@neondatabase/serverless**: Serverless PostgreSQL driver
- **drizzle-zod**: Integration between Drizzle and Zod schemas