const fs=require('fs');
const source=['signature','choreo','deer','forest','crystal','night'].map(name=>fs.readFileSync(name+'.js','utf8')).join('\n');
// Usage: node prepare.js [width height fps] -> pixels.bin, shaders.json and the per-frame sleigh skeletons.
const [W,H,FPS]=(process.argv.length>4?process.argv.slice(2,5):[1080,1920,30]).map(Number);
eval(source+`;
const scene=winterScene();
fs.writeFileSync("pixels.bin",new Uint8Array(scene.data.buffer,0,scene.data.byteLength));
fs.writeFileSync("shaders.json",JSON.stringify({qvert,pvert,pfrag,blur,finish}));
const hw=.5*W/Math.min(H/10.48,W/7.15),frames=24*FPS,rides=new Float32Array(frames*192);
for(let i=0;i<frames;i++)rides.set(sleighRide(Math.max(-1,Math.min(12,i/FPS-2.55)),hw),i*192);
fs.writeFileSync("rides.bin",new Uint8Array(rides.buffer));
console.log(scene.counts,frames,'frames hw',hw.toFixed(3));`);
