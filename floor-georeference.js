"use strict";

// Fit a local affine transform from three geographic points matched to a floor plan.
function georeferenceFloor(controlPoints, boundary) {
  const [origin, first, second] = controlPoints;
  const metersPerDegree = Math.PI * 6371000 / 180;
  const longitudeScale = metersPerDegree * Math.cos(origin.latitude * Math.PI / 180);
  const east = (point) => (point.longitude - origin.longitude) * longitudeScale;
  const north = (point) => (point.latitude - origin.latitude) * metersPerDegree;
  const firstEast = east(first);
  const firstNorth = north(first);
  const secondEast = east(second);
  const secondNorth = north(second);
  const determinant = firstEast * secondNorth - firstNorth * secondEast;
  if (!Number.isFinite(determinant) || Math.abs(determinant) < 1) return;

  const firstX = first.x - origin.x;
  const firstY = first.y - origin.y;
  const secondX = second.x - origin.x;
  const secondY = second.y - origin.y;
  const xEast = (firstX * secondNorth - secondX * firstNorth) / determinant;
  const xNorth = (secondX * firstEast - firstX * secondEast) / determinant;
  const yEast = (firstY * secondNorth - secondY * firstNorth) / determinant;
  const yNorth = (secondY * firstEast - firstY * secondEast) / determinant;
  const imageDeterminant = xEast * yNorth - xNorth * yEast;
  if (!Number.isFinite(imageDeterminant) || Math.abs(imageDeterminant) < 1e-8) return;

  const axes = { xEast, xNorth, yEast, yNorth };
  const mapUpBearing = Math.atan2(xNorth / imageDeterminant, -xEast / imageDeterminant) * 180 / Math.PI;
  function toPlan(point) {
    const pointEast = east(point);
    const pointNorth = north(point);
    const x = origin.x + xEast * pointEast + xNorth * pointNorth;
    const y = origin.y + yEast * pointEast + yNorth * pointNorth;
    if (x < 0 || x > 100 || y < 0 || y > 100 || !insidePolygon(x, y, boundary)) return;
    return { x, y, mapUpBearing, axes };
  }

  function toGeographic(x, y) {
    const dx = x - origin.x;
    const dy = y - origin.y;
    const pointEast = (yNorth * dx - xNorth * dy) / imageDeterminant;
    const pointNorth = (xEast * dy - yEast * dx) / imageDeterminant;
    return {
      longitude: origin.longitude + pointEast / longitudeScale,
      latitude: origin.latitude + pointNorth / metersPerDegree,
    };
  }

  return { toPlan, toGeographic };
}

function insidePolygon(x, y, boundary) {
  let inside = false;
  for (let index = 0, previous = boundary.length - 1; index < boundary.length; previous = index++) {
    const [x1, y1] = boundary[previous];
    const [x2, y2] = boundary[index];
    if ((y1 > y) !== (y2 > y) && x < x1 + (x2 - x1) * (y - y1) / (y2 - y1)) inside = !inside;
  }
  return inside;
}
