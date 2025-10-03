const express = require('express');
const WebSocket = require('ws');
const mc = require('minecraft-protocol');
const path = require('path');

const app = express();
const PORT = 5000;

app.use(express.static('public'));

const server = app.listen(PORT, '0.0.0.0', () => {
  console.log(`🎮 Minecraft Proxy Server running on http://0.0.0.0:${PORT}`);
  console.log(`📡 WebSocket server ready for client connections`);
});

const wss = new WebSocket.Server({ server });

wss.on('connection', (ws) => {
  console.log('🔌 New client connected');
  
  let mcClient = null;
  let isConnected = false;

  ws.on('message', (message) => {
    try {
      const data = JSON.parse(message);
      
      if (data.type === 'connect') {
        console.log(`📞 Client requesting connection to ${data.host}:${data.port} as ${data.username}`);
        
        mcClient = mc.createClient({
          host: data.host,
          port: data.port || 25565,
          username: data.username,
          version: data.version || '1.21.1',
          auth: data.auth || 'offline'
        });

        mcClient.on('connect', () => {
          console.log('✅ Connected to Minecraft server');
          ws.send(JSON.stringify({
            type: 'connect_success',
            message: 'Connected to server'
          }));
        });

        mcClient.on('login', (packet) => {
          console.log('🎮 Login packet received - entered PLAY state');
          isConnected = true;
          ws.send(JSON.stringify({
            type: 'login',
            message: 'Logged in and entered PLAY state',
            entityId: packet.entityId
          }));
        });

        mcClient.on('spawn_position', (packet) => {
          console.log('🌍 Default spawn position set:', packet.location);
          ws.send(JSON.stringify({
            type: 'spawn',
            message: 'Spawn position received',
            spawnX: packet.location.x,
            spawnY: packet.location.y,
            spawnZ: packet.location.z
          }));
        });

        mcClient.on('position', (packet) => {
          ws.send(JSON.stringify({
            type: 'position',
            x: packet.x,
            y: packet.y,
            z: packet.z,
            yaw: packet.yaw,
            pitch: packet.pitch
          }));
          
          mcClient.write('teleport_confirm', {
            teleportId: packet.teleportId
          });
        });

        mcClient.on('map_chunk', (packet) => {
          ws.send(JSON.stringify({
            type: 'map_chunk',
            x: packet.x,
            z: packet.z,
            groundUp: packet.groundUp,
            bitMap: packet.bitMap,
            heightmaps: packet.heightmaps,
            chunkData: packet.chunkData ? packet.chunkData.toString('base64') : null
          }));
        });

        mcClient.on('player_chat', (packet) => {
          try {
            const message = packet.formattedMessage 
              ? JSON.parse(packet.formattedMessage) 
              : packet.plainMessage || packet.unsignedContent;
            ws.send(JSON.stringify({
              type: 'chat',
              message: JSON.stringify(message)
            }));
          } catch (err) {
            console.error('Error parsing player chat:', err);
          }
        });

        mcClient.on('system_chat', (packet) => {
          try {
            const message = packet.formattedMessage || packet.content;
            ws.send(JSON.stringify({
              type: 'chat',
              message: message
            }));
          } catch (err) {
            console.error('Error parsing system chat:', err);
          }
        });

        mcClient.on('spawn_entity', (packet) => {
          ws.send(JSON.stringify({
            type: 'entity_spawn',
            entityId: packet.entityId,
            entityUUID: packet.entityUUID,
            type: packet.type,
            x: packet.x,
            y: packet.y,
            z: packet.z
          }));
        });

        mcClient.on('keep_alive', (packet) => {
          mcClient.write('keep_alive', { 
            keepAliveId: packet.keepAliveId 
          });
        });

        mcClient.on('update_health', (packet) => {
          ws.send(JSON.stringify({
            type: 'health',
            health: packet.health,
            food: packet.food,
            foodSaturation: packet.foodSaturation
          }));
        });

        mcClient.on('error', (err) => {
          console.error('❌ Minecraft client error:', err.message);
          ws.send(JSON.stringify({
            type: 'error',
            message: err.message
          }));
        });

        mcClient.on('end', (reason) => {
          console.log('🔌 Disconnected from Minecraft server:', reason);
          isConnected = false;
          ws.send(JSON.stringify({
            type: 'disconnect',
            message: 'Disconnected from server'
          }));
        });

        mcClient.on('kick_disconnect', (packet) => {
          console.log('⚠️ Kicked from server:', packet.reason);
          ws.send(JSON.stringify({
            type: 'kicked',
            message: packet.reason
          }));
        });

        mcClient.on('packet', (data, meta) => {
          if (meta.name !== 'keep_alive' && meta.name !== 'map_chunk') {
            console.log('📦 Packet:', meta.name);
          }
        });

      } else if (data.type === 'chat' && mcClient && isConnected) {
        mcClient.write('chat', {
          message: data.message
        });
      } else if (data.type === 'position' && mcClient && isConnected) {
        mcClient.write('position', {
          x: data.x,
          y: data.y,
          z: data.z,
          onGround: data.onGround || false
        });
      } else if (data.type === 'look' && mcClient && isConnected) {
        mcClient.write('look', {
          yaw: data.yaw,
          pitch: data.pitch,
          onGround: data.onGround || false
        });
      }

    } catch (err) {
      console.error('❌ Error processing message:', err);
    }
  });

  ws.on('close', () => {
    console.log('🔌 Client disconnected');
    if (mcClient) {
      mcClient.end();
    }
  });
});

console.log('🚀 Server initialization complete');
