import maplibregl from 'maplibre-gl';
const {Map} = maplibregl;


// Min/max vehicle count per lane by vehicle type and year (for color scaling)
const minMax = {2019:   {'@avauv': {min:0.0, max: 64496.348},
                        '@avh3v': {min:0.0, max: 1973.2371},
                        '@avbqv': {min:0.0, max: 9242.665},
                        '@avlqv': {min:0.0, max: 3332.9104},
                        '@avmqv': {min:0.0, max: 4260.0845},
                        '@avhqv': {min:0.0, max: 38989.383},
                        '@vadt': {min:0.0, max: 77122.578}},
                2026:   {'@avauv': {min:0.0, max: 66924.375},
                        '@avh3v': {min:0.0, max: 1958.0084},
                        '@avbqv': {min:0.0, max: 9467.5938},
                        '@avlqv': {min:0.0, max: 3612.6023},
                        '@avmqv': {min:0.0, max: 4177.3447},
                        '@avhqv': {min:0.0, max: 40642.324},
                        '@vadt': {min:0.0, max: 80163.984}},
                2030:   {'@avauv': {min:0.0, max: 71696.344},
                        '@avh3v': {min:0.0, max: 2010.8167},
                        '@avbqv': {min:0.0, max: 9662.5781},
                        '@avlqv': {min:0.0, max: 3511.8003},
                        '@avmqv': {min:0.0, max: 4030.5139},
                        '@avhqv': {min:0.0, max: 41470.102},
                        '@vadt': {min:0.0, max: 86063.68}},
                2035:   {'@avauv': {min:0.0, max: 76705.445},
                        '@avh3v': {min:0.0, max: 2120.3877},
                        '@avbqv': {min:0.0, max: 9964.0986},
                        '@avlqv': {min:0.0, max: 3649.8054},
                        '@avmqv': {min:0.0, max: 4159.5581},
                        '@avhqv': {min:0.0, max: 42784.25},
                        '@vadt': {min:0.0, max: 92098.414}},
                2040:   {'@avauv': {min:0.0, max: 82366.047},
                        '@avh3v': {min:0.0, max: 2183.8523},
                        '@avbqv': {min:0.0, max: 10275.171},
                        '@avlqv': {min:0.0, max: 3734.6519},
                        '@avmqv': {min:0.0, max: 4223.7578},
                        '@avhqv': {min:0.0, max: 44170.699},
                        '@vadt': {min:0.0, max: 98902.156}},
                2050:   {'@avauv': {min:0.0, max: 114726.43},
                        '@avh3v': {min:0.0, max: 3684.0723},
                        '@avbqv': {min:0.0, max: 10921.844},
                        '@avlqv': {min:0.0, max: 7967.7695},
                        '@avmqv': {min:0.0, max: 18715.426},
                        '@avhqv': {min:0.0, max: 99112.945},
                        '@vadt': {min:0.0, max: 150103.44}}
                }

const years = [2019, 2026, 2030, 2035, 2040, 2050]
const vehTypes = ['@avauv', '@avh3v', '@avbqv', '@avlqv', '@avmqv', '@avhqv', '@vadt']

// Max absolute per-lane delta per vehicle type, populated during data loading (kept for reference)
const deltaMax = {}

// Manual bounds (% change from 2019) for the delta color scale, per vehicle type
const deltaRange = {
    '@vadt':  100,
    '@avauv': 100,
    '@avh3v': 100,
    '@avbqv': 100,
    '@avlqv': 100,
    '@avmqv': 100,
    '@avhqv': 100
}

/* ---------------------- Define event listeners -------------------------- */
var vehicleTypeToShow = "@vadt" // default to all vehicle types
let showDelta = false

// Opens right hand panel
const hamburgerIcon = document.querySelector(".hamburger")
hamburgerIcon.addEventListener("click", (e) => {
    e.preventDefault();
    document.getElementById('controlPanel').classList.toggle('active');
})

// Sets each layer's opacity based on slider position t
// (0 = 2019, 1 = 2026, 2 = 2030, 3 = 2035, 4 = 2040)
// Triangular interpolation so adjacent years cross-fade
function updateOpacities(t) {
    years.forEach((year, i) => {
        map.setPaintProperty(`roads-layer-${year}`, 'line-opacity', Math.max(0, 1 - Math.abs(t - i)))
    })
}

