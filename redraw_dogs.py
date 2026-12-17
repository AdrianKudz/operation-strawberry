"""Draw the Definitive Edition dog cels directly onto their native pixel grids.

For artwork maintenance, run python -m pip install Pillow, then
python redraw_dogs.py. The game build consumes the committed PNGs.
All shape coordinates and gait poses below are original.
"""
from dataclasses import dataclass, replace
from math import cos, pi, sin
from pathlib import Path

from PIL import Image, ImageDraw, ImageFilter

DESTINATION = Path(__file__).resolve().parent / 'assets' / 'definitive'
DETAIL = 4

# Outlines, deepest shadows, reflected shadow, local coat, high tuft, glint.
CREAM = ('#624441', '#927267', '#c1a28b', '#e5cdb3', '#fff0d4', '#fff8e6')
CREAM_FAR = ('#674740', '#977468', '#b79983', '#ceac91', '#ecd2b4', '#f1dec7')
APRICOT = ('#674132', '#8c5035', '#ac7149', '#d49763', '#edb982', '#f7d1a2')
MUZZLE = ('#624139', '#a06b49', '#ca956b', '#e6b784', '#f9d5a4', '#ffe9c5')
RALPH = ('#3f2726', '#603525', '#8f502f', '#aa6740', '#c18152', '#e1a36b')
RALPH_FAR = ('#3d2525', '#5b3427', '#74432c', '#935631', '#b27146', '#c99061')
RALPH_EAR = ('#3e2425', '#563027', '#78432d', '#955735', '#ad6c47', '#c88352')
RALPH_MUZZLE = ('#4e2d27', '#7e4930', '#9d5e3a', '#bc7b51', '#dc9b64', '#eeb984')

# Each row is one lock of fur: x, y, length, downward turn.
JAKE_COAT = ((11,24,5,2),(13,26,3,2),(15,21,6,1),(17,25,5,2),(18,28,4,2),
             (20,22,5,1),(23,24,5,2),(24,29,4,2),(27,22,5,2),(29,25,4,3),
             (31,23,4,3),(31,29,4,2),(34,25,3,4),(35,29,3,3),(36,24,3,3))
JAKE_CROWN = ((33,10,4,-2),(35,8,4,-1),(38,7,3,1),(39,9,4,2),(42,8,3,2),
              (43,10,3,1),(43,12,4,0),(39,12,3,2),(35,13,3,1),(39,16,3,2),
              (29,18,3,2),(33,22,3,2),(36,24,3,2))
JAKE_EAR = ((32,12,2,2),(34,13,2,3),(31,14,2,3),(30,17,2,3),(33,17,2,3),
            (31,20,2,2),(34,20,2,2),(32,22,2,1))
RALPH_COAT = ((13,22,4,2),(15,24,4,2),(16,20,4,2),(19,22,3,2),(20,26,4,2),
              (21,21,4,1),(24,23,4,2),(25,27,3,2),(27,21,4,2),(28,25,4,2),
              (30,22,4,2),(31,27,3,2),(34,25,3,2),(35,28,3,2))
RALPH_CROWN = ((30,12,3,-2),(31,9,4,-1),(33,8,4,1),(36,6,4,2),(38,8,4,2),
               (41,9,3,2),(43,11,3,2),(35,12,3,2),(37,11,4,2),(40,13,3,2),
               (33,15,3,2),(32,18,3,2),(36,19,3,3),(38,21,3,2))
RALPH_EAR_LOCKS = ((29,12,3,2),(30,14,3,2),(27,16,3,2),(31,16,3,2),(28,19,3,2),
                   (31,20,3,3),(27,22,3,2),(31,23,3,2),(29,25,3,2))


def curve(points, closed=True):
    """Sample natively snapped Catmull–Rom segments between authored points."""
    n = len(points)
    count = n if closed else n - 1
    result = []
    for i in range(count):
        a = points[(i - 1) % n] if closed or i else points[0]
        b = points[i]
        c = points[(i + 1) % n]
        d = points[(i + 2) % n] if closed or i + 2 < n else points[-1]
        for j in range(6):
            t = j / 6
            result.append(tuple(
                (2*b[k] + (-a[k]+c[k])*t + (2*a[k]-5*b[k]+4*c[k]-d[k])*t*t
                 + (-a[k]+3*b[k]-3*c[k]+d[k])*t*t*t) / 2
                for k in range(2)
            ))
    if not closed:
        result.append(points[-1])
    return result


