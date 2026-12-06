import { fromUrl } from 'geotiff';

function latLngToUtm43N(lat: number, lng: number): [number, number] {
  const a = 6378137.0;
  const f = 1 / 298.257223563;
  const e2 = 2 * f - f * f;
  const k0 = 0.9996;
  const lon0 = 75.0;

  const latRad = (lat * Math.PI) / 180;
  const lonRad = (lng * Math.PI) / 180;
  const lon0Rad = (lon0 * Math.PI) / 180;

  const N = a / Math.sqrt(1 - e2 * Math.sin(latRad) * Math.sin(latRad));
  const T = Math.tan(latRad) * Math.tan(latRad);
  const C = (e2 / (1 - e2)) * Math.cos(latRad) * Math.cos(latRad);
  const A = Math.cos(latRad) * (lonRad - lon0Rad);

  const M = a * ((1 - e2 / 4 - 3 * e2 * e2 / 64 - 5 * e2 * e2 * e2 / 256) * latRad
    - (3 * e2 / 8 + 3 * e2 * e2 / 32 + 45 * e2 * e2 * e2 / 1024) * Math.sin(2 * latRad)
    + (15 * e2 * e2 / 256 + 45 * e2 * e2 * e2 / 1024) * Math.sin(4 * latRad)
    - (35 * e2 * e2 * e2 / 3072) * Math.sin(6 * latRad));

  const x = 500000 + k0 * N * (A + (1 - T + C) * Math.pow(A, 3) / 6
    + (5 - 18 * T + T * T + 72 * C - 58 * (e2 / (1 - e2))) * Math.pow(A, 5) / 120);

  const y = k0 * (M + N * Math.tan(latRad) * (A * A / 2
    + (5 - T + 9 * C + 4 * C * C) * Math.pow(A, 4) / 24
    + (61 - 58 * T + T * T + 600 * C - 330 * (e2 / (1 - e2))) * Math.pow(A, 6) / 720));

  return [x, y];
}

async function testNdviExtraction() {
  const b04Url = 'https://e84-earth-search-sentinel-data.s3.us-west-2.amazonaws.com/sentinel-2-c1-l2a/43/P/GQ/2024/3/S2A_T43PGQ_20240328T051856_L2A/B04.tif';
  const b08Url = 'https://e84-earth-search-sentinel-data.s3.us-west-2.amazonaws.com/sentinel-2-c1-l2a/43/P/GQ/2024/3/S2A_T43PGQ_20240328T051856_L2A/B08.tif';
  const sclUrl = 'https://e84-earth-search-sentinel-data.s3.us-west-2.amazonaws.com/sentinel-2-c1-l2a/43/P/GQ/2024/3/S2A_T43PGQ_20240328T051856_L2A/SCL.tif';

  console.log('Loading B04 (Red) and B08 (NIR) from AWS Open Data...');
  const [b04Tiff, b08Tiff, sclTiff] = await Promise.all([
    fromUrl(b04Url),
    fromUrl(b08Url),
    fromUrl(sclUrl)
  ]);

  // Use overview level 3 (approx ~344x344 for entire 109km tile, ~320m resolution)
  // This provides ~49 pixels inside each 2.2km x 2.2km grid cell!
  const b04Count = await b04Tiff.getImageCount();
  const ovIndex = b04Count - 1;

  const [b04Img, b08Img, sclImg] = await Promise.all([
    b04Tiff.getImage(ovIndex),
    b08Tiff.getImage(ovIndex),
    sclTiff.getImage(await sclTiff.getImageCount() - 1)
  ]);

  const width = b04Img.getWidth();
  const height = b04Img.getHeight();
  const mainImg = await b04Tiff.getImage(0);
  const [minX, minY, maxX, maxY] = mainImg.getBoundingBox();
  console.log(`Overview Grid: ${width} x ${height} pixels covering [${minX}, ${minY}, ${maxX}, ${maxY}]`);

  const [redRasters, nirRasters, sclRasters] = await Promise.all([
    b04Img.readRasters(),
    b08Img.readRasters(),
    sclImg.readRasters()
  ]);

  const redData = redRasters[0];
  const nirData = nirRasters[0];
  const sclData = sclRasters[0];

  console.log('Data loaded. Testing sample point at Lalbagh (12.95N, 77.58E)...');
  const [utmX, utmY] = latLngToUtm43N(12.95, 77.58);
  const px = Math.floor(((utmX - minX) / (maxX - minX)) * width);
  const py = Math.floor(((maxY - utmY) / (maxY - minY)) * height);

  const idx = py * width + px;
  const red = redData[idx];
  const nir = nirData[idx];
  const scl = sclData[idx];
  const ndvi = (nir - red) / (nir + red);

  console.log(`Lalbagh pixel (${px}, ${py}): Red=${red}, NIR=${nir}, SCL=${scl}, Calculated NDVI=${ndvi.toFixed(4)}`);
}

testNdviExtraction().catch(console.error);
