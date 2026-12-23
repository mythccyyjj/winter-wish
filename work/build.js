const fs=require("fs");
const read=path=>fs.readFileSync(path,"utf-8").replace(/\r/g,'');
const names=['signature','choreo','forest','deer','crystal','night','soft','gpu','music','logo','prologue','player','start'];
const js=names.map(name=>read(name+'.js')).join('\n');
new Function(js);
const pack='<script>\n(()=>{\n"use strict";\n'+js+'\n})();\n</script>';
function build(tpl,file){
  const styles=read('gate.css')+(tpl==='standalone.tpl'?read('entry.css'):'');
  const html=read(tpl).replace('/*GATE*/',()=>styles).replace('<!--ENTRY-->',()=>read('gate.tpl')).replace('<!--BUNDLE-->',()=>pack);
  fs.writeFileSync(file,html);
  console.log(file,Buffer.byteLength(html));
}
build('standalone.tpl','../Winter-Wish.html');
build('standalone.tpl','../index.html');
if(process.argv[2])build('inline.tpl',process.argv[2]);