class Cel:
    def __init__(self, ralph):
        self.ralph = ralph
        self.image = Image.new('RGBA', (208, 194) if ralph else (224, 168))

    def pixel(self, point):
        x, y = point
        if self.ralph:
            return round(x * 3.77 - 3), round(y * 4.45 + 6)
        return round(x * DETAIL), round(y * DETAIL)

    def points(self, points, transform, closed=True, curved=True):
        points = curve(points, closed) if curved else points
        return [self.pixel(transform(x, y)) for x, y in points]

    def solid(self, points, fill, transform, curved=True):
        ImageDraw.Draw(self.image).polygon(self.points(points, transform, curved=curved), fill=fill)

    def line(self, points, colour, transform, width=2):
        ImageDraw.Draw(self.image).line(self.points(points, transform, closed=False), fill=colour, width=width)

    def coat(self, points, palette, transform, locks=()):
        mask = Image.new('L', self.image.size, 0)
        coords = self.points(points, transform)
        ImageDraw.Draw(mask).polygon(coords, fill=255)
        box = mask.getbbox()
        if box is None:
            return
        x0, y0, x1, y1 = box
        layer = Image.new('RGBA', self.image.size, palette[0])
        inside = mask.filter(ImageFilter.MinFilter(5))
        shades = Image.new('RGBA', self.image.size, palette[2])
        draw = ImageDraw.Draw(shades)
        height = y1 - y0
        # Limited, irregular tone bands read like pixel clusters at every backing density.
        levels = ((.84, palette[1]), (.68, palette[2]), (.61, palette[3]),
                  (.36, palette[4]), (.13, palette[5]))
        for threshold, colour in levels:
            edge = [(x, round(y0 + height * threshold + sin((x-x0)*.07)*height*.043
                              + cos((x-x0)*.23)*height*.013)) for x in range(x0, x1+1, 2)]
            draw.polygon([(x0,y0),(x1,y0),*reversed(edge)], fill=colour)
        for i, (x, y, wide, fall) in enumerate(locks):
            if self.ralph:
                outline = ((x,y+.8),(x+.8,y),(x+wide*.65,y-.27),(x+wide,y+.4),
                           (x+wide*.92,y+fall),(x+wide*.49,y+fall+.1),(x+wide*.32,y+fall-.46))
                inner = ((x+.3,y+.56),(x+wide*.42,y-.39),(x+wide*.82,y+.1),
                         (x+wide*.83,y+fall*.64))
            else:
                outline = ((x,y),(x+wide*.3,y+.17),(x+wide*.73,y+fall*.62),(x+wide,y+fall))
                inner = ((x-.03,y-.37),(x+wide*.27,y-.22),(x+wide*.65,y+fall*.44))
            draw.line(self.points(outline,transform,closed=False), fill=palette[1+i%2],width=2)
            draw.line(self.points(inner,transform,closed=False), fill=palette[4+i%2],width=2)
        layer.paste(shades,(0,0),inside)
        self.image.paste(layer,(0,0),mask)


@dataclass(frozen=True)
class Pose:
    body: float = 0
    lean: float = 0
    head: float = 0
    nod: float = 0
    tail: float = 0
    gait: str = 'stand'
    step: int = 0
    mouth: str = 'closed'
    eyes: str = 'open'


# Foot endpoints are authored on the same ground line for every weight-bearing
# stride. Walk paws hold their stance longer than their swing; running has a
# distinct stretched, compressed and suspended pose.
WALK = ((4.0,41.35),(2.5,41.35),(1,41.35),(-.5,41.35),(-2.2,41.35),
        (-3.8,41.35),(-1.1,36.9),(2.4,37.5))
RUN_FRONT = ((6,38),(6.5,41.35),(2,41.35),(-4,41.35),
             (-6,38),(-5,34.8),(-.5,34.5),(4.5,36))
