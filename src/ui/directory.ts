import {Panels} from './panels';
import content from '../content/portfolio.json';
import {asset} from '../world/maps';

export class Directory {
  private path:string[]=[];
  constructor(private panel:Panels) {
    panel.body.addEventListener('click',e=>{
      const el=(e.target as HTMLElement).closest<HTMLElement>('[data-screen],[data-pin],[data-back]');
      if(!el)return;
      e.preventDefault();
      if(el.dataset.screen)this.open(el.dataset.screen);
      else if(el.dataset.pin!==undefined)this.pin(Number(el.dataset.pin));
      else this.back();
    });
  }
  enter(id:string){this.path=[];this.open(id);}
  back(){
    const old=this.path.pop();
    const parent=this.path.at(-1);
    if(!parent){this.panel.close();return;}
    this.render(parent);
    this.panel.body.querySelector<HTMLElement>(`[data-screen="${old}"]`)?.focus();
  }
  open(id:string){this.path.push(id);this.render(id);}
  private render(id:string){
    const template=document.querySelector<HTMLTemplateElement>('#entry-'+id);
    if(!template)throw Error('Unknown portfolio entry: '+id);
    this.panel.show(template.dataset.title!);
    this.panel.body.append(template.content.cloneNode(true));
    if(id==='contests')this.pin(0);
    if(this.path.length>1){
      const back=document.createElement('button');back.textContent='Back';back.dataset.back='';back.className='back';
      this.panel.body.append(back);
    }
    this.panel.title.tabIndex=-1;this.panel.title.focus();
  }
  private pin(n:number){
    const preview=this.panel.body.querySelector<HTMLElement>('#pin-preview')!;
    const img=new Image(36,36);img.src=asset('art/badge'+n+'.png');img.alt='';
    const record=content.rankings[n];
    preview.replaceChildren(img,document.createTextNode(record.name+' · '+record.rank));
    this.panel.body.querySelectorAll<HTMLElement>('[data-pin]').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===n)));
  }
}
