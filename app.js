"use strict";

const venues = {
  freeman: {
    label: "Freeman Auditorium",
    landmark: "On the first floor, look for the HUB Gallery and the Old Coaly display. The display is near the entrance to Freeman Auditorium, room 117.",
    reference: "https://www.psu.edu/news/campus-life/story/nittany-lion-there-was-old-coaly",
    nearbyOrigin: "gallery",
    approach: "Follow first-floor signs to the HUB Gallery.",
    arrival: "Look for the Old Coaly display next to the entrance to Freeman Auditorium, room 117.",
    checkpoint: "freeman-door",
    room: "117",
    pin: [20, 72],
  },
  flex: {
    label: "Flex Theatre",
    landmark: "On the first floor, follow signs for Flex Theatre, room 132, on the HUB Parking Deck side of the building.",
    reference: "https://icds.psu.edu/icds-symposium/concurrent-workshops/",
    nearbyOrigin: "room131",
    approach: "Head toward the HUB Parking Deck side of the first floor and look for room 131.",
    arrival: "Look for the Flex Theatre entrance marked room 132, near room 131.",
    room: "132",
    pin: [90, 35],
  },
  "110": {
    building: "hosler",
    label: "Hosler room 110",
    floor: "first",
    checkpoint: "hosler-110",
    landmark: "The Energy and Mineral Engineering office is in room 110 on the first floor. Use the plan and posted room signs to find the door.",
    reference: "https://www.eme.psu.edu/about/visit-contact-us",
  },
  "318": {
    building: "hosler",
    label: "Hosler room 318",
    floor: "third",
    checkpoint: "hosler-318",
    landmark: "The Energy and Mineral Engineering computer lab is in room 318 on the third floor. Use the plan to locate the hallway outside the lab.",
    reference: "https://www.eme.psu.edu/undergraduate/undergraduate-resources/computer-lab",
  },
};

const startingPoints = {
  pollock: { label: "Pollock Road entrance", floor: "first", pin: [36, 13] },
  "parking-deck": { label: "HUB Parking Deck entrance", floor: "ground" },
  "hub-lawn": { label: "HUB Lawn entrance", floor: "ground" },
  desk: { label: "HUB information desk", floor: "first", pin: [45, 44] },
  gallery: { label: "Hallway by HUB Gallery", floor: "first", pin: [26.5, 57.6] },
  "freeman-door": { label: "Outside Freeman Auditorium", floor: "first", pin: [26, 64.4] },
  room131: { label: "Room 131", floor: "first" },
  eateries: { label: "HUB Eateries", floor: "ground" },
  // Pins use percent coordinates on the corresponding cropped Penn State floor-plan image.
  "hosler-112": { label: "Outside room 112", building: "hosler", floor: "first", room: "112", pin: [38.1, 77.2] },
  "hosler-110": { label: "Outside room 110", building: "hosler", floor: "first", room: "110", pin: [55.5, 77.2] },
  "hosler-108": { label: "Outside room 108", building: "hosler", floor: "first", room: "108", pin: [69.1, 77.2] },
  "hosler-106": { label: "Outside room 106", building: "hosler", floor: "first", room: "106", pin: [83.6, 68.9], turn: [83.6, 77.2] },
  "hosler-318": { label: "Hallway at room 318", building: "hosler", floor: "third", room: "318", pin: [18, 47.1] },
  "hosler-317": { label: "Outside room 317", building: "hosler", floor: "third", room: "317", pin: [21, 47.1] },
  "hosler-315": { label: "Outside room 315", building: "hosler", floor: "third", room: "315", pin: [37, 47.1] },
  "hosler-312": { label: "Outside room 312", building: "hosler", floor: "third", room: "312", pin: [68.6, 47.1] },
};

const hoslerCorridors = {
  first: ["hosler-112", "hosler-110", "hosler-108", "hosler-106"],
  third: ["hosler-318", "hosler-317", "hosler-315", "hosler-312"],
};
const buildings = {
  hub: { title: "HUB–Robeson Center", name: "the HUB", pin: "HUB", address: "288 Pollock Rd, University Park, PA", latitude: 40.798115, longitude: -77.861211 },
  hosler: { title: "Hosler Building", name: "Hosler Building", pin: "Hosler", address: "58 Pollock Rd, University Park, PA", latitude: 40.7945, longitude: -77.8659 },
};
const nearbyDistance = 140;
const maximumAccuracy = 80;
const locationLifetime = 60000;
const indoorFixLifetime = 10000;
const browserFloorAccuracy = 25;

const floors = {
  first: {
    label: "First floor",
    image: "https://studentaffairs.psu.edu/sites/default/files/HUBRobesonCenterFirstFloor.jpg",
    backup: "https://gradschool.psu.edu/assets/uploads/images/_1280xAUTO_fit_center-center_80_none/hubMap-1.png",
    alt: "Penn State HUB–Robeson Center first-floor plan with rooms, corridors, stairs, and elevators.",
  },
  ground: {
    label: "Ground floor",
    image: "https://studentaffairs.psu.edu/sites/default/files/HUB-Robeson%20Center_Ground%20Floor.jpg",
    alt: "Penn State HUB–Robeson Center ground-floor plan with entrances, stairs, elevators, and eateries.",
  },
};

const officialPlans = "https://www.flipsnack.com/EBCA9CA8B7A/hub-robeson-center-floor-plans.html";
const hoslerPlans = "https://www.ems.psu.edu/sites/ems/files/documents/safety/Hosler2022.pdf";
const hoslerFloors = {
  first: {
    label: "First floor",
    page: 8,
    image: "assets/hosler-first-floor.png",
    alt: "Penn State’s Hosler first-floor plan, with room 110 along the main hallway.",
    georeference: {
      // Penn State OPP building 0502000. Three exterior corners fitted to the crop on page 8.
      controlPoints: [
        { latitude: 40.79469738, longitude: -77.86535242, x: 2.81690, y: 3.29268 },
        { latitude: 40.79501645, longitude: -77.86583380, x: 9.97653, y: 88.53659 },
        { latitude: 40.79467065, longitude: -77.86629310, x: 95.30516, y: 88.29268 },
      ],
      boundary: [
        [2.817, 3.293], [3.027, 27.263], [10.064, 27.184], [10.420, 62.360],
        [9.598, 62.362], [9.977, 88.537], [95.305, 88.293], [94.989, 62.238],
        [93.634, 62.263], [92.994, 1.637], [49.274, 1.844], [49.292, 3.253],
      ],
    },
  },
  second: {
    label: "Second floor",
    page: 9,
    image: "assets/hosler-second-floor.png",
    alt: "Penn State’s Hosler second-floor plan, with the main hallways and room numbers.",
    georeference: {
      // The plans for the upper floors share the two south-wing stairwells and elevator.
      controlPoints: [
        { latitude: 40.79493155, longitude: -77.86589462, x: 7.70156, y: 19.66346 },
        { latitude: 40.79471549, longitude: -77.86618192, x: 7.58123, y: 80.57692 },
        { latitude: 40.79480343, longitude: -77.86594500, x: 20.39711, y: 43.02885 },
      ],
      boundary: [
        [2.407, 1.250], [29.362, 1.250], [29.362, 72.308], [96.390, 72.308],
        [96.390, 97.596], [29.242, 97.596], [29.242, 98.846], [2.407, 98.846],
      ],
    },
  },
  third: {
    label: "Third floor",
    page: 10,
    image: "assets/hosler-third-floor.png",
    alt: "Penn State’s Hosler third-floor plan, with room 318 at one end of the main hallway.",
    georeference: {
      controlPoints: [
        { latitude: 40.79493155, longitude: -77.86589462, x: 19.85101, y: 76.50602 },
        { latitude: 40.79471549, longitude: -77.86618192, x: 79.84224, y: 76.50602 },
        { latitude: 40.79480343, longitude: -77.86594500, x: 42.94479, y: 34.69880 },
      ],
      boundary: [
        [1.840, 5.783], [97.897, 5.783], [97.897, 91.566], [67.046, 91.566],
        [67.046, 94.217], [47.590, 94.217], [47.590, 92.530], [1.840, 91.807],
      ],
    },
  },
};
const views = Array.from(document.querySelectorAll("[data-view]"));
const navigation = document.querySelectorAll("[data-nav]");
const buildingLinks = document.querySelectorAll("[data-building]");
const venueTitle = document.querySelector("#venues-title");
const venueAddress = document.querySelector("#venue-address");
const venueSelectTitle = document.querySelector("#venue-select-title");
const indoorGuideTitle = document.querySelector("#indoor-guide-title");
const walkingTitle = document.querySelector("#walking-title");
const venueLinks = document.querySelectorAll("[data-venue]");
const floorButtons = document.querySelectorAll("[data-floor]");
const venueGuide = document.querySelector("#venue-guide");
const venueLandmark = document.querySelector("#venue-landmark");
const venueReference = document.querySelector("#venue-reference");
const startingPoint = document.querySelector("#starting-point");
const manualIndoor = document.querySelector("#manual-indoor");
const manualIndoorSummary = document.querySelector("#manual-indoor-summary");
const trackPosition = document.querySelector("#track-position");
const trackPositionLabel = trackPosition.querySelector("span");
const headingReadout = document.querySelector("#phone-heading");
const compassDial = document.querySelector("#compass-dial");
const compassValue = document.querySelector("#compass-value");
const compassStatus = document.querySelector("#compass-status");
const retryHeading = document.querySelector("#retry-heading");
const hubGuideNote = document.querySelector("#hub-guide-note");
const startingFloor = document.querySelector("#starting-floor");
const indoorSteps = document.querySelector("#indoor-steps");
const indoorCheckpoint = document.querySelector("#indoor-checkpoint");
const showIndoorMap = document.querySelector("#show-indoor-map");
const showIndoorMapLabel = showIndoorMap.querySelector("span");
const indoorLocationHelp = document.querySelector("#indoor-location-help");
const indoorMapStatus = document.querySelector("#indoor-map-status");
const indoorMapDirection = document.querySelector("#indoor-map-direction");
const locationButton = document.querySelector("#use-location");
const locationStatus = document.querySelector("#location-status");
const locationLink = document.querySelector("#location-link");
const locationMapLabel = document.querySelector("#location-map-label");
const campusMap = document.querySelector("#campus-map");
const campusMapMessage = document.querySelector("#campus-map-message");
const campusMapImage = document.querySelector("#campus-map-image");
const campusBuildingOutline = document.querySelector("#campus-building-outline");
const campusFloorPreview = document.querySelector("#campus-floor-preview");
const openMapFloor = document.querySelector("#open-map-floor");
const campusTiles = document.querySelector("#campus-tiles");
const campusHub = document.querySelector("#campus-hub");
const campusPosition = document.querySelector("#campus-position");
const campusHeadingArrow = campusPosition.querySelector(".heading-arrow");
const walkingLink = document.querySelector("#hub-directions");
const walkingUrl = walkingLink.href;
const walkingButton = document.querySelector("#show-walking-route");
const walkingStatus = document.querySelector("#walking-route-status");
const walkingLine = document.querySelector("#walking-route-line");
const walkingDetails = document.querySelector("#walking-route-details");
const walkingSummary = document.querySelector("#walking-route-summary");
const walkingSteps = document.querySelector("#walking-route-steps");
const mapViewport = document.querySelector("#map-viewport");
const floorLayer = document.querySelector("#floor-layer");
const mapScaleLabel = document.querySelector("#map-scale-label");
const hubMapCaption = document.querySelector("#hub-map-caption");
const hoslerMapCaption = document.querySelector("#hosler-map-caption");
const allFloorPlans = document.querySelector("#all-floor-plans");
const pdfFloorPanel = document.querySelector("#pdf-floor-panel");
const pdfFloorLink = document.querySelector("#pdf-floor-link");
const mapMessage = document.querySelector("#map-message");
const floorSheet = document.querySelector("#floor-sheet");
const floorStart = document.querySelector("#floor-start");
const floorVenue = document.querySelector("#floor-venue");
const floorPosition = document.querySelector("#floor-position");
const floorAccuracyArea = document.querySelector("#floor-accuracy-area");
const floorHeadingArrow = floorPosition.querySelector(".heading-arrow");
const floorRouteLine = document.querySelector("#floor-route-line");
const floorPlanPanel = document.querySelector("#floor-plan-panel");
const floorPlanTitle = document.querySelector("#floor-plan-title");
const zoomButtons = document.querySelectorAll("[data-zoom]");
const zoomLevels = [1, 1.5, 2, 3, 4];
const maximumCampusZoom = 19;
const buildingDetailZoom = 18.2;
const selectedFloors = new Map();
const campusTileLayer = new CampusTiles(campusTiles, refreshCampusView);

