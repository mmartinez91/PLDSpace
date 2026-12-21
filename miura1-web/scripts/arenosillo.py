"""Reproject public rasters. Run with numpy, Pillow and rasterio, see textures/README.md."""
import json
from pathlib import Path
from tempfile import TemporaryDirectory
from urllib.request import urlretrieve
import numpy as np
from PIL import Image
import rasterio as rio
from rasterio.warp import reproject, transform_bounds, Resampling
from rasterio.windows import from_bounds
from rasterio.transform import from_origin

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public/textures'
DEM = 'Copernicus_DSM_COG_10_N37_00_W007_00_DEM'
TCI = 'https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/29/S/PB/2025/8/S2B_29SPB_20250803_0_L2A/TCI.tif'
GULF = (-8, 35.8, -5.5, 38.3)
SITE = (-6.76, 37.075, -6.716, 37.119)
COAST = (-7.15, 36.99, -6.67, 37.30)


def samples(src, bounds, w, h, nodes=False):
    west, south, east, north = bounds
    dx, dy = (east-west)/(w-int(nodes)), (north-south)/(h-int(nodes))
    transform = from_origin(west-nodes*dx/2, north+nodes*dy/2, dx, dy)
    data = np.full((src.count,h,w),np.nan,dtype='float32')
    reproject(rio.band(src,list(range(1,src.count+1))), data,
              dst_crs='EPSG:4326', dst_transform=transform,
              dst_nodata=np.nan, resampling=Resampling.bilinear)
    assert np.isfinite(data).all()
    return data


def grid(src, name, bounds, size):
    heights = samples(src,bounds,size,size,True)[0]
    print(name, heights.min(), heights.max(), heights[size//2,size//2])
    (ROOT / 'src/data' / (name+'.json')).write_text(json.dumps(
        np.rint(heights).astype(int).tolist(),separators=(',',':'))+'\n')


def extract(folder):
    folder = Path(folder)
    for name,url in [('site-cop','https://copernicus-dem-30m.s3.amazonaws.com/Copernicus_DSM_COG_10_N37_00_W007_00_DEM/Copernicus_DSM_COG_10_N37_00_W007_00_DEM.tif'),('gulf-etopo','https://www.ngdc.noaa.gov/mgg/global/relief/ETOPO2022/data/15s/15s_surface_elev_gtif/ETOPO_2022_v1_15s_N45W015_surface.tif')]:
        path = folder / (name+'.tif')
        if not path.exists():
            urlretrieve(url,path)
    with rio.open(folder/'site-cop.tif') as src:
        grid(src,'arenosilloSurface',SITE,161)
    with rio.open(folder/'gulf-etopo.tif') as src:
        grid(src,'cadizRelief',GULF,241)
        n = 2048
        z = samples(src,GULF,n,n)[0]
        # Depth colours and restrained hillshade, never a displaced ocean surface.
        dy,dx = np.gradient(z)
        shade = np.clip(1+(dx+dy)*.005,.68,1.22)
        deep = np.clip(np.log1p(np.maximum(0,-z))/8,0,1)
        rgb = np.stack([28-21*deep,136-111*deep,158-95*deep],axis=-1)
        rgb[z>0] = [111,112,81]
        photo = np.asarray(Image.open(OUT/'huelva-detail.webp').resize((n,n)))
        blend = photo[:,:,3:4]/255*np.where(z[:,:,None]<0,.34,1)
        result = (rgb*(1-blend)+photo[:,:,:3]*blend)*shade[:,:,None]
        tile = Image.fromarray(result.clip(0,255).astype('uint8'))
        y,x = np.ogrid[:n,:n]
        fade = np.minimum(np.minimum(x,n-1-x),np.minimum(y,n-1-y))
        tile.putalpha(Image.fromarray((fade*1.6).clip(0,255).astype('uint8')))
        tile.save(OUT/'cadiz.webp',quality=86)
        depth = samples(src,COAST,1600,1280)[0]
    with rio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR'), rio.open(TCI) as src:
        # Use the 20 m overview, then resample the geographic crop.
        window = from_bounds(*transform_bounds('EPSG:4326',src.crs,-7.16,36.98,-6.66,37.31),src.transform).round_offsets().round_lengths()
        a = src.read(window=window,out_shape=(3,int(window.height/2),int(window.width/2)),resampling=Resampling.bilinear)
        with rio.open(folder/'pb.tif','w',driver='GTiff',width=a.shape[2],height=a.shape[1],count=3,dtype='uint8',crs=src.crs,transform=src.window_transform(window)*rio.Affine.scale(window.width/a.shape[2],window.height/a.shape[1])) as d:
            d.write(a)
    with rio.open(folder/'pb.tif') as src:
        image = samples(src,COAST,1600,1280).transpose(1,2,0)
        assert not np.any(image.max(axis=2)==0)
        tile = Image.fromarray(image.astype('uint8'))
        y,x = np.indices((1280,1600))
        fade = np.minimum.reduce([x,y,1599-x,1279-y])/112
        water = np.clip((depth+28)/24,0,1)
        tile.putalpha(Image.fromarray((255*fade.clip(0,1)*water).astype('uint8')))
        tile.save(OUT/'huelva-s2.webp',quality=88)


if __name__ == '__main__':
    with TemporaryDirectory() as temp:
        extract(temp)