RUN_REAR = ((-7,36),(-6,35.7),(1,35.6),(6,38),
            (5,41.35),(-.2,41.35),(-6,41.35),(-8,39.5))


def foot(gait, step, rear, far):
    if gait == 'walk':
        return WALK[(step + (4 if rear else 0) + (4 if far else 0)) % 8]
    if gait == 'run':
        stride = RUN_REAR if rear else RUN_FRONT
        return stride[(step + (1 if far else 0)) % 8]
    if gait == 'stretch':
        return (-3 if rear else 8, 41.35)
    if gait == 'paw' and not rear and not far:
        return (5, 34)
    if gait == 'push':
        return (-4 if rear else 6, 41.35)
    if gait == 'rise':
        return (-7, 38.5) if rear else (4, 30.2)
    if gait == 'apex':
        return (3, 36) if rear else (6, 33.7)
    if gait == 'fall':
        return (-4, 39.6) if rear else (6, 41.35)
    if gait == 'land':
        return (-1, 41.35) if rear else (7, 41.35)
    if gait in ('sit', 'bark'):
        return (4, 41.35) if rear else (2, 41.35)
    if gait == 'hurt':
        return (-3,39.5) if rear else (-1,34.5)
    return (0, 41.35)


def turn(x, y, pivot, degrees, dy=0):
    px, py = pivot
    angle = degrees*pi/180
    vx, vy = x-px, y-py
    return px + vx*cos(angle)-vy*sin(angle), py+vx*sin(angle)+vy*cos(angle)+dy


def leg(cel, pose, body, rear, far):
    x = (15.3 if rear else 34.4) + (2 if far else 0)
    hip_x, hip_y = body(x, (25.2 if rear else 26.0) + (2 if far else 0))
    fx, fy = foot(pose.gait, pose.step, rear, far)
    toe = x + fx
    fy = min(fy,40.15) if far else fy
    if pose.gait in ('sit','bark') and rear:
        hip_x += 1.8
        hip_y += 2
        toe += 2
    knee_x = hip_x + (toe-hip_x)*.52 + (-1.65 if rear else 1.25)
    knee_y = hip_y + (fy-hip_y)*.48
    radius = (4.6 if rear else 3.15) * (.79 if far else 1)
    contour = ((hip_x-radius,hip_y-.9),(hip_x-2.5,knee_y-.7),(knee_x-2,knee_y+1),
               (toe-1.9,fy-3.0),(toe-2,fy-1),(toe-1,fy),(toe+3,fy),
               (toe+4,fy-1.04),(toe+3.9,fy-2.9),(toe+1.8,fy-4.2),
               (knee_x+2.25,knee_y+.5),(hip_x+radius,hip_y))
    palette = (RALPH_FAR if far else RALPH) if cel.ralph else (CREAM_FAR if far else CREAM)
    locks = ((hip_x-1.6,hip_y+1.2,2.5,2.8),
             (knee_x+.4,knee_y-1.4,1.4,3.5),(toe-1.2,fy-3,1.9,1.05))
    cel.coat(contour,palette,identity,locks)
    cel.line(((toe+.65,fy-.4),(toe+1,fy-1.45)),palette[2],identity,2)
    cel.line(((toe+2.46,fy-.52),(toe+2.7,fy-1.5)),palette[2],identity,2)


def identity(x, y):
    return (x, y)


def eye(cel, face, eyes):
    ralph = cel.ralph
    x = 41.3 if ralph else 43.1
    y = 14.45 if ralph else 13.85
    cel.solid(((x-2.9,y+.1),(x-1.9,y-2.1),(x+.25,y-2.5),(x+1.7,y-1.3),
               (x+1.95,y+.7),(x-.3,y+1.8),(x-2.3,y+1.4)),
              '#875239' if ralph else '#bd8257',face)
    eyebrow = ((x-2.9,y-1.87),(x-1.57,y-2.8),(x+.08,y-3.03),(x+1.63,y-2.49))
    cel.line(eyebrow,'#dfaa68' if ralph else '#fff5dd',face,3)
    if eyes == 'closed':
        cel.line(((x-2,y+.2),(x-.8,y+.82),(x+.55,y+.62),(x+1.6,y-.1)),'#38282a',face,3)
        return
    cel.solid(((x-2.02,y-.17),(x-1.57,y-1.25),(x-.04,y-1.69),(x+1.24,y-.88),
               (x+1.48,y+.69),(x+.14,y+1.31),(x-1.33,y+.95)), '#2e2427',face)
    cel.line(((x-.69,y+.73),(x+.05,y+.89),(x+.68,y+.59)),'#694139',face,2)
    cel.solid(((x-.85,y-1.05),(x-.32,y-1.08),(x-.32,y-.59),(x-.90,y-.56)),
              '#fff1d5',face,curved=False)


