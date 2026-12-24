"use strict";

class CampusTiles {
  constructor(container, onChange) {
    this.container = container;
    this.onChange = onChange;
    this.cache = new Map();
  }

  show(frame) {
    const span = frame.span ?? 2;
    const key = `${frame.zoom}/${frame.left}/${frame.top}/${span}`;
    if (this.active?.key === key) {
      this.cancel();
      return;
    }
    if (this.pending?.key === key || this.failedKey === key) return;

    const request = { ...frame, span, key };
    this.pending = request;
    this.failedKey = undefined;
    const tiles = [];
    for (let y = frame.top; y < frame.top + span; y++) {
      for (let x = frame.left; x < frame.left + span; x++) tiles.push(this.load(frame.zoom, x, y));
    }

    // Keep the current tiles and their coordinate frame visible until the next frame is ready.
    Promise.all(tiles).then((images) => {
      if (this.pending !== request) return;
      this.container.replaceChildren(...images);
      this.active = request;
      this.pending = undefined;
      this.onChange();
    }, () => {
      if (this.pending !== request) return;
      this.failedKey = key;
      this.pending = undefined;
      this.onChange();
    });
  }

  load(zoom, x, y) {
    const count = 2 ** zoom;
    const wrappedX = ((x % count) + count) % count;
    const key = `${zoom}/${wrappedX}/${y}`;
    const cached = this.cache.get(key);
    this.cache.delete(key);
    const tile = cached ?? new Promise((resolve, reject) => {
      const image = new Image();
      image.alt = "";
      image.referrerPolicy = "origin-when-cross-origin";
      image.addEventListener("load", () => resolve(image), { once: true });
      image.addEventListener("error", () => {
        if (this.cache.get(key) === tile) this.cache.delete(key);
        reject(new Error("Campus tile unavailable"));
      }, { once: true });
      image.src = `https://tile.openstreetmap.org/${key}.png`;
    });
    this.cache.set(key, tile);
    if (this.cache.size > 24) this.cache.delete(this.cache.keys().next().value);
    return tile;
  }

  cancel() {
    this.pending = undefined;
    this.failedKey = undefined;
  }
}
