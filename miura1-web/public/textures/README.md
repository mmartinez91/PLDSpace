# Regional map provenance

`iberia.jpg`: NASA GIBS, BlueMarble_ShadedRelief_Bathymetry. Retrieved 2026-09-10.
WMS 1.1.1 / EPSG:4326, bounds west=-10, south=34, east=5, north=45;
3072 × 2252 pixels, 792739 bytes. Only the Iberian region is requested and stored.

Source request:
https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=BlueMarble_ShadedRelief_Bathymetry&STYLES=&FORMAT=image/jpeg&SRS=EPSG:4326&BBOX=-10,34,5,45&WIDTH=3072&HEIGHT=2252

Image credit: NASA Earth Observatory / Blue Marble. Base-map information:
https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/

This is composite geographic context, not imagery from the launch date or
survey-grade terrain. The mesh retains spherical curvature but does not displace
terrain elevation. The previous worldwide texture is removed. The regional
texture loads only when a geographic view is opened, then remains cached.

## IGN detail layers (2026-09-10)

Source: https://www.ign.es/wms-inspire/pnoa-ma
WMS 1.1.1, OI.OrthoimageCoverage, EPSG:4326, transparent PNG response;
converted to WebP quality 88 with unchanged dimensions and alpha.

| File | Bounds west,south,east,north | Pixels | Bytes |
| --- | --- | --- | --- |
| spain-detail.webp | -10,34,5,45 | 4096×3004 | 1004546 |
| huelva-detail.webp | -8,35.8,-5.5,38.3 | 3072×3072 | 1045356 |
| arenosillo-detail.webp | -6.76,37.075,-6.716,37.119 | 2048×2048 | 1221674 |

Request template: ?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=OI.OrthoimageCoverage&STYLES=&FORMAT=image/png&TRANSPARENT=TRUE&SRS=EPSG:4326&BBOX={bounds}&WIDTH={width}&HEIGHT={height}

PNOA maxima actualidad / Sentinel-2 mosaic, CC BY 4.0, © Instituto Geográfico
Nacional de España and contributing producers. Service capabilities archived in
`docs/pnoa-capabilities.xml` at repository root. Licence:
https://www.ign.es/web/politica-datos

The service selects imagery according to request scale. These are not three
upsampled versions of Blue Marble. Approximate exported ground sampling at
37° N: coast 72×91 m/pixel, launch area 1.9×2.4 m/pixel. This does not assert
survey accuracy, original sensor resolution or acquisition in 2023. The site
coordinates remain approximate. National coverage can show mosaic/coverage seams.
| launch-close.webp | -6.7405,37.0945,-6.7355,37.0995 | 2048×2048 | 1289668 |

The final close-up export samples approximately 0.22×0.27 m/pixel at this
latitude. This is export sampling, not a claim of positional accuracy or a
verified acquisition date. It loads within about 765 m of the launch reference.
All four IGN WebP layers total 4561244 bytes (about 4.6 MB); no world imagery is
requested from IGN. NASA remains the fallback outside the IGN coverage.

## MIURA 5 · Imágenes satelitales

**Tierra** — NASA Earth Observatory, Reto Stöckli, NASA Goddard Space Flight Center.
[Blue Marble Next Generation](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/),
[mapa base de julio de 2004](https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-map/).
El [JPEG original](https://assets.science.nasa.gov/content/dam/science/esd/eo/images/bmng/bmng-base/july/world.200407.3x5400x2700.jpg)
se distribuye como `miura5/world-200407.jpg` en proyección equirectangular de 5400 × 2700.
Uso divulgativo con reconocimiento de autoría según las
[directrices de la NASA](https://www.nasa.gov/nasa-brand-center/images-and-media/).
La NASA no patrocina este sitio.

**Kourou** — [EOxCloudless](https://cloudless.eox.at/) by EOX IT Services GmbH
(Contains modified Copernicus Sentinel data 2016).
La capa de 2016 se publica bajo [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/)
según el [catálogo WMTS de EOX](https://tiles.maps.eox.at/wmts/1.0.0/WMTSCapabilities.xml),
identificador `s2cloudless_3857`. Los JPEG conservan su licencia de origen.
Las teselas `miura5/sat-{z}-{fila}-{columna}.jpg` proceden de
`https://tiles.maps.eox.at/wmts/1.0.0/s2cloudless_3857/default/g/{z}/{fila}/{columna}.jpg`.

| Nivel | Filas | Columnas |
|---|---|---|
| 10 | 496–497 | 361–362 |
| 12 | 1987–1988 | 1447–1448 |
| 14 | 7952–7954 | 5790–5791 |

El navegador une las teselas, transforma las coordenadas geográficas a Web Mercator
y mezcla las escalas e iluminación sobre una esfera. En el suelo se recorta una
zona de 512 m centrada en la [referencia publicada para ELM-Diamant](https://politique.pappers.fr/commune/document/9bcd1d8ac249574120c10400795dd306).
La capa de 2016 precede a la plataforma de MIURA 5. Las construcciones, árboles,
relieve, nubes y posición de vuelo son ilustrativos. La licencia MIT del código
no se extiende a estas imágenes.