def draw_face(cel, face, pose):
    ralph = cel.ralph
    mouth = pose.mouth
    head = ((26.8,17.8),(27.4,12.5),(29.8,9.1),(29.9,7.8),(32.8,8.1),
            (34.9,6.1),(37.7,7.1),(40.3,6.2),(43.3,8.3),(45.5,11.3),(46.5,14),
            (47.2,17.3),(46.3,22.8),(44.4,25.4),(40.2,26.3),(35.1,25.9),
            (31.2,24.6),(28.1,22.8)) if ralph else (
            (27.3,19.5),(29.4,13.9),(31.4,10.8),(32.9,8.9),(32.9,7.4),(35.2,7.9),
            (38.2,5.7),(40.7,6.4),(43.5,5.9),(46,8.1),(48.3,10.2),(48.8,14.7),
            (49.2,19.8),(46.9,24.2),(43.7,26.1),(40.2,26.8),(36.6,26.1),
            (32.5,25.7),(30.4,23.1))
    eye_x = 41.3 if ralph else 43.1
    muzzle = ((38.3,18.6),(41.1,16.5),(44.2,16.25),(47.4,16.65),(49.8,18.1),
              (50.8,20.1),(49.4,22.2),(46.2,24.1),(42.6,24.2),(39.4,22.9)) if ralph else (
              (39.4,19.1),(42.2,16.8),(45.6,15.75),(48.8,15.85),(51.4,16.9),
              (54.1,17.7),(54.5,19.5),(53.6,21.65),(50.4,23.45),(47,24.55),
              (43.05,23.95),(40.1,22.6))
    cel.coat(head,RALPH if ralph else CREAM,face,RALPH_CROWN if ralph else JAKE_CROWN)
    cel.coat(muzzle,RALPH_MUZZLE if ralph else MUZZLE,face,(
        (eye_x-2,18.9,2.8,1),(eye_x+.1,20.6,3.0,1.9),(eye_x-.5,17.7,4,1.25),
        (eye_x+2.0,20,3.6,1.25),(eye_x+3,22.4,3.2,-.8)))
    if mouth in ('bark','tongue'):
        lip = 49.4 if ralph else 52.6
        drop = 5.1 if mouth == 'bark' else 3.6
        jaw = ((lip-7.9,21.2),(lip-4.4,21.55),(lip-.5,20.4),(lip+.11,22.65),
               (lip-1.35,21.9+drop),(lip-4.95,22.35+drop),(lip-7.3,21.65+drop))
        cel.coat(jaw,RALPH_MUZZLE if ralph else MUZZLE,face)
        cel.solid(((lip-7.1,21.65),(lip-4,21.9),(lip-.95,21.02),(lip-1.42,24.95),
                   (lip-4.2,21.9+drop),(lip-6.55,24.15)), '#482a2c',face)
        cel.solid(((lip-5.07,23.95),(lip-3.3,23.1),(lip-1.55,22.9),(lip-1.66,25.3),
                   (lip-3.45,26.35),(lip-4.9,25.65)), '#d1837e',face)
        cel.line(((lip-3.7,24.1),(lip-2.7,23.7),(lip-2.3,24.78)), '#f3b5a5',face,2)
        if mouth == 'bark':
            cel.solid(((lip-1.2,21.1),(lip-2.7,21.6),(lip-2.5,22.9)),
                      '#ffe4c7',face,curved=False)
    else:
        lip = 50 if ralph else 53.05
        cel.line(((lip-7.1,21.5),(lip-5.7,22.2),(lip-3.4,22.35),(lip,21.1)),
                 '#694033',face,3)
        cel.line(((lip-6.7,21.1),(lip-5.1,21.8),(lip-2.8,21.9)),
                 '#ae6844',face,2)
    # Nose pads and side glint use opaque stepped edges, like the eyes.
    nose_x = 48.6 if ralph else 52.4
    nose_y = 17.85
    cel.solid(((nose_x-1.98,nose_y-.2),(nose_x-1.15,nose_y-1.48),
               (nose_x+1.02,nose_y-1.82),(nose_x+2.29,nose_y-1.0),
               (nose_x+2.0,nose_y+.09),(nose_x+.27,nose_y+1.4),
               (nose_x-1.34,nose_y+1.19)), '#36272b',face)
    cel.line(((nose_x-.95,nose_y-.71),(nose_x+.31,nose_y-1.12),(nose_x+1.34,nose_y-.72)),
             '#866760',face,3)
    cel.line(((nose_x-.67,nose_y-1.02),(nose_x+.18,nose_y-1.18)), '#c6a795',face,2)
    eye(cel,face,pose.eyes)
    for i in range(3):
        cel.line(((eye_x+1.4+i*1.5,19.75+i*.2),(eye_x+1.66+i*1.5,19.67+i*.2)),
                 '#aa7557' if not ralph else '#8e5539',face,2)
    ear = ((29.6,11.7),(33.4,11.1),(35.55,13.55),(35.9,17.98),
           (34.7,22.2),(35.1,25.1),(32.9,27.7),(29.45,27.4),(26.7,25.1),
           (26.65,20.6),(27.55,16.05)) if ralph else (
           (31.1,12.7),(34.65,12.0),(37.15,14.9),(37.54,18.0),(36.6,21.95),
           (34.13,24.77),(31.32,24.95),(28.77,23.5),(27.7,20.24),(28.47,16.43))
    cel.coat(ear,RALPH_EAR if ralph else APRICOT,face,RALPH_EAR_LOCKS if ralph else JAKE_EAR)