let currentView;
let currentBuilding = "hub";
let currentVenue;
let currentOrigin;
let currentFloor;
let startingOptionsKey;
let mapJumpRoute;
let mapImage;
let mapLoaded = false;
let mapHasPins = false;
let mapCanShowLive = false;
let floorProjection;
let floorZoom = 1;
let mapScale;
let campusZoom;
let campusCenter;
let displayedCampusPose;
let campusFocusBuilding = false;
let shownCampusZoom = 17;
let campusBuildingInView = false;
let nearBuilding = false;
let campusDetailKey;
let campusFloorGeometry;
let floorEntry;
let buildingPosition;
let pinch;
let headingFrame;
let locationWatch;
let locationActive = false;
let locationFix;
let locationTimeout;
let browserFloorTimeout;
let locationSession = 0;
let outdoorLocationError;
let phoneHeading;
let heading;
let indoorStream;
let indoorFix;
let indoorFixTimeout;
let visibleFloorFix;
let walkingRoute;
let drawnWalkingRoute;
let drawnWalkingFrame;
let drawnFloorRoute;
let drawnFloorAccuracy;
let routeRequest;
let lastRouteStart = -Infinity;

function distanceToBuilding(latitude, longitude) {
  const building = buildings[currentBuilding];
  const radians = Math.PI / 180;
  const halfLatitude = (building.latitude - latitude) * radians / 2;
  const halfLongitude = (building.longitude - longitude) * radians / 2;
  const chord = Math.sin(halfLatitude) ** 2
    + Math.cos(latitude * radians) * Math.cos(building.latitude * radians) * Math.sin(halfLongitude) ** 2;
  return 12742000 * Math.asin(Math.sqrt(Math.min(1, chord)));
}

function campusTile(latitude, longitude, zoom) {
  const scale = 2 ** zoom;
  const radians = latitude * Math.PI / 180;
  return {
    x: scale * ((longitude + 180) / 360),
    y: scale * (1 - Math.asinh(Math.tan(radians)) / Math.PI) / 2,
  };
}

function routeFrame(points) {
  let north = -Infinity;
  let east = -Infinity;
  let south = Infinity;
  let west = Infinity;
  for (const point of [...points, buildings[currentBuilding]]) {
    north = Math.max(north, point.latitude);
    east = Math.max(east, point.longitude);
    south = Math.min(south, point.latitude);
    west = Math.min(west, point.longitude);
  }

  for (let zoom = maximumCampusZoom; zoom >= 2; zoom--) {
    const first = campusTile(north, west, zoom);
    const last = campusTile(south, east, zoom);
    const left = Math.round((first.x + last.x) / 2) - 1;
    const top = Math.max(0, Math.min(2 ** zoom - 2, Math.round((first.y + last.y) / 2) - 1));
    if (first.x - left >= 0.12 && last.x - left <= 1.88 && first.y - top >= 0.12 && last.y - top <= 1.88) {
      return { zoom, left, top };
    }
  }
}

