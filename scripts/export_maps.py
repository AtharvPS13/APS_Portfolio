"""Export the original scene paintings as deduplicated 16px Tiled tilesets."""
from pathlib import Path
import json
from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
ART = ROOT / "public/art"
MAPS = ROOT / "public/maps"

def event(name, kind, x, y, value=""):
    return dict(name=name, type=kind, x=x*16, y=y*16, width=16, height=16,
                rotation=0, visible=True,
                properties=[dict(name="action",type="string",value=value)])

def export(name, width, height, blocked, objects):
    image = Image.open(ART / (name + ".png")).convert("RGB")
    assert image.size == (width*16,height*16)
    indices, tiles, cells = {}, [], []
    for y in range(height):
        for x in range(width):
            tile=image.crop((x*16,y*16,x*16+16,y*16+16))
            key=tile.tobytes()
            if key not in indices:
                tiles.append(tile)
                indices[key]=len(tiles)
            cells.append(indices[key])
    atlas=Image.new("RGB",(16*16,((len(tiles)+15)//16)*16))
    for i,tile in enumerate(tiles): atlas.paste(tile,((i%16)*16,(i//16)*16))
    atlas.save(ART/(name+"-tiles.png"),optimize=True)
    tileset=dict(firstgid=1,name=name,tilewidth=16,tileheight=16,spacing=0,margin=0,
                 columns=16,tilecount=len(tiles),image="../art/"+name+"-tiles.png",
                 imagewidth=atlas.width,imageheight=atlas.height)
    layers=[]
    for title,data,visible in [('ground',cells,True),('collision',[int(blocked(x,y)) for y in range(height) for x in range(width)],False)]:
        layers.append(dict(id=len(layers)+1,type="tilelayer",name=title,data=data,width=width,
                           height=height,x=0,y=0,opacity=1,visible=visible))
    for i,obj in enumerate(objects,1): obj["id"]=i
    layers.append(dict(id=3,type="objectgroup",name="events",draworder="topdown",objects=objects,
                       x=0,y=0,opacity=1,visible=True))
    data=dict(type="map",orientation="orthogonal",renderorder="right-down",version="1.10",
              tiledversion="1.11.2",infinite=False,width=width,height=height,tilewidth=16,tileheight=16,
              nextlayerid=4,nextobjectid=len(objects)+1,tilesets=[tileset],layers=layers)
    MAPS.mkdir(exist_ok=True)
    (MAPS/(name+".tmj")).write_text(json.dumps(data,separators=(',',':')))

def courtyard_blocked(x,y):
    return (not (4<=x<=29 and 2<=y<=17) or
            (11<=x<=19 and 3<=y<=8 and (x,y)!=(15,8)) or
            (6<=x<=8 and 8<=y<=10) or (22<=x<=25 and 7<=y<=9) or
            (x,y) in {(16,12),(12,12),(7,11),(23,10),(24,12),(19,15)})

export("courtyard",32,20,courtyard_blocked,[
    event("arrival","spawn",15,12),event("lab-exit","spawn",15,9),
    event("Lab door","warp",15,8,"lab/entrance"),
    event("Network analyser","station",16,12,"prism"),
    event("Lab guide","npc",12,12,"guide"),event("Workbench","station",7,11,"skills"),
    event("Contest board","station",23,10,"contests"),event("Honours board","station",24,12,"honours"),
    event("Contact terminal","station",19,15,"contact")])
export("lab",20,14,lambda x,y:not (2<=x<=17 and 3<=y<=12) or (x,y) in {(6,5),(10,5),(14,5)},[
    event("entrance","spawn",10,11),event("Courtyard door","warp",10,12,"courtyard/lab-exit"),
    event("Network analyser","station",6,5,"prism"),event("Review terminal","station",10,5,"reviewpilot"),
    event("Practice console","station",14,5,"cf-recommender")])
