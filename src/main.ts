import { Directory } from './ui/directory';
import { Panels } from './ui/panels';
import { Walker,STEP_TICKS,startClock,vectors } from './game/engine';
import { Input } from './game/input';
import { View } from './game/view';
import { loadMap,picture } from './world/maps';
async function start() {
  const canvas=document.querySelector<HTMLCanvasElement>('#world')!;
  const [scene,actor,guide]=await Promise.all([loadMap('courtyard'),picture('draft/actors.png'),picture('draft/guide.png')]);
  const view=new View(canvas,actor,guide),player=new Walker(15,12);
  const panel=new Panels(()=>input.clear());
  const directory=new Directory(panel);
  function inspect() {
    if (panel.dialog.open || player.tick!==STEP_TICKS) return;
    const [dx,dy]=vectors[player.facing];
    const target=scene.events.find(e=>e.x===player.x+dx&&e.y===player.y+dy&&['npc','station'].includes(e.type));
    panel.say(target?.name??'Campus map',[target?.action==='guide'?'Welcome to the lab. The green analyser across the path tracks network latency.':target?.action==='prism'?'Prism measures round-trip latency from packet captures.':target?'This station is part of the campus directory.':'Stand beside an instrument and face it to inspect it.']);
  }
  const input:Input=new Input(canvas,()=>!panel.dialog.open,key=>key==='m'?directory.enter('menu'):inspect());
  document.querySelector('#menu')!.addEventListener('click',()=>directory.enter('menu'));
  document.querySelector('#inspect')!.addEventListener('click',inspect);
  canvas.addEventListener('pointerdown',()=>canvas.focus());
  startClock(()=>!panel.dialog.open&&player.move(player.tick===STEP_TICKS?input.next():undefined,(x,y)=>x>=0&&y>=0&&x<scene.width&&y<scene.height&&!scene.collision[y*scene.width+x]),alpha=>view.paint(scene,player,alpha),input.clear);
}
void start();
