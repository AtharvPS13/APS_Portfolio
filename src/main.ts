import { Walker,STEP_TICKS,startClock } from './game/engine';
import { Input } from './game/input';
import { View } from './game/view';
import { loadMap,picture } from './world/maps';
async function start() {
  const canvas=document.querySelector<HTMLCanvasElement>('#world')!;
  const [scene,actor,guide]=await Promise.all([loadMap('courtyard'),picture('draft/actors.png'),picture('draft/guide.png')]);
  const view=new View(canvas,actor,guide),player=new Walker(15,12);
  const input=new Input(canvas,()=>true,()=>{});
  canvas.addEventListener('pointerdown',()=>canvas.focus());
  startClock(()=>player.move(player.tick===STEP_TICKS?input.next():undefined,(x,y)=>x>=0&&y>=0&&x<scene.width&&y<scene.height&&!scene.collision[y*scene.width+x]),alpha=>view.paint(scene,player,alpha),input.clear);
}
void start();