function drawWalkingRoute(frame) {
  walkingLine.hidden = !walkingRoute;
  if (walkingRoute === drawnWalkingRoute && frame.key === drawnWalkingFrame) return;
  const context = walkingRoute && walkingLine.getContext("2d");
  if (!context) return;
  drawnWalkingRoute = walkingRoute;
  drawnWalkingFrame = frame.key;

  context.clearRect(0, 0, 512, 512);
  context.beginPath();
  walkingRoute.points.forEach((point, index) => {
    const projected = campusTile(point.latitude, point.longitude, frame.zoom);
    const x = (campusFrameX(projected.x, frame) - frame.left) * 512 / frame.span;
    const y = (projected.y - frame.top) * 512 / frame.span;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "#fffdf9";
  context.lineWidth = 26 / frame.span;
  context.stroke();
  context.strokeStyle = "#6d2658";
  context.lineWidth = 16 / frame.span;
  context.stroke();
}

function showCampusPosition(coords, stale) {
  if (currentView !== "venues" || mapScale !== "campus" || pinch) return;
  if (location.protocol === "file:" || Math.abs(coords?.latitude ?? 0) > 85) {
    campusMap.hidden = true;
    campusMapMessage.hidden = false;
    return;
  }

  const building = buildings[currentBuilding];
  const center = coords ?? building;
  const accuracy = coords?.accuracy ?? 0;
  const localCircumference = 40075017 * Math.cos(center.latitude * Math.PI / 180);
  const measured = !stale && accuracy <= 35 ? measureBuildingPosition(coords, buildingFootprints[currentBuilding]) : undefined;
  nearBuilding = Boolean(measured && (measured.inside || measured.distanceToWall <= (nearBuilding ? 40 : 28)));
  const approach = nearBuilding && campusZoom === undefined;
  const automaticZoom = coords ? maximumCampusZoom : 17;
  const positionZoom = Math.max(2, Math.min(automaticZoom, Math.floor(Math.log2(localCircumference / Math.max(1, accuracy * 3)))));
  const frame = campusZoom === undefined && !approach ? walkingRoute?.frame ?? (coords && routeFrame([coords])) : undefined;
  shownCampusZoom = campusZoom ?? (approach ? maximumCampusZoom : Math.min(frame?.zoom ?? positionZoom, positionZoom));
  const zoom = Math.floor(shownCampusZoom);
  const tileCount = 2 ** zoom;
  const destination = campusTile(building.latitude, building.longitude, zoom);
  const position = campusTile(center.latitude, center.longitude, zoom);
  const focus = campusCenter ? { x: campusCenter.x * tileCount, y: campusCenter.y * tileCount }
    : campusFocusBuilding || approach ? destination : position;
  const active = campusTileLayer.active;
  const radius = 2 ** (zoom - shownCampusZoom);
  const coversCenter = active?.zoom === zoom && focus.x - active.left >= radius
    && active.left + active.span - focus.x >= radius && focus.y - active.top >= radius
    && active.top + active.span - focus.y >= radius;
  const keepAutomaticFrame = active?.zoom === zoom && active.span === 2 && !walkingRoute && !campusFocusBuilding && !approach
    && withinCampusView(focus.x - active.left, focus.y - active.top, 1.7)
    && (!frame || withinCampusView(destination.x - active.left, destination.y - active.top, 1.1));
  const span = campusCenter ? 3 : 2;
  const targetFrame = (campusCenter ? coversCenter : keepAutomaticFrame) ? active : frame?.zoom === zoom ? frame : {
    zoom,
    span,
    left: (campusCenter ? Math.floor(focus.x) : Math.round(focus.x)) - 1,
    top: Math.max(0, Math.min(tileCount - span, (campusCenter ? Math.floor(focus.y) : Math.round(focus.y)) - 1)),
  };
  const targetPose = campusFramePose(targetFrame);
  campusBuildingInView = campusPointVisible(destination, targetFrame, targetPose);
  campusTileLayer.show(targetFrame);
  campusMap.hidden = !active;
  campusMapMessage.hidden = Boolean(active);
  if (!active) {
    campusMapMessage.textContent = campusTileLayer.failedKey ? "The campus map couldn’t load. Tap Fit to retry." : "Loading the campus map…";
    updateZoomControls();
    return;
  }

  const displayedDestination = campusTile(building.latitude, building.longitude, active.zoom);
  const displayedPosition = campusTile(center.latitude, center.longitude, active.zoom);
  const pose = campusFramePose(active);
  displayedCampusPose = pose;
  const stageSize = active.span / 2;
  campusMapImage.style.setProperty("--campus-scale", String(pose.scale / stageSize));
  campusMapImage.style.setProperty("--campus-shift-x", pose.shiftX / stageSize * 100 + "%");
  campusMapImage.style.setProperty("--campus-shift-y", pose.shiftY / stageSize * 100 + "%");
  campusMapImage.style.setProperty("--campus-columns", String(active.span));
  const hubX = campusFrameX(displayedDestination.x, active) - active.left;
  const hubY = displayedDestination.y - active.top;
  const buildingVisible = campusPointVisible(displayedDestination, active, pose);
  campusHub.hidden = !buildingVisible || pose.zoom >= buildingDetailZoom;
  campusHub.style.left = hubX / active.span * 100 + "%";
  campusHub.style.top = hubY / active.span * 100 + "%";
  campusHub.textContent = building.pin;
  campusHub.setAttribute("aria-label", "Zoom to " + building.title);
  renderCampusBuildingDetail(active, pose.zoom, buildingVisible);
  const deviceX = campusFrameX(displayedPosition.x, active) - active.left;
  const deviceY = displayedPosition.y - active.top;
  campusPosition.hidden = !coords || !campusPointVisible(displayedPosition, active, pose);
  campusPosition.style.left = deviceX / active.span * 100 + "%";
  campusPosition.style.top = deviceY / active.span * 100 + "%";
  const mapWidthMeters = active.span * localCircumference / 2 ** active.zoom;
  campusPosition.style.setProperty("--accuracy-radius", accuracy / mapWidthMeters * 100 + "%");
  campusMap.classList.toggle("is-stale", stale);
  campusMap.classList.toggle("has-position", Boolean(coords));
  const label = campusTileLayer.failedKey ? "Map update unavailable · Fit to retry"
    : !coords ? building.title : campusPosition.hidden ? "Device position outside map" : stale ? "Last known position" : "Approximate device position";
  if (locationMapLabel.textContent !== label) locationMapLabel.textContent = label;
  campusMapImage.setAttribute("aria-label", walkingRoute ? "Walking route to " + building.name : coords ? "Map showing your approximate device position" : "Campus map of " + building.title);
  drawWalkingRoute(active);
  updateZoomControls();
  renderHeading();
}

function campusFramePose(frame) {
  const span = frame.span ?? 2;
  const tileCount = 2 ** frame.zoom;
  const requestedScale = span / 2 * 2 ** (shownCampusZoom - frame.zoom);
  // Keep the camera in place while the tile layer loads more coverage.
  const scale = campusCenter ? requestedScale : Math.max(1, Math.min(span, requestedScale));
  const shiftX = campusCenter ? (.5 - (campusCenter.x * tileCount - frame.left) / span) * scale : 0;
  const shiftY = campusCenter ? (.5 - (campusCenter.y * tileCount - frame.top) / span) * scale : 0;
  return {
    scale, shiftX, shiftY,
    zoom: frame.zoom + Math.log2(scale * 2 / span),
    x: (frame.left + span * (.5 - shiftX / scale)) / tileCount,
    y: (frame.top + span * (.5 - shiftY / scale)) / tileCount,
  };
}

function campusFrameX(x, frame) {
  const tileCount = 2 ** frame.zoom;
  return x + Math.round((frame.left + (frame.span ?? 2) / 2 - x) / tileCount) * tileCount;
}

function campusPointVisible(point, frame, pose) {
  const span = frame.span ?? 2;
  const x = (campusFrameX(point.x, frame) - frame.left) / span;
  const y = (point.y - frame.top) / span;
  return Math.abs((x - .5) * pose.scale + pose.shiftX) < .5 && Math.abs((y - .5) * pose.scale + pose.shiftY) < .5;
}

function renderCampusBuildingDetail(frame, visualZoom, buildingVisible) {
  const detail = buildingVisible && visualZoom >= buildingDetailZoom;
  openMapFloor.hidden = !campusBuildingInView || shownCampusZoom < buildingDetailZoom;
  campusBuildingOutline.hidden = !detail;
  campusFloorPreview.hidden = !detail || !floorProjection || !mapCanShowLive;
  if (!detail) return;

  const pointInFrame = (latitude, longitude) => {
    const tile = campusTile(latitude, longitude, frame.zoom);
    return { x: (campusFrameX(tile.x, frame) - frame.left) / frame.span, y: (tile.y - frame.top) / frame.span };
  };
  const detailKey = `${currentBuilding}/${currentFloor}/${frame.key}/${mapCanShowLive}`;
  if (campusDetailKey !== detailKey) {
    campusDetailKey = detailKey;
    const outline = buildingFootprints[currentBuilding].map(([latitude, longitude]) => {
      const p = pointInFrame(latitude, longitude);
      return `${p.x * 100}% ${p.y * 100}%`;
    });
    campusBuildingOutline.style.clipPath = `polygon(${outline.join(",")})`;
    if (!campusFloorPreview.hidden) {
      campusFloorGeometry = [[0, 0], [100, 0], [0, 100]].map(([x, y]) => {
        const { latitude, longitude } = floorProjection.toGeographic(x, y);
        return pointInFrame(latitude, longitude);
      });
      const [origin, right, down] = campusFloorGeometry;
      campusFloorPreview.style.transform = `translate(${origin.x * 100}%, ${origin.y * 100}%) matrix(${right.x - origin.x}, ${right.y - origin.y}, ${down.x - origin.x}, ${down.y - origin.y}, 0, 0)`;
      campusFloorPreview.src = mapImage.src;
    }
  }
  if (!campusFloorPreview.hidden) campusFloorPreview.style.opacity = String(Math.min(.95, .45 + .6 * (visualZoom - buildingDetailZoom)));
}

function withinCampusView(x, y, scale) {
  return Math.abs(x - 1) < 1 / scale && Math.abs(y - 1) < 1 / scale;
}

function refreshCampusView() {
  showCampusPosition(locationFix?.coords, Boolean(locationFix && Date.now() - locationFix.timestamp >= locationLifetime));
}

function syncMapPresentation() {
  const indoor = mapScale === "floor";
  const plans = currentBuilding === "hosler" ? hoslerFloors : floors;
  floorLayer.hidden = !indoor;
  campusMap.hidden = (indoor && !floorEntry) || !campusTileLayer.active;
  campusMapMessage.hidden = indoor || Boolean(campusTileLayer.active);
  locationStatus.hidden = indoor;
  indoorMapStatus.hidden = !indoor;
  indoorMapDirection.hidden = !indoor || !indoorMapDirection.textContent;
  hubMapCaption.hidden = !indoor || currentBuilding !== "hub";
  hoslerMapCaption.hidden = !indoor || currentBuilding !== "hosler";
  const floorLabel = plans[currentFloor]?.label ?? "Floor plan";
  mapScaleLabel.textContent = indoor ? floorLabel + " · Penn State" : "Campus view";
  mapViewport.setAttribute("aria-label", indoor ? "Floor plan · " + floorLabel : "Campus map");
}

function setMapScale(scale) {
  if (mapScale === scale) return;
  finishPinch(false);
  stopFloorEntry();
  const startPose = scale === "floor" ? getFloorEntryPose() : undefined;
  mapScale = scale;
  mapViewport.dataset.scale = scale;
  mapViewport.scrollTo(0, 0);
  syncMapPresentation();
  if (scale === "campus") refreshCampusView();
  else {
    campusTileLayer.cancel();
    if (mapLoaded) {
      setZoom(1);
      if (startPose) animateFloorEntry(startPose);
    }
  }
  updateZoomControls();
}

function getFloorEntryPose() {
  if (mapScale !== "campus" || campusMap.hidden || campusFloorPreview.hidden || !campusFloorGeometry
    || !mapLoaded || typeof floorSheet.animate !== "function"
    || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const bounds = campusMapImage.getBoundingClientRect();
  const { scale, shiftX, shiftY } = displayedCampusPose;
  return campusFloorGeometry.map(({ x, y }) => ({
    x: bounds.left + bounds.width * (.5 + (x - .5) * scale + shiftX),
    y: bounds.top + bounds.height * (.5 + (y - .5) * scale + shiftY),
  }));
}

function animateFloorEntry([origin, right, down]) {
  const bounds = floorSheet.getBoundingClientRect();
  if (!bounds.width || !bounds.height) return;
  const matrix = [
    (right.x - origin.x) / bounds.width, (right.y - origin.y) / bounds.width,
    (down.x - origin.x) / bounds.height, (down.y - origin.y) / bounds.height,
    origin.x - bounds.left, origin.y - bounds.top,
  ];
  const clipPath = campusFloorPreview.style.clipPath;
  const animation = floorSheet.animate([
    { transformOrigin: "0 0", transform: `matrix(${matrix.join(",")})`, clipPath, opacity: .88 },
    { transformOrigin: "0 0", transform: "matrix(1,0,0,1,0,0)", clipPath, opacity: 1 },
  ], { duration: 320, easing: "cubic-bezier(.2,.75,.25,1)" });
  floorEntry = animation;
  mapViewport.classList.add("is-floor-transition");
  campusMap.inert = true;
  campusMap.hidden = false;
  animation.addEventListener("finish", () => {
    if (floorEntry === animation) stopFloorEntry();
  }, { once: true });
}

function stopFloorEntry() {
  if (!floorEntry) return;
  const animation = floorEntry;
  floorEntry = undefined;
  animation.cancel();
  mapViewport.classList.remove("is-floor-transition");
  campusMap.inert = false;
  syncMapPresentation();
}

function updateMapForLocation(position) {
  const liveFix = indoorFix?.building === currentBuilding && Date.now() - indoorFix.timestamp < indoorFixLifetime;
  const freshPosition = position && Date.now() - position.timestamp < indoorFixLifetime;
  const side = liveFix ? "inside" : freshPosition ? classifyBuildingPosition(position.coords, buildingFootprints[currentBuilding]) : undefined;
  if (!side || side === buildingPosition || currentOrigin || pinch) return;
  buildingPosition = side;
  if (side === "outside" && mapScale === "campus" && campusCenter) return;
  campusZoom = undefined;
  campusCenter = undefined;
  campusFocusBuilding = false;
  setMapScale(side === "inside" ? "floor" : "campus");
}

function renderHeading() {
  const hasHeading = Number.isFinite(heading);
  compassDial.hidden = !hasHeading;
  const degrees = hasHeading ? Math.round(heading) % 360 : undefined;
  const cardinal = hasHeading ? ["N", "NE", "E", "SE", "S", "SW", "W", "NW"][Math.round(heading / 45) % 8] : "";
  const label = hasHeading ? cardinal + " " + degrees + "°" : "";
  if (compassValue.textContent !== label) compassValue.textContent = label;
  if (hasHeading) compassDial.style.setProperty("--bearing", heading + "deg");
  const hasFreshLocation = locationFix && Date.now() - locationFix.timestamp < locationLifetime;
  campusHeadingArrow.hidden = !hasHeading || campusMap.hidden || campusPosition.hidden || !hasFreshLocation;
  if (!campusHeadingArrow.hidden) campusPosition.style.setProperty("--bearing", heading + "deg");
  floorHeadingArrow.hidden = mapScale !== "floor" || !hasHeading || floorPosition.hidden || !visibleFloorFix;
  if (!floorHeadingArrow.hidden) floorPosition.style.setProperty("--bearing", getFloorHeadingRotation() + "deg");
}

function getFloorHeadingRotation() {
  const { axes, mapUpBearing } = visibleFloorFix;
  if (!axes || !mapImage?.naturalWidth || !mapImage.naturalHeight) return heading - mapUpBearing;

  const radians = heading * Math.PI / 180;
  const east = Math.sin(radians);
  const north = Math.cos(radians);
  const right = (axes.xEast * east + axes.xNorth * north) * mapImage.naturalWidth;
  const down = (axes.yEast * east + axes.yNorth * north) * mapImage.naturalHeight;
  return Math.atan2(right, -down) * 180 / Math.PI;
}

function startPhoneHeading() {
  headingReadout.hidden = false;
  phoneHeading ??= new PhoneHeading((bearing) => {
    heading = bearing;
    if (!headingFrame) headingFrame = requestAnimationFrame(() => {
      headingFrame = undefined;
      renderHeading();
    });
  }, (message, canRetry) => {
    if (compassStatus.textContent !== message) compassStatus.textContent = message;
    retryHeading.hidden = !canRetry;
  });
  phoneHeading.start();
}

function updateLiveFloorPosition() {
  if (pinch) return;
  const selectedFloor = selectedFloors.get(currentBuilding);
  const indoor = indoorFix?.building === currentBuilding && indoorFix.floor === currentFloor ? indoorFix : undefined;
  const browser = !indoor && selectedFloor === currentFloor && floorProjection ? getBrowserFloorFix() : undefined;
  const fix = !currentOrigin && (indoor ?? browser);
  visibleFloorFix = fix;
  floorPosition.hidden = mapScale !== "floor" || !fix || !mapCanShowLive;
  if (!floorPosition.hidden) {
    floorPosition.style.left = fix.x + "%";
    floorPosition.style.top = fix.y + "%";
    const label = browser ? "Browser position estimate" : "Estimated current position";
    floorPosition.setAttribute("aria-label", label + ", " + formatDistance(fix.accuracy) + " reported accuracy");
  }
  drawFloorAccuracy(floorPosition.hidden ? undefined : browser);
  if (locationActive && !currentOrigin) {
    const plans = currentBuilding === "hosler" ? hoslerFloors : floors;
    const floorLabel = selectedFloor ? plans[selectedFloor].label : "";
    let message;
    if (browser) message = "Browser position estimate. The shaded area shows ±" + formatDistance(browser.accuracy) + " reported accuracy.";
    else if (indoor) message = plans[indoor.floor].label + " · Indoor position accurate to ±" + formatDistance(indoor.accuracy) + ".";
    else if (indoorFix?.building === currentBuilding) message = "Indoor position on the " + plans[indoorFix.floor].label.toLowerCase() + ".";
    else if (indoorStream) message = "Waiting for an accurate indoor position.";
    else if (outdoorLocationError) message = outdoorLocationError;
    else if (!floorProjection) message = "Indoor dot unavailable. This floor plan needs geographic alignment or an indoor location source.";
    else if (!selectedFloor) message = "Select the floor you’re on to place your position.";
    else if (!locationFix || Date.now() - locationFix.timestamp >= indoorFixLifetime) message = "Waiting for a current browser location.";
    else if (locationFix.coords.accuracy > browserFloorAccuracy) message = "The browser location is too coarse for this plan (±" + formatDistance(locationFix.coords.accuracy) + ").";
    else message = "The browser’s position estimate is outside this floor plan.";
    const status = floorLabel ? floorLabel + " selected. " + message : message;
    if (indoorMapStatus.textContent !== status) indoorMapStatus.textContent = status;
  }
  renderHeading();
}

function drawFloorAccuracy(estimate) {
  const canvas = floorAccuracyArea;
  canvas.hidden = !estimate;
  if (canvas.hidden || !canvas.clientWidth || !canvas.clientHeight) return;

  const { width, height, density } = overlaySize(canvas);
  const { xEast, xNorth, yEast, yNorth } = estimate.axes;
  const drawing = [width, height, estimate.x, estimate.y, estimate.accuracy, xEast, xNorth, yEast, yNorth].join("/");
  if (drawing === drawnFloorAccuracy) return;
  const context = prepareOverlay(canvas, width, height);
  if (!context) return;
  drawnFloorAccuracy = drawing;

  const xScale = width / 100;
  const yScale = height / 100;
  context.setTransform(xEast * xScale, yEast * yScale, xNorth * xScale, yNorth * yScale, estimate.x * xScale, estimate.y * yScale);
  context.beginPath();
  context.arc(0, 0, estimate.accuracy, 0, Math.PI * 2);
  context.resetTransform();
  context.fillStyle = "#347cd826";
  context.strokeStyle = "#2164bc99";
  context.lineWidth = density;
  context.fill();
  context.stroke();
}

function overlaySize(canvas) {
  const width = canvas.clientWidth;
  const height = canvas.clientHeight;
  const density = Math.min(window.devicePixelRatio || 1, 2, 1280 / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * density)), height: Math.max(1, Math.round(height * density)), density };
}

function prepareOverlay(canvas, width, height) {
  const resized = canvas.width !== width || canvas.height !== height;
  if (canvas.width !== width) canvas.width = width;
  if (canvas.height !== height) canvas.height = height;
  const context = canvas.getContext("2d");
  if (!resized) context?.clearRect(0, 0, width, height);
  return context;
}

function getBrowserFloorFix() {
  if (!locationFix || Date.now() - locationFix.timestamp >= indoorFixLifetime) return;
  const { coords } = locationFix;
  if (coords.accuracy <= 0 || coords.accuracy > browserFloorAccuracy) return;
  const point = floorProjection.toPlan(coords);
  if (point) return { ...point, accuracy: coords.accuracy };
}

function openIndoorStream() {
  const endpoint = floorPlanPanel.dataset.indoorPositionUrl;
  if (!endpoint || typeof EventSource !== "function") return;

  let url;
  try {
    url = new URL(endpoint, location.href);
  } catch {
    return;
  }
  if (url.origin !== location.origin) return;
  const building = currentBuilding;
  const selectedFloor = selectedFloors.get(building);
  url.searchParams.set("building", building);
  if (selectedFloor) url.searchParams.set("floor", selectedFloor);
  else url.searchParams.delete("floor");
  const stream = new EventSource(url);
  indoorStream = stream;
  stream.addEventListener("message", (event) => {
    if (indoorStream !== stream) return;
    let fix;
    try {
      fix = JSON.parse(event.data);
    } catch {
      return;
    }
    if (!fix || fix.building !== building || (selectedFloor && fix.floor != null && fix.floor !== selectedFloor)) return;
    const floor = selectedFloor ?? fix.floor;
    const plans = building === "hosler" ? hoslerFloors : floors;
    if (typeof floor !== "string" || !Object.hasOwn(plans, floor)
      || ![fix.x, fix.y, fix.mapUpBearing, fix.accuracy, fix.timestamp].every(Number.isFinite)
      || fix.x < 0 || fix.x > 100 || fix.y < 0 || fix.y > 100 || fix.accuracy <= 0 || fix.accuracy > 5
      || (indoorFix && fix.timestamp <= indoorFix.timestamp)) return;
    const age = Date.now() - fix.timestamp;
    if (age < -1000 || age >= indoorFixLifetime) return;

    const changedFloor = floor !== indoorFix?.floor;
    indoorFix = { ...fix, floor };
    if (!selectedFloor && changedFloor && !currentOrigin) setFloor(floor);
    updateMapForLocation(locationFix);
    clearTimeout(indoorFixTimeout);
    indoorFixTimeout = setTimeout(() => {
      indoorFix = undefined;
      updateLiveFloorPosition();
    }, indoorFixLifetime - Math.max(0, age));
    updateLiveFloorPosition();
  });
}

function closeIndoorStream() {
  indoorStream?.close();
  indoorStream = undefined;
  indoorFix = undefined;
  clearTimeout(indoorFixTimeout);
}

function showLocation(message, coords, stale = false) {
  if (locationStatus.textContent !== message) locationStatus.textContent = message;
  const directions = new URL(walkingUrl);
  if (currentBuilding === "hosler") directions.searchParams.set("destination", "Hosler Building, 58 Pollock Rd, University Park, PA");
  updateWalkingButton(coords, stale);
  locationLink.hidden = !coords;
  if (coords) {
    const query = coords.latitude.toFixed(6) + "," + coords.longitude.toFixed(6);
    const url = new URL("https://www.google.com/maps/search/?api=1");
    url.searchParams.set("query", query);
    locationLink.href = url.href;
    locationLink.querySelector("span").textContent = stale ? "Open last known position in Maps" : "Open my position in Maps";
    if (!stale && coords.accuracy <= maximumAccuracy) {
      directions.searchParams.set("origin", query);
    }
  } else {
    locationLink.removeAttribute("href");
  }
  walkingLink.href = directions.href;
  showCampusPosition(coords, stale);
}

function clearOutdoorWatch() {
  locationSession++;
  if (locationWatch !== undefined) navigator.geolocation.clearWatch(locationWatch);
  locationWatch = undefined;
  locationFix = undefined;
  clearTimeout(locationTimeout);
  clearTimeout(browserFloorTimeout);
  resetWalkingRoute();
}

function stopLocation() {
  clearOutdoorWatch();
  locationActive = false;
  buildingPosition = undefined;
  outdoorLocationError = undefined;
  closeIndoorStream();
  phoneHeading?.stop();
  headingReadout.hidden = true;
  retryHeading.hidden = true;
  trackPositionLabel.textContent = "Use my location";
  locationButton.hidden = true;
  showLocation("");
  updateFloorPins();
}

function formatDistance(distance) {
  return distance < 1000 ? Math.ceil(distance) + " m" : (distance / 1000).toFixed(1) + " km";
}

function updateWalkingButton(coords, stale) {
  walkingButton.hidden = !coords || coords.accuracy > maximumAccuracy;
  walkingButton.disabled = Boolean(routeRequest);
  if (routeRequest) walkingButton.textContent = "Finding a walking route…";
  else if (stale) walkingButton.textContent = "Route from last known position";
  else walkingButton.textContent = walkingRoute ? "Update walking route" : "Show walking route";
}

function resetWalkingRoute() {
  routeRequest?.abort();
  routeRequest = undefined;
  walkingRoute = undefined;
  walkingStatus.textContent = "";
  walkingLine.hidden = true;
  walkingDetails.hidden = true;
  walkingDetails.open = false;
  walkingSteps.replaceChildren();
}

function decodeRouteShape(shape) {
  if (typeof shape !== "string") throw new Error("Missing route shape");
  let index = 0;
  let latitude = 0;
  let longitude = 0;
  const points = [];

  function readDelta() {
    let value = 0;
    for (let shift = 0; shift <= 30 && index < shape.length; shift += 5) {
      const chunk = shape.charCodeAt(index++) - 63;
      if (chunk < 0 || chunk > 63) break;
      value |= (chunk & 31) << shift;
      if (chunk < 32) return value & 1 ? ~(value >>> 1) : value >>> 1;
    }
    throw new Error("Invalid route shape");
  }

  while (index < shape.length) {
    latitude += readDelta();
    longitude += readDelta();
    if (Math.abs(latitude) > 85000000 || Math.abs(longitude) > 180000000) throw new Error("Invalid route point");
    points.push({ latitude: latitude / 1000000, longitude: longitude / 1000000 });
  }
  if (points.length < 2) throw new Error("Empty walking route");
  return points;
}

async function getWalkingRoute() {
  if (!locationFix || routeRequest || Date.now() - lastRouteStart < 1100) return;
  const start = locationFix;
  if (start.coords.accuracy > maximumAccuracy) return;
  const usedLastKnown = Date.now() - start.timestamp >= locationLifetime;
  const building = buildings[currentBuilding];
  const request = new AbortController();
  routeRequest = request;
  lastRouteStart = Date.now();
  walkingStatus.textContent = "";
  updateWalkingButton(start.coords, usedLastKnown);
  const timeout = setTimeout(() => request.abort(), 12000);

  try {
    const response = await fetch("https://valhalla1.openstreetmap.de/route", {
      method: "POST",
      headers: { "Content-Type": "application/json", "X-Client-Id": "sangam-2027-private-preview" },
      body: JSON.stringify({
        locations: [
          { lat: start.coords.latitude, lon: start.coords.longitude },
          { lat: building.latitude, lon: building.longitude },
        ],
        costing: "pedestrian",
        units: "kilometers",
        language: "en-US",
      }),
      signal: request.signal,
    });
    if (!response.ok) throw new Error("Walking route unavailable");
    const { trip } = await response.json();
    if (routeRequest !== request) return;
    const leg = trip?.legs?.[0];
    const points = decodeRouteShape(leg?.shape);
    const { length, time } = trip.summary;
    const instructions = leg.maneuvers?.map((step) => step.instruction).filter(Boolean);
    if (!instructions?.length || !Number.isFinite(length) || !Number.isFinite(time)) throw new Error("Missing walking directions");

    walkingRoute = { points, frame: routeFrame(points) };
    const summary = formatDistance(length * 1000) + " · about " + Math.max(1, Math.round(time / 60)) + " min on foot";
    walkingStatus.textContent = "Route to " + building.name + (usedLastKnown ? " from your last known position. " : ". ") + summary + ".";
    walkingSummary.textContent = "Walking steps to " + building.name;
    walkingSteps.replaceChildren(...instructions.map((instruction) => {
      const item = document.createElement("li");
      item.textContent = instruction;
      return item;
    }));
    walkingDetails.hidden = false;
    campusZoom = undefined;
    campusCenter = undefined;
    campusFocusBuilding = false;
    setMapScale("campus");
    refreshCampusView();
  } catch {
    if (routeRequest === request) walkingStatus.textContent = "The route preview couldn’t load. Open walking directions in Google Maps above.";
  } finally {
    clearTimeout(timeout);
    if (routeRequest === request) {
      routeRequest = undefined;
      updateWalkingButton(locationFix.coords, Date.now() - locationFix.timestamp >= locationLifetime);
    }
  }
}

function showLocationFix(position, stale = Date.now() - position.timestamp >= locationLifetime) {
  const { latitude, longitude, accuracy } = position.coords;
  const building = buildings[currentBuilding];
  if (stale) {
    showLocation("Showing your last known position.", position.coords, true);
    return;
  }
  const distance = distanceToBuilding(latitude, longitude);
  const estimate = "Estimated accuracy: " + formatDistance(accuracy) + ".";
  if (accuracy > maximumAccuracy) {
    showLocation(estimate, position.coords);
  } else if (distance - accuracy <= nearbyDistance) {
    showLocation("You’re near " + building.name + ". " + estimate, position.coords);
  } else {
    showLocation("About " + formatDistance(distance) + " from " + building.name + " in a straight line. " + estimate, position.coords);
  }
}

function updateLocation(position) {
  const { latitude, longitude, accuracy } = position.coords;
  const age = Math.max(0, Date.now() - position.timestamp);
  if (![latitude, longitude, accuracy, age].every(Number.isFinite) || Math.abs(latitude) > 90 || Math.abs(longitude) > 180 || accuracy < 0 || age >= locationLifetime) return;
  if (locationFix && position.timestamp <= locationFix.timestamp) return;

  clearTimeout(locationTimeout);
  clearTimeout(browserFloorTimeout);
  locationFix = position;
  updateMapForLocation(position);
  showLocationFix(position);
  updateLiveFloorPosition();
  if (age < indoorFixLifetime) browserFloorTimeout = setTimeout(updateLiveFloorPosition, position.timestamp + indoorFixLifetime - Date.now());
  locationTimeout = setTimeout(() => {
    showLocationFix(position, true);
  }, locationLifetime - age);
}

function toggleLocation() {
  if (locationActive) {
    stopLocation();
    return;
  }
  if (!window.isSecureContext) {
    const message = "Location and compass need an HTTPS page or localhost.";
    showLocation(message);
    indoorMapStatus.textContent = message;
    return;
  }
  locationActive = true;
  trackPositionLabel.textContent = "Stop using location";
  startPhoneHeading();
  openIndoorStream();
  startOutdoorLocation();
}

function startOutdoorLocation() {
  outdoorLocationError = undefined;
  locationButton.hidden = true;
  updateLiveFloorPosition();
  if (!navigator.geolocation) {
    showOutdoorLocationError("This browser can’t provide your campus position.");
    return;
  }
  if (campusTileLayer.failedKey) campusTileLayer.cancel();
  const session = ++locationSession;
  showLocation("Finding your location…");

  function reportLocationError(error) {
    if (session !== locationSession) return;
    if (error.code === 1) {
      showOutdoorLocationError("Allow location for this site in your browser and device settings, then try again.");
    } else if (!locationFix) {
      const status = error.code === 3 ? "The browser timed out before it could locate you." : "The browser couldn’t determine your location.";
      showOutdoorLocationError(status + " Check your device’s Location Services and try again.");
    }
  }

  function watchLocation() {
    if (session !== locationSession) return;
    locationWatch = navigator.geolocation.watchPosition((position) => {
      if (session === locationSession) updateLocation(position);
    }, reportLocationError, { enableHighAccuracy: true, maximumAge: 5000, timeout: 20000 });
  }

  navigator.geolocation.getCurrentPosition((position) => {
    if (session !== locationSession) return;
    updateLocation(position);
    watchLocation();
  }, (error) => {
    if (session !== locationSession) return;
    if (error.code === 1) reportLocationError(error);
    else watchLocation();
  }, { maximumAge: 30000, timeout: 8000 });
}

function showOutdoorLocationError(message) {
  clearOutdoorWatch();
  outdoorLocationError = message;
  locationButton.hidden = false;
  showLocation(message);
  updateLiveFloorPosition();
}

function updateZoomControls() {
  for (const button of zoomButtons) {
    const action = button.dataset.zoom;
    if (mapScale === "campus") {
      button.disabled = action === "in" ? shownCampusZoom >= maximumCampusZoom && !campusBuildingInView
        : action === "out" ? shownCampusZoom <= 2 : campusZoom === undefined && !campusTileLayer.failedKey;
    } else {
      button.disabled = action === "out" ? false : !mapLoaded || (action === "in" ? floorZoom >= zoomLevels.at(-1) : floorZoom === 1);
    }
  }
}

function setZoom(scale, anchor, target = anchor) {
  if (!mapLoaded) return;
  stopFloorEntry();

  const width = mapViewport.clientWidth;
  const height = mapViewport.clientHeight;
  anchor ??= { x: width / 2, y: height / 2 };
  target ??= anchor;
  const ratio = scale / floorZoom;
  const imageRatio = mapImage.naturalWidth / mapImage.naturalHeight;
  const viewportRatio = width / height;
  const fit = Number.isFinite(imageRatio / viewportRatio) ? Math.min(1, imageRatio / viewportRatio) : 1;
  const beforeMargin = Math.max(0, (1 - fit * floorZoom) * width / 2);
  const afterMargin = Math.max(0, (1 - fit * scale) * width / 2);
  const x = mapViewport.scrollLeft + anchor.x - beforeMargin;
  const y = mapViewport.scrollTop + anchor.y;
  floorZoom = scale;
  floorSheet.style.width = fit * scale * 100 + "%";
  mapViewport.scrollLeft = scale === 1 ? 0 : Math.max(0, x * ratio + afterMargin - target.x);
  mapViewport.scrollTop = scale === 1 ? 0 : Math.max(0, y * ratio - target.y);
  updateZoomControls();
  updateFloorPins();
}

function changeMapZoom(action) {
  if (mapScale === "campus") {
    if (action === "in" && shownCampusZoom >= maximumCampusZoom && campusBuildingInView) {
      setMapScale("floor");
    } else {
      campusZoom = action === "reset" ? undefined
        : Math.max(2, Math.min(maximumCampusZoom, shownCampusZoom + (action === "in" ? 1 : -1)));
      if (action === "reset") {
        campusCenter = undefined;
        campusFocusBuilding = false;
        if (campusTileLayer.failedKey) campusTileLayer.cancel();
      }
      refreshCampusView();
    }
  } else if (action === "out" && floorZoom === 1) {
    campusZoom = maximumCampusZoom;
    campusCenter = undefined;
    campusFocusBuilding = true;
    setMapScale("campus");
  } else {
    const next = action === "reset" ? 1 : action === "in"
      ? zoomLevels.find((level) => level > floorZoom + .01)
      : zoomLevels.findLast((level) => level < floorZoom - .01);
    if (next !== undefined) setZoom(next);
  }
}

function showFloorPin(marker, point, label, text) {
  marker.hidden = !point;
  if (marker.hidden) return;

  marker.style.left = point[0] + "%";
  marker.style.top = point[1] + "%";
  marker.setAttribute("aria-label", label);
  marker.textContent = text;
}

function getIndoorRoute() {
  const venue = venues[currentVenue];
  const origin = startingPoints[currentOrigin];
  if (!venue?.checkpoint || !origin || origin.floor !== (venue.floor ?? "first")) return [];
  if (currentOrigin === venue.checkpoint) return [currentOrigin];
  if (currentBuilding === "hub") return currentOrigin === "gallery" ? ["gallery", venue.checkpoint] : [];

  const corridor = hoslerCorridors[origin.floor];
  const start = corridor?.indexOf(currentOrigin) ?? -1;
  const end = corridor?.indexOf(venue.checkpoint) ?? -1;
  if (start === -1 || end === -1) return [];
  return start < end ? corridor.slice(start, end + 1) : corridor.slice(end, start + 1).reverse();
}

function drawIndoorRoute(canvas, points) {
  canvas.hidden = points.length < 2;
  if (canvas.hidden) return;

  if (!canvas.clientWidth || !canvas.clientHeight) return;
  const { width, height, density } = overlaySize(canvas);
  const drawing = [width, height, ...points].join("/");
  if (drawing === drawnFloorRoute) return;
  const context = prepareOverlay(canvas, width, height);
  if (!context) return;
  drawnFloorRoute = drawing;

  context.beginPath();
  points.forEach(([left, top], index) => {
    const x = left / 100 * canvas.width;
    const y = top / 100 * canvas.height;
    if (index === 0) context.moveTo(x, y);
    else context.lineTo(x, y);
  });
  context.lineCap = "round";
  context.lineJoin = "round";
  context.strokeStyle = "#fffdf9";
  context.lineWidth = 8 * density;
  context.stroke();
  context.strokeStyle = "#702a8c";
  context.lineWidth = 5 * density;
  context.stroke();

  const arrowEnd = points.findIndex(([left, top], index) => index > 0 && Math.hypot(
    (left - points[index - 1][0]) / 100 * canvas.width,
    (top - points[index - 1][1]) / 100 * canvas.height,
  ) >= 32 * density);
  if (arrowEnd < 1) return;
  const [firstLeft, firstTop] = points[arrowEnd - 1];
  const [nextLeft, nextTop] = points[arrowEnd];
  const dx = (nextLeft - firstLeft) / 100 * canvas.width;
  const dy = (nextTop - firstTop) / 100 * canvas.height;
  const length = Math.hypot(dx, dy);

  const unitX = dx / length;
  const unitY = dy / length;
  const tipX = firstLeft / 100 * canvas.width + dx * 0.64;
  const tipY = firstTop / 100 * canvas.height + dy * 0.64;
  const wing = 8 * density;
  const tailX = tipX - unitX * wing;
  const tailY = tipY - unitY * wing;
  context.beginPath();
  context.moveTo(tailX - unitY * wing / 2, tailY + unitX * wing / 2);
  context.lineTo(tipX, tipY);
  context.lineTo(tailX + unitY * wing / 2, tailY - unitX * wing / 2);
  context.strokeStyle = "#702a8c";
  context.lineWidth = 4 * density;
  context.stroke();
}

function updateFloorPins() {
  const origin = startingPoints[currentOrigin];
  const venue = venues[currentVenue];
  const destination = startingPoints[venue?.checkpoint];
  const route = origin?.floor === currentFloor ? getIndoorRoute() : [];
  const points = route.length < 2 ? [] : route.flatMap((id, index) => {
    const { pin, turn } = startingPoints[id];
    if (!turn) return [pin];
    return index === 0 ? [pin, turn] : [turn, pin];
  });
  const currentPin = origin?.floor === currentFloor ? origin.pin : undefined;
  const arrivalPin = currentBuilding === "hosler" && destination?.floor === currentFloor ? destination.pin : venue?.pin;
  showFloorPin(floorStart, mapHasPins ? currentPin : undefined, "Confirmed location: " + origin?.label, "You");
  showFloorPin(floorVenue, mapHasPins && (!origin || destination !== origin) ? arrivalPin : undefined, "Destination: " + venue?.label, venue?.room ?? destination?.room);
  drawIndoorRoute(floorRouteLine, mapHasPins ? points : []);

  const hasMappedRoute = route.length > 1 && mapHasPins;
  showIndoorMapLabel.textContent = hasMappedRoute ? "View route on map" : "Zoom to floor plan";
  const plans = currentBuilding === "hosler" ? hoslerFloors : floors;
  if (!origin) {
    if (!locationActive) indoorMapStatus.textContent = "Use your location to see your position and phone heading.";
  } else if (origin.floor !== currentFloor) {
    indoorMapStatus.textContent = "Your confirmed location is on the " + plans[origin.floor].label.toLowerCase() + ".";
  } else {
    indoorMapStatus.textContent = "Confirmed location: " + origin.label;
  }

  let direction = "";
  if (origin && origin.floor === currentFloor) {
    if (!venue) direction = "Choose a destination room to see directions.";
    else if (route.length === 1) direction = "You’re at your destination.";
    else if (hasMappedRoute) {
      const next = startingPoints[route[1]];
      direction = next.room ? "Follow the highlighted hallway toward room " + next.room + "." : "Follow the highlighted hallway toward Freeman Auditorium.";
    } else if (origin.floor !== (venue.floor ?? "first")) {
      direction = "Continue on the " + plans[venue.floor ?? "first"].label.toLowerCase() + ", then confirm a landmark there.";
    } else {
      direction = "Use the written directions below for this starting point.";
    }
  }
  indoorMapDirection.hidden = mapScale !== "floor" || !direction;
  if (indoorMapDirection.textContent !== direction) indoorMapDirection.textContent = direction;
  updateLiveFloorPosition();
}

function refreshLandmark() {
  indoorCheckpoint.hidden = true;
  if (!currentVenue) return;

  const venue = venues[currentVenue];
  const origin = startingPoints[currentOrigin];
  indoorSteps.hidden = !origin;
  if (!origin) {
    venueLandmark.textContent = venue.landmark;
    indoorSteps.replaceChildren();
    return;
  }

  const route = getIndoorRoute();
  venueLandmark.textContent = origin.label + " → " + venue.label;
  const steps = [];
  if (route.length === 1) {
    venueLandmark.textContent = "You’ve confirmed your arrival at " + venue.label + ".";
  } else if (route.length > 1) {
    const next = startingPoints[route[1]];
    if (currentBuilding === "hosler") {
      steps.push("Follow the hallway toward room " + next.room + ".");
      steps.push("Check in at the next marked room to update your position on the map.");
    } else {
      steps.push("Follow the corridor beside the HUB Gallery toward Freeman Auditorium.", venue.arrival);
    }
    indoorCheckpoint.textContent = next.room ? "I’m at room " + next.room : "I’m outside Freeman Auditorium";
    indoorCheckpoint.href = venueRoute(currentVenue, route[1]);
    indoorCheckpoint.hidden = false;
  } else if (currentBuilding === "hosler") {
    steps.push("Go to the " + hoslerFloors[venue.floor].label.toLowerCase() + ", then confirm a hallway landmark there.");
  } else {
    if (origin.floor === "ground") steps.push("Take the elevator or stairs to the first floor.");
    if (currentOrigin !== venue.nearbyOrigin) steps.push(venue.approach);
    steps.push(venue.arrival);
  }
  indoorSteps.hidden = !steps.length;
  indoorSteps.replaceChildren(...steps.map((instruction) => {
    const item = document.createElement("li");
    item.textContent = instruction;
    return item;
  }));
}

function setFloor(floor) {
  const plans = currentBuilding === "hosler" ? hoslerFloors : floors;
  if (currentFloor === floor || !Object.hasOwn(plans, floor)) return;
  stopFloorEntry();

  currentFloor = floor;
  floorZoom = 1;
  mapLoaded = false;
  mapHasPins = false;
  mapCanShowLive = false;
  mapImage?.remove();
  mapImage = undefined;

  const plan = plans[floor];
  const calibration = plan.georeference;
  floorProjection = calibration ? georeferenceFloor(calibration.controlPoints, calibration.boundary) : undefined;
  campusFloorPreview.hidden = true;
  campusFloorPreview.style.clipPath = calibration ? `polygon(${calibration.boundary.map(([x, y]) => `${x}% ${y}%`).join(",")})` : "";
  openMapFloor.textContent = "Open " + plan.label.toLowerCase() + " plan";
  for (const button of floorButtons) {
    button.hidden = !Object.hasOwn(plans, button.dataset.floor);
    button.setAttribute("aria-pressed", String(button.dataset.floor === floor));
  }
  updateZoomControls();
  if (plan.page) {
    pdfFloorLink.href = hoslerPlans + "#page=" + plan.page;
    pdfFloorLink.textContent = "Open original " + plan.label.toLowerCase() + " plan (PDF)";
  }

  const image = new Image();
  mapImage = image;
  image.alt = plan.alt;
  floorSheet.hidden = true;
  floorSheet.dataset.building = currentBuilding;
  floorSheet.style.width = "100%";
  mapMessage.hidden = false;
  mapMessage.textContent = "Loading the Penn State floor plan…";
  floorSheet.prepend(image);
  mapViewport.scrollTo(0, 0);

  syncMapPresentation();
  refreshLandmark();

  let triedBackup = false;
  image.addEventListener("load", () => {
    if (mapImage !== image) return;

    floorSheet.hidden = false;
    mapMessage.hidden = true;
    mapLoaded = true;
    mapHasPins = currentBuilding === "hosler" ? Object.hasOwn(hoslerCorridors, floor) : floor === "first" && !triedBackup;
    mapCanShowLive = !triedBackup;
    if (mapScale === "floor") setZoom(1);
    else {
      updateFloorPins();
      refreshCampusView();
    }
  });

  image.addEventListener("error", () => {
    if (mapImage !== image) return;

    if (plan.backup && !triedBackup) {
      triedBackup = true;
      image.src = plan.backup;
      return;
    }

    const link = document.createElement("a");
    link.className = "text-link";
    link.href = plan.page ? hoslerPlans + "#page=" + plan.page : officialPlans;
    link.textContent = "Open the official floor plan";
    mapMessage.replaceChildren("The " + plan.label.toLowerCase() + " map couldn’t load.", link);
  });

  image.src = plan.image;
}

function venueRoute(venue, origin) {
  const base = currentBuilding === "hosler" ? "#venues/hosler" : "#venues";
  return base + (venue ? "/" + venue : "") + (origin ? "?from=" + origin : "");
}

function renderBuilding() {
  const building = buildings[currentBuilding];
  const isHosler = currentBuilding === "hosler";
  venueTitle.textContent = building.title;
  venueAddress.textContent = building.address;
  venueSelectTitle.textContent = isHosler ? "Choose a test room" : "Choose your venue";
  walkingTitle.textContent = "Walk to " + building.name;
  indoorGuideTitle.textContent = "Inside " + building.name;
  manualIndoorSummary.textContent = isHosler ? "Try a starting point manually" : "Choose an entrance or landmark";
  hubGuideNote.hidden = isHosler;
  pdfFloorPanel.hidden = !isHosler;
  allFloorPlans.href = isHosler ? hoslerPlans + "#page=8" : officialPlans;
  for (const link of buildingLinks) {
    if (link.dataset.building === currentBuilding) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }
}

function renderStartingOptions(venue) {
  const preferredFloor = currentBuilding === "hosler" ? venues[venue]?.floor : undefined;
  const key = currentBuilding + "/" + (preferredFloor ?? "");
  if (startingOptionsKey === key) return;
  startingOptionsKey = key;
  const placeholder = document.createElement("option");
  placeholder.value = "";
  placeholder.textContent = currentBuilding === "hosler" ? "Choose the room you’re near" : "Choose an entrance or landmark";
  const options = [placeholder];
  const plans = currentBuilding === "hosler" ? hoslerFloors : floors;
  const available = Object.entries(startingPoints).filter(([, point]) => (point.building ?? "hub") === currentBuilding);
  if (preferredFloor) available.sort(([, a], [, b]) => Number(b.floor === preferredFloor) - Number(a.floor === preferredFloor));
  for (const [id, point] of available) {
    const option = document.createElement("option");
    option.value = id;
    option.textContent = point.label + " · " + plans[point.floor].label;
    options.push(option);
  }
  startingPoint.replaceChildren(...options);
}

function setVenue(id) {
  currentVenue = id;
  const venue = venues[id];

  for (const link of venueLinks) {
    const option = venues[link.dataset.venue];
    link.hidden = (option.building ?? "hub") !== currentBuilding;
    if (!link.hidden) link.href = venueRoute(link.dataset.venue, currentOrigin);
    if (link.dataset.venue === id) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  }

  venueGuide.hidden = !venue;
  if (!venue) return;

  venueReference.href = venue.reference;
  refreshLandmark();
}

function renderRoute(focusHeading) {
  const jumpToMap = mapJumpRoute === location.hash;
  mapJumpRoute = undefined;
  const [path, query] = location.hash.slice(1).split("?", 2);
  const [section, entry, room] = path.split("/");
  if (section === "main-content") return;

  const name = section === "venues" || section === "info" ? section : "program";
  const building = entry === "hosler" ? "hosler" : "hub";
  const venueId = building === "hosler" ? room : entry;
  const venue = name === "venues" && Object.hasOwn(venues, venueId) && (venues[venueId].building ?? "hub") === building ? venueId : undefined;
  const viewChanged = name !== currentView;
  const buildingChanged = building !== currentBuilding;
  const venueChanged = venue !== currentVenue;
  const requestedOrigin = new URLSearchParams(query).get("from");
  const origin = name === "venues" && Object.hasOwn(startingPoints, requestedOrigin) && (startingPoints[requestedOrigin].building ?? "hub") === building ? requestedOrigin : undefined;
  const originChanged = origin !== currentOrigin;
  currentView = name;
  currentOrigin = origin;

  for (const view of views) view.hidden = view.dataset.view !== name;
  for (const link of navigation) {
    if (link.dataset.nav === name) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  }

  if (name === "venues") {
    if (buildingChanged) {
      currentBuilding = building;
      currentFloor = undefined;
      buildingPosition = undefined;
      nearBuilding = false;
      campusZoom = undefined;
      campusCenter = undefined;
      campusFocusBuilding = false;
      closeIndoorStream();
      resetWalkingRoute();
    }
    renderBuilding();
    renderStartingOptions(venue);
    if (buildingChanged || viewChanged || origin) manualIndoor.open = building === "hub" || Boolean(origin);
    startingPoint.value = origin ?? "";
    indoorLocationHelp.hidden = Boolean(origin);
    startingFloor.hidden = !origin;
    const plans = currentBuilding === "hosler" ? hoslerFloors : floors;
    startingFloor.textContent = origin ? "Confirmed location: " + startingPoints[origin].label + " · " + plans[startingPoints[origin].floor].label : "";
    setVenue(venue);
    if (origin && originChanged) {
      stopLocation();
      setFloor(startingPoints[origin].floor);
    } else if (!origin && selectedFloors.has(building)) {
      setFloor(selectedFloors.get(building));
    } else if (!currentFloor || (venue && venueChanged && !origin && !indoorFix)) {
      setFloor(venues[venue]?.floor ?? "first");
    }
    if (origin || location.protocol === "file:") setMapScale("floor");
    else if (!mapScale || buildingChanged) setMapScale("campus");
    if (buildingChanged || viewChanged) {
      if (buildingChanged && locationActive) openIndoorStream();
      if (locationFix) {
        updateMapForLocation(locationFix);
        showLocationFix(locationFix);
      }
      else showLocation(locationStatus.textContent ?? "");
    }
    updateFloorPins();
  } else {
    currentVenue = undefined;
    if (locationActive) stopLocation();
  }

  const view = views.find((item) => item.dataset.view === name);
  const heading = view.querySelector("h1");
  document.title = (venue ? venues[venue].label : heading.textContent) + " | SANGAM ’27 Guide";

  if (focusHeading && (viewChanged || (name === "venues" && buildingChanged))) {
    window.scrollTo(0, 0);
    heading.focus({ preventScroll: true });
  }
  if (jumpToMap && name === "venues" && origin) focusIndoorMap();
}

function focusIndoorMap() {
  setMapScale("floor");
  floorPlanPanel.scrollIntoView({ block: "start" });
  floorPlanTitle.focus({ preventScroll: true });
}

trackPosition.addEventListener("click", () => {
  if (!locationActive && currentOrigin) {
    history.replaceState(history.state, "", venueRoute(currentVenue));
    manualIndoor.open = false;
    renderRoute(false);
  }
  if (!locationActive && mapScale === "floor" && floorProjection && !selectedFloors.has(currentBuilding)) {
    selectedFloors.set(currentBuilding, currentFloor);
  }
  toggleLocation();
});
retryHeading.addEventListener("click", startPhoneHeading);
campusHub.addEventListener("click", () => {
  campusZoom = maximumCampusZoom;
  campusCenter = undefined;
  campusFocusBuilding = true;
  refreshCampusView();
  if (!openMapFloor.hidden) openMapFloor.focus({ preventScroll: true });
});
openMapFloor.addEventListener("click", () => {
  setMapScale("floor");
  mapViewport.focus({ preventScroll: true });
});

for (const button of floorButtons) {
  button.addEventListener("click", () => {
    if (button.hidden) return;
    const floor = button.dataset.floor;
    const changedSelection = selectedFloors.get(currentBuilding) !== floor;
    selectedFloors.set(currentBuilding, floor);
    setFloor(floor);
    setMapScale("floor");
    if (locationActive && changedSelection) {
      closeIndoorStream();
      openIndoorStream();
      updateLiveFloorPosition();
    }
  });
}

for (const button of zoomButtons) {
  button.addEventListener("click", () => changeMapZoom(button.dataset.zoom));
}

function pinchPoint(touches) {
  const first = touches[0];
  const second = touches[1];
  return {
    x: (first.clientX + second.clientX) / 2,
    y: (first.clientY + second.clientY) / 2,
    distance: Math.hypot(first.clientX - second.clientX, first.clientY - second.clientY),
  };
}

function pinchMovement({ origin, latest, scroll }) {
  let x = latest.x - origin.x;
  let y = latest.y - origin.y;
  const rawRatio = latest.distance / origin.distance;
  const spanChange = Math.abs(latest.distance - origin.distance);
  const pan = Math.abs(Math.log2(rawRatio)) < .035 || spanChange < Math.min(12, Math.hypot(x, y) * .2);
  if (pan && scroll) {
    x = Math.max(-scroll.right, Math.min(scroll.left, x));
    y = Math.max(-scroll.bottom, Math.min(scroll.top, y));
  }
  return { x, y, ratio: pan ? 1 : Math.max(.55, Math.min(2.5, rawRatio)) };
}

mapViewport.addEventListener("touchstart", (event) => {
  if (event.touches.length !== 2 || pinch) return;
  stopFloorEntry();
  const scene = mapScale === "floor" ? floorSheet : campusMapImage;
  if (mapScale === "floor" ? !mapLoaded : campusMap.hidden) return;
  const bounds = scene.getBoundingClientRect();
  const origin = pinchPoint(event.touches);
  if (origin.distance < 10) return;

  if (event.cancelable) event.preventDefault();
  pinch = { scene, origin, latest: origin, bounds, viewport: mapViewport.getBoundingClientRect() };
  if (mapScale === "campus") {
    pinch.campusPose = displayedCampusPose;
    if (campusTileLayer.pending) campusTileLayer.cancel();
  } else {
    const { scrollLeft, scrollTop, scrollWidth, scrollHeight, clientWidth, clientHeight } = mapViewport;
    pinch.scroll = {
      left: scrollLeft,
      top: scrollTop,
      right: Math.max(0, scrollWidth - clientWidth - scrollLeft),
      bottom: Math.max(0, scrollHeight - clientHeight - scrollTop),
    };
  }
  mapViewport.classList.add("is-pinching");
  scene.style.transformOrigin = (origin.x - bounds.left) + "px " + (origin.y - bounds.top) + "px";
}, { passive: false });
mapViewport.addEventListener("touchmove", (event) => {
  if (event.touches.length !== 2 || !pinch) return;
  if (event.cancelable) event.preventDefault();
  pinch.latest = pinchPoint(event.touches);
  if (pinch.frame) return;
  pinch.frame = requestAnimationFrame(() => {
    const { x, y, ratio } = pinchMovement(pinch);
    pinch.scene.style.transform = `translate(${x}px, ${y}px) scale(${ratio})`;
    pinch.frame = undefined;
  });
}, { passive: false });

function finishPinch(commit) {
  if (!pinch) return;
  const { scene, origin, frame, bounds, viewport, campusPose, scroll } = pinch;
  const { x, y, ratio } = pinchMovement(pinch);
  pinch = undefined;
  if (frame) cancelAnimationFrame(frame);
  scene.style.transform = "";
  scene.style.transformOrigin = "";
  mapViewport.classList.remove("is-pinching");
  if (!commit) return;
  if (ratio === 1 && !x && !y) {
    if (mapScale === "campus") refreshCampusView();
    else updateLiveFloorPosition();
    return;
  }

  if (mapScale === "campus") {
    const next = campusPose.zoom + Math.log2(ratio);
    if (ratio > 1 && next >= maximumCampusZoom && (campusPose.zoom >= 18.65 || next >= maximumCampusZoom + .25) && campusBuildingInView) {
      setMapScale("floor");
    } else {
      campusZoom = Math.max(2, Math.min(maximumCampusZoom, next));
      const before = 2 / 2 ** campusPose.zoom;
      const after = 2 / 2 ** campusZoom;
      const anchorX = (origin.x - bounds.left) / bounds.width - .5;
      const anchorY = (origin.y - bounds.top) / bounds.height - .5;
      const offsetX = anchorX * (before - after) - x / bounds.width * after;
      const offsetY = anchorY * (before - after) - y / bounds.height * after;
      campusCenter = {
        x: campusPose.x + offsetX,
        y: Math.max(after / 2, Math.min(1 - after / 2, campusPose.y + offsetY)),
      };
      refreshCampusView();
    }
  } else if (floorZoom * ratio < .82) {
    campusZoom = maximumCampusZoom + Math.log2(floorZoom * ratio);
    campusCenter = undefined;
    campusFocusBuilding = true;
    setMapScale("campus");
  } else if (ratio === 1) {
    mapViewport.scrollLeft = scroll.left - x;
    mapViewport.scrollTop = scroll.top - y;
  } else {
    const anchor = { x: origin.x - viewport.left, y: origin.y - viewport.top };
    const target = { x: anchor.x + x, y: anchor.y + y };
    setZoom(Math.max(1, Math.min(zoomLevels.at(-1), floorZoom * ratio)), anchor, target);
  }
  if (mapScale === "floor") updateLiveFloorPosition();
}
mapViewport.addEventListener("touchend", (event) => {
  if (event.touches.length < 2) finishPinch(true);
});
mapViewport.addEventListener("touchcancel", () => finishPinch(true));

startingPoint.addEventListener("change", () => {
  const route = venueRoute(currentVenue, startingPoint.value);
  if (startingPoint.value && window.matchMedia("(max-width: 719px)").matches) mapJumpRoute = route;
  location.hash = route;
});
showIndoorMap.addEventListener("click", focusIndoorMap);
if (typeof ResizeObserver === "function") {
  const mapResize = new ResizeObserver(() => {
    if (mapScale === "floor" && mapLoaded && !pinch && !floorEntry) setZoom(floorZoom);
  });
  mapResize.observe(mapViewport);
}
locationButton.addEventListener("click", startOutdoorLocation);
walkingButton.addEventListener("click", getWalkingRoute);
window.addEventListener("pagehide", () => {
  if (locationActive) stopLocation();
});

window.addEventListener("hashchange", () => renderRoute(true));
renderRoute(false);
