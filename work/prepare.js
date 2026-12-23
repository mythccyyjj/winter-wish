const fs=require('fs');
const source=['signature','choreo','deer','forest','crystal','night'].map(name=>fs.readFileSync(name+'.js','utf8')).join('\n');
// Usage: node prepare.js [width height fps duration visitDelay]
const W=Number(process.argv[2]||1080), H=Number(process.argv[3]||1920), FPS=Number(process.argv[4]||60);
const DUR=Number(process.argv[5]||24), DELAY=Number(process.argv[6]??2.55);
eval(source+`;
const scene=winterScene();
fs.writeFileSync("pixels.bin",new Uint8Array(scene.data.buffer,0,scene.data.byteLength));
fs.writeFileSync("shaders.json",JSON.stringify({qvert,pvert,pfrag,blur,finish}));
const hw=.5*W/Math.min(H/10.48,W/7.15),frames=Math.round(DUR*FPS),rides=new Float32Array(frames*192);
for(let i=0;i<frames;i++)rides.set(sleighRide(Math.max(-1,Math.min(12,i/FPS-DELAY)),hw),i*192);
fs.writeFileSync("rides.bin",new Uint8Array(rides.buffer));
console.log(scene.counts,frames,'frames hw',hw.toFixed(3),'dur',DUR,'delay',DELAY);`);
