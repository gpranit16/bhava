const fs = require('fs');

const path = 'stitch-source/gis-map/code.html';
let html = fs.readFileSync(path, 'utf8');

// 1. Update the layer checkboxes in the Left Drawer to have specific IDs
const oldLayerBlock = `<div class="flex flex-col gap-1.5">
<label class="flex items-center gap-2.5 p-1.5 rounded bg-surface-container-low/10 hover:bg-surface-container-low/20 cursor-pointer">
<input checked="" class="accent-secondary-container w-4 h-4 rounded" type="checkbox"/>
<span class="font-body-sm text-body-sm text-surface">Specimen Observations (Heat &amp; Cluster)</span>
</label>
<label class="flex items-center gap-2.5 p-1.5 rounded bg-surface-container-low/10 hover:bg-surface-container-low/20 cursor-pointer">
<input checked="" class="accent-on-tertiary-container w-4 h-4 rounded" type="checkbox"/>
<span class="font-body-sm text-body-sm text-surface">Urban Green Cover (NDVI Overlay)</span>
</label>
<label class="flex items-center gap-2.5 p-1.5 rounded bg-surface-container-low/10 hover:bg-surface-container-low/20 cursor-pointer">
<input checked="" class="accent-secondary-container w-4 h-4 rounded" type="checkbox"/>
<span class="font-body-sm text-body-sm text-surface">Water Bodies &amp; Wetland Corridors</span>
</label>
<label class="flex items-center gap-2.5 p-1.5 rounded bg-surface-container-low/10 hover:bg-surface-container-low/20 cursor-pointer opacity-70">
<input class="accent-outline w-4 h-4 rounded" type="checkbox"/>
<span class="font-body-sm text-body-sm text-surface">Built-up Density Index (Impervious)</span>
</label>
</div>`;

const newLayerBlock = `<div class="flex flex-col gap-1.5">
<label class="flex items-center gap-2.5 p-1.5 rounded bg-surface-container-low/10 hover:bg-surface-container-low/20 cursor-pointer">
<input checked="" id="layer-toggle-obs" class="accent-secondary-container w-4 h-4 rounded" type="checkbox"/>
<span class="font-body-sm text-body-sm text-surface font-medium">Specimen Observations (Pins &amp; Clusters)</span>
</label>
<label class="flex items-center gap-2.5 p-1.5 rounded bg-surface-container-low/10 hover:bg-surface-container-low/20 cursor-pointer">
<input id="layer-toggle-grid" class="accent-secondary-container w-4 h-4 rounded" type="checkbox"/>
<span class="font-body-sm text-body-sm text-surface font-medium">Spatial Occurrence Grid (Density Quartiles)</span>
</label>
<label class="flex items-center gap-2.5 p-1.5 rounded bg-surface-container-low/5 opacity-50 cursor-not-allowed" title="Pending verified public datasets in Phase 15">
<input disabled class="accent-outline w-4 h-4 rounded" type="checkbox"/>
<span class="font-body-sm text-body-sm text-surface-variant">Urban Green Cover (Phase 15 Verification)</span>
</label>
<label class="flex items-center gap-2.5 p-1.5 rounded bg-surface-container-low/5 opacity-50 cursor-not-allowed" title="Pending verified public datasets in Phase 15">
<input disabled class="accent-outline w-4 h-4 rounded" type="checkbox"/>
<span class="font-body-sm text-body-sm text-surface-variant">Water Body Proximity (Phase 15 Verification)</span>
</label>
</div>`;

if (html.includes(oldLayerBlock)) {
  html = html.replace(oldLayerBlock, newLayerBlock);
}

// 2. Update the Density Legend to match the Quartile thresholds
const oldLegendBlock = `<div class="flex flex-col gap-2 p-space-sm bg-tertiary rounded">
<span class="font-label-code text-[0.6875rem] text-primary-fixed-dim uppercase tracking-wider">CANOPY DENSITY LEGEND</span>
<div class="flex items-center gap-1.5">
<span class="h-2 flex-1 rounded-sm bg-tertiary-container" title="Low"></span>
<span class="h-2 flex-1 rounded-sm bg-on-tertiary-container" title="Medium"></span>
<span class="h-2 flex-1 rounded-sm bg-secondary" title="High / Dense"></span>
<span class="h-2 flex-1 rounded-sm bg-secondary-container" title="Severe"></span>
</div>
<div class="grid grid-cols-2 gap-y-1 font-field-annotation text-[0.6875rem] text-surface-variant">
<div class="flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-tertiary-container"></span>Low (Botanical Green)</div>
<div class="flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-on-tertiary-container"></span>Medium (Sage)</div>
<div class="flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-secondary"></span>High / Dense (Saffron)</div>
<div class="flex items-center gap-1"><span class="w-1.5 h-1.5 rounded-full bg-secondary-container"></span>Severe (Warm Amber)</div>
</div>
</div>`;

