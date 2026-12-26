const http=require('http'),fs=require('fs'),path=require('path'),{WebSocketServer,WebSocket}=require('ws');
const srv=http.createServer((q,r)=>{r.writeHead(200,{'Content-Type':'text/html;charset=utf-8'});fs.createReadStream(path.join(__dirname,'index.html')).pipe(r)});
const rooms=new Map(),wss=new WebSocketServer({server:srv,maxPayload:2048});
const rnd=n=>Array.from({length:n},()=>'ABCDEFGHJKMNPQRSTUVWXYZ23456789'[Math.random()*31|0]).join('');
const near=(p,x,z,d=1.8)=>p&&Math.hypot(p.x-x,p.z-z)<d;
const fresh=()=>({started:false,gate:false,bridge:false,keys:[false,false],won:false});
function send(room){const data=JSON.stringify({t:'state',code:room.code,s:room.s,p:room.p.map(p=>p&&{on:p.ws?.readyState===WebSocket.OPEN,ready:p.ready,pos:p.pos})});
 room.p.forEach(p=>p?.ws?.readyState===WebSocket.OPEN&&p.ws.send(data))}
wss.on('connection',ws=>{let room,me;
 ws.on('message',raw=>{let m;try{m=JSON.parse(raw)}catch{return}if(!m)return;
  if(m.t==='create'||m.t==='join'){if(room)return;
   let r=m.t==='create'?{code:rnd(6),p:[null,null],s:fresh(),seen:Date.now()}:rooms.get(String(m.code).toUpperCase());
   if(!r)return ws.send('{"t":"error","msg":"No room has that code."}');
   let i=r.p.findIndex(p=>p&&m.token&&p.token===m.token);
   if(i<0)i=r.p.findIndex(p=>!p);
   if(i<0)return ws.send('{"t":"error","msg":"That room already has two players."}');
   rooms.set(r.code,r);r.p[i]??={token:rnd(16),ready:false,pos:{x:i?2:-2,y:0,z:6,a:Math.PI}};
   r.p[i].ws?.close();r.p[i].ws=ws;room=r;me=i;
   ws.send(JSON.stringify({t:'joined',i,code:r.code,token:r.p[i].token,pos:r.p[i].pos}));return send(r)}
  if(!room||room.p[me]?.ws!==ws)return;const p=room.p[me],s=room.s;
  if(m.t==='ready'){p.ready=true;s.started=room.p.every(q=>q?.ready)}
  if(m.t==='pos'&&s.started&&[m.x,m.y,m.z,m.a].every(Number.isFinite))p.pos={x:m.x,y:m.y,z:m.z,a:m.a};
  if(m.t==='act'&&s.started&&near(p.pos,me?8:-8,-44))s.keys[me]=true;
  if(m.t==='leave'){room.p[me]=null;s.started=false;send(room);room=null}
 });
 ws.on('close',()=>room&&send(room))});
setInterval(()=>rooms.forEach(r=>{const [a,b]=r.p.map(p=>p?.ws?.readyState===WebSocket.OPEN?p.pos:null),s=r.s;
 if(a||b)r.seen=Date.now();else if(Date.now()-r.seen>6e5)return rooms.delete(r.code);
 if(s.started){const on=(x,z)=>near(a,x,z)||near(b,x,z);
  if((near(a,-7,-8)&&near(b,7,-8))||(near(b,-7,-8)&&near(a,7,-8)))s.gate=true;
  s.bridge=on(-6,-18)||on(6,-33);
  if(s.keys[0]&&s.keys[1]&&near(a,0,-52,3)&&near(b,0,-52,3))s.won=true}
 send(r)}),50);
srv.listen(process.env.PORT||3000);
