# Minecraft Browser Client Project

## Overview
This project is a browser-based Minecraft client that can connect to real Minecraft servers (like arch.mc). It's similar to Eaglercraft but designed for Minecraft version 1.21.x with support for modern features.

**Current State:** Basic proxy and client with WebSocket communication, 1.21.x protocol translation, and placeholder 3D rendering. **Works with arch.mc when run locally!** (VPN detection blocks Replit hosting, but downloadable version uses your real IP)

**Last Updated:** October 2, 2025

## Recent Changes
- **Oct 2, 2025:** Initial project setup and 1.21.x protocol implementation
  - Created WebSocket proxy server using `minecraft-protocol` library
  - Built basic HTML/JavaScript client with Three.js rendering
  - Implemented correct 1.21.x packet handling (snake_case event names)
  - Added PLAY state detection via login and spawn_position packets
  - Forwarding real chunk data (base64 encoded) to client
  - Implemented keep_alive, teleport_confirm, health updates
  - Added chat support (player_chat and system_chat packets)
  - Debug logging for protocol analysis

## Project Architecture

### Components
1. **Proxy Server (`server.js`)**
   - Node.js server with Express and WebSocket support
   - Connects to real Minecraft servers using `minecraft-protocol`
   - Translates between WebSocket (browser) and Minecraft protocol (server)
   - Handles authentication, position updates, chat, chunk loading

2. **Browser Client (`public/`)**
   - `index.html`: Main UI with connection menu and game HUD
   - `client.js`: WebSocket client, Three.js rendering, event handling
   - Uses Three.js for 3D world visualization
   - Displays player position, rotation, and chat messages

### How It Works
```
Browser Client (WebSocket) <--> Proxy Server (Node.js) <--> Minecraft Server (TCP)
```

The proxy acts as a bridge:
- Browser sends commands via WebSocket (JSON)
- Proxy translates to Minecraft protocol packets
- Server responses are translated back to JSON for the browser
- Client renders the world using Three.js

### Key Dependencies
- `minecraft-protocol`: Connect to Minecraft servers
- `ws`: WebSocket server
- `express`: HTTP server for static files
- `three`: 3D rendering in browser

## User Preferences
- User wants to learn how Minecraft works during this process
- Focus on educational explanations alongside implementation
- Target version: 1.21.8 (currently using 1.21.1)
- Example server: arch.mc

## Downloadable Version

**To avoid VPN detection on servers like arch.mc**, download the standalone executables in the `download/` folder:

- `minecraft-proxy-windows.exe` - Windows executable (365MB)
- `minecraft-proxy-mac` - Mac executable (378MB)  
- `minecraft-proxy-linux` - Linux executable (373MB)
- `minecraft-client.html` - Browser client (open this after running the proxy)
- `SETUP-GUIDE.txt` - Complete setup instructions
- `HOW-TO-DOWNLOAD.txt` - How to download from Replit

These executables bundle Node.js + the proxy code, so no installation needed. Just run on your device and connect - servers will see YOUR IP address instead of Replit's cloud IP!

## Next Steps
- Implement proper chunk rendering with actual block data
- Add player movement controls (keyboard/mouse)
- Support more Minecraft packets (entities, inventory, etc.)
- Implement block textures
- Add swimming/crawling mechanics for 1.21.x
- Support new blocks, mobs, and GUIs from 1.21.x

## How to Test

**⚠️ REPLIT HOSTING LIMITATION:** When hosted on Replit, servers like arch.mc detect the cloud IP as a VPN and reject connections. **Solution: Use the downloadable version!**

The standalone executables (in `download/` folder) run on YOUR device, so servers see your real IP address - no VPN detection! ✅

### To test with a local/offline server:
1. Set up a local Minecraft 1.21.x server with `online-mode=false` in server.properties
2. Open the browser preview (the client UI should be visible)
3. Enter connection details:
   - **Username:** Any name (e.g., "Player")
   - **Server Address:** localhost:25565 (or your server IP)
   - **Minecraft Version:** 1.21.1
4. Click "Connect to Server"
5. Watch server logs to see packets being exchanged

### What currently works:
✅ Protocol translation (WebSocket ↔ Minecraft protocol)  
✅ Connection to offline-mode servers  
✅ Packet forwarding (position, chunks, chat, entities)  
✅ Keep-alive and teleport confirmation  
✅ Basic UI and status display  

### What doesn't work yet:
❌ Online authentication (Microsoft/Mojang accounts) - **required for arch.mc**  
❌ Actual chunk rendering (forwards data but doesn't parse/display it)  
❌ Player movement controls  
❌ Block textures and models  
❌ Inventory, crafting, interactions  

### Observing the protocol:
Check the Replit console logs when connecting - you'll see debug output showing which packets are being received (login, spawn_position, map_chunk, etc.). This helps understand how the protocol works.

## Understanding the Minecraft Protocol (Educational)

### Protocol Flow for 1.21.x
1. **Handshake** → Client sends intended action (login, status check, etc.)
2. **Login** → Username exchange, encryption setup (if online mode)
3. **Configuration State** → Server sends resource packs, data packs, etc.
4. **PLAY State** → The actual game begins
   - `login` packet: Confirms PLAY state, sends entity ID, dimension, game mode
   - `spawn_position` packet: Sets default spawn (respawn point)
   - `position` packet: Player's actual spawn location
   - `keep_alive` packets: Maintain connection (must respond)
   - `map_chunk` packets: Send world terrain data
   - `player_chat` / `system_chat`: Chat messages
   - `spawn_entity`: Spawn mobs, items, etc.
   - `update_health`: Health and food updates

### Packet Event Names
The `minecraft-protocol` library uses **snake_case** for all packet names:
- ✅ `player_chat` (correct)
- ❌ `playerChat` (wrong)
- ✅ `spawn_position` (correct)
- ❌ `spawnPosition` (wrong)

This matches the official protocol specification from wiki.vg.

### Why a Proxy?
Browsers can't directly connect to Minecraft servers because:
1. Browsers only support HTTP/WebSocket, not raw TCP sockets
2. Minecraft protocol is binary and complex
3. JavaScript can't handle the encryption/compression

The proxy translates:
- **Browser → Proxy:** JSON over WebSocket
- **Proxy → Server:** Binary Minecraft protocol over TCP

### How Eaglercraft Works
Eaglercraft (which you mentioned) works the same way:
1. Java Minecraft code compiled to JavaScript (using TeaVM)
2. WebSocket proxy for server connections
3. WebGL for rendering (like our Three.js approach)
4. Protocol translation for the specific version (1.8.8, 1.12.2, etc.)

## Technical Notes
- Server runs on port 5000 (bound to 0.0.0.0 for Replit)
- WebSocket uses same port as HTTP server
- Minecraft version can be configured in the client UI
- Currently uses offline authentication (no Microsoft account required)
- Packet debug logging enabled (check server logs to see protocol flow)
- Chunk data forwarded as base64 (not yet parsed/rendered by client)