const newLegendBlock = `<div class="flex flex-col gap-2 p-space-sm bg-tertiary rounded border border-outline-variant/20">
<div class="flex items-center justify-between">
  <span class="font-label-code text-[0.6875rem] text-primary-fixed-dim uppercase tracking-wider font-bold">OCCURRENCE DENSITY QUARTILES</span>
  <span class="font-label-code text-[0.625rem] text-secondary-container" id="legend-grid-info">25×25 GRID (~2.2KM)</span>
</div>
<div class="flex items-center gap-1.5">
<span class="h-2 flex-1 rounded-none bg-[#fea04f]" title="High Occurrence (Top 25%)"></span>
<span class="h-2 flex-1 rounded-none bg-[#68ba7f]" title="Medium Occurrence (Middle 50%)"></span>
<span class="h-2 flex-1 rounded-none bg-[#253d2c]" title="Low Occurrence (Bottom 25%)"></span>
<span class="h-2 flex-1 rounded-none bg-[#151e15] border border-outline/30" title="No Recorded Observations"></span>
</div>
<div class="grid grid-cols-2 gap-y-1 font-field-annotation text-[0.6875rem] text-surface-variant pt-1">
<div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-none bg-[#fea04f]"></span><span class="text-surface font-medium">HIGH:</span> <span id="leg-high-text">Top 25% (28 cells)</span></div>
<div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-none bg-[#68ba7f]"></span><span class="text-surface font-medium">MEDIUM:</span> <span id="leg-med-text">Middle 50% (17 cells)</span></div>
<div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-none bg-[#253d2c]"></span><span class="text-surface font-medium">LOW:</span> <span id="leg-low-text">Bottom 25% (67 cells)</span></div>
<div class="flex items-center gap-1.5"><span class="w-2 h-2 rounded-none bg-[#151e15] border border-outline/30"></span><span class="text-surface-variant font-medium">NO RECORDS:</span> <span id="leg-zero-text">513 cells</span></div>
</div>
</div>`;

if (html.includes(oldLegendBlock)) {
  html = html.replace(oldLegendBlock, newLegendBlock);
}

// 3. Update footer button labels to toggle views
const oldBtnMatrix = `<button class="px-space-md py-1 rounded text-primary-fixed-dim hover:text-surface font-label-code text-label-code transition-colors" id="btn-ind-matrix">
        INDICATOR COMPARISON MATRIX
      </button>`;

const newBtnMatrix = `<button class="px-space-md py-1 rounded text-primary-fixed-dim hover:text-surface font-label-code text-label-code transition-colors" id="btn-ind-matrix">
        OCCURRENCE DENSITY GRID
      </button>`;

if (html.includes(oldBtnMatrix)) {
  html = html.replace(oldBtnMatrix, newBtnMatrix);
}

// 4. Update the bottom script with complete spatial grid layer logic
const scriptStartMarker = '<script>\n  let mapInstance = null;';
const scriptEndMarker = '</script>\n</main>';

const scriptStartIdx = html.indexOf('<script>\n  let mapInstance = null;');
const scriptEndIdx = html.lastIndexOf('</script>');

