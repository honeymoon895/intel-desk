import path from 'node:path';
import os from 'node:os';
import {mkdir,readFile,writeFile,rename} from 'node:fs/promises';
import {spawnSync} from 'node:child_process';
import {root} from './build.mjs';
const label='local.qingbaoge.daily-intel',domain='gui/'+process.getuid();
const escape=x=>x.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
const dest=path.join(os.homedir(),'Library/LaunchAgents',label+'.plist');
const args=[process.execPath,path.join(root,'scripts/collect.mjs'),'--scheduled'];
const xml='<?xml version="1.0" encoding="UTF-8"?><plist version="1.0"><dict><key>Label</key><string>'+label+'</string><key>ProgramArguments</key><array>'+args.map(x=>'<string>'+escape(x)+'</string>').join('')+'</array><key>RunAtLoad</key><true/><key>StartCalendarInterval</key><dict><key>Minute</key><integer>0</integer></dict><key>StartInterval</key><integer>1800</integer><key>ProcessType</key><string>Background</string></dict></plist>';
const ctl=(...args)=>spawnSync('/bin/launchctl',args,{encoding:'utf8'});
try{
 await mkdir(path.dirname(dest),{recursive:true});
 let old;try{old=await readFile(dest,'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
 if(old!==xml){await writeFile(dest+'.tmp',xml,{mode:0o600});await rename(dest+'.tmp',dest)}
 const loaded=ctl('print',domain+'/'+label).status===0;
 if(loaded&&old!==xml){const stop=ctl('bootout',domain+'/'+label);if(stop.status)throw Error(stop.stderr)}
 if(!loaded||old!==xml){const r=ctl('bootstrap',domain,dest);if(r.status)throw Error(r.stderr)}
 if(ctl('print',domain+'/'+label).status)throw Error('未能验证 launchd 任务');
 console.log('每日采集已启用。北京时间 07:00 起更新，离线或休眠后会补采。');
}catch(e){console.error('每日采集尚未启用。'+e.message);process.exitCode=1}
