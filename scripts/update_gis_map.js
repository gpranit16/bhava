const fs = require('fs');

const original = fs.readFileSync('stitch-source/gis-map/code.html', 'utf8');

// 1. Inject Leaflet & MarkerCluster in <head>
const leafletAssets = `
<link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.css"/>
<link rel="stylesheet" href="https://unpkg.com/leaflet.markercluster@1.5.3/dist/MarkerCluster.Default.css"/>
<script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
<script src="https://unpkg.com/leaflet.markercluster@1.5.3/dist/leaflet.markercluster.js"></script>
<style>
  /* Leaflet custom dark theme & marker styling */
  .leaflet-container {
    background: #0f2718 !important;
    font-family: 'Source Sans 3', sans-serif;
  }
  .leaflet-bar a {
    background-color: #151e15 !important;
    color: #e6f1e2 !important;
    border-color: #253d2c !important;
  }
  .leaflet-bar a:hover {
    background-color: #253d2c !important;
    color: #fea04f !important;
  }
  .leaflet-popup-content-wrapper, .leaflet-popup-tip {
    background: #151e15 !important;
    color: #e6f1e2 !important;
    border: 1px solid #253d2c;
    border-radius: 0px !important;
    box-shadow: 0 4px 20px rgba(0,0,0,0.6);
  }
  .leaflet-popup-content {
    margin: 10px 14px;
    line-height: 1.4;
  }
  /* Custom botanical pin marker */
  .bhava-marker {
    width: 16px;
    height: 16px;
    border-radius: 50%;
    background: #fea04f;
    border: 2px solid #ffffff;
    box-shadow: 0 0 10px rgba(254, 160, 79, 0.9), 0 0 4px rgba(0,0,0,0.6);
    cursor: pointer;
    transition: transform 0.2s ease, background 0.2s ease;
  }
  .bhava-marker:hover, .bhava-marker-active {
    transform: scale(1.4);
    background: #ffdcc3;
    border-color: #fea04f;
    box-shadow: 0 0 16px #fea04f;
    z-index: 1000 !important;
  }
  /* Custom cluster icon */
  .bhava-cluster-icon {
    background: #151e15;
    border: 2px solid #fea04f;
    color: #fea04f;
    font-family: 'Courier Prime', monospace;
    font-weight: 700;
    font-size: 11px;
    display: flex;
    align-items: center;
    justify-content: center;
    border-radius: 50%;
    box-shadow: 0 0 14px rgba(254, 160, 79, 0.5);
  }
</style>
`;

let updated = original.replace('</head>', leafletAssets + '</head>');

// 2. Replace viewport-canvas inner contents with Leaflet map container, overlays, and controls
const canvasStartTag = '<div class="relative flex-1 h-full w-full bg-primary select-none overflow-hidden cursor-crosshair" id="viewport-canvas">';
const drawerComment = '<!-- LEFT CONTROL DRAWER / FILTER DECK -->';

const startIndex = updated.indexOf(canvasStartTag);
const endIndex = updated.indexOf(drawerComment);

if (startIndex === -1 || endIndex === -1) {
  console.error('Could not find canvas or drawer boundaries!');
  process.exit(1);
}

