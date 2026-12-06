const fs = require('fs');
const lines = fs.readFileSync('stitch-source/gis-map/code.html', 'utf8').split('\n');

for (let i = 0; i < lines.length; i++) {
  const line = lines[i];
  if (line.includes('id="viewport-canvas"')) console.log('viewport-canvas on line:', i + 1);
  if (line.includes('LEFT CONTROL DRAWER')) console.log('LEFT CONTROL DRAWER on line:', i + 1);
  if (line.includes('FLOATING OBSERVATION DETAIL')) console.log('FLOATING OBSERVATION DETAIL on line:', i + 1);
  if (line.includes('OBSERVATORY BOTTOM CONTROL')) console.log('OBSERVATORY BOTTOM CONTROL on line:', i + 1);
  if (line.includes('Compass Rose')) console.log('Compass Rose on line:', i + 1);
}
