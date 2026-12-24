"use strict";

// Penn State OPP published building outlines, simplified and converted from EPSG:2271.
const buildingFootprints = {
  hosler: [
    [40.7950165, -77.8658338], [40.7946706, -77.8662931], [40.7945656, -77.8661561],
    [40.7945711, -77.8661489], [40.7943262, -77.8658306], [40.7946974, -77.8653524],
    [40.7947944, -77.8654780], [40.7947656, -77.8655156], [40.7949078, -77.8657002],
    [40.7949111, -77.8656958],
  ],
  hub: [
    [40.7984242, -77.8603995], [40.7983874, -77.8607919], [40.7984294, -77.8607998],
    [40.7986924, -77.8605350], [40.7987276, -77.8605970], [40.7987561, -77.8605486],
    [40.7988636, -77.8606580], [40.7987289, -77.8608871], [40.7987761, -77.8609708],
    [40.7987285, -77.8610311], [40.7988061, -77.8611701], [40.7985144, -77.8614521],
    [40.7985018, -77.8614295], [40.7984409, -77.8614891], [40.7984210, -77.8614588],
    [40.7983288, -77.8615507], [40.7983062, -77.8615755], [40.7983723, -77.8616815],
    [40.7983014, -77.8617630], [40.7982304, -77.8616609], [40.7981245, -77.8617990],
    [40.7981481, -77.8618294], [40.7980163, -77.8620062], [40.7979387, -77.8619059],
    [40.7979587, -77.8618790], [40.7978455, -77.8617079], [40.7977556, -77.8618041],
    [40.7976564, -77.8616539], [40.7978050, -77.8614759], [40.7977575, -77.8614046],
    [40.7976703, -77.8615005], [40.7976099, -77.8614526], [40.7975808, -77.8613648],
    [40.7976148, -77.8613258], [40.7976015, -77.8613058], [40.7977426, -77.8611426],
    [40.7977567, -77.8611637], [40.7977898, -77.8611259], [40.7978416, -77.8612043],
    [40.7978921, -77.8611463], [40.7979117, -77.8611581], [40.7979092, -77.8611264],
    [40.7979491, -77.8610805], [40.7979642, -77.8610980], [40.7979662, -77.8610621],
    [40.7981511, -77.8608556], [40.7981364, -77.8608246], [40.7981570, -77.8607962],
    [40.7981365, -77.8607920], [40.7981263, -77.8605923], [40.7981820, -77.8603671],
    [40.7982974, -77.8603957], [40.7983313, -77.8603952], [40.7983256, -77.8603747],
  ],
};

function measureBuildingPosition(coords, footprint) {
  if (!coords || coords.accuracy <= 0 || Math.abs(coords.latitude) > 85) return;
  const metersPerDegree = Math.PI * 6371000 / 180;
  const longitudeScale = metersPerDegree * Math.cos(coords.latitude * Math.PI / 180);
  const boundary = footprint.map(([latitude, longitude]) => [
    (longitude - coords.longitude) * longitudeScale,
    (latitude - coords.latitude) * metersPerDegree,
  ]);

  let distanceToWall = Infinity;
  for (let i = 0; i < boundary.length; i++) {
    const [x, y] = boundary[i];
    const [nextX, nextY] = boundary[(i + 1) % boundary.length];
    const dx = nextX - x;
    const dy = nextY - y;
    const lengthSquared = dx * dx + dy * dy;
    const closest = lengthSquared ? Math.max(0, Math.min(1, -(x * dx + y * dy) / lengthSquared)) : 0;
    distanceToWall = Math.min(distanceToWall, Math.hypot(x + closest * dx, y + closest * dy));
  }
  return { distanceToWall, inside: insidePolygon(0, 0, boundary) };
}

function classifyBuildingPosition(coords, footprint) {
  const position = measureBuildingPosition(coords, footprint);
  // If the reported accuracy area crosses an exterior wall, keep the current view.
  if (!position || position.distanceToWall <= Math.max(3, coords.accuracy)) return;
  return position.inside ? "inside" : "outside";
}
