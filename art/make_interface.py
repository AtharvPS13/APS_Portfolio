"""Rebuild Atharv's original interface artwork. Requires Pillow and fontTools."""
from collections import defaultdict
from pathlib import Path
from string import ascii_letters, digits, punctuation

from fontTools import agl
from fontTools.fontBuilder import FontBuilder
from fontTools.pens.ttGlyphPen import TTGlyphPen
from PIL import Image, ImageDraw


DEST = Path(__file__).resolve().parents[1] / "public" / "art"
DEST.mkdir(parents=True, exist_ok=True)

# Each pair of hex digits encodes one row of a five-pixel grid, top to bottom.
# Ascenders and capitals start on the first row; lowercase descenders use row 8.
PATTERNS = {
    "A":"0e11111f111111", "B":"1e11111e11111e", "C":"0f10101010100f",
    "D":"1c12111111121c", "E":"1f10101e10101f", "F":"1f10101e101010",
    "G":"0f10101711110f", "H":"1111111f111111", "I":"0e04040404040e",
    "J":"0702020202120c", "K":"11121418141211", "L":"1010101010101f",
    "M":"111b1515111111", "N":"11191915131311", "O":"0e11111111110e",
    "P":"1e11111e101010", "Q":"0e11111115120d", "R":"1e11111e141211",
    "S":"0f10100e01011e", "T":"1f040404040404", "U":"1111111111110e",
    "V":"11111111110a04", "W":"1111111515150a", "X":"11110a040a1111",
    "Y":"11110a04040404", "Z":"1f01020408101f",
    "a":"00000e010f110f", "b":"10101e1111111e", "c":"00000f1010100f",
    "d":"01010f1111110f", "e":"00000e111f100f", "f":"0304040e040404",
    "g":"00000f11110f010e", "h":"10101e11111111", "i":"04000c0404040e",
    "j":"020006020202020c", "k":"10101214181412", "l":"0c040404040402",
    "m":"00001a15151515", "n":"00001e11111111", "o":"00000e1111110e",
    "p":"00001e1111111e10", "q":"00000f1111110f01", "r":"00000b0c080808",
    "s":"00000f100e011e", "t":"0008081e08080906", "u":"0000111111110f",
    "v":"00001111110a04", "w":"0000111115150a", "x":"0000110a040a11",
    "y":"00001111110f010e", "z":"00001f0204081f",
    "0":"0e11131519110e", "1":"040c140404040e", "2":"0e11010204081f",
    "3":"1e01010e01011e", "4":"02060a121f0202", "5":"1f10101e01011e",
    "6":"0708101e11110e", "7":"1f010204080808", "8":"0e11110e11110e",
    "9":"0e11110f01021c", " ":"00",
    "!":"04040404040004", '"':"0a0a0a", "#":"0a0a1f0a1f0a0a",
    "$":"040f140e051e04", "%":"19190204081313", "&":"0c12140c15120d",
    "'":"040408", "(":"02040808080402", ")":"08040202020408",
    "*":"000a041f040a00", "+":"000004041f0404", ",":"0000000000000408",
    "-":"0000000e000000", ".":"00000000000004", "/":"01010204081010",
    ":":"00000400000400", ";":"00000400000408", "<":"02040810080402",
    "=":"00001f001f0000", ">":"08040201020408", "?":"0e110102040004",
    "@":"0e11171b17100f", "[":"0e08080808080e", "\\":"10100804020101",
    "]":"0e02020202020e", "^":"040a11", "_":"0000000000001f",
    "`":"0804", "{":"06040408040406", "|":"04040404040404",
    "}":"0c04040204040c", "~":"0000000d120000",
    "é":"02040e111f100f", "É":"02041f101e101f", "è":"08040e111f100f",
    "’":"040408", "‘":"080404", "“":"0a140a", "”":"0a0a14",
    "–":"0000001f", "—":"0000001f", "…":"00000000000015",
    "·":"00000004", "×":"0000110a040a11", "©":"0e111d191d110e",
    "←":"0004081f080400", "→":"0004021f020400", "↑":"00040e15040404",
    "↓":"00040404150e04", "★":"00040e1f0e0a00", "◆":"00040e1f0e0400",
}
PATTERNS["t"] = "0008081e080806"


