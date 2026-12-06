import { fromUrl } from 'geotiff';

async function testTiff() {
  const sclUrl = 'https://e84-earth-search-sentinel-data.s3.us-west-2.amazonaws.com/sentinel-2-c1-l2a/43/P/GQ/2024/3/S2A_T43PGQ_20240328T051856_L2A/SCL.tif';
  console.log('Opening SCL COG from S3...');
  const tiff = await fromUrl(sclUrl);
  const count = await tiff.getImageCount();
  console.log(`Number of images (full res + overviews): ${count}`);
  const first = await tiff.getImage(0);
  console.log(`Full resolution size: ${first.getWidth()} x ${first.getHeight()}`);
  const bbox = first.getBoundingBox();
  console.log(`Bounding Box (UTM):`, bbox);
  
  // Last overview (lowest resolution, fast to read whole tile)
  const lastOverview = await tiff.getImage(count - 1);
  console.log(`Overview size: ${lastOverview.getWidth()} x ${lastOverview.getHeight()}`);
  const rasters = await lastOverview.readRasters();
  console.log('Rasters loaded for overview! Total pixels:', rasters[0].length);

  // Class counts in SCL
  const classes: Record<number, number> = {};
  for (let i = 0; i < rasters[0].length; i++) {
    const val = rasters[0][i];
    classes[val] = (classes[val] || 0) + 1;
  }
  console.log('Scene Classification (SCL) pixel counts in overview:');
  // SCL legend: 0=No Data, 1=Saturated, 2=Dark Area, 3=Cloud Shadow, 4=Vegetation, 5=Bare Soil, 6=Water, 7=Unclassified, 8=Cloud Med, 9=Cloud High, 10=Cirrus, 11=Snow
  console.log(classes);
}

testTiff().catch(console.error);
