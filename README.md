# Remote Desktop Application

A web-based remote desktop solution that allows you to access your Windows 11 PC from any device on your local network through a browser.

## Features

- **Real-time screen streaming** - View your Windows desktop in your browser
- **Mouse and keyboard control** - Control your PC remotely with mouse clicks and keyboard input
- **Adjustable quality settings** - Configure resolution and streaming quality
- **Cross-platform client** - Access from any device with a web browser (including Bazzite live environment)
- **Fullscreen mode** - Immersive remote desktop experience
- **Performance metrics** - Monitor latency, FPS, and bandwidth

## Requirements

### On Windows 11 PC (Server)
- Node.js 20 or later
- Windows 11 operating system
- Network connection (same WiFi network as client device)

### On Client Device (Browser)
- Modern web browser (Chrome, Firefox, Edge, Safari)
- Network connection to same WiFi network as Windows PC

## Installation

### 1. Clone or download this repository to your Windows 11 PC

```bash
git clone <repository-url>
cd <project-directory>
```

### 2. Install dependencies

```bash
npm install
```

### 3. Start the server

```bash
npm run dev
```

The server will start on port 5000 by default.

### 4. Find your Windows PC's IP address

Open Command Prompt on Windows and run:
```bash
ipconfig
```

Look for your IPv4 Address (e.g., 192.168.1.100)

### 5. Connect from client device

On your Bazzite (or any other) device:
1. Open a web browser
2. Navigate to: `http://<WINDOWS-PC-IP>:5000` (e.g., `http://192.168.1.100:5000`)
3. Enter the connection details:
   - **Windows PC IP Address**: Your Windows PC's IP address
   - **Port**: 5000 (or the port your server is running on)
   - **Password**: (optional, for future authentication)
4. Click "Connect to Desktop"

## Usage

### Connection Screen
- Enter your Windows PC's IP address and port
- Click "Connect to Desktop" to establish connection

### Desktop Viewer
- Once connected, you'll see your Windows desktop streamed in real-time
- Click and move your mouse to control the remote desktop
- Type on your keyboard to send input to the remote PC

### Control Panel
- Click the settings icon in the top toolbar to open the control panel
- Adjust resolution, quality, and other settings
- Send special commands like Ctrl+Alt+Del
- View performance metrics

### Toolbar Options
- **Settings**: Open the control panel
- **Fullscreen**: Enter fullscreen mode for immersive experience
- **Disconnect**: End the remote desktop session

## Troubleshooting

### Cannot connect to server
- Ensure both devices are on the same WiFi network
- Check that the Windows PC's firewall allows connections on port 5000
- Verify the IP address is correct
- Make sure the server is running on the Windows PC

### Poor performance / Low FPS
- Reduce the quality setting in the control panel
- Lower the resolution
- Ensure a strong WiFi connection
- Close unnecessary applications on the Windows PC

### Mouse/Keyboard not working
- Check that "Keyboard Capture" is enabled in the control panel
- Click on the canvas area to ensure it has focus
- Try refreshing the screen using the control panel

## Security Notes

⚠️ **CRITICAL SECURITY WARNING**: This application has significant security limitations:

- **Password Protection**: Set the `REMOTE_PASSWORD` environment variable to enable authentication:
  ```bash
  set REMOTE_PASSWORD=your-secure-password
  npm run dev
  ```
- **No Encryption**: WebSocket connections are not encrypted (ws://, not wss://)
- **Plaintext Credentials**: Passwords are transmitted in plaintext
- **Local Network Only**: NEVER expose this server to the public internet
- **Use on Trusted Networks**: Only use on private, trusted home/office networks where you control all devices

For production use, you should:
1. Always set a strong REMOTE_PASSWORD
2. Deploy behind a reverse proxy with TLS/SSL (nginx, etc.)
3. Consider implementing additional authentication layers
4. Use firewall rules to restrict access

## Development

This application uses:
- **Frontend**: React, TypeScript, Tailwind CSS, shadcn/ui
- **Backend**: Node.js, Express, WebSocket (ws library)
- **Screen Capture**: node-screenshots library
- **Input Control**: PowerShell commands (Windows-specific)

### Running in development mode

```bash
npm run dev
```

### Building for production

```bash
npm run build
npm start
```

## Known Limitations

### Critical Limitations
1. **Input Control**: Mouse and keyboard forwarding uses PowerShell SendKeys which has limitations:
   - Dragging operations require mousedown/mouseup events (not yet implemented)
   - Some key combinations and modifiers may not work reliably
   - For production use, native Windows API (user32 SendInput) implementation is recommended
2. **Performance**: Video frames are sent as JPEG in base64 JSON
   - Works for local network usage but not optimal for high-resolution/high-FPS streaming
   - For production, consider implementing binary WebSocket frames or video codec
3. **Security**: 
   - Credentials transmitted in plaintext over unencrypted WebSocket
   - Set REMOTE_PASSWORD and deploy behind TLS proxy for production use

### Other Limitations
4. **Windows Only**: The server must run on Windows 11 (screen capture and input control are Windows-specific)
5. **Single Connection**: Currently supports one client connection at a time
6. **Local Network Only**: Not designed for internet-based remote access
7. **No Audio**: Audio streaming is not currently supported
8. **No File Transfer**: File transfer between devices is not yet implemented
9. **Ctrl+Alt+Del**: Special key combination not implemented (requires elevated privileges)

## Future Enhancements

- Password authentication
- Multiple monitor support
- Clipboard synchronization
- File transfer capabilities
- Audio streaming
- Connection encryption (TLS/SSL)
- Multiple simultaneous connections
- Session recording

## License

[Add your license here]

## Support

For issues, questions, or contributions, please [add your contact/repository information here]