// Handles Vehicle Type Selection (drop-down) and year animation
const submitButton = document.querySelector("button.submit")
let animationId = null
let animationStart = null
const ANIMATION_DURATION = 20000 // ms (~4s per year transition × 5 transitions)

function animateSlider(timestamp) {
    if (!animationStart) animationStart = timestamp
    const elapsed = timestamp - animationStart
    const t = Math.min(elapsed / ANIMATION_DURATION * (years.length - 1), years.length - 1)

    yearSlider.value = t
    updateOpacities(t)

    if (t < years.length - 1) {
        animationId = requestAnimationFrame(animateSlider)
    } else {
        animationId = null
        animationStart = null
        submitButton.textContent = 'Play'
    }
}

submitButton.addEventListener("click", () => {
    vehicleTypeToShow = document.querySelector("#vehicleType").value
    years.forEach(year => {
        map.setPaintProperty(`roads-layer-${year}`, 'line-color', getColorExpression(vehicleTypeToShow))
    })
    updateLegend()

    if (animationId !== null) {
        cancelAnimationFrame(animationId)
        animationId = null
        animationStart = null
        submitButton.textContent = 'Play'
    } else {
        yearSlider.value = 0
        updateOpacities(0)
        submitButton.textContent = 'Pause'
        animationId = requestAnimationFrame(animateSlider)
    }
})

// Handles year selection (slider)
const yearSlider = document.querySelector('#yearSlider')

yearSlider.addEventListener('input', () => {
    updateOpacities(parseFloat(yearSlider.value))
})

// Handles delta toggle
const deltaToggle = document.querySelector('#deltaToggle')

deltaToggle.addEventListener('change', () => {
    showDelta = deltaToggle.checked
    years.forEach(year => {
        map.setPaintProperty(`roads-layer-${year}`, 'line-color', getColorExpression(vehicleTypeToShow))
    })
    updateLegend()
})


/* --------------------------------- Render Map --------------------------- */

// Global min/max across all years per vehicle type (for consistent raw color scaling)
function globalMinMax(vehType) {
    return {
        min: 0,
        max: Math.max(...Object.values(minMax).map(y => y[vehType].max))
    }
}

// Raw color scale: blue (low) → red (high) per lane
function colorLink(vehType) {
    const { min, max } = globalMinMax(vehType)
    return [
        'interpolate', ['exponential', 0.9999],
        ['/', ['get', vehType], ['get', 'LANES']],
        min, 'rgba(58, 100, 167, 0.83)',
        max, 'rgba(255, 2, 2, 1)'
    ]
}

// Delta color scale: blue (decrease) → gray (no change) → red (increase) as % change from 2019
function colorLinkDelta(vehType) {
    const max = deltaRange[vehType]
    return [
        'interpolate', ['exponential', 0.9995],
        ['coalesce', ['get', `${vehType}_delta`], 0],
        -max, 'rgba(0, 80, 200, 1)',
        0,    'rgba(180, 180, 180, 0.5)',
        max,  'rgba(255, 0, 0, 1)'
    ]
}

function getColorExpression(vehType) {
    return showDelta ? colorLinkDelta(vehType) : colorLink(vehType)
}

function updateLegend() {
    const gradientEl = document.getElementById('legend-gradient')
    const midEl = document.getElementById('legend-mid')

    if (showDelta) {
        const max = deltaRange[vehicleTypeToShow]
        gradientEl.style.background =
            'linear-gradient(to right, rgba(0,80,200,1), rgba(180,180,180,0.5), rgba(255,0,0,1))'
        document.getElementById('legend-min').textContent = `-${max.toLocaleString()}%`
        midEl.style.display = 'inline'
        document.getElementById('legend-max').textContent = `+${max.toLocaleString()}%`
    } else {
        gradientEl.style.background =
            'linear-gradient(to right, rgba(69,127,221,1), rgb(255,0,0))'
        document.getElementById('legend-min').textContent = '0'
        midEl.style.display = 'none'
        document.getElementById('legend-max').textContent =
            Math.round(globalMinMax(vehicleTypeToShow).max).toLocaleString()
    }
}

