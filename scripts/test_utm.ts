// Coordinate conversion between WGS84 (Lat, Lng) and UTM Zone 43N (Bengaluru)
function latLngToUtm43N(lat: number, lng: number): [number, number] {
  const a = 6378137.0; // WGS84 major axis
  const f = 1 / 298.257223563;
  const e2 = 2 * f - f * f;
  const k0 = 0.9996;
  const lon0 = 75.0; // Central meridian for UTM Zone 43N is 75° E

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

console.log('UTM coordinates for Greater Bengaluru BBOX:');
console.log('SW (12.75N, 77.35E):', latLngToUtm43N(12.75, 77.35));
console.log('Center (12.9716N, 77.5946E):', latLngToUtm43N(12.9716, 77.5946));
console.log('NE (13.25N, 77.85E):', latLngToUtm43N(13.25, 77.85));
console.log('Sentinel-2 T43PGQ Bbox: [699960, 1390200, 809760, 1500000]');