const newCanvasHTML = `<div class="relative flex-1 h-full w-full bg-primary select-none overflow-hidden" id="viewport-canvas">
  <!-- LEAFLET REAL MAP VIEWPORT -->
  <div id="leaflet-map" class="absolute inset-0 w-full h-full z-0"></div>

  <!-- Real-time Cartographic HUD Graticules -->
  <div class="absolute inset-0 pointer-events-none z-10">
    <div class="absolute top-[8%] left-0 right-0 h-px bg-outline/20 flex items-center justify-between px-space-md">
      <span class="font-label-code text-[0.625rem] text-primary-fixed-dim/70 tracking-widest bg-primary/80 px-1">13.2500° N [NE CORRIDOR]</span>
      <span class="font-label-code text-[0.625rem] text-primary-fixed-dim/50 tracking-widest hidden md:inline">HESARAGHATTA / YELAHANKA BASIN</span>
    </div>
    <div class="absolute top-[48%] left-0 right-0 h-px bg-outline/20 flex items-center justify-between px-space-md">
      <span class="font-label-code text-[0.625rem] text-primary-fixed-dim/70 tracking-widest bg-primary/80 px-1">12.9716° N [DATUM]</span>
      <span class="font-label-code text-[0.625rem] text-secondary-container tracking-widest font-bold hidden md:inline">LALBAGH URBAN TRANSECT</span>
    </div>
    <div class="absolute bottom-[8%] left-0 right-0 h-px bg-outline/20 flex items-center justify-between px-space-md">
      <span class="font-label-code text-[0.625rem] text-primary-fixed-dim/70 tracking-widest bg-primary/80 px-1">12.7500° N [SW CORRIDOR]</span>
      <span class="font-label-code text-[0.625rem] text-primary-fixed-dim/50 tracking-widest hidden md:inline">BANNERGHATTA / BIDADI BUFFER</span>
    </div>
  </div>

  <!-- Loading State Overlay -->
  <div id="map-loading" class="absolute inset-0 bg-primary/85 backdrop-blur-sm z-30 flex flex-col items-center justify-center gap-3">
    <div class="w-10 h-10 rounded-full border-2 border-secondary-container border-t-transparent animate-spin"></div>
    <span class="font-label-code text-xs text-primary-fixed uppercase tracking-widest">CONNECTING TO BLOOMGUARD MONGODB...</span>
    <span class="font-field-annotation text-[0.6875rem] text-primary-fixed-dim">Retrieving 275 verified Bengaluru spatial coordinates</span>
  </div>

  <!-- Empty State Overlay -->
  <div id="map-empty" class="hidden absolute inset-0 bg-primary/85 backdrop-blur-sm z-30 flex flex-col items-center justify-center p-6 text-center text-surface">
    <span class="material-symbols-outlined text-4xl text-secondary-container mb-2">travel_explore</span>
    <h3 class="font-headline-sm text-surface mb-1">NO OBSERVATIONS IN RANGE</h3>
    <p class="font-body-sm text-primary-fixed-dim max-w-sm mb-4">No verified observations match the selected year and quality filter combination.</p>
    <button id="btn-reset-filters" class="px-4 py-2 bg-secondary-container text-on-secondary-container font-label-code text-xs font-bold rounded">RESET FILTERS</button>
  </div>

  <!-- Error State Banner -->
  <div id="map-error" class="hidden absolute top-4 left-1/2 -translate-x-1/2 bg-error-container text-on-error-container px-4 py-2 font-label-code text-xs rounded shadow-lg z-50 flex items-center gap-2">
    <span class="material-symbols-outlined text-sm">warning</span>
    <span id="map-error-msg">Backend connection issue</span>
  </div>

  <!-- Cartographic Scale Indicator (Bottom Left of Canvas) -->
  <div class="absolute bottom-space-md left-space-md z-20 pointer-events-none hidden sm:block">
    <div class="bg-primary/90 backdrop-blur-md px-space-sm py-1 rounded shadow flex items-center gap-space-sm border border-outline-variant/30">
      <div class="flex items-center gap-1 font-label-code text-[0.625rem] text-surface-variant">
        <span>0</span>
        <div class="w-16 h-1 bg-surface-variant relative flex justify-between">
          <span class="w-px h-2 -top-0.5 bg-surface-variant absolute left-0"></span>
          <span class="w-px h-2 -top-0.5 bg-surface-variant absolute left-1/2"></span>
          <span class="w-px h-2 -top-0.5 bg-surface-variant absolute right-0"></span>
        </div>
        <span>5 KM</span>
      </div>
      <span class="font-field-annotation text-[0.625rem] text-on-primary-container" id="hud-status-text">BENGALURU ECOLOGICAL GRID</span>
    </div>
  </div>

  <!-- Compass Rose & View Controls (Top Right of Canvas) -->
  <div class="absolute top-space-md right-[26rem] z-30 hidden xl:flex flex-col gap-1 bg-primary/90 backdrop-blur-md p-1.5 rounded shadow border border-outline-variant/30">
    <button id="btn-zoom-in" class="w-8 h-8 rounded flex items-center justify-center text-surface hover:bg-surface-container-high transition-colors" title="Zoom In">
      <span class="material-symbols-outlined text-lg">add</span>
    </button>
    <button id="btn-zoom-out" class="w-8 h-8 rounded flex items-center justify-center text-surface hover:bg-surface-container-high transition-colors" title="Zoom Out">
      <span class="material-symbols-outlined text-lg">remove</span>
    </button>
    <div class="w-full h-px bg-outline-variant/30 my-0.5"></div>
    <button id="btn-reset-north" class="w-8 h-8 rounded flex items-center justify-center text-secondary-container hover:bg-surface-container-high transition-colors" title="Center Bengaluru">
      <span class="font-label-code text-xs font-bold">BLR</span>
    </button>
  </div>
</div>
`;

