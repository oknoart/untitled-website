import math
import os
import subprocess
import sys
import tempfile
from xml.etree import ElementTree as ET

import ufoLib2
from fontTools.designspaceLib import (
    AxisDescriptor,
    DesignSpaceDocument,
    SourceDescriptor,
)
from fontTools.pens.areaPen import AreaPen
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.normpath(os.path.join(HERE, "..", "..", "dist", "fonts", "untitled-critters.woff2"))
AXIS_VALUES = [0, 25, 50, 75, 100]
SCALE = 1000.0 / 1080.0
TRANSFORM = (SCALE, 0, 0, -SCALE, 0, 1080.0 * SCALE)
KAPPA = 0.5522847498
FRONT_TRANSFORMS = [
    {"L": (0.0, 0.0, 0.0), "R": (0.0, 0.0, 0.0)},
    {"L": (-4.9238, -37.037, 43.353), "R": (-4.9263, -36.601, 52.685)},
    {"L": (-10.0274, -71.193, 91.069), "R": (-10.0356, -69.508, 110.856)},
    {"L": (-15.0946, -100.692, 141.405), "R": (-14.9267, -96.202, 168.662)},
    {"L": (-20.0202, -125.178, 192.912), "R": (-20.0388, -118.506, 231.707)},
]


def parse_path_ops(d):
    pen = RecordingPen()
    parse_path(d, pen)
    return pen.value


def circle_ops(cx, cy, r):
    k = KAPPA * r
    return [
        ("moveTo", ((cx, cy - r),)),
        ("curveTo", ((cx + k, cy - r), (cx + r, cy - k), (cx + r, cy))),
        ("curveTo", ((cx + r, cy + k), (cx + k, cy + r), (cx, cy + r))),
        ("curveTo", ((cx - k, cy + r), (cx - r, cy + k), (cx - r, cy))),
        ("curveTo", ((cx - r, cy - k), (cx - k, cy - r), (cx, cy - r))),
        ("closePath", ()),
    ]


def load_shapes(name):
    root = ET.parse(os.path.join(HERE, name)).getroot()
    shapes = []
    for node in root.iter():
        tag = node.tag.split("}")[-1]
        if tag == "path":
            shapes.append(parse_path_ops(node.attrib["d"]))
        elif tag == "circle":
            shapes.append(circle_ops(float(node.attrib["cx"]), float(node.attrib["cy"]), float(node.attrib["r"])))
    return shapes


def point_count(ops):
    total = 0
    for op, args in ops:
        if op in ("moveTo", "lineTo"):
            total += 1
        elif op == "curveTo":
            total += 3
        elif op == "qCurveTo":
            total += len(args)
    return total


def start_x(ops):
    for op, args in ops:
        if op == "moveTo":
            return args[0][0]


def signed_area(ops):
    pen = AreaPen()
    replay(ops, pen)
    return abs(pen.value)


def replay(ops, pen):
    current = None
    for op, args in ops:
        if op == "moveTo":
            pen.moveTo(args[0])
            current = args[0]
        elif op == "lineTo":
            pen.lineTo(args[0])
            current = args[0]
        elif op == "curveTo":
            pen.curveTo(args[0], args[1], args[2])
            current = args[2]
        elif op == "qCurveTo":
            if len(args) != 2:
                raise ValueError("expected a single quadratic control point")
            control, end = args
            c1 = (
                current[0] + 2.0 / 3.0 * (control[0] - current[0]),
                current[1] + 2.0 / 3.0 * (control[1] - current[1]),
            )
            c2 = (
                end[0] + 2.0 / 3.0 * (control[0] - end[0]),
                end[1] + 2.0 / 3.0 * (control[1] - end[1]),
            )
            pen.curveTo(c1, c2, end)
            current = end
        elif op == "closePath":
            pen.closePath()


def transform_ops(ops, angle, tx, ty):
    c = math.cos(math.radians(angle))
    s = math.sin(math.radians(angle))
    out = []
    for op, args in ops:
        if op == "closePath":
            out.append((op, args))
            continue
        points = []
        for x, y in args:
            points.append((x * c - y * s + tx, x * s + y * c + ty))
        out.append((op, tuple(points)))
    return out


def read_moth_stages():
    stages = []
    for index in range(1, 6):
        paths = load_shapes("moth_%d.svg" % index)
        body = left = right = None
        for ops in paths:
            if point_count(ops) > 30:
                body = ops
            elif start_x(ops) < 540:
                left = ops
            else:
                right = ops
        if not body or not left or not right:
            raise ValueError("moth_%d.svg needs body, left and right shapes" % index)
        stages.append({"body": body, "left": left, "right": right})
    return stages