def glyph_for(pattern):
    rows = bytes.fromhex(pattern)
    cells = {(x, y) for y, mask in enumerate(rows)
             for x in range(5) if mask & (1 << (4 - x))}
    pen = TTGlyphPen(None)
    if not cells:
        return pen.glyph(), (340, 0)
    left = min(x for x, _ in cells)
    width = max(x for x, _ in cells) - left + 1
    # Trace only exposed pixel edges, so adjacent pixels form a single solid.
    edges = defaultdict(set)
    for x, y in cells:
        for neighbour, start, end in (
            ((x,y-1),(x,y),(x+1,y)), ((x+1,y),(x+1,y),(x+1,y+1)),
            ((x,y+1),(x+1,y+1),(x,y+1)), ((x-1,y),(x,y+1),(x,y)),
        ):
            if neighbour not in cells:
                edges[start].add(end)
    directions = [(1,0),(0,1),(-1,0),(0,-1)]
    while edges:
        start = min(edges)
        current, heading, contour = start, 0, []
        while True:
            contour.append(current)
            x, y = current
            # At a diagonally shared corner, follow the same pixel island.
            for turn in (1, 0, -1, 2):
                direction = (heading + turn) % 4
                dx, dy = directions[direction]
                end = (x+dx, y+dy)
                if end in edges[current]:
                    break
            edges[current].remove(end)
            if not edges[current]:
                del edges[current]
            current, heading = end, direction
            if current == start:
                break
        corners = []
        for i, (x,y) in enumerate(contour):
            ax, ay = contour[i-1]
            bx, by = contour[(i+1)%len(contour)]
            if (x-ax,y-ay) != (bx-x,by-y):
                corners.append(((x-left)*112, (7-y)*112))
        pen.moveTo(corners[0])
        for point in corners[1:]:
            pen.lineTo(point)
        pen.closePath()
    return pen.glyph(), (112*(width+1), 0)


def build_font():
    assert set(ascii_letters + digits + punctuation + " ") <= set(PATTERNS)
    fb = FontBuilder(1008, isTTF=True)
    cmap = {ord(c):agl.UV2AGL.get(ord(c), "uni%04X" % ord(c)) for c in PATTERNS}
    icons = {".notdef":glyph_for("1f11151511111f")}
    icons.update({cmap[ord(c)]:glyph_for(s) for c,s in PATTERNS.items()})
    fb.setupGlyphOrder(list(icons))
    fb.setupCharacterMap(cmap)
    fb.setupGlyf({key: data[0] for key,data in icons.items()})
    fb.setupHorizontalMetrics({key:data[1] for key,data in icons.items()})
    fb.setupHorizontalHeader(ascent=840, descent=-168)
    fb.setupNameTable({"familyName":"Field Grid","styleName":"Regular",
                       "uniqueFontIdentifier":"AtharvComputingLab:FieldGrid:1",
                       "fullName":"Field Grid Regular","psName":"FieldGrid-Regular",
                       "version":"Version 1.0"})
    fb.setupOS2(sTypoAscender=840,sTypoDescender=-168,sTypoLineGap=0,
                usWinAscent=840,usWinDescent=168,sxHeight=560,sCapHeight=784)
    fb.setupPost()
    fb.font["head"].created = fb.font["head"].modified = 3840000000
    fb.font.recalcTimestamp = False
    fb.font.flavor="woff"
    fb.save(DEST/"field.woff")


INK="#203333"
EDGE="#41534d"
PAPER="#fff2c9"
SILVER="#c2d3bd"
GOLD="#e7ad54"
LIGHT="#fff0a5"
BRASS="#9b723b"
SHADOW="#455951"
TEAL="#3a9683"


class Sprite:
    def __init__(self):
        self.image=Image.new("RGBA",(24,24))
        self.draw=ImageDraw.Draw(self.image)
    def polygon(self, points, color):
        self.draw.polygon(points, fill=color)
    def line(self, points, color, width=1):
        self.draw.line(points, fill=color, width=width)
    def rect(self, x1,y1,x2,y2,c):
        self.draw.rectangle((x1,y1,x2,y2), fill=c)
    def save(self,name):
        self.image.save(DEST/(name+".png"),optimize=True)


