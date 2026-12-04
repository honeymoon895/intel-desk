import http from 'node:http';
import {readFile} from 'node:fs/promises';
import {readSnapshot} from './build.mjs';
import worker from '../dist/server/index.js';
const port=Number(process.env.PORT||4173);
http.createServer(async(req,res)=>{
 try{
  const url=new URL(req.url,'http://127.0.0.1:'+port);
  if(['GET','HEAD'].includes(req.method)&&['/','/index.html'].includes(url.pathname)){
   const html=await readFile(new URL('../index.html',import.meta.url));
   res.writeHead(200,{'Content-Type':'text/html; charset=utf-8','Cache-Control':'no-store'});res.end(req.method==='HEAD'?undefined:html);return;
  }
  const previous=url.pathname==='/api/signals'?await readSnapshot():null;
  const r=await worker.fetch(new Request(url,{method:req.method}),{previous});
  res.writeHead(r.status,Object.fromEntries(r.headers));res.end(Buffer.from(await r.arrayBuffer()));
 }catch{res.writeHead(500);res.end('Request failed')}
}).listen(port,'127.0.0.1',()=>console.log('http://127.0.0.1:'+port));
