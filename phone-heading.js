function normalizeBearing(degrees) {
  return (degrees % 360 + 360) % 360;
}

function getPhoneBearing(event) {
  const appleHeading = event.webkitCompassHeading;
  const appleAccuracy = event.webkitCompassAccuracy;
  if (Number.isFinite(appleHeading) && appleHeading >= 0 && (!Number.isFinite(appleAccuracy) || appleAccuracy >= 0)) {
    return normalizeBearing(appleHeading);
  }
  if (!(event.absolute || event.type === "deviceorientationabsolute") || !Number.isFinite(event.alpha)) return;

  const radians = Math.PI / 180;
  const alpha = event.alpha * radians;
  const beta = (event.beta ?? 0) * radians;
  const gamma = (event.gamma ?? 0) * radians;
  const cosBeta = Math.cos(beta);
  // Project the physical top edge onto the ground, regardless of screen rotation.
  let east = -Math.sin(alpha) * cosBeta;
  let north = Math.cos(alpha) * cosBeta;
  if (Math.abs(cosBeta) < 0.25) {
    // Held upright, the top edge is nearly vertical. Use the direction the back faces.
    east = -Math.cos(alpha) * Math.sin(gamma) - Math.sin(alpha) * Math.sin(beta) * Math.cos(gamma);
    north = -Math.sin(alpha) * Math.sin(gamma) + Math.cos(alpha) * Math.sin(beta) * Math.cos(gamma);
  }
  return normalizeBearing(Math.atan2(east, north) / radians);
}

class PhoneHeading {
  constructor(onHeading, onStatus) {
    this.onHeading = onHeading;
    this.onStatus = onStatus;
    this.onOrientation = (event) => this.update(event);
    this.onVisibilityChange = () => {
      if (document.hidden) {
        clearTimeout(this.timer);
        this.onHeading(undefined);
      } else {
        this.waitForReading();
      }
    };
  }

  async start() {
    this.stop();
    const session = {};
    this.session = session;
    const orientation = window.DeviceOrientationEvent;
    if (!orientation) {
      this.onStatus("This browser can’t read the phone’s compass.");
      return;
    }

    this.onStatus("Waiting for the phone’s compass…");
    if (typeof orientation.requestPermission === "function") {
      let permission;
      try {
        permission = await orientation.requestPermission(true);
      } catch {
        permission = "denied";
      }
      if (this.session !== session) return;
      if (permission !== "granted") {
        this.onStatus("Allow Motion sensors for this site in your browser settings, then retry heading.", true);
        return;
      }
    }

    window.addEventListener("deviceorientationabsolute", this.onOrientation);
    window.addEventListener("deviceorientation", this.onOrientation);
    document.addEventListener("visibilitychange", this.onVisibilityChange);
    this.waitForReading();
  }

  update(event) {
    if (!this.session || document.hidden) return;
    const bearing = getPhoneBearing(event);
    if (!Number.isFinite(bearing)) return;

    clearTimeout(this.timer);
    this.onHeading(bearing);
    this.onStatus("Phone heading");
  }

  waitForReading() {
    clearTimeout(this.timer);
    this.onStatus("Waiting for the phone’s compass…");
    this.timer = setTimeout(() => {
      this.onStatus("No compass reading. Check Motion sensors in your browser’s site settings.", true);
    }, 7000);
  }

  stop() {
    if (!this.session) return;
    this.session = undefined;
    clearTimeout(this.timer);
    window.removeEventListener("deviceorientationabsolute", this.onOrientation);
    window.removeEventListener("deviceorientation", this.onOrientation);
    document.removeEventListener("visibilitychange", this.onVisibilityChange);
    this.onHeading(undefined);
  }
}
