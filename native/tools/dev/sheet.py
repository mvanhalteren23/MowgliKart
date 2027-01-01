"""Many pictures on one sheet, to look over at a glance:  python3 native/tools/dev/sheet.py 'out/*.png' sheet.jpg 3"""
import sys,glob
from PIL import Image
l=sorted(glob.glob(sys.argv[1])); W=int(sys.argv[3]) if len(sys.argv)>3 else 2; w=1600//W; h=w*9//16
s=Image.new('RGB',(1600,h*((len(l)+W-1)//W)))
for i,f in enumerate(l): s.paste(Image.open(f).convert('RGB').resize((w,h)),(i%W*w,i//W*h))
s.save(sys.argv[2],quality=82)
