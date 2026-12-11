const {bundle}=require("@remotion/bundler");const {renderStill,selectComposition}=require("@remotion/renderer");const path=require("path");
(async()=>{
 const out=process.argv[2]; const times=process.argv[3].split(",").map(Number);
 const b=await bundle({entryPoint:path.resolve("src/index.ts")});
 const comp=await selectComposition({serveUrl:b,id:"EffectReel"});
 for(const t of times){const fr=Math.round(t*30);await renderStill({composition:comp,serveUrl:b,frame:fr,scale:0.5,output:path.join(out,"f_"+String(fr).padStart(4,"0")+".png")});console.log("ok",t);}
})().catch(e=>{console.error(e);process.exit(1)});

