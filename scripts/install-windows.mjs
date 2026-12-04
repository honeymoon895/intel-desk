import {spawnSync} from 'node:child_process';
import {mkdtemp, rm, writeFile} from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import {fileURLToPath} from 'node:url';
import {root} from './build.mjs';

const xml = text => text.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');

export function taskDefinition(node, directory, sid, now = Date.now()) {
  const day = new Date(now + 8 * 3600000).toISOString().slice(0,10);
  const script = path.win32.join(directory,'scripts','collect.mjs');
  return `<?xml version="1.0" encoding="UTF-16"?>
<Task version="1.2" xmlns="http://schemas.microsoft.com/windows/2004/02/mit/task">
  <RegistrationInfo><Description>情报阁每日情报采集</Description></RegistrationInfo>
  <Triggers>
    <CalendarTrigger>
      <Repetition><Interval>PT30M</Interval><Duration>PT17H</Duration></Repetition>
      <StartBoundary>${day}T07:00:00+08:00</StartBoundary>
      <ScheduleByDay><DaysInterval>1</DaysInterval></ScheduleByDay>
    </CalendarTrigger>
  </Triggers>
  <Principals><Principal id="Owner"><UserId>${xml(sid)}</UserId><LogonType>InteractiveToken</LogonType><RunLevel>LeastPrivilege</RunLevel></Principal></Principals>
  <Settings>
    <MultipleInstancesPolicy>IgnoreNew</MultipleInstancesPolicy>
    <DisallowStartIfOnBatteries>false</DisallowStartIfOnBatteries>
    <StopIfGoingOnBatteries>false</StopIfGoingOnBatteries>
    <StartWhenAvailable>true</StartWhenAvailable>
    <ExecutionTimeLimit>PT5M</ExecutionTimeLimit>
  </Settings>
  <Actions Context="Owner"><Exec>
    <Command>${xml(node)}</Command>
    <Arguments>"${xml(script)}" --scheduled</Arguments>
    <WorkingDirectory>${xml(directory)}</WorkingDirectory>
  </Exec></Actions>
</Task>`;
}

async function install(){
  if(process.platform!=='win32')throw Error('此入口仅用于 Windows。');
  const system32=path.join(process.env.SystemRoot,'System32');
  function run(exe,args){
    const r=spawnSync(path.join(system32,exe),args,{encoding:'utf8',windowsHide:true});
    if(r.error)throw r.error;
    if(r.status!==0)throw Error((r.stderr||r.stdout).trim() || exe+' 执行失败');
    return r.stdout;
  }
  const sid=run('whoami.exe',['/user','/fo','csv','/nh']).match(/S-1-(?:\d+-)+\d+/i)?.[0];
  if(!sid)throw Error('无法读取当前 Windows 用户的标识。');
  const name='QingBaoGe-Daily-'+sid;
  const tmp=await mkdtemp(path.join(os.tmpdir(),'qingbaoge-'));
  try{
    const file=path.join(tmp,'task.xml');
    await writeFile(file,'\uFEFF'+taskDefinition(process.execPath,root,sid),'utf16le');
    run('schtasks.exe',['/Create','/TN',name,'/XML',file,'/F']);
    run('schtasks.exe',['/Query','/TN',name]);
    console.log('已注册每日采集。任务计划程序中的名称为 '+name);
    run('schtasks.exe',['/Run','/TN',name]);
    console.log('已请求首次检查。北京时间 07:00 起采集，结果见面板「采集详情」。');
  }finally{await rm(tmp,{recursive:true,force:true})}
}

if(process.argv[1] && path.resolve(process.argv[1])===fileURLToPath(import.meta.url)){
  try{await install()}catch(e){console.error(e.message);process.exitCode=1}
}
