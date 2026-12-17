"""Author the car keys and baked treat at the game's native pixel density."""
from pathlib import Path
from random import Random

from PIL import Image, ImageDraw


ASSETS = Path(__file__).resolve().parent / 'assets' / 'definitive'


def keys():
    image = Image.new('RGBA', (72, 76))
    draw = ImageDraw.Draw(image)
    # The second key sits behind the silver blade. Both attach to the ring.
    draw.polygon([(28, 30), (39, 29), (51, 64), (45, 72), (37, 66),
                  (37, 61), (34, 59), (35, 55), (30, 49)], fill='#312630')
    draw.polygon([(31, 34), (37, 33), (47, 64), (45, 68), (40, 65),
                  (41, 60), (37, 58), (38, 53), (33, 48)], fill='#b57f58')
    draw.line([(33, 36), (43, 64)], fill='#f0ba7d', width=2)
    draw.polygon([(19, 26), (28, 24), (33, 29), (33, 40), (37, 51),
                  (35, 54), (39, 57), (38, 62), (41, 65), (39, 72),
                  (34, 75), (27, 68), (19, 45), (15, 40), (15, 32)], fill='#302330')
    draw.polygon([(20, 29), (27, 27), (30, 30), (30, 42), (35, 56),
                  (33, 59), (38, 66), (36, 71), (30, 67), (23, 44),
                  (18, 39), (18, 33)], fill='#c3a086')
    draw.polygon([(21, 32), (24, 30), (28, 37), (33, 52), (32, 56),
                  (36, 66), (34, 68), (30, 64)], fill='#efc9a1')
    draw.line([(23, 32), (30, 53), (34, 63)], fill='#956a5a', width=1)
    draw.line([(20, 36), (24, 47), (27, 50)], fill='#fff0c7', width=2)
    # Broken highlights on the split ring leave it visibly hollow.
    draw.arc((5, 3, 46, 40), 190, 548, fill='#3f2d34', width=7)
    draw.arc((7, 5, 44, 37), 189, 539, fill='#ca9d72', width=4)
    draw.arc((7, 5, 44, 37), 194, 311, fill='#fff0b6', width=2)
    draw.arc((9, 8, 42, 36), 32, 140, fill='#8c685c', width=2)
    draw.polygon([(44, 21), (55, 19), (64, 23), (69, 34), (68, 50),
                  (64, 60), (57, 65), (49, 63), (44, 58), (39, 44),
                  (39, 30)], fill='#282632')
    draw.polygon([(45, 25), (55, 22), (62, 26), (66, 35), (64, 49),
                  (60, 59), (53, 61), (47, 55), (42, 42), (42, 31)], fill='#657777')
    draw.polygon([(47, 32), (57, 27), (61, 32), (63, 40), (59, 54),
                  (53, 57), (48, 51), (45, 40)], fill='#3f4954')
    draw.polygon([(47, 31), (53, 28), (57, 30), (58, 36), (54, 39),
                  (49, 38)], fill='#91a09a')
    draw.polygon([(49, 43), (54, 40), (59, 42), (58, 48), (54, 52),
                  (50, 49)], fill='#66787d')
    draw.line([(43, 31), (44, 26), (51, 23)], fill='#b9c5a9', width=2)
    draw.line([(50, 35), (50, 32), (54, 31), (55, 34)], fill='#dfd6b7', width=1)
    draw.line([(53, 47), (53, 44), (57, 44)], fill='#adbaae', width=1)
    draw.point((60, 28), fill='#d2af7a')
    return image


def treat():
    image = Image.new('RGBA', (64, 37))
    draw = ImageDraw.Draw(image)
    outer = [(4, 8), (8, 4), (15, 4), (22, 11), (42, 11), (49, 4),
             (56, 4), (61, 9), (61, 15), (57, 19), (61, 24), (60, 30),
             (54, 34), (49, 33), (42, 27), (22, 27), (15, 34), (8, 34),
             (3, 30), (2, 24), (6, 19), (2, 14)]
    draw.polygon(outer, fill='#57383b')
    draw.polygon([(6, 9), (10, 6), (15, 7), (22, 13), (42, 13), (49, 7),
                  (55, 6), (58, 9), (58, 14), (54, 19), (58, 24), (58, 29),
                  (53, 32), (49, 30), (42, 25), (22, 25), (14, 32), (8, 31),
                  (5, 28), (5, 24), (9, 19), (5, 14)], fill='#b5754d')
    draw.polygon([(7, 10), (11, 8), (14, 9), (20, 15), (43, 15), (50, 9),
                  (55, 8), (57, 11), (53, 18), (57, 25), (54, 29), (50, 28),
                  (43, 23), (21, 23), (13, 29), (9, 28), (7, 25), (11, 18)], fill='#dca371')
    draw.line([(8, 11), (11, 9), (14, 10), (20, 16), (43, 16), (52, 9),
               (55, 10)], fill='#ffcf94', width=2)
    draw.line([(9, 26), (13, 28), (19, 22), (41, 22)], fill='#e5ae79', width=1)
    rng = Random(302)
    crumbs = [(x, y) for y in range(10, 28) for x in range(8, 57)
              if image.getpixel((x, y)) == (220, 163, 113, 255)]
    for x, y in rng.sample(crumbs, 70):
        draw.point((x, y), fill=rng.choice(('#c48a60', '#ebbc87', '#a96f50')))
    for x in (21, 28, 35, 42):
        draw.rectangle((x, 19, x + 1, 20), fill='#b67b54')
        draw.point((x + 1, 20), fill='#f4c089')
    return image


if __name__ == '__main__':
    keys().save(ASSETS / 'strawberry_keys.png', optimize=True)
    treat().save(ASSETS / 'strawberry_treat.png', optimize=True)
