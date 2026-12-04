"""Draw the original Computing Lab maps and sprites on their native pixel grids.
Run with Python 3 and Pillow: python art/draw.py
"""
from pathlib import Path
from random import Random
from PIL import Image, ImageDraw, ImageFilter

DEST = Path(__file__).resolve().parents[1] / "public" / "art"
DEST.mkdir(parents=True, exist_ok=True)
INK = "#34453e"
DARK = "#36404a"
CREAM = "#fff0ce"
TEAL = "#368787"
TILE = 16


def rect(d, box, fill):
    d.rectangle(box, fill=fill)


def line(d, xy, fill, width=1):
    d.line(xy, fill=fill, width=width)


def poly(d, xy, fill):
    d.polygon(xy, fill=fill)


def dots(d, points, fill):
    d.point(points, fill=fill)


# Compact original architectural lettering; used only on signs physically in the maps.
ALPHABET = {
    "A": ("010", "101", "111", "101", "101"), "B": ("110","101","110","101","110"),
    "C": ("111","100","100","100","111"), "D": ("110","101","101","101","110"),
    "E": ("111","100","110","100","111"), "F": ("111","100","110","100","100"),
    "H": ("101","101","111","101","101"), "I": ("111","010","010","010","111"),
    "K": ("101","101","110","101","101"), "L": ("100","100","100","100","111"),
    "M": ("101","111","111","101","101"), "N": ("101","111","111","111","101"),
    "O": ("010","101","101","101","010"), "P": ("110","101","110","100","100"),
    "R": ("110","101","110","101","101"), "S": ("111","100","111","001","111"),
    "T": ("111","010","010","010","010"), "U": ("101","101","101","101","111"),
    "W": ("101","101","111","111","101"), "Y": ("101","101","010","010","010"),
    " ": ("000",)*5,
}


def letters(d, x, y, text, color):
    for char in text:
        for dy, row in enumerate(ALPHABET[char]):
            for dx, value in enumerate(row):
                if value == "1":
                    dots(d, [(x + dx, y + dy)], color)
        x += 4


