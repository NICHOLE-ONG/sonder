// All artwork is drawn on a low resolution grid and scaled with nearest neighbours.
const W=200,H=140;
const layer=document.createElement('canvas');layer.width=W;layer.height=H;
const c=layer.getContext('2d');
const rect=(x,y,w,h,col)=>{c.fillStyle=col;c.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));};
function ellipse(x,y,rx,ry,col) {
  for(let j=-Math.ceil(ry);j<=ry;j++){
    const dx=Math.floor(rx*Math.sqrt(Math.max(0,1-(j/ry)**2)));
    rect(x-dx,y+j,dx*2+1,1,col);
  }
}
function poly(points,col) {
  const low=Math.floor(Math.min(...points.map(p=>p[1]))), high=Math.ceil(Math.max(...points.map(p=>p[1])));
  for(let y=low;y<high;y++){
    const xs=[];
    for(let i=0;i<points.length;i++){
      const [x1,y1]=points[i],[x2,y2]=points[(i+1)%points.length];
      if((y1<=y&&y2>y)||(y2<=y&&y1>y)) xs.push(x1+(y-y1)*(x2-x1)/(y2-y1));
    }
    xs.sort((a,b)=>a-b);
    for(let i=0;i+1<xs.length;i+=2)rect(Math.ceil(xs[i]),y,Math.floor(xs[i+1])-Math.ceil(xs[i])+1,1,col);
  }
}
function sky(top,bottom) {
  const rgb=s=>s.match(/\w\w/g).map(x=>parseInt(x,16));
  const a=rgb(top),b=rgb(bottom);
  for(let y=0;y<H;y++){
    const t=y/H;
    rect(0,y,W,1,'rgb('+a.map((v,i)=>Math.round(v+(b[i]-v)*t)).join(',')+')');
  }
}
function seed(n){return ((Math.sin(n*127.1+311.7)*43758.5453)%1+1)%1;}
function heart(x,y,s,col) {
  const rows=['0110110','1111111','1111111','0111110','0011100','0001000'];
  rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='1')rect(x+i*s,y+j*s,s,s,col);}));
}
function star(x,y,col,s=1){rect(x-s,y,3*s,s,col);rect(x,y-s,s,3*s,col);}
function person(x,y,scale,shirt,hair,pose=0,skin='#e7ad83',wave=0) {
  const r=(a,b,w,h,col)=>rect(x+a*scale,y+b*scale,w*scale,h*scale,col);
  r(2,0,5,1,hair);r(1,1,7,4,hair);r(2,2,5,4,skin);r(1,1,5,2,hair);
  r(6,3,1,1,'#302b40');r(2,6,5,1,skin);r(1,7,7,7,shirt);
  if(pose!==5) {r(0,8,2,6,shirt);r(0,13,2,2,skin);}
  if(pose===3) {
    // A relaxed raised arm, pivoting at the shoulder with a small wrist wave.
    const w=Math.round(Math.sin(wave)*1.5);
    r(7,7,2,4,shirt);r(8,6,2,3,shirt);
    r(9,4,2,3,shirt);r(10+w,1,2,4,skin);
    r(10+w,0,1,2,skin);r(9+w,2,1,2,skin);
  } else if(pose!==4) {r(7,8,2,5,shirt);r(7,13,2,2,skin);}
  if(pose===1) {
    // Seated thighs stay horizontal and lower legs hang vertically.
    r(2,14,7,2,'#383650');r(3,16,2,4,'#383650');
    r(7,16,2,4,'#383650');r(3,20,3,1,'#25283d');r(7,20,3,1,'#25283d');
  } else {
    r(2,14,2,5,'#383650');r(5,14,2,5,'#383650');
    r(2,19,2,1,'#25283d');r(5,19,2,1,'#25283d');
  }
}
function face(m,t) {
  const d=m.colors;
  sky(d[0],d[1]);
  for(let i=0;i<300;i++){
    const x=seed(i+1)*W,y=seed(i+400)*H;
    if(Math.abs(x-100)>35||Math.abs(y-65)>30)rect(x,y,1,1,'#ffffff42');
  }
  const y=65+Math.round(Math.sin(t*2)*2);
  const rows=m.face;
  c.shadowColor='#ffffff77';c.shadowBlur=3;
  if(m.name==='Affection') {
    for(const x of [83,104]){
      ['101','111','010'].forEach((r,j)=>[...r].forEach((v,i)=>{
        if(v==='1')rect(x+i*5,y-12+j*5,4,4,'#ffc4d8');
      }));
    }
    rect(91,y+7,4,4,'#fff5e8');rect(95,y+11,12,4,'#fff5e8');
    rect(107,y+7,4,4,'#fff5e8');
  } else if(m.name==='Euphoria') {
    // Keep the expression compact and centred between the parentheses.
    const step=3.5, left=100-rows[0].length*step/2;
    rows.forEach((row,j)=>[...row].forEach((v,i)=>{
      if(v==='1')rect(left+i*step,y-11+j*step,3,3,'#fff5e8');
    }));
  } else if(m.name==='Melancholy') {
    // Inward squints on each side, above a small frown.
    for(let i=0;i<3;i++){
      rect(83+i*4,y-13+i*4,4,4,'#fff5e8');
      rect(83+i*4,y+7-i*4,4,4,'#fff5e8');
      rect(113-i*4,y-13+i*4,4,4,'#fff5e8');
      rect(113-i*4,y+7-i*4,4,4,'#fff5e8');
    }
    rect(96,y+9,8,4,'#fff5e8');rect(92,y+13,4,4,'#fff5e8');rect(104,y+13,4,4,'#fff5e8');
  } else {
    rows.forEach((r,j)=>[...r].forEach((v,i)=>{if(v==='1')rect(100-r.length*2.5+i*5,y-12+j*5,4,4,'#fff5e8');}));
  }
  for(let i=0;i<9;i++){
    const inset=i===0||i===8?5:i===1||i===7?2:0;
    rect(74+inset,y-20+i*5,4,4,'#fff5e8');rect(121-inset,y-20+i*5,4,4,'#fff5e8');
  }
  c.shadowBlur=0;
  if(m.name==='Melancholy') {
    for(const x of [85,111]){
      rect(x-1,y+10,4,3,'#81d7ff');
      rect(x,y+13,2,4,'#81d7ff');
      for(let i=0;i<3;i++)rect(x+(i%2),y+17+(Math.floor(t*6)+i*5)%10,2,3,'#81d7ff');
    }
  }
  // Small motifs stay outside the expression and its parentheses.
  const bob=(i)=>Math.round(Math.sin(t*1.8+i*2)*2);
  const sites=[[58,53],[133,72],[62,84]];
  const spacedSites=[[48,49],[145,66],[69,99]];
  if(m.name==='Prelude') {
    spacedSites.forEach(([x,dy],i)=>{
      const yy=y+dy-65+bob(i), col='#e6bce9';
      if(i===1) {
        rect(x+2,yy,6,2,col);rect(x+2,yy+1,2,7,col);rect(x+6,yy+1,2,6,col);
        rect(x,yy+7,4,3,col);rect(x+4,yy+6,4,3,col);
      } else {
        rect(x+3,yy,2,8,col);rect(x+5,yy,3,2,col);rect(x,yy+7,5,3,col);
      }
    });
  } else if(m.name==='Affection') {
    sites.forEach(([x,dy],i)=>heart(x,y+dy-65+bob(i),1,'#ff9dc7'));
  } else if(m.name==='Elation') {
    spacedSites.forEach(([x,dy],i)=>{
      const yy=y+dy-65+bob(i), col='#ffe587';
      ['000110','001100','011110','111100','001100','011000','010000'].forEach((row,j)=>{
        [...row].forEach((v,k)=>{if(v==='1')rect(x+k,yy+j-2,1,1,col);});
      });
    });
  } else if(m.name==='Euphoria') {
    sites.forEach(([x,dy],i)=>star(x,y+dy-65+bob(i),'#e5f6a7',1));
  } else if(m.name==='Serenity') {
    spacedSites.forEach(([x,dy],i)=>{
      const yy=y+dy-65+bob(i), col='#a2dfc1';
      ['0110110','1111110','0111110','1111111','0110110','0001000','0001000'].forEach((row,j)=>{
        [...row].forEach((v,k)=>{if(v==='1')rect(x+k,yy+j-2,1,1,col);});
      });
    });
  } else if(m.name==='Nostalgia') {
    sites.forEach(([x,dy],i)=>{
      const yy=y+dy-65+bob(i);
      star(x,yy,'#d3a5e6',1);
    });
  } else if(m.name==='Melancholy') {
    spacedSites.forEach(([x,dy],i)=>{
      const yy=y+dy-65+Math.round((t*3+i*4)%6);
      ['00100','00100','01110','11111','11111','01110'].forEach((row,j)=>{
        [...row].forEach((v,k)=>{if(v==='1')rect(x+k,yy+j-3,1,1,'#81d7ff');});
      });
    });
  }
}
function field(t) {
  sky('3899df','bfeef0');
  ellipse(157,27,15,15,'#f9ce65');ellipse(155,25,12,12,'#fff3a0');
  for(let i=0;i<7;i++){
    const x=(seed(i+80)*230+t*(1+seed(i)*2))%235-15,y=10+seed(i+100)*40;
    ellipse(x,y,12,3,'#d6f1ed');ellipse(x+3,y-3,6,4,'#e6f7ee');
  }
  for(let x=0;x<W;x++){
    const y=72+Math.sin(x*.027+1)*9;
    rect(x,y,1,H-y,'#65a84a');
    const z=91+Math.sin(x*.035)*8;rect(x,z,1,H-z,'#39884c');
    const q=116+Math.sin(x*.04+2)*5;rect(x,q,1,H-q,'#267047');
  }
  for(let i=0;i<115;i++){
    const x=seed(i+200)*W,y=84+seed(i+500)*56;
    if(y<91+Math.sin(x*.035)*8)continue;
    rect(x,y,1,3,'#357143');
    const col=['#f8df7a','#f69cb4','#f5f0cd','#bd99eb'][i%4];
    rect(x-1,y-1,3,2,col);rect(x,y-2,1,3,col);rect(x,y,1,1,'#c68739');
  }
  const x=98,y=86;
  ellipse(x+5,116,9,2,'#286843');
  person(x,y,1.5,'#f2a946','#573c45');
  for(let i=0;i<5;i++){
    const bx=(seed(i+30)*180+t*(5+i))%220-10,by=40+seed(i+90)*48+Math.sin(t*3+i)*4;
    const wing=Math.round(Math.abs(Math.sin(t*8+i))*2)+1;
    rect(bx-wing,by-2,wing,3,'#f8a1ce');rect(bx+1,by-2,wing,3,'#f8a1ce');rect(bx,by,1,3,'#61465a');
  }
}
function pond(t) {
  sky('234b59','397d83');
  for(let i=0;i<230;i++){
    const x=seed(i+20)*W,y=seed(i+400)*H;
    rect(x+Math.sin(t*.7+i)*2,y,2+seed(i)*7,1,i%3?'#478c90':'#70a5a0');
  }
  for(let i=0;i<13;i++){
    const x=i%2?seed(i+10)*27:176+seed(i+20)*25,y=seed(i+30)*H;
    ellipse(x,y,7,4,'#254e4b');ellipse(x,y-1,6,3,'#76a45c');rect(x,y-2,3,1,'#a4ba67');
  }
  for(let i=0;i<4;i++){
    const x=78+i*26+Math.sin(t*.6+i*2)*13,y=40+i*23+Math.cos(t*.5+i)*8;
    const dir=Math.cos(t*.6+i*2)>0?1:-1;
    ellipse(x,y,8,3,'#e6d3af');rect(x-3,y-2,5,3,'#f27842');
    poly([[x-dir*7,y],[x-dir*12,y-4],[x-dir*11,y+4]],'#f4b477');rect(x+dir*5,y-1,1,1,'#263d45');
    const r=8+(t*3+i*4)%8;rect(x-r,y+4,5,1,'#79aba7');rect(x+r-4,y+4,5,1,'#79aba7');
  }
  poly([[0,90],[37,76],[66,97],[68,140],[0,140]],'#435951');
  poly([[0,99],[30,86],[55,102],[51,140],[0,140]],'#61715a');
  // A still tree shades the seated figure on the bank.
  ellipse(17,103,17,4,'#465c4e');
  rect(11,49,7,53,'#594d40');
  rect(12,53,2,46,'#80694c');
  poly([[14,71],[26,52],[29,52],[18,78]],'#594d40');
  poly([[12,70],[3,57],[1,57],[10,77]],'#594d40');
  ellipse(12,46,27,17,'#355e49');
  ellipse(3,36,19,15,'#467952');
  ellipse(23,36,20,15,'#53865a');
  ellipse(11,26,21,13,'#67965f');
  for(let i=0;i<35;i++){
    const x=seed(i+125)*45-9,y=17+seed(i+190)*35;
    if(((x-12)/28)**2+((y-37)/18)**2<1)
      rect(x,y,3,2,i%3?'#75a367':'#406e4c');
  }
  person(26,69,1.8,'#c6a57a','#483b42',1);
}
function sunset(t) {
  const shift=(Math.sin(t*.24)+1)/2;
  const top=[183,110,145].map((v,i)=>Math.round(v+([149,111,174][i]-v)*shift).toString(16).padStart(2,'0')).join('');
  sky(top,'f2b38e');
  ellipse(132,48,16,16,'#ffe0a0');
  for(let i=0;i<16;i++){
    const x=(seed(i+55)*220+t*(.4+seed(i)) )%225-15,y=12+seed(i+75)*53;
    rect(x,y,8+seed(i+4)*18,1,'#f3b4ae');
  }
  for(let i=0;i<22;i++){
    const x=i*10,y=72+seed(i+1)*22;
    rect(x,y,9,45,'#625579');
    for(let j=0;j<3;j++)if(seed(i*3+j)>.4)rect(x+2,y+3+j*5,2,2,'#e4a784');
  }
  poly([[0,116],[68,96],[200,106],[200,140],[0,140]],'#544361');
  rect(0,130,200,10,'#403650');
  person(65,78,2,'#7461a0','#40354b',1);
  person(94,78,2,'#be777d','#593e4c',1);
  rect(82,103,12,8,'#f1d5a2');rect(84,105,8,4,'#927a91');
  rect(85,106,3,2,'#d79b83');rect(89,106,2,2,'#e9b39b');
  for(let i=0;i<9;i++)star(seed(i+900)*W,seed(i+920)*40,'#f6d1bd');
}
function disco(t) {
  sky('261442','6d307d');
  for(let i=0;i<12;i++){
    const x=(i*23+t*17)%240-20;
    poly([[100,32],[x-10,140],[x+8,140]],['#75459b','#973d86','#345998'][i%3]);
  }
  for(let i=0;i<45;i++){
    const x=(seed(i+3)*W+t*(2+i%3))%W,y=(seed(i+90)*H+t*(3+i%4))%H;
    rect(x,y,2,2,['#fb90ce','#91e8ff','#f7db89'][i%3]);
  }
  rect(99,0,2,23,'#ad96d8');ellipse(100,52,30,30,'#282053');
  for(let y=-27;y<=27;y+=5)for(let x=-27;x<=27;x+=5){
    if(x*x+y*y>27*27)continue;
    const k=Math.floor((x+30+t*10)%30/5);
    rect(100+x,52+y,4,4,['#77d9dc','#a398ff','#ed74be','#f7dca1','#5685dc','#a5eff1'][k]);
  }
  for(let i=0;i<8;i++)if(Math.sin(t*3+i)>0)star(62+seed(i+10)*78,22+seed(i+30)*66,'#fff4d4',2);
  rect(0,124,200,16,'#35234f');
  person(90,96+Math.sin(t*5)*3,1.8,'#dd78c0','#382446',2);
}
function affection(t) {
  sky('a44270','ef9eab');
  for(let i=0;i<16;i++){
    const y=10+i*9;
    for(let x=0;x<W;x+=4)rect(x,y+Math.sin(x*.045+t*.5+i)*3,4,1,'#f6b4bd55');
  }
  for(let i=0;i<15;i++){
    const x=seed(i+40)*190,y=130-((seed(i+60)*125+t*(2+i%3))%135);
    heart(x,y,i%3===0?2:1,i%2?'#ee5e88':'#ffd0cb');
  }
  ellipse(100,119,30,3,'#ad5378');
  person(81,72,2.2,'#774768','#53394f',4);person(106,72,2.2,'#f1bfac','#71445c',5);
  // Sleeves lead down to a small clasp between the two figures.
  rect(97,90,4,7,'#774768');rect(99,96,3,4,'#774768');
  rect(106,90,4,7,'#f1bfac');rect(104,96,4,4,'#f1bfac');
  rect(100,99,4,3,'#e7ad83');rect(103,99,3,3,'#e7ad83');
  heart(95,58+Math.sin(t*2)*2,2,'#ffe2d9');
}
function melancholy(t) {
  sky('24385d','354d69');
  // A diagonal surf line seen from above, with open water on either side.
  for(let x=0;x<W;x++){
    const shore=118-x*.52+Math.sin(x*.045+t*.5)*3;
    rect(x,shore,1,H-shore,'#293e55');
    rect(x,shore-6,1,5,'#456785');
    rect(x,shore-2,1,5,'#a4c8dd');
    rect(x,shore-1,1,2,'#e1f5f6');
    if(seed(x+10)>.35)rect(x,shore-4-seed(x+20)*5,1,2,'#79a8cc');
  }
  for(let i=0;i<150;i++){
    const x=seed(i+800)*W,y=seed(i+900)*H;
    const shore=118-x*.52+Math.sin(x*.045+t*.5)*3;
    if(Math.abs(y-shore)<12)rect(x,y,1,1,i%2?'#d2eff5':'#7eb7df');
    else if(i%3===0)rect(x,y,3+seed(i)*5,1,'#45617d');
  }
  // Subtle grid and a lone figure on the dark beach.
  for(let x=0;x<W;x+=12)rect(x,0,1,H,'#a3c9e015');
  for(let y=0;y<H;y+=12)rect(0,y,W,1,'#a3c9e015');
  poly([[153,111],[177,125],[184,132],[160,119]],'#213348');
  person(149,93,1.25,'#26364e','#202b41');
}
export function renderScene(target,width,height,time,mood,definition,showScene) {
  c.imageSmoothingEnabled=false;
  if(!showScene)face(definition,time);
  else ({euphoria:field,serenity:pond,nostalgia:sunset,elation:disco,affection,melancholy}[mood]||face)(time);
  target.save();target.imageSmoothingEnabled=false;target.drawImage(layer,0,0,width,height);target.restore();
}