def strawberry(cel, face):
    """The plush is sewn red fabric with Jake's familiar bright green leaves."""
    x=43.9 if cel.ralph else 47.1
    y=22.5
    points=((x-1.9,y+1.6),(x+.2,y+.1),(x+3,y+0.1),(x+5.75,y+1.2),
            (x+7.75,y+3.5),(x+7.16,y+5.95),(x+5.66,y+8.65),(x+3.89,y+10.5),
            (x+1.64,y+10.6),(x-.25,y+8),(x-2.35,y+4.6))
    cel.coat(points,('#672d39','#9d3547','#c44555','#e8656e','#fb8d84','#ffd1a8'),face)
    cel.solid(((x-.35,y+.3),(x+.78,y-1),(x+2.32,y-.67),(x+3.91,y-1.48),
               (x+5.36,y-1.08),(x+5.85,y+.18),(x+7.06,y+1.45),
               (x+4.43,y+1.87),(x+3.61,y+3.37),(x+1.78,y+2.47)),
              '#4a6235',face,curved=False)
    cel.line(((x+1.0,y+.14),(x+2.78,y+.68),(x+4.0,y-.53),(x+5.45,y+.18)),
             '#b9c366',face,3)
    for dx,dy in [(0.1,3.6),(2.15,4.7),(5.24,4.17),(.91,6.52),(3.3,7.32),(5.2,6.2),(2.91,9.1)]:
        cel.line(((x+dx,y+dy),(x+dx+.18,y+dy+.53)), '#ffd49f',face,2)
    cel.line(((x-1,y+4.68),(x+.26,y+6.75),(x+1.34,y+8.45)), '#fc9694',face,2)


