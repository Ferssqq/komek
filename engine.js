/* Shared, dependency-free scene model and 2D/3D renderer. */
(function init(root){
'use strict';
const enums={type:['2D','3D'],char:['Мысық','Ит','Көлік'],act:['Жүру','Қол бұлғау','Күлу'],bg:['Саябақ','Бөлме','Ғарыш']};
const defaults={type:'2D',char:'Мысық',act:'Жүру',bg:'Саябақ',duration:12};
function normalize(p={}) {const n={};for(const k in enums)n[k]=enums[k].includes(p[k])?p[k]:defaults[k];n.duration=[6,12,18].includes(+p.duration)?+p.duration:12;if(p.custom){n.custom=true;n.type="2D";n.char=String(p.char||"Кейіпкер").replace(/[<>"&]/g,"").slice(0,80);n.act=String(p.act||"Қозғалу").replace(/[<>"&]/g,"").slice(0,120);n.emoji=String(p.emoji||"⭐").slice(0,16);n.motion=["walk","jump","fly","dance","spin","wave","sleep"].includes(p.motion)?p.motion:"walk";}return n;}
function parse(text,base={}){const p=normalize(base),s=text.toLocaleLowerCase();let matched=false;const rules={char:[['Мысық',/мысық|кот|cat/],['Ит',/(^|\s)ит|собак|dog/],['Көлік',/көлік|машин|car/]],act:[['Жүру',/жүр|жүгір|серуен|walk|run|едет/],['Қол бұлғау',/бұлға|сәлем|машет|wave/],['Күлу',/күл|қуаныш|сме|laugh/]],bg:[['Саябақ',/саябақ|дала|парк|park/],['Бөлме',/бөлме|үйде|комнат|room/],['Ғарыш',/ғарыш|космос|space/]],type:[['2D',/2d|2д/],['3D',/3d|3д/]]};for(const k in rules)for(const [v,re] of rules[k])if(re.test(s)){p[k]=v;matched=true;break;}return {scene:p,matched};}
function render(input,time=0,angle=0){
 const p=normalize(input),t=Math.max(0,Math.min(time,p.duration)),phase=t*2.2;
 const space=p.bg==='Ғарыш',room=p.bg==='Бөлме';
 let out=`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 900 440" role="img" aria-label="${p.type}: ${p.char}, ${p.act}, ${p.bg}"><defs><linearGradient id="sky" x2="0" y2="1"><stop stop-color="${space?'#172447':room?'#c8e5f4':'#a4dff9'}"/><stop offset="1" stop-color="${space?'#403b70':'#edf8ff'}"/></linearGradient></defs><rect width="900" height="440" fill="url(#sky)"/>`;
 if(space){for(let i=0;i<32;i++)out+=`<circle cx="${(i*137)%900}" cy="${(i*73)%300}" r="${i%3+1}" fill="#fff"/>`;out+='<circle cx="730" cy="90" r="45" fill="#f2cf82"/>';}
 else if(room)out+='<rect x="600" y="40" width="190" height="150" rx="12" fill="#fff"/><rect x="612" y="52" width="166" height="126" fill="#9bd9f4"/><path d="M695 52v126M612 115h166" stroke="white" stroke-width="8"/><rect x="100" y="130" width="220" height="18" rx="9" fill="#c99764"/>';
 else out+='<circle cx="700" cy="80" r="38" fill="#ffda69"/><path d="M0 250Q180 155 390 250Q680 120 900 240V440H0Z" fill="#98cfa3"/><g fill="white" opacity=".8"><ellipse cx="180" cy="76" rx="72" ry="22"/><ellipse cx="220" cy="65" rx="40" ry="27"/></g>';
 out+=`<path d="M0 285H900V440H0Z" fill="${space?'#726f9f':room?'#ead4b4':'#9ed6a2'}"/><ellipse cx="450" cy="370" rx="300" ry="35" fill="${space?'#555585':room?'#a7d9cd':'#e4d5a4'}"/>`;
 const x=p.act==='Жүру'?150+600*t/p.duration:450,bounce=p.act==='Күлу'?Math.abs(Math.sin(phase*2))*14:Math.abs(Math.sin(phase))*4;
 if(p.custom){const esc=v=>v.replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&apos;'}[c]));const m=p.motion;const px=m==='walk'||m==='fly'?150+600*t/p.duration:450;const py=m==='fly'?180+Math.sin(phase)*35:m==='jump'?320-Math.abs(Math.sin(phase))*110:310;const rot=m==='spin'?t*100:m==='dance'||m==='wave'?Math.sin(phase*2)*20:0;if(/айда[һх]ар|dragon|дракон/i.test(p.char)){
const flap=Math.sin(phase*2)*16;
out+='<g transform="translate('+px+' '+(py-35)+') rotate('+rot+') scale(.8)">';
out+='<path d="M-35 20 Q-125 100-148 15 Q-100 56-62-2" fill="#398c72" stroke="#22614f" stroke-width="4"/>';
out+='<path d="M-20-8 Q-110-105-60-138 L-25-87 14-110 26-40Z" fill="#70c8a5" stroke="#22614f" stroke-width="4" transform="rotate('+(-flap)+' -20 -8)"/>';
out+='<ellipse cx="0" cy="8" rx="64" ry="41" fill="#46a984" stroke="#22614f" stroke-width="4"/><ellipse cx="15" cy="22" rx="37" ry="23" fill="#e5d691"/>';
out+='<path d="M-15-7 Q-5-110 65-130 L48-75 98-58 49-25 47 6Z" fill="#8bd6ae" stroke="#22614f" stroke-width="4" transform="rotate('+flap+' -15 -7)"/>';
out+='<path d="M34-2 Q35-45 64-55 L82-77 87-49 Q123-49 129-25 Q129-5 90-5 L70 25Z" fill="#46a984" stroke="#22614f" stroke-width="4"/>';
out+='<path d="M64-53 58-79 76-60M87-49 100-71 104-45" fill="#f1d790" stroke="#22614f" stroke-width="3"/><circle cx="94" cy="-33" r="10" fill="white"/><circle cx="98" cy="-34" r="5" fill="#192d31"/><circle cx="120" cy="-22" r="3" fill="#192d31"/><path d="M103-12q10 6 18 0" fill="none" stroke="#22614f" stroke-width="3"/>';
out+='<path d="M-23 37l-13 23h26M37 39l-2 21h23" fill="none" stroke="#22614f" stroke-width="12" stroke-linecap="round"/><path d="M-58-10l-7-20 20 7M-79 5l-14-16 24 1" fill="#efcc7d"/></g>';
}else{out+='<g transform="translate('+px+' '+py+') rotate('+rot+')"><text text-anchor="middle" font-size="120">'+esc(p.emoji)+'</text></g>';}return out+'</svg>';}
 if(p.type==='2D'){
  const orange=p.char==='Мысық'?'#efae62':'#be8865';
  out+=`<ellipse cx="${x}" cy="363" rx="68" ry="12" fill="#263756" opacity=".14"/><g transform="translate(${x} ${305-bounce}) rotate(${p.act==='Қол бұлғау'?Math.sin(phase)*8:0})">`;
  if(p.char==='Көлік')out+='<path d="M-80 10v-40h36l25-37h65l26 37h20v40Z" fill="#4475dc" stroke="#274d9d" stroke-width="5"/><path d="M-29-32l18-27h46l19 27Z" fill="#d7f4ff"/><circle cx="-48" cy="12" r="20" fill="#27374c"/><circle cx="57" cy="12" r="20" fill="#27374c"/><circle cx="-48" cy="12" r="9" fill="#d5dfed"/><circle cx="57" cy="12" r="9" fill="#d5dfed"/>';
  else{out+=`<ellipse cy="-8" rx="44" ry="56" fill="${orange}"/><path d="M-29 28v26M29 28v26" stroke="${orange}" stroke-width="22" stroke-linecap="round"/><circle cy="-77" r="49" fill="${orange}"/>`;
   out+=p.char==='Мысық'?`<path d="M-44-99l-3-38 35 23M44-99l3-38-35 23" fill="${orange}"/>`:'<ellipse cx="-45" cy="-78" rx="19" ry="37" fill="#805738"/><ellipse cx="45" cy="-78" rx="19" ry="37" fill="#805738"/>';
   out+='<ellipse cy="-63" rx="28" ry="22" fill="#fff0da"/><circle cx="-17" cy="-84" r="5" fill="#253348"/><circle cx="17" cy="-84" r="5" fill="#253348"/><path d="M-6-69h12l-6 7Z" fill="#253348"/>';
   out+=`<path d="M-12-55Q0 ${p.act==='Күлу'?-34:-46} 12-55" fill="none" stroke="#253348" stroke-width="3" stroke-linecap="round"/><path d="M-34-26l-23 28M34-26l${p.act==='Қол бұлғау'?35:23} ${p.act==='Қол бұлғау'?-35+Math.sin(phase)*15:28}" stroke="${orange}" stroke-width="20" stroke-linecap="round"/>`;
  }out+='</g>';
 } else {
  // Genuine 3D vertices, camera rotation, depth sorting and flat-shaded polygon faces.
  const polys=[],yaw=angle*Math.PI/180+.35,co=Math.cos(yaw),si=Math.sin(yaw);
  function project(v){const a=v[0]*co+v[2]*si,z=-v[0]*si+v[2]*co;return [x+a*1.15,337-bounce-v[1]*1.05-z*.35,z];}
  function box(cx,cy,cz,w,h,d,color){const vs=[[-1,-1,-1],[1,-1,-1],[1,1,-1],[-1,1,-1],[-1,-1,1],[1,-1,1],[1,1,1],[-1,1,1]].map(v=>project([cx+v[0]*w/2,cy+v[1]*h/2,cz+v[2]*d/2]));[[0,1,2,3],[4,7,6,5],[0,4,5,1],[3,2,6,7],[1,5,6,2],[0,3,7,4]].forEach((ids,i)=>polys.push({z:ids.reduce((a,n)=>a+vs[n][2],0)/4,points:ids.map(n=>vs[n].slice(0,2).join(',')).join(' '),color,opacity:[.7,1,.62,1,.82,.9][i]}));}
  if(p.char==='Көлік'){box(0,30,0,140,43,65,'#477bdb');box(0,65,0,65,40,56,'#83c5ee');for(const a of [-45,45])for(const b of [-36,36])box(a,8,b,28,28,12,'#293d56');box(73,34,18,4,12,15,'#ffeaac');}
  else{const c=p.char==='Мысық'?'#e9ab64':'#b98c6b';box(0,65,0,62,78,42,c);box(0,137,0,82,66,57,c);for(const side of [-1,1]){box(side*23,14,0,22,38,32,c);box(side*34,p.char==='Мысық'?180:135,0,19,p.char==='Мысық'?28:62,28,p.char==='Мысық'?c:'#795840');box(side*19,145,30,10,12,5,'#26374d');}box(0,122,33,35,22,10,'#fff0da');box(0,130,40,10,7,4,'#29374a');box(-45,66,0,22,55,24,c);box(48,p.act==='Қол бұлғау'?100+Math.sin(phase)*18:66,0,22,55,24,c);}
  out+=`<ellipse cx="${x}" cy="367" rx="90" ry="19" fill="#273d54" opacity=".17"/>`;
  polys.sort((a,b)=>a.z-b.z).forEach(f=>{out+=`<polygon points="${f.points}" fill="${f.color}" stroke="${f.color}" stroke-width=".7"/><polygon points="${f.points}" fill="black" opacity="${1-f.opacity}"/>`;});
 }
 return out+'</svg>';
}
const api={enums,defaults,normalize,parse,render};api.source="("+init.toString()+")(globalThis);";if(typeof module!=='undefined')module.exports=api;else root.KomekEngine=api;
})(typeof globalThis!=='undefined'?globalThis:this);