def pane(d, x, y, w=14, h=15):
    rect(d,(x-1,y-1,x+w,y+h+2),"#a68f72")
    rect(d,(x,y,x+w-1,y+h),DARK)
    rect(d,(x+1,y+1,x+w-2,y+h-2),"#568598")
    poly(d,[(x+2,y+2),(x+w-3,y+2),(x+3,y+h-4),(x+2,y+h-4)],"#8ac1c4")
    line(d,[(x+2,y+2),(x+w-3,y+2)],"#b4dbca")
    line(d,[(x+w//2,y+1),(x+w//2,y+h-2)],"#456875")
    line(d,[(x+1,y+h//2),(x+w-2,y+h//2)],"#436776")
    rect(d,(x-2,y+h,x+w+1,y+h+1),"#ebd2a4")


def tree(seed, pine=False):
    """Densely layered crown with hand-stepped silhouette and stippled leaf clusters."""
    rng = Random(seed)
    s = Image.new("RGBA",(29,38))
    d = ImageDraw.Draw(s)
    d.ellipse((2,30,28,37), fill="#608759")
    d.ellipse((5,29,24,34), fill="#386553")
    rect(d,(12,23,17,34),"#584c40")
    rect(d,(12,28,14,34),"#94714a")
    line(d,[(12,33),(10,35),(16,35)],"#68563f")
    if pine:
        shape=[(12,0),(16,0),(16,2),(18,2),(18,5),(21,8),(20,9),(22,12),(23,15),(21,16),(24,19),(25,22),(23,23),(26,25),(27,28),(24,28),(24,30),(19,30),(18,32),(11,32),(10,30),(5,30),(5,28),(2,28),(3,24),(5,22),(4,20),(6,17),(7,15),(6,13),(9,9),(8,8),(11,5)]
    else:
        shape=[(11,1),(18,1),(18,2),(21,2),(21,4),(23,4),(23,7),(25,7),(25,10),(27,11),(27,16),(28,17),(28,24),(25,25),(25,28),(21,28),(20,30),(16,30),(15,32),(11,31),(9,30),(5,30),(5,28),(2,27),(2,24),(0,23),(0,16),(2,14),(2,10),(4,9),(4,6),(6,5),(8,4),(8,2),(11,2)]
    mask=Image.new("L",s.size)
    ImageDraw.Draw(mask).polygon(shape,fill=255)
    leaves=Image.new("RGB",s.size,"#326d54")
    f=ImageDraw.Draw(leaves)
    if pine:
        for y,half in [(23,12),(17,10),(12,8),(7,5)]:
            poly(f,[(14,y-half),(14+half,y+4),(17,y+3),(17,y+6),(10,y+4),(7,y+4),(2,y+2)],"#377950")
            poly(f,[(13,y-half),(14,y-3),(11,y),(13,y),(11,y+2),(8,y+1),(7,y+3),(4,y+2)],"#65a558")
            line(f,[(9,y-3),(11,y-5),(12,y-5)],"#91bf65")
    else:
        for x,y,w,h in [(14,19,16,10),(3,19,12,9),(10,15,14,9),(18,12,12,9),(1,12,13,10),(10,9,13,10),(4,5,12,10),(13,2,11,11),(7,0,11,9)]:
            f.ellipse((x-1,y,x+w,y+h),fill="#367c54")
            f.ellipse((x-1,y-2,x+w-1,y+h-3),fill="#509356")
            poly(f,[(x,y+2),(x+2,y+1),(x+3,y-1),(x+7,y-1),(x+6,y+1),(x+3,y+2),(x+2,y+4),(x,y+4)],"#75ad59")
        for x,y in [(5,9),(11,3),(3,16),(11,12),(15,6),(10,22)]:
            line(f,[(x,y+1),(x+1,y),(x+3,y)],"#99c66b")
    for _ in range(17):
        x,y=rng.randrange(26),rng.randrange(28)
        line(f,[(x,y),(x+1,y)],rng.choice(["#458857","#598f55","#649c55"]))
    s.paste(leaves,(0,0),mask)
    d.line(shape+[shape[0]],fill="#355f4a")
    return s


def river(image, rng):
    d=ImageDraw.Draw(image)
    edge=[]
    # Native two-pixel steps form a gentle bank, avoiding long perfectly vertical runs.
    bank=[(0,47),(16,49),(39,56),(57,59),(79,55),(96,50),(111,50),(130,53),
          (154,57),(180,60),(198,60),(217,54),(238,52),(258,46),(274,48),
          (298,57),(320,56)]
    segment=0
    for y in range(image.height):
        while segment+1<len(bank)-1 and y>bank[segment+1][0]:
            segment+=1
        ya,xa=bank[segment];yb,xb=bank[segment+1]
        x=2*round((xa+(xb-xa)*(y-ya)/(yb-ya))/2)
        edge.append(x)
        line(d,[(0,y),(x+3,y)],"#668e57")
        line(d,[(0,y),(x+1,y)],"#bdd27c")
        line(d,[(0,y),(x-1,y)],"#ac8757")
        line(d,[(0,y),(x-2,y)],"#786f55")
        line(d,[(0,y),(x-4,y)],"#b1d8bb")
        line(d,[(0,y),(x-5,y)],"#72c4c8")
        line(d,[(0,y),(x-8,y)],"#439bbb")
        line(d,[(0,y),(x-12,y)],"#4089b5")
    for _ in range(195):
        y=rng.randrange(320);x=rng.randrange(0,edge[y]-11)
        w=rng.choice([2,3,4,5,7])
        c=rng.choice(["#55a4c4","#56acca","#377fa8","#69b8cd"])
        line(d,[(x,y),(min(x+w,edge[y]-6),y)],c)
        if rng.random()<.2:line(d,[(x+1,y-1),(x+2,y-1)],"#7bc6d2")
    for y in (34,92,150,222,289):
        x=edge[y]-2
        for ox,oy in [(3,1),(5,-1),(6,1),(9,0)]:
            line(d,[(x+ox,y+oy),(x+ox-1,y+oy-4)],"#527b4e")
    for x,y in [(17,22),(28,128),(16,256),(36,285)]:
        d.ellipse((x,y,x+7,y+3),fill="#589d79")
        line(d,[(x+1,y),(x+5,y)],"#8ac386")
        dots(d,[(x+3,y+2)],"#4b99b0")

    # Two moored field sensors and a low bank of stones give the river a scale reference.
    for cx,cy in [(21,90),(33,241)]:
        d.ellipse((cx-4,cy+2,cx+6,cy+4), fill="#64a8bc")
        d.ellipse((cx-3,cy,cx+5,cy+3), fill="#3d6976")
        rect(d,(cx-2,cy-1,cx+4,cy+1),"#cf8564")
        rect(d,(cx,cy-4,cx+2,cy-1),"#e5c498")
        dots(d,[(cx+1,cy-5)],"#69787b")
    for cx,cy in [(45,40),(51,58),(48,64),(45,144),(40,252),(45,300)]:
        poly(d,[(cx-4,cy+1),(cx-3,cy-2),(cx,cy-4),(cx+3,cy-3),(cx+5,cy+1),(cx+3,cy+3),(cx-2,cy+3)],"#637a7c")
        poly(d,[(cx-3,cy),(cx-2,cy-2),(cx,cy-3),(cx+2,cy-2),(cx+2,cy),(cx,cy+1)],"#a4b5aa")
        line(d,[(cx-3,cy+4),(cx+3,cy+4)],"#7ebec5")


def grounds(image, rng):
    d=ImageDraw.Draw(image)
    # Neighbouring green tones form large readable fields under smaller grass marks.
    for _ in range(90):
        x,y=rng.randrange(58,512),rng.randrange(320)
        w,h=rng.randrange(7,28),rng.randrange(3,11)
        c=rng.choice(["#a3c67c","#a5c780","#abc981"])
        poly(d,[(x,y+2),(x+4,y+2),(x+5,y),(x+w,y),(x+w,y+2),(x+w+3,y+3),(x+w+3,y+h),(x+4,y+h),(x+4,y+h-1),(x,y+h-1)],c)
    for _ in range(2700):
        x,y=rng.randrange(59,512),rng.randrange(320)
        c=rng.choice(["#97b974","#b5d388","#a1c27b"])
        dots(d,[(x,y),(x+1,y)],c)
        if rng.random()<.09:
            line(d,[(x-1,y-2),(x,y)],"#83ae68")
            dots(d,[(x+2,y-2),(x+2,y-1)],"#82ac68")
    paths=Image.new("L",image.size)
    brush=ImageDraw.Draw(paths)
    def path(points,width):
        brush.line(points, fill=255,width=width)
        rr=width//2
        for x,y in points:
            brush.ellipse((x-rr,y-rr,x+rr,y+rr),fill=255)
    path([(69,198),(428,198)],30)
    path([(248,142),(248,305)],27)
    path([(120,175),(120,198)],19)
    path([(374,160),(374,198)],22)
    path([(312,198),(312,251)],17)
    path([(396,198),(396,206)],15)
    image.paste("#86a468",(0,0),paths.filter(ImageFilter.MaxFilter(7)))
    image.paste("#c5bc83",(0,0),paths.filter(ImageFilter.MaxFilter(3)))
    image.paste("#e3cc97",(0,0),paths)
    d=ImageDraw.Draw(image)
    for _ in range(1850):
        x,y=rng.randrange(512),rng.randrange(320)
        if paths.getpixel((x,y)):
            line(d,[(x,y),(x+rng.choice((0,1,1,2)),y)],rng.choice(["#d3bd8a","#edd8a2","#d9c292"]))
    # Short slabs at the four busier approaches, broken seams for depth.
    for x,y in [(237,162),(250,168),(238,244),(255,259),(337,194),(330,200),(144,198),(151,193),(309,232)]:
        line(d,[(x-1,y),(x+5,y)],"#c7af81")
        line(d,[(x,y-1),(x+6,y-1)],"#f0dda8")


def wildflowers(d,rng,cx,cy,shade):
    for _ in range(11):
        x,y=cx+rng.randrange(-10,11),cy+rng.randrange(-3,5)
        dots(d,[(x,y),(x,y+1),(x-1,y+1)],"#678d58")
        if rng.random()<.65:
            dots(d,[(x-1,y-1),(x+1,y-1),(x,y-2)],shade)
            dots(d,[(x,y-1)],"#e9c772")


def rail(d,x,y,length):
    rect(d,(x,y+1,x+length,y+2),"#797a5a")
    rect(d,(x,y-1,x+length,y),"#cfb786")
    rect(d,(x,y+3,x+length,y+4),"#ac9368")
    for bx in range(x,x+length+1,12):
        rect(d,(bx,y-3,bx+2,y+6),"#876e56")
        rect(d,(bx,y-3,bx+1,y+4),"#d8c393")
        dots(d,[(bx,y-4),(bx+1,y-4)],"#f1d9a6")


def main_lab(d):
    # Foundation, stucco, upper edge shadows, and masonry courses.
    rect(d,(182,134,316,144),"#809765")
    rect(d,(179,90,315,141),"#63584f")
    rect(d,(181,93,312,137),"#d5bc93")
    rect(d,(182,99,307,135),"#f0d6aa")
    rect(d,(307,99,312,136),"#c5a586")
    rect(d,(181,133,313,137),"#ae9881")
    rect(d,(181,134,313,134),"#d4bd9b")
    rect(d,(181,138,314,140),"#8e8273")
    for x in range(183,313,11):
        line(d,[(x,135),(x,137)],"#8a8272")
    for x,y in [(184,108),(206,129),(214,104),(217,121),(270,111),(289,126),(302,104),(227,131),(185,131)]:
        rect(d,(x,y,x+4,y+1),"#d9b996")
    # A dominant pitched tile roof. Long courses alternate and catch sun along each tile.
    roof=[(176,85),(180,82),(180,77),(184,74),(184,70),(188,66),(188,62),(192,59),(192,55),(198,50),(297,50),(300,53),(300,57),(304,61),(304,65),(308,69),(308,73),(312,77),(312,81),(317,86),(317,94),(176,94)]
    poly(d,roof,"#704e50")
    for row in range(6):
        y=55+row*6
        left=196-row*3
        right=299+row*3
        rect(d,(left,y,right,y+5),["#c4624e","#d16a52","#d97555","#dc7857","#d36b52","#c4604e"][row])
        line(d,[(left,y+5),(right,y+5)],"#b25849")
        line(d,[(left+1,y),(right-1,y)],"#e98c60")
        for xx in range(left+((row%2)*6)-6,right,12):
            if xx>left+1:
                line(d,[(xx,y+1),(xx-1,y+4)],"#ad564a")
                line(d,[(xx+1,y+1),(xx,y+3)],"#eb9469")
    rect(d,(195,50,298,54),"#974f46")
    rect(d,(197,50,296,51),"#f3a877")
    line(d,[(199,49),(294,49)],"#a66750")
    for xx in range(204,294,10):line(d,[(xx,51),(xx,53)],"#c06c51")
    rect(d,(176,89,317,92),"#a45146")
    rect(d,(176,92,317,94),"#6e5049")
    rect(d,(178,95,315,96),"#997966")
    rect(d,(181,97,311,98),"#c2a786")
    rect(d,(181,99,312,100),"#e4c79f")
    # Chimney with a light cap and flue; blue skylights separate the roof from common red-roof motifs.
    rect(d,(283,48,292,62),"#72574f")
    rect(d,(284,49,289,60),"#aa735a")
    rect(d,(282,48,292,50),"#76635a")
    line(d,[(283,48),(290,48)],"#d5ac83")
    for x in [209,266]:
        poly(d,[(x+3,64),(x+16,64),(x+15,74),(x,74)],"#91574c")
        poly(d,[(x+3,63),(x+16,63),(x+14,72),(x+1,72)],"#656a68")
        poly(d,[(x+4,64),(x+14,64),(x+12,70),(x+3,70)],"#729aa3")
        line(d,[(x+5,64),(x+13,64)],"#cbd3bd")
        line(d,[(x+9,64),(x+7,70)],"#a9c6bc")
    for x in [189,209,273,293]:pane(d,x,106,12,16)
    for x in [183,229,264,309]:
        rect(d,(x,100,x+1,131),"#d0b18c")
        line(d,[(x,101),(x,130)],"#f7e0b4")
    # Centered sign, recessed double doors, then the tiled threshold at (15,8).
    rect(d,(230,101,263,112),"#8f7564")
    rect(d,(230,100,263,110),"#547877")
    rect(d,(231,101,262,109),"#395e60")
    letters(d,241,103,"LAB","#f3dfad")
    rect(d,(236,111,258,138),"#967f67")
    rect(d,(238,111,256,136),"#354e54")
    rect(d,(240,113,245,134),"#578180")
    rect(d,(248,113,253,134),"#4e7577")
    line(d,[(241,115),(244,115)],"#7ea8a1")
    line(d,[(249,115),(252,115)],"#7ea8a1")
    dots(d,[(245,124),(248,124)],"#ecd8a5")
    rect(d,(234,136,260,138),"#c8b79a")
    rect(d,(232,139,262,141),"#a99981")
    rect(d,(231,142,263,143),"#ccbb9a")
    for x in (231,260):
        rect(d,(x,116,x+2,119), "#80634e")
        rect(d,(x,116,x+1,117), "#ffe5a0")

    # A small campus telemetry receiver with a southwest-facing dish and mounting feet.
    rect(d,(243,64,248,66),"#92594d")
    line(d,[(245,63),(245,59),(248,55)],"#637779",2)
    poly(d,[(235,52),(236,52),(241,54),(250,60),(248,61),(244,62),(240,60),(237,57)],"#7c9293")
    poly(d,[(235,51),(237,51),(246,56),(251,59),(248,59),(240,55)],"#c7d4c3")
    line(d,[(237,52),(249,59)],"#e5e3c7")
    line(d,[(243,54),(245,51),(246,50)],"#626e72")
    dots(d,[(246,49)],"#e5c488")


def flowerbed(d,rng,x,y,width,clusters,blossom):
    # Low wildflower patches can be walked across. Broken sod edges, not furniture.
    shape=[(x,y+2),(x+3,y+2),(x+4,y),(x+width-6,y),(x+width-5,y+1),
           (x+width-2,y+1),(x+width,y+3),(x+width-1,y+6),(x+width-5,y+6),
           (x+width-6,y+7),(x+5,y+7),(x+4,y+6),(x+1,y+6)]
    poly(d,shape,"#92b36d")
    for _ in range(clusters):
        xx=x+rng.randint(4,width-4); yy=y+rng.randint(2,6)
        for dx,dy in [(-2,0),(0,-2),(1,0)]:
            line(d,[(xx+dx,yy+dy),(xx+dx+1,yy+dy+2)],rng.choice(["#6f9b60","#7aa062","#8aab66"]))
        if rng.random()<.82:
            dots(d,[(xx-1,yy-2),(xx+1,yy-2),(xx,yy-3)],blossom)
            dots(d,[(xx,yy-2)],"#f1c576")


def frontage(d,rng):
    beds=[(82,61,39,17,"#f1c7a3"),(114,74,26,11,"#d69a84"),
          (328,61,32,12,"#f4c586"),(353,69,51,16,"#e2b9b0"),
          (180,147,43,17,"#e7a799"),(273,147,44,15,"#f3cf9a"),
          (81,239,41,13,"#f0d79c"),(109,250,35,12,"#eba999"),
          (365,251,32,12,"#e5b6ad"),(390,237,48,14,"#f0d29b")]
    for args in beds:flowerbed(d,rng,*args)
    # Inset stone mosaics lead from the footpaths to walkable meadow plots.
    for cx,cy in [(79,230),(87,232),(146,225),(153,222),(431,221),(436,227),
                  (91,95),(96,91),(428,80),(431,86),(169,116),(328,130)]:
        poly(d,[(cx-3,cy),(cx-1,cy-2),(cx+3,cy-2),(cx+4,cy),(cx+2,cy+2),(cx-2,cy+2)],"#9ba981")
        line(d,[(cx-1,cy-2),(cx+2,cy-2)],"#cad0a5")


def hedge(d,x,y,length):
    rect(d,(x,y+6,x+length,y+9),"#759363")
    for bx in range(x,x+length,6):
        poly(d,[(bx,y+2),(bx+1,y),(bx+4,y),(bx+6,y+2),(bx+6,y+6),(bx+5,y+8),(bx+1,y+8),(bx-1,y+6)],"#50805a")
        poly(d,[(bx,y+2),(bx+1,y),(bx+4,y),(bx+5,y+2),(bx+4,y+4),(bx+2,y+5),(bx,y+4)],"#7fa263")
        line(d,[(bx+1,y+1),(bx+3,y)],"#a2b776")


def work_canopy(d):
    # West maker's stall: small turquoise hipped canopy, copper piping, pinboard behind the counter.
    rect(d,(99,161,143,174),"#87985e")
    rect(d,(101,147,139,171),"#85745c")
    rect(d,(103,146,137,169),"#e0c58f")
    for x in [99,138]:
        rect(d,(x,144,x+3,173),"#736958")
        line(d,[(x,147),(x,170)],"#c8ab78")
    rect(d,(105,150,133,163),"#6f836f")
    rect(d,(106,151,132,162),"#446a68")
    line(d,[(109,157),(115,157),(117,154),(118,160),(121,155),(124,155)],"#a9d799")
    dots(d,[(127,154),(129,154),(128,157)],"#76ada2")
    rect(d,(100,164,141,166),"#e4ca94")
    rect(d,(100,167,141,170),"#927a60")
    poly(d,[(96,143),(99,139),(101,137),(103,131),(107,128),(134,128),(139,134),(143,142),(143,148),(96,148)],"#3e6264")
    poly(d,[(97,143),(106,130),(134,130),(141,143)],"#5c9e96")
    for x in [104,113,122,131]:
        line(d,[(x+2,131),(x-2,142)],"#96c3a5")
    rect(d,(96,143,143,145),"#acf0bb")
    for x in range(98,141,8):
        rect(d,(x,146,x+3,148),"#82aba0")
    line(d,[(108,128),(133,128)],"#b6cfaa")


def contest_canopy(d):
    # Contest pavilion: an open trophy stand with an indigo roof and matching gold fascia.
    rect(d,(354,153,415,160),"#839168")
    for x in [355,410]:
        rect(d,(x,133,x+4,157),"#636555")
        rect(d,(x,134,x+1,156),"#bfac7f")
    rect(d,(360,134,409,154),"#866c63")
    rect(d,(360,134,408,152),"#c79b79")
    rect(d,(362,135,405,149),"#536b72")
    rect(d,(364,136,403,147),"#354f60")
    for x,y in [(368,140),(376,140),(383,139),(390,140),(398,140)]:
        poly(d,[(x,y-2),(x+2,y),(x+2,y+2),(x,y+3),(x-2,y+2),(x-2,y)],"#d6b176")
        dots(d,[(x-1,y),(x,y-1)],"#f4d993")
    rect(d,(355,152,412,155),"#d8ba8c")
    rect(d,(355,155,412,157),"#a38768")
    poly(d,[(353,128),(360,125),(360,122),(366,118),(372,114),(397,114),(404,118),(408,122),(413,126),(415,127),(415,135),(352,135),(352,129)],"#495564")
    poly(d,[(355,128),(366,121),(373,115),(396,115),(410,127)],"#718ca0")
    poly(d,[(385,116),(397,116),(410,127),(391,127)],"#587686")
    for j in range(3):
        y=119+j*3
        lx=369-j*5;rx=400+j*4
        line(d,[(lx,y),(rx,y)],"#91a7ad")
        line(d,[(lx+1,y+1),(rx+1,y+1)],"#637c8c")
    rect(d,(352,129,415,131),"#637987")
    rect(d,(352,132,415,133),"#e3c889")
    rect(d,(352,134,415,135),"#687065")
    for x in [359,408]:
        poly(d,[(x,137),(x+4,137),(x+4,146),(x+2,144),(x,146)],"#c96555")
        line(d,[(x,137),(x+4,137)],"#efd2a0")


def instrument(d,cx,by,kind):
    """An inspectable prop ends at the bottom of its collision tile."""
    if kind == "analyser":
        rect(d,(cx-8,by-3,cx+8,by),"#9fa77d")
        rect(d,(cx-6,by-15,cx+5,by-3),"#374851")
        rect(d,(cx-5,by-15,cx+4,by-6),"#a3b7a1")
        rect(d,(cx-4,by-14,cx+3,by-8),"#355665")
        line(d,[(cx-3,by-10),(cx-2,by-10),(cx-1,by-12),(cx,by-9),(cx+2,by-11)],"#8ad4aa")
        rect(d,(cx-7,by-6,cx+6,by-4),"#73857b")
        rect(d,(cx-7,by-3,cx+6,by-2),"#4a5959")
        dots(d,[(cx+3,by-5),(cx+4,by-5)],"#f9ba76")
    elif kind == "bench":
        rect(d,(cx-7,by-7,cx+7,by-3),"#7c715c")
        for x in (cx-6,cx+4):rect(d,(x,by-4,x+2,by-1),"#806d59")
        rect(d,(cx-8,by-9,cx+7,by-6),"#a88661")
        rect(d,(cx-8,by-10,cx+7,by-9),"#d4b985")
        line(d,[(cx-5,by-11),(cx-3,by-13),(cx-1,by-13)],"#69797a")
        rect(d,(cx+2,by-14,cx+5,by-11),"#698e87")
        line(d,[(cx+2,by-14),(cx+4,by-14)],"#c6d0af")
    elif kind == "contest":
        rect(d,(cx-6,by-3,cx+7,by),"#a5a477")
        rect(d,(cx-4,by-5,cx-3,by-1),"#735f4c")
        rect(d,(cx+3,by-5,cx+4,by-1),"#735f4c")
        rect(d,(cx-7,by-14,cx+7,by-5),"#695f53")
        rect(d,(cx-6,by-13,cx+6,by-6),"#ddbc83")
        rect(d,(cx-5,by-12,cx-2,by-8),"#fbe0ab")
        line(d,[(cx,by-11),(cx+4,by-11)],"#8d785d")
        line(d,[(cx,by-9),(cx+2,by-9)],"#ac8b67")
    elif kind == "pins":
        rect(d,(cx-7,by-4,cx+7,by-2),"#93896f")
        rect(d,(cx-7,by-10,cx+6,by-4),"#69636a")
        rect(d,(cx-6,by-12,cx+5,by-7),"#b9ac8f")
        rect(d,(cx-5,by-11,cx+4,by-8),"#526c77")
        dots(d,[(cx-4,by-10),(cx-3,by-9),(cx-1,by-10),(cx,by-9),(cx+2,by-10),(cx+3,by-9)],"#ecd18a")
        rect(d,(cx-4,by-4,cx+4,by-3),"#a18c72")
    else: # Field mail terminal
        rect(d,(cx-5,by-3,cx+7,by),"#a0a377")
        rect(d,(cx-4,by-8,cx+3,by-1),"#56716c")
        rect(d,(cx-6,by-15,cx+5,by-6),"#4c6666")
        rect(d,(cx-5,by-16,cx+4,by-15),"#a4c3ae")
        rect(d,(cx-5,by-14,cx+4,by-7),"#649d92")
        rect(d,(cx-3,by-13,cx+2,by-10),"#e2d8b4")
        line(d,[(cx-3,by-13),(cx,by-11),(cx+2,by-13)],"#a49f89")
        dots(d,[(cx+3,by-8)],"#ffd48b")


def draw_courtyard():
    img=Image.new("RGB",(512,320),"#a8c981")
    r=Random(901)
    grounds(img,r)
    river(img,r)
    d=ImageDraw.Draw(img)
    # Deliberately arranged meadow plants; footpaths are broad and unobstructed.
    for x,y,c in [(83,78,"#f3d6a5"),(105,97,"#f9d4a2"),(147,80,"#df9b76"),(82,233,"#f1dc9b"),(100,248,"#e8a18a"),
                  (145,226,"#e6d099"),(169,261,"#e89f81"),(190,161,"#f7dea6"),(335,165,"#e3a48b"),(428,89,"#e8ba91"),
                  (443,154,"#e6a698"),(445,250,"#e9bd83"),(369,253,"#ebd39a"),(293,269,"#f1dba0")]:
        wildflowers(d,r,x,y,c)
    # Shallow stone/wildflower lawns above the building and at the edge of the grounds.
    rail(d,73,32,92)
    rail(d,321,32,140)
    rail(d,448,281,26)
    for x,y in [(75,32),(98,33),(149,34),(327,34),(411,33),(451,34)]:
        wildflowers(d,r,x,y,"#edcd94")
    # Three wooded edges, with overlapping hand-shaped broadleaf trees and cypress.
    for y in (-25,-16,-7):
        for x in range(56,512,23):
            sp=tree(r.randrange(100000), r.random()<.30)
            img.paste(sp,(x+r.randint(-3,2),y+r.randint(-4,1)),sp)
    for y in range(10,320,19):
        for x in (482,502):
            sp=tree(r.randrange(100000), r.random()<.55)
            img.paste(sp,(x+r.randint(-2,2),y+r.randint(-2,2)),sp)
    for x in range(57,511,23):
        if 225<x<265:continue
        sp=tree(r.randrange(100000),r.random()<.30)
        img.paste(sp,(x+r.randint(-2,1),286+r.randint(0,9)),sp)
    for x in range(57,511,20):
        if 226<x<261:continue
        sp=tree(r.randrange(100000),r.random()<.40)
        img.paste(sp,(x+r.randint(-2,1),303+r.randint(-2,4)),sp)
    d=ImageDraw.Draw(img)
    # Boundary gate at the southern end of the path.
    for x in (222,266):
        rect(d,(x,290,x+5,300),"#8e8c72")
        rect(d,(x,289,x+5,291),"#e3ca98")
        rect(d,(x+1,292,x+2,297),"#c3af85")
    # Low hedges at the woodland boundary and flower ribbons at the lab frontage.
    hedge(d,68,22,61)
    hedge(d,149,22,37)
    hedge(d,346,23,65)
    hedge(d,421,23,48)
    frontage(d,r)
    main_lab(d)
    work_canopy(d)
    contest_canopy(d)
    for tx,ty,name in [(16,12,"analyser"),(7,11,"bench"),(23,10,"contest"),(24,12,"pins"),(19,15,"mail")]:
        instrument(d,tx*TILE+8,ty*TILE+14,name)
    return img


def interior_console(d, x, y, monitor):
    """Bench footprint is a single tile; instruments lean up over its rear edge."""
    rect(d,(x-7,y+4,x+8,y+7),"#9c9a83")
    rect(d,(x-7,y+1,x+6,y+5),"#8e7663")
    rect(d,(x-8,y-2,x+7,y+1),"#d8b988")
    line(d,[(x-7,y-2),(x+6,y-2)],"#f3d6a4")
    rect(d,(x-6,y-14,x+5,y-3),"#47565c")
    rect(d,(x-5,y-13,x+4,y-5),"#6c7d78")
    rect(d,(x-4,y-12,x+3,y-6),"#315763")
    if monitor == 0:
        line(d,[(x-4,y-9),(x-2,y-9),(x-1,y-11),(x,y-7),(x+1,y-9),(x+3,y-9)],"#93d7a8")
    elif monitor == 1:
        line(d,[(x-2,y-11),(x-2,y-7)],"#9ad6b1")
        line(d,[(x+1,y-11),(x+1,y-9),(x-2,y-8)],"#e1c98a")
    else:
        for i,h in [(0,2),(1,3),(2,5)]:
            rect(d,(x-3+2*i,y-7-h,x-3+2*i,y-7),"#ddbd75")
    rect(d,(x-4,y-3,x+3,y-2),"#647878")
    line(d,[(x-3,y),(x+3,y)],"#8d9684")
    dots(d,[(x+4,y-4)],"#ffce82")


def draw_lab():
    w,h=320,224
    floor=Image.new("RGB",(w,h),"#e4d4b4")
    d=ImageDraw.Draw(floor)
    rng=Random(18)
    for ty in range(2,14):
        for tx in range(20):
            x=tx*16;y=ty*16
            c=rng.choice(["#e3d4b8","#e8d8ba","#e6d6b8","#e6d6b8"])
            rect(d,(x,y,x+15,y+15),c)
            line(d,[(x,y+15),(x+15,y+15)],"#d1c4a8")
            line(d,[(x+15,y),(x+15,y+15)],"#d5c9ac")
            dots(d,[(x+1,y+1),(x+2,y+1)],"#eedfc1")
            if rng.random()<.20:
                dots(d,[(x+7,y+8),(x+8,y+8)],"#d5c7aa")
    # Walls built in section, with picture rail, skirting, and a vaulted pair of windows.
    rect(d,(0,0,319,45),"#cfc4ab")
    rect(d,(0,0,319,3),"#68716a")
    rect(d,(0,4,319,8),"#e5c49b")
    rect(d,(0,9,319,10),"#ac9682")
    rect(d,(0,11,319,33),"#ecddbf")
    rect(d,(0,34,319,36),"#a8b1a0")
    rect(d,(0,37,319,42),"#71958c")
    rect(d,(0,43,319,45),"#6d7d74")
    rect(d,(0,46,319,47),"#b7ad94")
    for x in (58,215):
        rect(d,(x-2,11,x+45,35),"#b5a28a")
        rect(d,(x,11,x+43,33),"#536d77")
        for ox in (2,23):
            rect(d,(x+ox,13,x+ox+18,30),"#8dbfc0")
            poly(d,[(x+ox+2,13),(x+ox+11,13),(x+ox,23),(x+ox,16)],"#b0d5c6")
            line(d,[(x+ox,24),(x+ox+18,24)],"#739a9d")
        rect(d,(x-2,33,x+45,35),"#e4cda6")
    rect(d,(135,13,186,29),"#797b6b")
    rect(d,(136,14,185,28),"#4e7572")
    letters(d,141,19,"SYSTEMS LAB","#f4dfaf")
    # Rear racks are mounted against the back wall.
    for x in (14,274):
        rect(d,(x,15,x+28,44),"#566968")
        rect(d,(x+1,15,x+27,17),"#c4baa0")
        for j in range(3):
            yy=18+j*8
            rect(d,(x+2,yy,x+26,yy+6),"#394e59")
            line(d,[(x+4,yy+2),(x+14,yy+2)],"#698387")
            dots(d,[(x+21,yy+2),(x+23,yy+2)],["#92ccb0","#ecc177","#d4a08a"][j])
    # Left and right walls frame the walkable central room.
    for x in (0,307):
        rect(d,(x,44,x+12,223),"#8e9a8c")
        rect(d,(x+1,44,x+8,223),"#b8c1a9")
        line(d,[(x+3,45),(x+3,223)],"#d1cfb1")
    # The blocked side strips hold physical equipment: component storage on the
    # west, patch panels and fans to the east. Their fronts end at a grid boundary.
    for yy in (58,94,130):
        rect(d,(9,yy,28,yy+28),"#a7a48b")
        rect(d,(8,yy-1,26,yy+24),"#716e62")
        rect(d,(9,yy-1,25,yy+2),"#bba88a")
        for j in range(2):
            sy=yy+4+j*9
            rect(d,(10,sy,24,sy+7),"#8b9e8c")
            rect(d,(12,sy+1,17,sy+4),"#cad3af")
            line(d,[(19,sy+3),(22,sy+3)],"#5d756f")
        line(d,[(9,yy+23),(25,yy+23)],"#d4be97")
    for yy in (57,90,123):
        rect(d,(289,yy+1,308,yy+30),"#909384")
        rect(d,(291,yy,308,yy+26),"#56636a")
        rect(d,(292,yy,307,yy+2),"#a9b1a0")
        for j in range(4):
            sy=yy+4+j*5
            rect(d,(293,sy,305,sy+3),"#38535a")
            line(d,[(294,sy+1),(299,sy+1)],"#688288")
            dots(d,[(302,sy+1),(304,sy+1)],["#bfbb7b","#91bc9d","#cb947d","#cfbb7a"][j])
    for cx in (20,298):
        cy=181
        d.ellipse((cx-7,cy,cx+7,cy+11),fill="#b1ac90")
        poly(d,[(cx-6,cy-1),(cx+5,cy-1),(cx+3,cy+8),(cx-4,cy+8)],"#a77c62")
        rect(d,(cx-7,cy-3,cx+6,cy),"#c99a75")
        for dx,dy in [(-5,-10),(4,-13),(0,-15),(-5,-7),(6,-6),(0,-9)]:
            poly(d,[(cx,cy-1),(cx+dx-3,cy+dy+2),(cx+dx-2,cy+dy-1),(cx+dx+1,cy+dy-1),(cx+dx+3,cy+dy+2)],"#59866b")
            line(d,[(cx+dx-1,cy+dy),(cx+dx+1,cy+dy+1)],"#8baa7c")
    # Thin inset floor borders and coloured nose marks identify instrument bays.
    for x0 in (94,158,222):
        for xx in range(x0-7,x0+29,6):
            line(d,[(xx,101),(xx+2,101)],"#c1ad86")
        for dx,dy in ((-8,65),(24,65)):
            line(d,[(x0+dx,dy+5),(x0+dx,dy),(x0+dx+4,dy)],"#b9a788")
    # Brass lines set into floor trace each station's location like circuit routes.
    for x,col,end in ((104,"#b6a17d",127),(168,"#b1aa88",147),(232,"#b6a17d",127)):
        line(d,[(x,99),(x,104),(x+7,111),(x+7,end)],col)
        dots(d,[(x+7,end+2)],"#b29976")
    for idx,x in enumerate((104,168,232)):
        rect(d,(x-8,78,x+7,94),"#b5b8a2")
        interior_console(d,x,88,idx)
    # A flat floor inlay provides clear orientation without creating an obstacle.
    for x in range(118,210):
        dots(d,[(x,165),(x,178)],"#bfb196")
    for x in range(118,210,8):
        line(d,[(x,166),(x+4,170)],"#d3bd92")
    for x in (120,207):
        rect(d,(x,171,x+1,175),"#ada28a")
    rect(d,(150,190,186,208),"#9f8d79")
    rect(d,(152,191,184,206),"#749a91")
    rect(d,(154,193,182,204),"#59847f")
    line(d,[(160,198),(165,198),(168,201),(171,198),(176,198)],"#b3cabb")
    for x0,x1 in [(0,149),(187,319)]:
        rect(d,(x0,209,x1,223),"#93a597")
        rect(d,(x0,209,x1,211),"#ded3b5")
        rect(d,(x0,212,x1,214),"#aca68e")
        rect(d,(x0,221,x1,223),"#586d6a")
    rect(d,(150,209,186,210),"#c4b595")
    rect(d,(150,211,186,216),"#9e947f")
    rect(d,(150,217,186,223),"#4d5c5d")
    return floor


# Each direction is manually drawn at its final sprite scale. Common palette only;
# the guide is recoloured and given goggles, a lanyard and a pale laboratory coat.
SPRITE_COLORS={
 ".":None,"o":"#35424a","h":"#3e4652","g":"#576170","r":"#aa755e",
 "k":"#e9ad81","l":"#f6c798","t":"#377d83","T":"#5ba4a0","s":"#b95648",
 "S":"#ee8863","n":"#405663","N":"#5b7175","b":"#86654e","B":"#b88e63",
 "w":"#dbdac1","d":"#494d51",
}
FRONT=[
 ".....ooooo......",
 "....ohghhhoo....",
 "...ohggghhhho...",
 "...ohhhghhhho...",
 "...ohrkkkrhho...",
 "...orklklkrho...",
 "....kollkok.....",
 "....rllkllr.....",
 ".....rkkkr......",
 "....osSSsooo....",
 "...oTtssTtBBo...",
 "...oTTtTttBBo...",
 "...klttTtttBo...",
 "...rkttTtttro...",
 "....obBBbbbo....",
 "....onNNnnno....",
 "....onnonnno....",
 ".....nn.oon.....",
 "....odd.odd.....",
 "....ooo.ooo.....",
]
BACK=[
 ".....ooooo......",
 "....ohghhhoo....",
 "...ohggghhhho...",
 "...ohhhghhhho...",
 "...ohhhhhhgho...",
 "...orhhhhhhro...",
 "....khhhhhh.....",
 "....rhhhhhr.....",
 ".....rhhhr......",
 "....oSSssooo....",
 "...oTtBBbbTto...",
 "...oTBBBBbTto...",
 "...klBbBBbTko...",
 "...rkBBbbbTro...",
 "....obbbbtto....",
 "....onNNnnno....",
 "....onnonnno....",
 ".....nn.oon.....",
 "....odd.odd.....",
 "....ooo.ooo.....",
]
SIDE=[
 ".....ooooo......",
 "....ohghhhoo....",
 "...ohggghhhho...",
 "...ohghhhhhho...",
 "...orkkhhhhoo...",
 "..oklkkkhhho....",
 "..rkollkhhko....",
 "...rlllkkro.....",
 "....rkkkro......",
 "....oSssttooo...",
 "...oTTTTttbBBo..",
 "...oTttTTtbBBo..",
 "...otklTttbBBo..",
 "....krktttbbbo..",
 "....obbBBbboo...",
 "....onnNnno.....",
 "....oonNnno.....",
 ".....onNno......",
 "....oddddo......",
 "....oooooo......",
]


def actor_frame(direction,phase,guide=False):
    pattern=list((FRONT,SIDE,SIDE,BACK)[direction])
    palette=dict(SPRITE_COLORS)
    if guide:
        palette.update(h="#6d6258",g="#9c8a73",t="#b9c7b9",T="#e1dcc6",s="#497c8c",S="#69a19b",B="#b9beae",b="#929f92")
    img=Image.new("RGBA",(16,24))
    d=ImageDraw.Draw(img)
    # A small shadow anchored on the foot contact line remains still during the cycle.
    d.ellipse((3,18,13,22),fill=(44,58,54,72))
    if phase:
        if direction in (0,3):
            pattern[16:]=["....onnonnno....","....onn.oon.....","....odd..nn.....","....ooo.odd.....","........ooo....."] if phase==1 else ["....onnonnno....",".....oo.nnn.....",".....nn.odd.....","....odd.ooo.....","....ooo........."]
        else:
            pattern[16:]=["....onNNnnno....","...onnn.onnno...","..onndd..onno...","..oooo...oddo...",".........oooo..."] if phase==1 else ["....onnNnno.....",".....ooNnno.....","......ddnno.....",".....oooood.....","........ooo....."]
    y_offset=2 if phase else 3
    for y,row in enumerate(pattern):
        for x,value in enumerate(row):
            if value!=".": d.point((x,y+y_offset),fill=palette[value])
    if guide:
        if direction==0:
            line(d,[(4,8+y_offset-2),(9,8+y_offset-2)],"#596862")
            dots(d,[(5,8+y_offset-2),(8,8+y_offset-2)],"#b4dfd6")
            line(d,[(7,12+y_offset),(7,14+y_offset)],"#b87550")
            dots(d,[(8,14+y_offset)],"#f5e7c2")
    if direction==2:img=img.transpose(Image.Transpose.FLIP_LEFT_RIGHT)
    return img


def export():
    for name,picture in [("courtyard",draw_courtyard()),("lab",draw_lab())]:
        # Indexed colour PNGs stay small at native scale and compress repeated tiles well.
        picture.convert("P",palette=Image.Palette.ADAPTIVE,colors=192).save(DEST/(name+".png"), optimize=True)
    sheet=Image.new("RGBA",(48,96))
    for direction in range(4):
        for phase in range(3):
            sheet.paste(actor_frame(direction,phase),(phase*16,direction*24))
    sheet.save(DEST/"actors.png",optimize=True)
    actor_frame(0,0,True).save(DEST/"guide.png",optimize=True)


if __name__ == "__main__":
    export()