updated = updated.slice(0, startIndex) + newCanvasHTML + updated.slice(endIndex);

// 3. Update Dossier Right Panel with Action Button to real observation link
const dossierActionOld = `<button class="w-full py-2.5 px-3 bg-primary text-on-primary rounded font-label-code text-label-code font-bold tracking-wider hover:bg-primary-container transition-colors shadow flex items-center justify-center gap-2">
<span>INSPECT SPECIMEN DOSSIER</span>
<span class="material-symbols-outlined text-base">arrow_forward</span>
</button>`;

const dossierActionNew = `<a id="dossier-inat-link" href="https://www.inaturalist.org" target="_blank" rel="noopener noreferrer" class="w-full py-2.5 px-3 bg-secondary text-on-secondary rounded font-label-code text-label-code font-bold tracking-wider hover:bg-secondary-container hover:text-on-secondary-container transition-colors shadow flex items-center justify-center gap-2 text-center cursor-pointer">
<span>VIEW ORIGINAL ON iNATURALIST</span>
<span class="material-symbols-outlined text-base">open_in_new</span>
</a>`;

updated = updated.replace(dossierActionOld, dossierActionNew);

// 4. Update the bottom script with live data logic
const oldScriptTag = updated.indexOf('<script>\n  function selectSpecimen');
const scriptEndTag = updated.lastIndexOf('</script>');