def classify_legs(paths):
    legs = {"L": [], "R": []}
    for ops in paths:
        legs["L" if start_x(ops) < 540 else "R"].append((signed_area(ops), ops))
    result = {}
    for side in ("L", "R"):
        ordered = sorted(legs[side], key=lambda item: item[0])
        result[side + "front"] = ordered[0][1]
        result[side + "mid"] = ordered[1][1]
        result[side + "back"] = ordered[2][1]
    return result


def read_ant_stages():
    reference = load_shapes("ant_1.svg")
    static = reference[:5]
    reference_legs = classify_legs(reference[5:])
    stages = []
    for index in range(5):
        shapes = load_shapes("ant_%d.svg" % (index + 1))
        legs = classify_legs(shapes[5:])
        transform = FRONT_TRANSFORMS[index]
        for side in ("L", "R"):
            angle, tx, ty = transform[side]
            legs[side + "front"] = transform_ops(reference_legs[side + "front"], angle, tx, ty)
        stages.append(
            static
            + [
                legs["Lfront"],
                legs["Lmid"],
                legs["Lback"],
                legs["Rfront"],
                legs["Rmid"],
                legs["Rback"],
            ]
        )
    return stages


def add_glyph(ufo, name, draw):
    glyph = ufo.newGlyph(name)
    glyph.width = 1000
    glyph.unicodes = [ord(name)]
    pen = glyph.getPen()
    draw(pen)
    return glyph


def add_master(moth_stages, ant_stages, index, folder, designspace):
    ufo = ufoLib2.Font()
    ufo.info.familyName = "untitled-critters"
    ufo.info.styleName = "Regular"
    ufo.info.unitsPerEm = 1000
    ufo.info.ascender = 1000
    ufo.info.descender = 0

    moth_stage = moth_stages[index]

    def draw_moth(pen):
        replay(moth_stages[0]["body"], ReverseContourPen(TransformPen(pen, TRANSFORM)))
        replay(moth_stage["left"], TransformPen(pen, TRANSFORM))
        replay(moth_stage["right"], TransformPen(pen, TRANSFORM))

    def draw_ant(pen):
        for ops in ant_stages[index]:
            replay(ops, TransformPen(pen, TRANSFORM))

    add_glyph(ufo, "M", draw_moth)
    add_glyph(ufo, "A", draw_ant)

    path = os.path.join(folder, "master_%d.ufo" % AXIS_VALUES[index])
    ufo.save(path, overwrite=True)

    source = SourceDescriptor()
    source.path = path
    source.familyName = "untitled-critters"
    source.styleName = "Regular"
    source.location = {"fold": AXIS_VALUES[index]}
    designspace.addSource(source)
    return ufo


def glyph_signature(ufo, name):
    return [tuple(point.type for point in contour.points) for contour in ufo[name].contours]


def check_compatibility(fonts):
    for name in ("M", "A"):
        base = glyph_signature(fonts[0], name)
        if any(glyph_signature(ufo, name) != base for ufo in fonts[1:]):
            raise ValueError("%s masters have incompatible contours" % name)


def main():
    moth_stages = read_moth_stages()
    ant_stages = read_ant_stages()

    with tempfile.TemporaryDirectory() as folder:
        fonts = []
        designspace = DesignSpaceDocument()
        axis = AxisDescriptor()
        axis.name = "fold"
        axis.tag = "fold"
        axis.minimum = AXIS_VALUES[0]
        axis.default = AXIS_VALUES[0]
        axis.maximum = AXIS_VALUES[-1]
        designspace.addAxis(axis)

        for index in range(len(AXIS_VALUES)):
            fonts.append(add_master(moth_stages, ant_stages, index, folder, designspace))
        check_compatibility(fonts)

        designspace_path = os.path.join(folder, "critters.designspace")
        designspace.write(designspace_path)
        ttf_path = os.path.join(folder, "critters.ttf")
        subprocess.run(
            [sys.executable, "-m", "fontmake", "-m", designspace_path, "-o", "variable", "--output-path", ttf_path],
            check=True,
        )

        font = TTFont(ttf_path)
        font.flavor = "woff2"
        font.save(OUT)

    print(OUT, os.path.getsize(OUT))


if __name__ == "__main__":
    main()
