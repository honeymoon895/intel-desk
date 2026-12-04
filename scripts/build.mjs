import {readFile,mkdir,writeFile,rename} from 'node:fs/promises';
import {randomUUID} from 'node:crypto';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
export const root=fileURLToPath(new URL('../',import.meta.url));
const read=name=>readFile(path.join(root,'src',name),'utf8');
export async function readSnapshot(){
  try{return JSON.parse(await readFile(path.join(root,'data/latest.json'),'utf8'))}catch(e){if(e.code==='ENOENT')return null;throw e}
}
export async function atomicWrite(file,data){
  const tmp=file+'.'+randomUUID()+'.tmp';await writeFile(tmp,data);await rename(tmp,file);
}
export async function build(snapshot=undefined){
 const [template,style,catalog,projects,feeds,icons,art,app,workerSource]=await Promise.all(['index.html','style.css','catalog.js','projects.js','feeds.js','icons.js','art.js','app.js','worker.js'].map(read));
 if(snapshot===undefined)snapshot=await readSnapshot();
 const injected='const backgroundSnapshot='+JSON.stringify(snapshot).replaceAll('<','\\u003c')+';';
 const script=[catalog,projects,feeds,icons,art,injected,app].join('\n').replace(/<\/script/gi,'<\\/script');
 const html=template.replace('/*STYLE*/',()=>style).replace('/*SCRIPT*/',()=>script);
 const worker=catalog+'\n'+projects+'\n'+feeds+'\nconst html='+JSON.stringify(html)+';\n'+workerSource;
 await mkdir(path.join(root,'dist/server'),{recursive:true});await mkdir(path.join(root,'dist/.openai'),{recursive:true});
 await atomicWrite(path.join(root,'index.html'),html);await atomicWrite(path.join(root,'dist/server/index.js'),worker);
 await atomicWrite(path.join(root,'dist/.openai/hosting.json'),await readFile(path.join(root,'.openai/hosting.json')));
}
if(process.argv[1]&&path.resolve(process.argv[1])===fileURLToPath(import.meta.url))await build();
