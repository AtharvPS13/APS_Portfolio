import { Walker,TILE,startClock } from './game/engine';
import { Input } from './game/input';
const canvas=document.querySelector<HTMLCanvasElement>('#world')!;
const ctx=canvas.getContext('2d')!;
const player=new Walker(6,5);
const input=new Input(canvas,()=>true,()=>{});
canvas.addEventListener('click',()=>canvas.focus());
startClock(()=>player.move(input.next(),(x,y)=>x>=0&&x<20&&y>=0&&y<11),alpha=>{
  ctx.fillStyle='#a3bc86';ctx.fillRect(0,0,canvas.width,canvas.height);
  const p=player.position(alpha,false);
  ctx.fillStyle='#234b49';ctx.fillRect(Math.round(p.x*TILE),Math.round(p.y*TILE),12,16);
},input.clear);
