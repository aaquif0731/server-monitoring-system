let si;
async function collectSystem() {
  // Defer the relatively heavy native/OS collector load until after the API is listening.
  await new Promise(resolve => setImmediate(resolve));
  if (!si) si = require('systeminformation');
  const safe=fn=>Promise.resolve().then(fn);
  const [os, cpu, load, mem, fs, net, temp, clock] = await Promise.allSettled([safe(()=>si.osInfo()),safe(()=>si.cpu()),safe(()=>si.currentLoad()),safe(()=>si.mem()),safe(()=>si.fsSize()),safe(()=>si.networkStats()),safe(()=>si.cpuTemperature()),safe(()=>si.time())]);
  const value = r => r.status === 'fulfilled' ? r.value : null;
  const osInfo=value(os)||{}, cpuInfo=value(cpu)||{}, loadInfo=value(load)||{}, memory=value(mem)||{}, files=value(fs)||[], netStats=value(net)||[], networkAvailable=net.status==='fulfilled'&&Array.isArray(netStats)&&netStats.length>0, temperature=value(temp)||{}, clockInfo=value(clock)||{};
  const root = files.find(x => x.mount === '/' || x.mount === 'C:') || files[0] || {};
  const diskPct = Number.isFinite(root.size)&&root.size>0&&Number.isFinite(root.used) ? +(root.used/root.size*100).toFixed(1) : (Number.isFinite(root.use)?root.use:null);
  const now = Date.now(); let incoming=null,outgoing=null;
  const totals=netStats.reduce((a,n)=>({rx:a.rx+(n.rx_sec||0),tx:a.tx+(n.tx_sec||0)}),{rx:0,tx:0});
  if(networkAvailable){incoming=totals.rx;outgoing=totals.tx;}
  const usedMemory=Number.isFinite(memory.total)&&Number.isFinite(memory.available)?Math.max(0,Math.min(memory.total,memory.total-memory.available)):(Number.isFinite(memory.used)?memory.used:null);
  const payload = {hostType:'Local monitoring host',os:`${osInfo.distro||osInfo.platform||'Unknown'} ${osInfo.release||''}`.trim(),platform:osInfo.platform||null,hostname:osInfo.hostname||null,cpuModel:cpuInfo.brand||null,cpuCores:cpuInfo.cores||null,cpu: Number.isFinite(loadInfo.currentLoad)?+loadInfo.currentLoad.toFixed(1):null,cpuLoad:loadInfo.avgLoad??null,cpuTemperature:Number.isFinite(temperature.main)&&temperature.main>0?temperature.main:null,memoryTotal:memory.total||null,memoryUsed:usedMemory,memoryAvailable:memory.available||null,memory:memory.total&&usedMemory!==null?+(usedMemory/memory.total*100).toFixed(1):null,diskTotal:root.size||null,diskUsed:Number.isFinite(root.used)?root.used:null,diskAvailable:Number.isFinite(root.size)&&Number.isFinite(root.used)?root.size-root.used:null,disk:diskPct,uptime:clockInfo.uptime||null,network:networkAvailable?netStats.map(n=>({interface:n.iface,rxBytes:n.rx_bytes,txBytes:n.tx_bytes,rxPerSec:n.rx_sec,txPerSec:n.tx_sec})):null,networkIn:incoming,networkOut:outgoing,recordedAt:new Date(now).toISOString()};
  return payload;
}
module.exports={collectSystem};