def project_icons():
    scope=Sprite()
    scope.rect(9,16,15,21,INK)
    scope.rect(10,16,13,19,TEAL)
    scope.rect(5,20,18,22,INK)
    scope.rect(6,20,17,20,SILVER)
    scope.polygon([(2,3),(20,3),(22,5),(22,16),(20,18),(2,18),(1,17),(1,4)],INK)
    scope.rect(3,4,20,16,"#6b9888")
    scope.rect(3,4,19,4,"#d2e4b7")
    scope.rect(4,6,19,14,"#183f37")
    scope.line([(5,11),(7,11),(8,9),(10,13),(12,7),(14,12),(15,10),(18,10)],"#9df080")
    scope.rect(17,15,18,15,LIGHT)
    scope.save("prism")

    papers=Sprite()
    papers.rect(3,5,16,22,INK)
    papers.rect(4,6,15,21,"#bd9d70")
    papers.polygon([(6,2),(15,2),(20,7),(20,19),(6,19)],INK)
    papers.polygon([(7,3),(14,3),(14,8),(19,8),(19,18),(7,18)],PAPER)
    papers.polygon([(15,4),(18,7),(15,7)],GOLD)
    papers.line([(10,15),(10,7)],"#934a36")
    papers.line([(10,13),(15,11),(15,10)],"#934a36")
    for x,y in [(10,6),(15,10),(10,16)]:
        papers.rect(x-1,y-1,x+1,y+1,INK)
        papers.rect(x,y,x,y,GOLD)
    papers.save("review")

    chart=Sprite()
    chart.polygon([(3,2),(20,2),(22,4),(22,18),(20,20),(2,20),(1,19),(1,4)],INK)
    chart.rect(2,5,21,18,"#35577b")
    chart.rect(3,3,20,4,"#98b7cd")
    chart.rect(4,7,19,17,"#203c56")
    chart.line([(5,8),(5,16),(18,16)],"#728daa")
    for x,y,c in [(7,13,"#69b3a8"),(11,11,"#56c4cb"),(15,8,"#8bdbce")]:
        chart.rect(x,y,x+2,15,c)
        chart.rect(x,y,x+2,y,"#c1ebce")
    chart.rect(6,20,17,21,INK)
    chart.save("cf")

    logo=Sprite()
    logo.polygon([(3,2),(20,2),(22,4),(22,16),(20,18),(14,18),(14,20),
                  (18,20),(18,22),(5,22),(5,20),(9,20),(9,18),(3,18),(1,16),(1,4)],INK)
    logo.rect(3,4,20,15,"#3a9a78")
    logo.rect(4,3,19,3,"#9cd1a0")
    logo.rect(4,5,19,14,"#163e37")
    logo.line([(6,7),(9,10),(6,13)],"#b6ed95")
    logo.rect(11,12,16,13,"#b6ed95")
    logo.rect(17,16,19,16,GOLD)
    logo.rect(10,18,12,20,TEAL)
    logo.rect(6,21,17,21,"#669a86")
    logo.save("logo")


def pins():
    # A faceted emerald, a lightning shield, a copper star, and a green sprout.
    p=Sprite()
    p.polygon([(6,2),(17,2),(22,8),(22,11),(13,22),(10,22),(1,11),(1,8)],INK)
    p.polygon([(6,4),(16,4),(20,9),(20,11),(12,20),(10,20),(3,10)],GOLD)
    p.polygon([(7,5),(16,5),(19,9),(12,18),(5,10)],"#2b705e")
    p.polygon([(7,5),(11,5),(9,9),(5,9)],"#a5ddae")
    p.polygon([(12,5),(15,5),(17,9),(10,9)],"#67b999")
    p.polygon([(6,10),(9,10),(12,17)],TEAL)
    p.polygon([(10,10),(17,10),(12,17)],"#499d83")
    p.line([(5,5),(7,3),(14,3)],LIGHT);p.save("badge0")

    p=Sprite()
    p.polygon([(4,2),(19,2),(21,4),(21,14),(18,18),(12,22),(10,22),(4,18),(2,14),(2,4)],INK)
    p.polygon([(4,4),(19,4),(19,14),(16,17),(11,20),(6,17),(4,14)],GOLD)
    p.polygon([(6,6),(17,6),(17,13),(15,16),(11,18),(7,15),(6,13)],"#9c5336")
    p.polygon([(12,6),(16,6),(12,10),(15,10),(9,16),(10,12),(8,12)],LIGHT)
    p.line([(4,5),(5,3),(17,3)],LIGHT);p.save("badge1")

    p=Sprite()
    star=[(11,1),(13,1),(15,7),(21,8),(23,10),(18,15),(18,21),
          (16,22),(12,19),(7,22),(5,21),(5,15),(1,11),(1,9),(8,7)]
    p.polygon(star,INK)
    p.polygon([(12,3),(15,9),(21,10),(16,14),(16,20),(12,17),
               (7,20),(7,14),(3,10),(9,9)],"#c97c52")
    p.polygon([(12,3),(12,12),(9,9)],LIGHT)
    p.polygon([(3,10),(12,12),(7,14)],"#f0b77f")
    p.polygon([(12,12),(16,14),(16,20)],"#8a5a46")
    p.polygon([(12,8),(14,12),(12,15),(10,12)],"#f2ce91")
    p.save("badge2")

    p=Sprite()
    p.polygon([(8,2),(16,2),(21,6),(22,12),(19,18),(14,22),(9,22),
               (4,18),(1,12),(3,6)],INK)
    p.polygon([(8,4),(15,4),(19,7),(20,12),(17,17),(13,20),(10,20),
               (6,17),(3,12),(5,7)],"#86b69b")
    p.polygon([(8,6),(15,6),(18,9),(18,13),(13,18),(10,18),(6,14),(5,10)],"#325f55")
    p.line([(12,16),(12,11),(15,8)],"#d2dc83",2)
    p.polygon([(12,13),(9,13),(7,9),(10,9)],"#99c977")
    p.polygon([(12,12),(13,8),(17,7),(16,10)],"#dddc8d")
    p.line([(5,7),(8,4),(13,4)],"#d1dfad");p.save("badge3")


if __name__ == "__main__":
    build_font()
    project_icons()
    pins()
