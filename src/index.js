const express = require('express');
const http = require('http');
const { Server } = require("socket.io");
const si = require('systeminformation');
const fs = require('fs').promises;

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static('public'));

async function getFanSpeed() {
  try {
    // 嘗試讀取風扇轉速
    // 不同版本的樹莓派可能路徑略有不同
    const paths = [
      '/sys/devices/platform/cooling_fan/hwmon/hwmon2/fan1_input',
    ];

    for (const path of paths) {
      try {
        const speed = await fs.readFile(path, 'utf8');
        return parseInt(speed.trim());
      } catch (e) {
        continue;
      }
    }
    return 0;
  } catch (error) {
    console.error('無法讀取風扇轉速:', error);
    return 0;
  }
}

let lastNetworkStats = {
  rx_sec: 0,
  tx_sec: 0
};

// 新增網路統計函數
async function getNetworkStats() {
  try {
    const stats = await si.networkStats();
    const mainInterface = stats[0];  // 通常第一個是主要網路介面
    return {
      rx_sec: Math.round(mainInterface.rx_sec / 1024), // 轉換為 KB/s
      tx_sec: Math.round(mainInterface.tx_sec / 1024)  // 轉換為 KB/s
    };
  } catch (error) {
    console.error('無法讀取網路統計:', error);
    return lastNetworkStats;
  }
}

io.on('connection', (socket) => {
  console.log('a user connected');

  setInterval(async () => {
    const cpu = await si.currentLoad();
    const mem = await si.mem();
    const fs = await si.fsSize();
    const temp = await si.cpuTemperature();
    const fanSpeed = await getFanSpeed();
    const networkStats = await getNetworkStats();
    lastNetworkStats = networkStats;

    const data = {
      cpu: cpu.currentLoad,
      cpuCores: cpu.currentLoad / 100 * cpu.cpus.length,
      totalCores: cpu.cpus.length,
      mem: (mem.active / mem.total) * 100,
      memUsed: mem.active,
      memTotal: mem.total,
      disk: (fs[0].used / fs[0].size) * 100,
      diskUsed: fs[0].used,
      diskTotal: fs[0].size,
      temp: temp.main,
      fanSpeed: fanSpeed,
      network: {
        download: networkStats.rx_sec,
        upload: networkStats.tx_sec
      }
    };

    socket.emit('status', data);
  }, 1000);

  socket.on('disconnect', () => {
    console.log('user disconnected');
  });
});

server.listen(80, () => {
  console.log('listening on *:80');
});
