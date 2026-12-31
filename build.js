const fs=require("fs"),path=require("path");
function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(p.endsWith(".b64")){fs.writeFileSync(p.slice(0,-4),Buffer.from(fs.readFileSync(p,"utf8"),"base64"));fs.unlinkSync(p);}}}
fs.rmSync("dist",{recursive:true,force:true});fs.mkdirSync("dist");
for(const e of fs.readdirSync(".",{withFileTypes:true})){if(["dist",".git","build.js","package.json"].includes(e.name))continue;fs.cpSync(e.name,path.join("dist",e.name),{recursive:true});}
walk("dist");console.log("built dist");