def pose_cel(pose, ralph=False):
    cel = Cel(ralph)
    resting = pose.gait=='sleep'
    def body(x,y):
        return x, y+pose.body + (x-24)*pose.lean*.093

    def face(x,y):
        x,y = turn(x,y,(39,20),pose.nod,pose.head)
        return body(x,y)

    def tail(x,y):
        x,y = turn(x,y,(12,22),pose.tail)
        return body(x,y)

    if ralph:
        tail_shape = ((13,20.2),(9.4,19.35),(8.82,16.66),(10.62,14.6),(9.15,12.92),
                      (6.3,13.0),(4.7,15.19),(4.9,18.49),(6.89,21.51),(11.25,23.3))
        body_shape = ((9.85,23.53),(13.5,20.5),(17.65,20.67),(20.35,19.03),
                      (24.46,19.77),(30.48,19.28),(33.5,19.99),(36.8,22.04),(39.0,25.57),
                      (38.65,29.88),(36.96,32.33),(33.1,33.1),(28.27,31.57),
                      (23.23,32.22),(20.23,31.42),(16.22,32.15),(12.2,29.89))
    else:
        tail_shape = ((14.0,21.5),(10.89,21.2),(7.5,20),(6.07,16.19),(4.9,14.57),
                      (3.21,15.17),(3.37,17.2),(2.25,18.12),(3.59,21.2),(6.74,23.32),
                      (10.92,25.39),(14.62,25.45))
        body_shape = ((10.25,23.67),(14.18,20.68),(18.14,20.17),(20.48,18.96),
                      (24.67,19.32),(27.22,18.22),(31.6,18.83),(36.9,19.16),(39.92,24.53),
                      (40.59,28.08),(38.36,31.73),(35,33.18),(31.18,32.44),(28.02,32.11),
                      (24.2,33.03),(20.68,32.52),(16.9,33.75),(13.08,32.44),(9.64,27.98))
    coat = RALPH if ralph else CREAM
    cel.coat(tail_shape,coat,tail,((5,17.4,2,1.1),(6.5,19.7,3,1.7),(9.5,22,2.8,1.5)))
    if not resting:
        leg(cel,pose,body,rear=True,far=True)
        leg(cel,pose,body,rear=False,far=True)
    cel.coat(body_shape,coat,body,RALPH_COAT if ralph else JAKE_COAT)
    if resting:
        cel.coat(((13,28),(18,26),(23,27),(25,29),(29,29.5),(31,31),(29,34),(23,35),
                  (17,35.5),(13,34)),coat,body,((15,29,4,1),(22,31.5,5,1)))
    else:
        leg(cel,pose,body,rear=True,far=False)
        leg(cel,pose,body,rear=False,far=False)
    # Collar lies under the head, anchored to the same outline as the chest.
    collar = ((31.56,21.4),(33.85,24.65),(37.7,26.21),(41.96,25.04),(42.26,27.25),
              (38.89,28.2),(34.6,27.05),(31.11,24.12))
    cel.solid(collar,'#413231' if ralph else '#302b34',face)
    cel.line(((31.91,22.68),(34.07,25.2),(37.57,26.89),(41.35,26.37)),
             '#836043' if ralph else '#594956',face,3)
    cel.solid(((37.76,26.31),(40.26,25.95),(40.8,27.87),(38.1,28.26)),
              '#bf8e4d',face,curved=False)
    cel.solid(((38.5,26.74),(39.79,26.52),(40.06,27.42),(38.69,27.73)),
              '#544039',face,curved=False)
    draw_face(cel,face,pose)
    # Keep the collar buckle readable over low chin poses.
    cel.line(((38.32,27.91),(40.23,27.69)),'#ce9c64',face,2)
    if pose.mouth=='toy':
        strawberry(cel,face)
    return cel.image


