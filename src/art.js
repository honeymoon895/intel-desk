// Layered ink landscape with deterministic ridge and pine textures.
function drawLandscape(){
 const canvas=document.querySelector('.art');if(!canvas)return;
 const box=canvas.getBoundingClientRect(),dpr=Math.min(devicePixelRatio||1,2);
 canvas.width=Math.max(1,Math.round(box.width*dpr));canvas.height=Math.max(1,Math.round(box.height*dpr));
 const g=canvas.getContext('2d');if(!g)return;
 g.scale(canvas.width/540,canvas.height/270);
 let seed=9182;const random=()=>((seed=(seed*1664525+1013904223)>>>0)/4294967296);
 const path=(points,fill,stroke,width=1)=>{
  g.beginPath();points.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));
  if(fill){g.closePath();g.fillStyle=fill;g.fill()}if(stroke){g.lineWidth=width;g.strokeStyle=stroke;g.stroke()}
 };
 const sun=g.createRadialGradient(365,58,2,365,58,35);sun.addColorStop(0,'#ce7660');sun.addColorStop(1,'#cf7962');
 g.fillStyle=sun;g.beginPath();g.arc(365,58,31,0,Math.PI*2);g.fill();
 function ridge(anchors,base,shade,jitter){
   const points=[];for(let i=1;i<anchors.length;i++){
    const [x,y]=anchors[i-1],[x2,y2]=anchors[i],steps=Math.ceil((x2-x)/3);
    for(let k=0;k<steps;k++){const f=k/steps;points.push([x+(x2-x)*f,y+(y2-y)*f+(random()-.5)*jitter])}
   }points.push(anchors.at(-1));
   path([...points,[550,280],[-20,280]],base);
   for(let i=1;i<points.length;i+=2){
    const [x,y]=points[i],length=5+random()*28;
    path([[x,y+1],[x-2-random()*3,y+length*.45],[x-7-random()*3,y+length]],null,shade,.55+random());
   }
 }
 ridge([[-15,181],[30,156],[62,168],[100,136],[132,152],[177,97],[192,104],[219,69],[242,102],[280,137],[329,105],[357,126],[418,74],[462,122],[502,106],[554,137]],'#b7c9bf','#809c8e70',4);
 ridge([[-15,216],[78,178],[112,182],[169,136],[207,160],[259,104],[281,124],[309,85],[319,89],[345,54],[357,64],[381,105],[421,145],[466,117],[510,145],[555,120]],'#839f93','#486e6070',5);
 ridge([[-15,244],[63,223],[125,195],[166,211],[199,175],[225,177],[259,150],[282,176],[302,167],[347,207],[382,165],[412,136],[428,144],[474,89],[497,103],[551,71]],'#54796c','#365b4f90',5);
 const mist=g.createLinearGradient(0,146,0,235);mist.addColorStop(0,'#e5eddf00');mist.addColorStop(.6,'#e0e8d79a');mist.addColorStop(1,'#d2e3d0a0');g.fillStyle=mist;g.fillRect(0,146,540,110);
 ridge([[-10,253],[43,249],[99,232],[154,248],[225,225],[275,206],[315,214],[378,182],[412,187],[456,158],[495,167],[550,135]],'#3f6458','#acc0a32b',3);
 function pine(x,y,h){
   path([[x,y],[x+1,y-h]],null,'#294b40',1.1);
   for(let k=1;k<=5;k++){const top=y-h+h*k*.13,span=h*(.05+k*.028);path([[x+.7,top-h*.13],[x+span,top+2],[x+2,top],[x-span,top+3]],'#315648')}
 }
 for(let i=0;i<85;i++){const x=320+random()*225;const y=224-(x-320)*.24+random()*15;pine(x,y,10+random()*21)}
 // A small two-tier waterside pavilion.
 path([[383,189],[385,173],[408,173],[410,188]],'#28473c');
 for(let k=0;k<3;k++)path([[387+7*k,186],[387+7*k,176]],null,'#b3bda3',2);
 path([[379,175],[391,170],[396,165],[400,170],[413,174],[412,176],[382,177]],'#253f37');
 path([[386,169],[393,165],[396,159],[400,165],[406,168]],'#29463b');
 for(const [x,y,s] of [[240,42,6],[257,36,4],[272,45,3]])path([[x-s,y-2],[x,y+1],[x+s,y-3]],null,'#506d61',1);
}
