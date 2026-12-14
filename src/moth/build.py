"""Build the one-glyph untitled-moth variable font from the five SVG stages."""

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
from fontTools.pens.recordingPen import RecordingPen
from fontTools.pens.reverseContourPen import ReverseContourPen
from fontTools.pens.transformPen import TransformPen
from fontTools.svgLib.path import parse_path
from fontTools.ttLib import TTFont

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "..", "dist", "fonts", "untitled-moth.woff2")
GLYPH = "M"
AXIS_VALUES = [0, 25, 50, 75, 100]
SCALE = 1000.0 / 1080.0
TRANSFORM = (SCALE, 0, 0, -SCALE, 0, 1080.0 * SCALE)


def load_paths(name):
    root = ET.parse(os.path.join(HERE, name)).getroot()
    paths = []
    for node in root.iter():
        if not node.tag.endswith("path"):
            continue
        pen = RecordingPen()
        parse_path(node.attrib["d"], pen)
        paths.append(pen.value)
    return paths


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


def start_point(ops):
    for op, args in ops:
        if op == "moveTo":
            return args[0]
    return (0, 0)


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


def read_stages():
    stages = []
    for index in range(1, 6):
        paths = load_paths("moth_%d.svg" % index)
        body = left = right = None
        for ops in paths:
            if point_count(ops) > 30:
                body = ops
            elif start_point(ops)[0] < 540:
                left = ops
            else:
                right = ops
        if not body or not left or not right:
            raise ValueError("moth_%d.svg needs body, left and right shapes" % index)
        stages.append({"body": body, "left": left, "right": right})
    return stages


def add_master(stages, index, folder, designspace):
    stage = stages[index]
    ufo = ufoLib2.Font()
    ufo.info.familyName = "untitled-moth"
    ufo.info.styleName = "Regular"
    ufo.info.unitsPerEm = 1000
    ufo.info.ascender = 1000
    ufo.info.descender = 0
    ufo.info.capHeight = 900
    ufo.info.xHeight = 500

    glyph = ufo.newGlyph(GLYPH)
    glyph.width = 1000
    glyph.unicodes = [ord(GLYPH)]
    pen = glyph.getPen()
    replay(stages[0]["body"], ReverseContourPen(TransformPen(pen, TRANSFORM)))
    replay(stage["left"], TransformPen(pen, TRANSFORM))
    replay(stage["right"], TransformPen(pen, TRANSFORM))

    path = os.path.join(folder, "master_%d.ufo" % AXIS_VALUES[index])
    ufo.save(path, overwrite=True)

    source = SourceDescriptor()
    source.path = path
    source.familyName = "untitled-moth"
    source.styleName = "Regular"
    source.location = {"fold": AXIS_VALUES[index]}
    designspace.addSource(source)


def check_compatibility(fonts):
    signatures = []
    for ufo in fonts:
        glyph = ufo[GLYPH]
        signature = []
        for contour in glyph.contours:
            signature.append(tuple(point.type for point in contour.points))
        signatures.append(signature)
    if any(signature != signatures[0] for signature in signatures[1:]):
        raise ValueError("masters have incompatible contours")


def main():
    stages = read_stages()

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
            add_master(stages, index, folder, designspace)
            fonts.append(ufoLib2.Font.open(os.path.join(folder, "master_%d.ufo" % AXIS_VALUES[index])))
        check_compatibility(fonts)

        designspace_path = os.path.join(folder, "moth.designspace")
        designspace.write(designspace_path)
        ttf_path = os.path.join(folder, "moth.ttf")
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
