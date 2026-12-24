"""Draw static/assets/images/maps/world_map.png from Natural Earth country outlines.

The map uses the same Mercator bounds as `GameUtils.projectToMap`, so airport pins land on
the right place. Natural Earth data is public domain.

    pip install pillow
    curl -LO https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/ne_50m_admin_0_countries.geojson
    python tools/draw_map.py ne_50m_admin_0_countries.geojson static/assets/images/maps/world_map.png
"""

import json
import math
import sys

from PIL import Image, ImageDraw, ImageFilter

WIDTH, HEIGHT = 1536, 1024
NORTH = 83.0  # degrees; the southern edge follows from the image's aspect ratio
SUPERSAMPLE = 3
BACKGROUND, LAND, BORDER = (4, 8, 18), (30, 39, 58), (255, 183, 77)


def mercator(lat: float) -> float:
    return math.log(math.tan(math.pi / 4 + math.radians(lat) / 2))


TOP = mercator(NORTH)
BOTTOM = TOP - 2 * math.pi * HEIGHT / WIDTH


def project(lon: float, lat: float) -> tuple[float, float]:
    lat = max(min(lat, 85.0), -85.0)
    x = (lon + 180) / 360 * WIDTH
    y = (TOP - mercator(lat)) / (TOP - BOTTOM) * HEIGHT
    return x * SUPERSAMPLE, y * SUPERSAMPLE


def main(source: str, target: str) -> None:
    with open(source, encoding="utf-8") as f:
        features = json.load(f)["features"]
    polygons = []
    for feature in features:
        if feature["properties"].get("ADMIN") == "Antarctica":
            continue
        geometry = feature["geometry"]
        parts = geometry["coordinates"] if geometry["type"] == "MultiPolygon" else [geometry["coordinates"]]
        for polygon in parts:
            polygons.append([[project(lon, lat) for lon, lat in ring] for ring in polygon])

    image = Image.new("RGB", (WIDTH * SUPERSAMPLE, HEIGHT * SUPERSAMPLE), BACKGROUND)
    draw = ImageDraw.Draw(image)
    for outer, *holes in polygons:
        draw.polygon(outer, fill=LAND)
        for hole in holes:
            draw.polygon(hole, fill=BACKGROUND)
    for polygon in polygons:
        for ring in polygon:
            draw.line(ring + [ring[0]], fill=BORDER, width=int(1.4 * SUPERSAMPLE), joint="curve")

    image = image.resize((WIDTH, HEIGHT), Image.LANCZOS)
    image = Image.blend(image, image.filter(ImageFilter.GaussianBlur(2)), 0.25)
    image.save(target, optimize=True)
    south = math.degrees(2 * math.atan(math.exp(BOTTOM)) - math.pi / 2)
    print(f"Wrote {target}: {NORTH} N to {south:.2f} S")


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