if (oldScriptTag !== -1 && scriptEndTag !== -1) {
  const liveScript = `
<script>
  let mapInstance = null;
  let markersClusterGroup = null;
  let allObservations = [];
  let currentFiltered = [];
  let activeObservation = null;

  // Initialize Map
  function initMap() {
    // Center on Bengaluru [12.9716, 77.5946]
    mapInstance = L.map('leaflet-map', {
      center: [12.9716, 77.5946],
      zoom: 11,
      zoomControl: false,
      attributionControl: false
    });

    // Dark cartographic tiles (CartoDB Dark Matter)
    L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
      maxZoom: 19,
      subdomains: 'abcd'
    }).addTo(mapInstance);

    // Marker cluster group with custom icon
    markersClusterGroup = L.markerClusterGroup({
      showCoverageOnHover: false,
      maxClusterRadius: 40,
      iconCreateFunction: function(cluster) {
        const count = cluster.getChildCount();
        const size = count < 10 ? 32 : (count < 50 ? 38 : 44);
        return L.divIcon({
          html: '<div class="bhava-cluster-icon" style="width:' + size + 'px;height:' + size + 'px;">' + count + '</div>',
          className: 'bhava-cluster-container',
          iconSize: [size, size]
        });
      }
    });

    mapInstance.addLayer(markersClusterGroup);

    // Zoom button controls
    const btnIn = document.getElementById('btn-zoom-in');
    const btnOut = document.getElementById('btn-zoom-out');
    const btnReset = document.getElementById('btn-reset-north');

    if (btnIn) btnIn.addEventListener('click', () => mapInstance.zoomIn());
    if (btnOut) btnOut.addEventListener('click', () => mapInstance.zoomOut());
    if (btnReset) btnReset.addEventListener('click', () => mapInstance.setView([12.9716, 77.5946], 11));

    // Reset filters button in empty state
    const btnResetFilters = document.getElementById('btn-reset-filters');
    if (btnResetFilters) {
      btnResetFilters.addEventListener('click', () => {
        const slider = document.getElementById('year-slider');
        if (slider) {
          slider.value = 2026;
          document.getElementById('year-label').innerText = '2007 — 2026';
        }
        applyFilters();
      });
    }

    // Load Live Data
    loadLiveData();
  }

  // Fetch verified observations from backend
  async function loadLiveData() {
    const loadingEl = document.getElementById('map-loading');
    const errorEl = document.getElementById('map-error');
    const emptyEl = document.getElementById('map-empty');

    try {
      if (loadingEl) loadingEl.classList.remove('hidden');
      if (errorEl) errorEl.classList.add('hidden');

      // Fetch telemetry stats
      const statsRes = await fetch('/api/stats');
      const statsJson = await statsRes.json();
      if (statsJson.success && statsJson.data) {
        updateStatsHUD(statsJson.data);
      }

      // Fetch map observations
      const obsRes = await fetch('/api/map/observations');
      const obsJson = await obsRes.json();

      if (!obsJson.success || !Array.isArray(obsJson.data)) {
        throw new Error(obsJson.error || 'Invalid observation data format');
      }

      allObservations = obsJson.data;
      console.log('Loaded ' + allObservations.length + ' real Bengaluru observations');

      applyFilters();

      // Automatically select the most recent observation in dossier
      if (allObservations.length > 0) {
        selectObservation(allObservations[0]);
      }

      if (loadingEl) loadingEl.classList.add('hidden');
    } catch (err) {
      console.error('Failed to load observations:', err);
      if (loadingEl) loadingEl.classList.add('hidden');
      if (errorEl) {
        errorEl.classList.remove('hidden');
        document.getElementById('map-error-msg').innerText = 'Backend connection error: ' + err.message;
      }
    }
  }

  function updateStatsHUD(stats) {
    const hudStatus = document.getElementById('hud-status-text');
    if (hudStatus) {
      hudStatus.innerText = 'BENGALURU: ' + stats.totalObservations + ' OBSERVATIONS (' + stats.firstObserved + ' TO ' + stats.latestObserved + ')';
    }

    // Update species selector badge
    const speciesBadge = document.querySelector('[data-path="species-registry"] span');
    if (speciesBadge) speciesBadge.innerText = stats.totalObservations;

    const obsBadge = document.querySelector('[data-path="field-observations"] span');
    if (obsBadge) obsBadge.innerText = stats.totalObservations;

    // Update slider bounds based on real data
    const years = Object.keys(stats.yearBreakdown || {}).map(Number).sort((a,b)=>a-b);
    if (years.length > 0) {
      const minYear = years[0];
      const maxYear = years[years.length - 1];
      const slider = document.getElementById('year-slider');
      if (slider) {
        slider.min = minYear;
        slider.max = maxYear;
        slider.value = maxYear;
        const yearLabel = document.getElementById('year-label');
        if (yearLabel) yearLabel.innerText = minYear + ' — ' + maxYear;
      }
    }
  }

  // Filter observations by year and quality
  function applyFilters() {
    const slider = document.getElementById('year-slider');
    const maxYear = slider ? parseInt(slider.value) : 2026;

    currentFiltered = allObservations.filter(obs => {
      const obsYear = obs.year || (obs.observedAtStr ? parseInt(obs.observedAtStr.slice(0, 4)) : 2026);
      return obsYear <= maxYear;
    });

    renderMarkers(currentFiltered);

    const emptyEl = document.getElementById('map-empty');
    if (emptyEl) {
      if (currentFiltered.length === 0) {
        emptyEl.classList.remove('hidden');
      } else {
        emptyEl.classList.add('hidden');
      }
    }
  }

  // Render markers into Leaflet Cluster Group
  function renderMarkers(items) {
    markersClusterGroup.clearLayers();

    items.forEach(obs => {
      if (!obs.latitude || !obs.longitude) return;

      const markerIcon = L.divIcon({
        className: 'bhava-marker-container',
        html: '<div class="bhava-marker" id="marker-' + obs.externalId + '"></div>',
        iconSize: [16, 16],
        iconAnchor: [8, 8]
      });

      const marker = L.marker([obs.latitude, obs.longitude], { icon: markerIcon });

      marker.on('click', () => {
        selectObservation(obs);
      });

      // Quick tooltip on hover
      marker.bindTooltip(
        '<div class="font-label-code text-[11px] font-bold text-secondary-container">' +
        obs.speciesName + ' (#' + obs.externalId + ')</div>' +
        '<div class="font-field-annotation text-[10px] text-on-surface-variant">' +
        (obs.placeGuess ? obs.placeGuess.slice(0, 35) : 'Bengaluru') + '<br/>' +
        (obs.observedAtStr || 'Unknown Date') + '</div>',
        { direction: 'top', offset: [0, -10], opacity: 0.95 }
      );

      markersClusterGroup.addLayer(marker);
    });
  }

  // Populate the Herbarium Voucher Dossier (Right Floating Panel)
  function selectObservation(obs) {
    activeObservation = obs;

    // Dossier IDs
    const elSpecies = document.getElementById('dossier-species');
    const elCoords = document.getElementById('dossier-coords');
    const elLocation = document.getElementById('dossier-location');
    const elLink = document.getElementById('dossier-inat-link');
    
    // Update voucher number header
    const voucherTag = document.querySelector('aside.w-96 .bg-surface-container-highest');
    if (voucherTag) voucherTag.innerText = '#' + obs.externalId;

    if (elSpecies) {
      elSpecies.innerText = obs.scientificName || 'Lantana camara';
    }

    // Common name
    const commonEl = document.querySelector('aside.w-96 .text-secondary');
    if (commonEl) {
      commonEl.innerText = 'Common: ' + (obs.speciesName || 'Common Lantana') + ' / Unni Chedi';
    }

    // Image
    const imgEl = document.querySelector('aside.w-96 img');
    if (imgEl && obs.photoUrl) {
      imgEl.src = obs.photoUrl;
      imgEl.alt = obs.scientificName + ' voucher record #' + obs.externalId;
    }

    // Macro voucher tag
    const macroTag = document.querySelector('aside.w-96 .bg-gradient-to-t span');
    if (macroTag) macroTag.innerText = 'VOUCHER: INAT-' + obs.externalId;

    // Quality badge
    const qualityBadge = document.querySelector('aside.w-96 .bg-gradient-to-t span.text-secondary-container');
    if (qualityBadge) {
      qualityBadge.innerText = obs.qualityGrade === 'research' ? 'RESEARCH GRADE ID' : 'COMMUNITY VERIFIED';
    }

    // Coordinates
    if (elCoords) {
      elCoords.innerText = Number(obs.latitude).toFixed(4) + '° N, ' + Number(obs.longitude).toFixed(4) + '° E';
    }

    // Date
    const dateContainer = elCoords ? elCoords.parentElement.nextElementSibling?.querySelector('span.text-primary') : null;
    if (dateContainer) {
      dateContainer.innerText = obs.observedAtStr || 'Verified in Field';
    }

    // Micro-habitat
    if (elLocation) {
      elLocation.innerText = obs.placeGuess || 'Greater Bengaluru Ecological Transect';
    }

    // Source & Observer
    const sourceEl = document.querySelector('aside.w-96 .text-secondary.font-bold');
    if (sourceEl) {
      sourceEl.innerText = 'iNaturalist (Observer: @' + (obs.observerName || 'community') + ')';
    }

    // External URL
    if (elLink && obs.observationUrl) {
      elLink.href = obs.observationUrl;
    }

    // Scientific Transparency for Biometrics (Phase 15 notice)
    const ndviEl = document.getElementById('dossier-ndvi');
    if (ndviEl) ndviEl.innerText = 'PENDING PHASE 15 (Public GIS Layers)';
    const waterEl = document.getElementById('dossier-water');
    if (waterEl) waterEl.innerText = 'PENDING PHASE 15 (Waterbody Layer)';
    const builtupEl = document.getElementById('dossier-builtup');
    if (builtupEl) builtupEl.innerText = 'PENDING PHASE 15 (Impervious Surface)';
  }

  // Hook up slider input
  document.addEventListener('DOMContentLoaded', () => {
    initMap();

    const slider = document.getElementById('year-slider');
    if (slider) {
      slider.addEventListener('input', function() {
        const label = document.getElementById('year-label');
        if (label) label.innerText = (slider.min || '2007') + ' — ' + this.value;
        applyFilters();
      });
    }
  });
</script>
`;

  updated = updated.slice(0, oldScriptTag) + liveScript + updated.slice(scriptEndTag + 9);
}

fs.writeFileSync('stitch-source/gis-map/code.html', updated, 'utf8');
console.log('✅ stitch-source/gis-map/code.html updated successfully with Leaflet & live telemetry!');