if (scriptStartIdx !== -1 && scriptEndIdx !== -1) {
  const enhancedScript = `<script>
  let mapInstance = null;
  let markersClusterGroup = null;
  let gridGeoJsonLayer = null;
  let allObservations = [];
  let currentFiltered = [];
  let spatialGridData = null;
  let activeObservation = null;
  let activeGridCell = null;
  let showGrid = false;
  let showMarkers = true;

  // Initialize Map
  function initMap() {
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
          document.getElementById('year-label').innerText = (slider.min || '2007') + ' — 2026';
        }
        applyFilters();
      });
    }

    // Layer checkboxes
    const toggleObs = document.getElementById('layer-toggle-obs');
    const toggleGrid = document.getElementById('layer-toggle-grid');

    if (toggleObs) {
      toggleObs.addEventListener('change', (e) => {
        showMarkers = e.target.checked;
        if (showMarkers) {
          mapInstance.addLayer(markersClusterGroup);
        } else {
          mapInstance.removeLayer(markersClusterGroup);
        }
      });
    }

    if (toggleGrid) {
      toggleGrid.addEventListener('change', (e) => {
        showGrid = e.target.checked;
        toggleSpatialGrid(showGrid);
      });
    }

    // Footer view switchers
    const btnObsMap = document.getElementById('btn-obs-map');
    const btnGridMap = document.getElementById('btn-ind-matrix');

    if (btnObsMap && btnGridMap) {
      btnObsMap.addEventListener('click', () => {
        btnObsMap.className = 'px-space-md py-1 rounded bg-secondary-container text-on-secondary-container font-label-code text-label-code font-bold shadow-sm transition-all';
        btnGridMap.className = 'px-space-md py-1 rounded text-primary-fixed-dim hover:text-surface font-label-code text-label-code transition-colors';
        if (toggleObs) toggleObs.checked = true;
        if (toggleGrid) toggleGrid.checked = false;
        showMarkers = true;
        showGrid = false;
        mapInstance.addLayer(markersClusterGroup);
        toggleSpatialGrid(false);
      });

      btnGridMap.addEventListener('click', () => {
        btnGridMap.className = 'px-space-md py-1 rounded bg-secondary-container text-on-secondary-container font-label-code text-label-code font-bold shadow-sm transition-all';
        btnObsMap.className = 'px-space-md py-1 rounded text-primary-fixed-dim hover:text-surface font-label-code text-label-code transition-colors';
        if (toggleGrid) toggleGrid.checked = true;
        showGrid = true;
        toggleSpatialGrid(true);
      });
    }

    // Load Live Data & Spatial Grid
    loadLiveData();
    loadSpatialGridData();
  }

  // Fetch verified observations from backend
  async function loadLiveData() {
    const loadingEl = document.getElementById('map-loading');
    const errorEl = document.getElementById('map-error');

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

  // Fetch spatial occurrence grid from backend (PS 82 Core)
  async function loadSpatialGridData() {
    try {
      const res = await fetch('/api/analysis/spatial-occurrence');
      const json = await res.json();
      if (json.success && json.data) {
        spatialGridData = json.data;
        console.log('Loaded spatial grid analysis: 625 cells');
        updateLegendFromGrid(spatialGridData.statistics);
      }
    } catch (err) {
      console.error('Failed to load spatial grid:', err);
    }
  }

  function updateLegendFromGrid(stats) {
    if (!stats || !stats.groups) return;
    const g = stats.groups;
    const hText = document.getElementById('leg-high-text');
    if (hText) hText.innerText = 'Top 25% (' + g.high.cellCount + ' cells, ' + g.high.observationCount + ' obs)';
    const mText = document.getElementById('leg-med-text');
    if (mText) mText.innerText = 'Middle 50% (' + g.medium.cellCount + ' cells)';
    const lText = document.getElementById('leg-low-text');
    if (lText) lText.innerText = 'Bottom 25% (' + g.low.cellCount + ' cells)';
    const zText = document.getElementById('leg-zero-text');
    if (zText) zText.innerText = g.noObservations.cellCount + ' cells';
  }

  function toggleSpatialGrid(enable) {
    if (!enable) {
      if (gridGeoJsonLayer) {
        mapInstance.removeLayer(gridGeoJsonLayer);
      }
      return;
    }

    if (!spatialGridData || !spatialGridData.cells) return;

    if (gridGeoJsonLayer) {
      mapInstance.removeLayer(gridGeoJsonLayer);
    }

    const geoJsonFeatures = {
      type: 'FeatureCollection',
      features: spatialGridData.cells.map(cell => ({
        type: 'Feature',
        properties: {
          cellId: cell.cellId,
          count: cell.observationCount,
          density: cell.recordedObservationDensity,
          group: cell.occurrenceGroup,
          area: cell.areaKm2,
          firstDate: cell.firstObservationDate,
          latestDate: cell.latestObservationDate,
          bounds: cell.bounds
        },
        geometry: cell.geometry
      }))
    };

    gridGeoJsonLayer = L.geoJSON(geoJsonFeatures, {
      style: function(feature) {
        const group = feature.properties.group;
        if (group === 'HIGH') {
          return {
            fillColor: '#fea04f',
            weight: 1.5,
            opacity: 0.9,
            color: '#fea04f',
            fillOpacity: 0.45
          };
        } else if (group === 'MEDIUM') {
          return {
            fillColor: '#68ba7f',
            weight: 1,
            opacity: 0.8,
            color: '#68ba7f',
            fillOpacity: 0.35
          };
        } else if (group === 'LOW') {
          return {
            fillColor: '#253d2c',
            weight: 1,
            opacity: 0.7,
            color: '#253d2c',
            fillOpacity: 0.30
          };
        } else {
          return {
            fillColor: '#151e15',
            weight: 0.5,
            opacity: 0.3,
            color: '#253d2c',
            fillOpacity: 0.05
          };
        }
      },
      onEachFeature: function(feature, layer) {
        const p = feature.properties;
        layer.on({
          mouseover: function(e) {
            const l = e.target;
            l.setStyle({ weight: 2.5, color: '#ffdcc3' });
          },
          mouseout: function(e) {
            gridGeoJsonLayer.resetStyle(e.target);
          },
          click: function(e) {
            selectGridCell(p);
          }
        });

        // Hover tooltip
        layer.bindTooltip(
          '<div class="font-label-code text-[11px] font-bold text-secondary-container">' +
          p.cellId + ' • ' + p.group + '</div>' +
          '<div class="font-field-annotation text-[10px] text-on-surface-variant">' +
          'Recorded Obs: ' + p.count + ' (' + p.density + ' obs/km²)' +
          '</div>',
          { direction: 'top', sticky: true, opacity: 0.95 }
        );
      }
    });

    gridGeoJsonLayer.addTo(mapInstance);
  }

  // Populate Right Floating Dossier for a selected Grid Cell
  function selectGridCell(cellProps) {
    activeGridCell = cellProps;

    const elSpecies = document.getElementById('dossier-species');
    const elCoords = document.getElementById('dossier-coords');
    const elLocation = document.getElementById('dossier-location');
    const elLink = document.getElementById('dossier-inat-link');
    
    // Voucher tag
    const voucherTag = document.querySelector('aside.w-96 .bg-surface-container-highest');
    if (voucherTag) voucherTag.innerText = cellProps.cellId;

    if (elSpecies) {
      elSpecies.innerText = 'Grid Unit: ' + cellProps.cellId;
    }

    // Common name label
    const commonEl = document.querySelector('aside.w-96 .text-secondary');
    if (commonEl) {
      commonEl.innerText = 'STATUS: ' + cellProps.group + ' OCCURRENCE ZONE';
    }

    // Macro voucher tag
    const macroTag = document.querySelector('aside.w-96 .bg-gradient-to-t span');
    if (macroTag) macroTag.innerText = 'CELL AREA: ' + cellProps.area + ' KM²';

    // Quality badge
    const qualityBadge = document.querySelector('aside.w-96 .bg-gradient-to-t span.text-secondary-container');
    if (qualityBadge) {
      qualityBadge.innerText = cellProps.group + ' RECORDED DENSITY';
    }

    // Coordinates (bounds)
    if (elCoords) {
      elCoords.innerText = cellProps.density + ' obs/km² (' + cellProps.count + ' records)';
    }

    // Date
    const dateContainer = elCoords ? elCoords.parentElement.nextElementSibling?.querySelector('span.text-primary') : null;
    if (dateContainer) {
      dateContainer.innerText = (cellProps.firstDate || 'N/A') + ' to ' + (cellProps.latestDate || 'N/A');
    }

    // Micro-habitat / Place Guess
    if (elLocation) {
      elLocation.innerText = 'Spatial Bounds: Lat [' + cellProps.bounds.south + '° — ' + cellProps.bounds.north + '°], Lng [' + cellProps.bounds.west + '° — ' + cellProps.bounds.east + '°]';
    }

    // Source & Observer
    const sourceEl = document.querySelector('aside.w-96 .text-secondary.font-bold');
    if (sourceEl) {
      sourceEl.innerText = 'Spatial Aggregation • Bloomguard Grid Engine';
    }

    // Action button
    if (elLink) {
      elLink.href = '/api/analysis/spatial-occurrence';
      elLink.innerHTML = '<span>INSPECT GRID JSON TELEMETRY</span><span class="material-symbols-outlined text-base">code</span>';
    }

    // Scientific Transparency Warnings in biometrics area
    const ndviEl = document.getElementById('dossier-ndvi');
    if (ndviEl) ndviEl.innerText = 'RECORDED DENSITY: ' + cellProps.density + ' obs/km²';
    const waterEl = document.getElementById('dossier-water');
    if (waterEl) waterEl.innerText = 'TOTAL RECORDS: ' + cellProps.count + ' observed vouchers';
    const builtupEl = document.getElementById('dossier-builtup');
    if (builtupEl) builtupEl.innerText = 'CLASSIFICATION: ' + cellProps.group;
  }

  function updateStatsHUD(stats) {
    const hudStatus = document.getElementById('hud-status-text');
    if (hudStatus) {
      hudStatus.innerText = 'BENGALURU: ' + stats.totalObservations + ' OBSERVATIONS (' + stats.firstObserved + ' TO ' + stats.latestObserved + ')';
    }

    const speciesBadge = document.querySelector('[data-path="species-registry"] span');
    if (speciesBadge) speciesBadge.innerText = stats.totalObservations;

    const obsBadge = document.querySelector('[data-path="field-observations"] span');
    if (obsBadge) obsBadge.innerText = stats.totalObservations;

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

  // Populate Herbarium Voucher Dossier for Observation
  function selectObservation(obs) {
    activeObservation = obs;

    const elSpecies = document.getElementById('dossier-species');
    const elCoords = document.getElementById('dossier-coords');
    const elLocation = document.getElementById('dossier-location');
    const elLink = document.getElementById('dossier-inat-link');
    
    const voucherTag = document.querySelector('aside.w-96 .bg-surface-container-highest');
    if (voucherTag) voucherTag.innerText = '#' + obs.externalId;

    if (elSpecies) {
      elSpecies.innerText = obs.scientificName || 'Lantana camara';
    }

    const commonEl = document.querySelector('aside.w-96 .text-secondary');
    if (commonEl) {
      commonEl.innerText = 'Common: ' + (obs.speciesName || 'Common Lantana') + ' / Unni Chedi';
    }

    const imgEl = document.querySelector('aside.w-96 img');
    if (imgEl && obs.photoUrl) {
      imgEl.src = obs.photoUrl;
      imgEl.alt = obs.scientificName + ' voucher record #' + obs.externalId;
    }

    const macroTag = document.querySelector('aside.w-96 .bg-gradient-to-t span');
    if (macroTag) macroTag.innerText = 'VOUCHER: INAT-' + obs.externalId;

    const qualityBadge = document.querySelector('aside.w-96 .bg-gradient-to-t span.text-secondary-container');
    if (qualityBadge) {
      qualityBadge.innerText = obs.qualityGrade === 'research' ? 'RESEARCH GRADE ID' : 'COMMUNITY VERIFIED';
    }

    if (elCoords) {
      elCoords.innerText = Number(obs.latitude).toFixed(4) + '° N, ' + Number(obs.longitude).toFixed(4) + '° E';
    }

    const dateContainer = elCoords ? elCoords.parentElement.nextElementSibling?.querySelector('span.text-primary') : null;
    if (dateContainer) {
      dateContainer.innerText = obs.observedAtStr || 'Verified in Field';
    }

    if (elLocation) {
      elLocation.innerText = obs.placeGuess || 'Greater Bengaluru Ecological Transect';
    }

    const sourceEl = document.querySelector('aside.w-96 .text-secondary.font-bold');
    if (sourceEl) {
      sourceEl.innerText = 'iNaturalist (Observer: @' + (obs.observerName || 'community') + ')';
    }

    if (elLink && obs.observationUrl) {
      elLink.href = obs.observationUrl;
      elLink.innerHTML = '<span>VIEW ORIGINAL ON iNATURALIST</span><span class="material-symbols-outlined text-base">open_in_new</span>';
    }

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
</script>`;

  html = html.slice(0, scriptStartIdx) + enhancedScript + html.slice(scriptEndIdx + 9);
}

fs.writeFileSync(path, html, 'utf8');
console.log('✅ Updated stitch-source/gis-map/code.html with full spatial grid layer & interactive choropleth!');