const hoveredFeatureIds = {2019: null, 2026: null, 2030: null, 2035: null, 2040: null, 2050: null}

// Initialize Map
const map = new Map({
    container: 'map',
    style: 'https://tiles.openfreemap.org/styles/dark',
    center: [-87.6298, 41.8781],
    zoom: 9,
    bearing: 0,
    pitch: 0
});


map.on('load', async () => {

    // Step 1: Add all sources (empty) and layers in correct z-order so rendering
    // order is fixed before async data arrives
    years.forEach((year, i) => {
        map.addSource(`roads-${year}`, {
            type: 'geojson',
            data: { type: 'FeatureCollection', features: [] },
            generateId: true
        });

        map.addLayer({
            id: `roads-layer-${year}`,
            type: 'line',
            source: `roads-${year}`,
            paint: {
                'line-color': colorLink(vehicleTypeToShow),
                'line-opacity': i === 0 ? 1 : 0, // only 2019 visible at start
                'line-width': [
                    'case',
                    ['boolean', ['feature-state', 'hover'], false],
                    7,  // hover width
                    2   // default
                ]
            }
        });

        map.on('mousemove', `roads-layer-${year}`, (e) => {
            if (e.features.length > 0) {
                if (hoveredFeatureIds[year] !== null) {
                    map.setFeatureState({ source: `roads-${year}`, id: hoveredFeatureIds[year] }, { hover: false });
                }
                hoveredFeatureIds[year] = e.features[0].id;
                map.setFeatureState({ source: `roads-${year}`, id: hoveredFeatureIds[year] }, { hover: true });
            }
            map.getCanvas().style.cursor = 'pointer';
        });

        map.on('mouseleave', `roads-layer-${year}`, () => {
            if (hoveredFeatureIds[year] !== null) {
                map.setFeatureState({ source: `roads-${year}`, id: hoveredFeatureIds[year] }, { hover: false });
            }
            hoveredFeatureIds[year] = null;
            map.getCanvas().style.cursor = '';
        });
    });

    // Click: show popup for any road present in any year
    map.on('click', (e) => {
        const featuresPerYear = {}
        years.forEach(year => {
            const f = map.queryRenderedFeatures(e.point, { layers: [`roads-layer-${year}`] });
            featuresPerYear[year] = f.length > 0 ? f[0] : null;
        });

        const anyFeature = years.map(y => featuresPerYear[y]).find(f => f !== null);
        if (!anyFeature) return;

        const lanes = anyFeature.properties['LANES'];
        let html = `<b>Number of Lanes:</b> ${lanes}<br>`;
        years.forEach(year => {
            const f = featuresPerYear[year];
            if (f !== null) {
                const vol = f.properties[vehicleTypeToShow];
                html += `<b>${year} Volume:</b> ${Math.round(vol).toLocaleString()} (${Math.round(vol / lanes).toLocaleString()} / lane)<br>`;
            }
        });

        new maplibregl.Popup()
            .setLngLat(e.lngLat)
            .setHTML(html)
            .addTo(map);
    });

    // Step 2: Fetch 2019 data first to build the ID → properties lookup
    const data2019 = await fetch('../data/road_links_2019.geojson').then(r => r.json())
    const lookup2019 = {}
    data2019.features.forEach(f => { lookup2019[f.properties.ID] = f.properties })
    map.getSource('roads-2019').setData(data2019)

    // Step 3: Fetch remaining years in parallel, adding delta properties before passing to MapLibre
    await Promise.all([2026, 2030, 2035, 2040, 2050].map(async year => {
        const data = await fetch(`../data/road_links_${year}.geojson`).then(r => r.json())

        data.features.forEach(f => {
            const baseline = lookup2019[f.properties.ID]
            vehTypes.forEach(vt => {
                const yearVal = f.properties[vt] || 0
                const baseVal = baseline ? (baseline[vt] || 0) : 0
                const pctChange = baseVal > 0 ? ((yearVal - baseVal) / baseVal) * 100 : 0
                f.properties[`${vt}_delta`] = pctChange
                const absPct = Math.abs(pctChange)
                if (absPct > (deltaMax[vt] || 0)) deltaMax[vt] = absPct
            })
        })

        map.getSource(`roads-${year}`).setData(data)
    }))
});
