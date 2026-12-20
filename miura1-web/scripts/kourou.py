"""Rebuild MIURA 5's local surface and imagery. Requires rasterio, numpy and Pillow."""
import json
import math
from pathlib import Path
import numpy as np
from PIL import Image
import rasterio
from rasterio.transform import from_origin
from rasterio.warp import reproject, Resampling, transform_bounds
from rasterio.windows import from_bounds, Window

ROOT = Path(__file__).resolve().parents[1]
DEM = "https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N05_00_W053_00_DEM"
SCENE = ("https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/"
         "22/N/BL/2026/10/S2C_22NBL_20261007_0_L2A/")
LON, LAT = -(52 + 45/60 + 8/3600), 5 + 14/60


def extract_surface():
    with rasterio.open(DEM + "/Copernicus_DSM_COG_10_N05_00_W053_00_DEM.tif") as src:
        row, col = src.index(LON, LAT)
        assert src.crs.to_epsg() == 4326 and (row, col) == (2760, 892)
        window = Window(col-10, row-10, 21, 21)
        grid = src.read(1, window=window, masked=True)
        assert grid.count() == 441 and np.isfinite(grid).all()
        lon, lat = src.xy(row, col)
        assert abs(lon-LON) < 1e-8 and abs(lat-LAT) < 1e-8
        values = np.rint(grid*100).astype(int).tolist()
        print("Surface in cm:", min(map(min, values)), values[10][10], max(map(max, values)))
        (ROOT / "src/data/kourouSurface.json").write_text(
            "[\n" + ",\n".join("  " + json.dumps(r) for r in values) + "\n]\n")


def extract_image():
    # Match the existing 2 x 3 tile footprint in Web Mercator.
    radius = math.pi*6378137
    step = 2*radius / (256*2**14)
    dst = from_origin(5790*256*step-radius, radius-7952*256*step, step, step)
    bounds = rasterio.transform.array_bounds(768, 512, dst)
    with rasterio.open(SCENE + "SCL.tif") as src:
        x, y = rasterio.warp.transform("EPSG:4326", src.crs, [LON], [LAT])
        i, j = src.index(x[0], y[0])
        classes = src.read(1, window=Window(j-13, i-13, 27, 27))
        print("Central SCL classes:", np.unique(classes, return_counts=True))
        assert not np.isin(classes, [0, 1, 3, 8, 9, 10]).any()
    with rasterio.open(SCENE + "TCI.tif") as src:
        window = from_bounds(*transform_bounds("EPSG:3857", src.crs, *bounds), src.transform)
        window = Window(int(window.col_off)-2, int(window.row_off)-2,
                        math.ceil(window.width)+5, math.ceil(window.height)+5)
        rgb = src.read(window=window)
        output = np.zeros((3, 768, 512), dtype=np.uint8)
        reproject(rgb, output, src_transform=src.window_transform(window), src_crs=src.crs,
                  dst_transform=dst, dst_crs="EPSG:3857", resampling=Resampling.bilinear)
        assert output.any(axis=0).all()
        Image.fromarray(output.transpose(1, 2, 0)).save(
            ROOT / "public/textures/miura5/kourou-20261007.jpg", quality=94)


if __name__ == "__main__":
    with rasterio.Env(GDAL_DISABLE_READDIR_ON_OPEN="EMPTY_DIR", CPL_VSIL_CURL_ALLOWED_EXTENSIONS=".tif"):
        extract_surface()
        extract_image()