def frames():
    yield 'jake_stand', Pose()
    yield 'jake_breathe', Pose(body=-.28,head=.18,tail=12)
    yield 'jake_blink', Pose(head=.22,nod=1.7,eyes='closed')
    yield 'jake_attentive', Pose(head=-1.35,nod=-7.5,tail=21)
    yield 'jake_listen', Pose(head=-.7,nod=5,tail=5,gait='paw')
    yield 'jake_wag', Pose(head=-.35,nod=-2,tail=-15)
    yield 'jake_stretch', Pose(body=3.8, lean=2.15, head=2.6,nod=11,tail=34,gait='stretch')
    yield 'idle0', Pose(body=2.5,lean=-.8,head=-.94,nod=-1,tail=-10,gait='sit')
    yield 'idle1', Pose(body=2.7,lean=-.7,head=-.63,nod=3,tail=4,gait='sit')
    yield 'sit', Pose(body=4.6,lean=-1.85,head=-1.15,nod=-2,tail=-19,gait='sit')
    yield 'sniff', Pose(body=1.4,lean=1.25,head=4.2,nod=14,tail=28,gait='paw')
    yield 'jake_skid', Pose(body=4,lean=.46,head=1,nod=7,tail=-21,gait='push')
    yield 'jump0', Pose(body=-1.5,lean=.2,head=-2.35,nod=-2,tail=15,gait='apex')
    yield 'jump1', Pose(body=-1,lean=-2.45,head=-1.85,nod=-9,tail=-30,gait='rise')
    yield 'jump2', Pose(body=-1,lean=1.4,head=.75,nod=7,tail=27,gait='fall')
    yield 'land', Pose(body=3,lean=.64,head=1.75,nod=7,tail=-14,gait='land')
    yield 'jake_land_hard', Pose(body=5,lean=.79,head=2,nod=13,tail=-24,gait='land',eyes='closed')
    yield 'jake_hurt', Pose(body=-.5,lean=-1.6,head=-.85,nod=-12,tail=-31,gait='hurt',eyes='closed')
    yield 'bark', Pose(body=2.6,lean=-1.5,head=-2.75,nod=-11.5,tail=17,gait='bark',mouth='bark')
    yield 'jake_bark_ready', Pose(body=1.6,lean=-.77,head=-.7,nod=-4,tail=14,gait='bark')
    yield 'jake_bark_close', Pose(body=2.15,lean=-.9,head=-.5,nod=-4,tail=5,gait='bark',mouth='tongue')
    yield 'toy', Pose(body=2.9,lean=-1.28,head=-1.8,nod=-7,tail=17,gait='sit',mouth='toy')
    yield 'jake_toy_wag', Pose(body=2.9,lean=-1.28,head=-1.9,nod=-7.35,tail=-16,gait='sit',mouth='toy')
    yield 'sleep', Pose(body=6.3,lean=-.2,head=5.8,nod=16,tail=-25,gait='sleep',eyes='closed')
    for i in range(8):
        breath = cos(i*pi/2)
        yield f'jake_step{i}', Pose(body=-.31*breath,nod=.75*sin(i*pi/4),
                                   tail=13*sin(i*pi/4),gait='walk',step=i)
        drive = cos((i+1)*pi/4)
        run = Pose(body=-.78-.81*drive,lean=.42*sin(i*pi/4),head=.44*drive,
                   nod=-2.3*drive,tail=23*sin(i*pi/4),gait='run',step=i)
        yield f'run{i}', run
        # Carry frames keep the toy at the authored lip through the stride.
        yield f'jake_carry{i}', replace(run, mouth='toy')


def companion_frames():
    yield 'def_ralph_idle', Pose(tail=8)
    yield 'def_ralph_breathe', Pose(body=-.4,head=-.22,tail=-18)
    yield 'def_ralph_sniff', Pose(body=1.44,lean=.71,head=4.25,nod=19,tail=27,gait='paw')
    yield 'def_ralph_sit', Pose(body=5.1,lean=-1.46,head=-1.9,nod=-1,tail=-21,gait='sit',mouth='tongue')
    yield 'def_ralph_bark', Pose(body=3.5,lean=-1.2,head=-3.0,nod=-8,tail=22,gait='bark',mouth='bark')
    for i in range(8):
        for gait in ('walk','run'):
            response = sin(i*pi/4)
            key = f'def_ralph_{gait}' if i==0 else f'def_ralph_{gait}_{i}'
            yield key, Pose(body=(-.4 if gait=='walk' else -.82) - .58*response,
                            lean=.35*response,head=-.7*response,nod=-3*response,
                            tail=21*response,gait=gait,step=i,mouth='tongue' if gait=='run' else 'closed')


def main():
    for name, pose in frames():
        pose_cel(pose).save(DESTINATION / (name+'.png'), optimize=True)
    for name, pose in companion_frames():
        pose_cel(pose, ralph=True).save(DESTINATION / (name+'.png'), optimize=True)


if __name__ == '__main__':
    main()
