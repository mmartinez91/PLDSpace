# Regional map provenance

`iberia.jpg`: NASA GIBS, BlueMarble_ShadedRelief_Bathymetry. Retrieved 2026-09-10.
WMS 1.1.1 / EPSG:4326, bounds west=-10, south=34, east=5, north=45;
3072 × 2252 pixels, 792739 bytes. Only the Iberian region is requested and stored.

Source request:
https://gibs.earthdata.nasa.gov/wms/epsg4326/best/wms.cgi?SERVICE=WMS&VERSION=1.1.1&REQUEST=GetMap&LAYERS=BlueMarble_ShadedRelief_Bathymetry&STYLES=&FORMAT=image/jpeg&SRS=EPSG:4326&BBOX=-10,34,5,45&WIDTH=3072&HEIGHT=2252

Image credit: NASA Earth Observatory / Blue Marble. Base-map information:
https://science.nasa.gov/earth/earth-observatory/blue-marble-next-generation/base-topography-bathymetry/

This is composite geographic context, not imagery from the launch date or
survey-grade terrain. The regional layers below add local relief.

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
Las capas 10 y 12 dan contexto regional. La de nivel 14 se usa como respaldo si
falla la descarga de la imagen de 2026. La licencia MIT del código no se extiende
a estos recursos.

### Kourou · 7 de octubre de 2026

Contains modified Copernicus Sentinel data 2026.
[Condiciones de uso de Sentinel](https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice).
La imagen `miura5/kourou-20261007.jpg` procede del
[producto Sentinel-2C L2A](https://earth-search.aws.element84.com/v1/collections/sentinel-2-l2a/items/S2C_22NBL_20261007_0_L2A)
`S2C_MSIL2A_20261007T135701_N0513_R067_T22NBL_20261007T171603.SAFE`.
Se recortó la composición de color natural TCI de 10 m, se reproyectó de UTM 22N
a Web Mercator y se codificó en JPEG. Las 27 × 27 muestras centrales de la
clasificación SCL a 20 m corresponden a vegetación o suelo descubierto. Hay nubes
fuera de esa ventana. La escena no representa condiciones en directo.

### Elevación local

[Copernicus DEM GLO-30, licencia y atribución](https://dataspace.copernicus.eu/explore-data/data-collections/copernicus-contributing-missions/collections-description/COP-DEM).

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

Se extrajeron 21 × 21 muestras de N05 W053 a un segundo de arco, de norte a sur
y de oeste a este. Se guardan en centímetros redondeados en
`src/data/kourouSurface.json`. Esa unidad de almacenamiento no indica precisión
centimétrica. El modelo de superficie incluye copas y edificios y es anterior
a la escena óptica. La malla de 512 × 512 m interpola las cotas respecto al centro
(7,10 m), sin exageración vertical. Se suaviza la transición alrededor de la
plataforma y su acceso nivelados. El encaje de la torre y los árboles es artístico.

Para reproducir ambos recortes desde los GeoTIFF públicos, ejecutar
`python scripts/kourou.py` desde miura1-web con Rasterio, NumPy y Pillow.
El proceso es independiente de la compilación web.

## MIURA 1 · El Arenosillo y golfo de Cádiz

Para regenerar estas capas desde miura1-web, ejecutar `python3 scripts/arenosillo.py`
con NumPy, Rasterio, Pillow, conexión y el mosaico huelva-detail.webp anterior.
Los límites están en grados WGS84 (oeste, sur, este, norte). Las matrices JSON
contienen metros redondeados, de norte a sur y de oeste a este. Estos datos se
distribuyen bajo sus propias condiciones, fuera de la MIT del código.

### Costa de Huelva

Contains modified Copernicus Sentinel data 2025.
[Condiciones Sentinel](https://sentinels.copernicus.eu/documents/247904/690755/Sentinel_Data_Legal_Notice).
[Sentinel-2B L2A, S2B_29SPB_20250803_0_L2A](https://sentinel-cogs.s3.us-west-2.amazonaws.com/sentinel-s2-l2a-cogs/29/S/PB/2025/8/S2B_29SPB_20250803_0_L2A/TCI.tif),
3 de agosto de 2025, 11:20 UTC. huelva-s2.webp (1600 × 1280) es un recorte
en color natural reproyectado de UTM 29N a (-7.15, 36.99, -6.67, 37.30),
con interpolación bilineal y transparencia gradual en bordes y mar según ETOPO.

### Superficie de El Arenosillo

[Copernicus DEM GLO-30](https://registry.opendata.aws/copernicus-dem/),
N37 W007, un segundo de arco. arenosilloSurface.json contiene 161 × 161
nodos interpolados en (-6.76, 37.075, -6.716, 37.119).
[Licencia de Copernicus WorldDEM-30](https://documentation.dataspace.copernicus.eu/APIs/SentinelHub/Data/DEM/resources/license/License-COPDEM-30.pdf).

produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.

The organisations in charge of the Copernicus programme by law or by delegation do not incur any liability for any use of the Copernicus WorldDEM-30

### Golfo de Cádiz

NOAA National Centers for Environmental Information. 2022.
[ETOPO 2022 15 Arc-Second Global Relief Model](https://doi.org/10.25921/fd45-gt74).
NOAA National Centers for Environmental Information. Consulta del 21 de diciembre de 2026.
[Metadatos y licencia CC0 1.0](https://www.ncei.noaa.gov/metadata/geoportal/rest/metadata/item/gov.noaa.ngdc.mgg.dem%3Aetopo_2022/html).
cadizRelief.json contiene 241 × 241 nodos de la tesela N45W015 remuestreados
a 37,5 segundos de arco en (-8, 35.8, -5.5, 38.3). cadiz.webp (2048 × 2048)
combina sombreado del relieve y color según profundidad con el mosaico modificado
huelva-detail.webp, © Instituto Geográfico Nacional de España y productores
colaboradores, [PNOA / Sentinel-2](https://www.ign.es/web/politica-datos),
[CC BY 4.0](https://creativecommons.org/licenses/by/4.0/). Uso ilustrativo.
No apto para navegación.
