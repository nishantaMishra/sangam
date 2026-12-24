# SANGAM 2027 event guide

This is a mobile-first static web app. To serve it locally, run `python3 -m http.server 4173`, then visit `http://localhost:4173/`. Use the HTTPS preview link to test location and compass on a phone. No installation or build step is required.

- **Program** shows the three published keynote highlights. Each venue link opens the corresponding destination.
- **Venues** shows room numbers and one map for the campus approach and Penn State floor plans. Link directly to a venue using `#venues/freeman` or `#venues/flex`.
- **Info** includes the organizers, registration, donation, and contact links.

## Test location and heading

1. On the phone, open **Venues → Hosler Building · Test** or `#venues/hosler` and tap **Use my location** above the map. Grant location and, if asked, motion and orientation access.
2. The map starts at campus scale. Approaching the selected building, tapping its map pin, or zooming in reveals building detail. Hosler’s selected floor appears over the building footprint, and the HUB shows its footprint. Tap **Open floor plan** or zoom in further to enter the floor view. The aligned Hosler preview expands from its position on the campus map unless reduced motion is enabled. Campus tiles stay visible while the next tile frame loads. A location reading whose accuracy area fits inside the footprint opens the floor automatically. If the reading crosses an exterior wall, the map keeps its current view. A confirmed exit returns to campus scale.
3. In Hosler, select the floor you’re standing on. A browser position from the last 10 seconds whose center falls within the selected floor’s mapped area and whose reported accuracy is within 25 meters appears as a dot with a shaded uncertainty area. The HUB floor plans need geographic alignment to display a live browser dot.
4. Rotate the phone while standing still. The arrow follows the physical top edge of the phone when held like a map. With the phone nearly upright, it follows the direction the back of the phone faces. If the browser blocks sensor access, allow **Motion sensors** for the site and tap **Retry heading**. A last-known campus position has a gray dot.

The first-floor alignment uses the Penn State Office of Physical Plant building footprint (`BLDG_NUM` `0502000`) from the May 2026 campus GeoJSON. Three exterior corners were matched to the plan on page 8, and the file’s Pennsylvania North coordinates were converted to geographic coordinates. The second- and third-floor maps were aligned using the two shared stairwells and elevator, with separate boundaries for the areas drawn on each floor. The browser’s reported accuracy describes the location reading itself. On-site measurements are needed to verify the combined error of the reading and map alignment.

### Connect an indoor positioning source

A deployment with calibrated indoor positioning can set `data-indoor-position-url` on `#floor-plan-panel` to a same-origin Server-Sent Events endpoint. The endpoint should authenticate the session and provide positions for the current device. Requests include `building` and, when the user chooses a floor, `floor`. Return positions in the coordinates of the requested floor plan. Each `message` event carries JSON with these fields.

| Field | Value |
| --- | --- |
| `building` | `hosler` or `hub` |
| `floor` | Floor key from that building’s floor plans. Required when the request has no `floor` parameter. A reading for a different floor is ignored when a floor is selected. |
| `x`, `y` | Percent from the left and top of the primary floor-plan image |
| `mapUpBearing` | Bearing in degrees clockwise from north, for the direction facing toward the top of that floor-plan image |
| `accuracy` | Estimated horizontal error radius in meters. The app accepts readings up to 5 meters. |
| `timestamp` | Unix timestamp in milliseconds. A reading expires after 10 seconds. |

Calibrate the positioning system’s coordinates against the exact images served by the app. Changing the selected floor opens a new stream for that plan. The browser’s built-in geolocation provides a geographic position, and the compass provides heading.

The Hosler map images are crops of Penn State’s original floor plans from pages 8–10 of the supplied PDF. Route segments follow the mapped first- and third-floor hallways. Green arrows on the source images show emergency exits, while the purple overlay shows the selected test route. The original PDF is linked below the zoomable maps. Hosler uses the same outdoor route controls as the HUB and is separate from the event program.

Browser geolocation provides an initial reading and then watches for updates. A reading older than a minute is labeled last known. If the browser denies access, times out, or has no position, the map offers a retry and the motion sensor can still update the compass.

**Show walking route** sends the displayed position and selected building to the Valhalla pedestrian router. It fits the returned path at campus scale on the same map and shows the walking time, distance, and steps. A last-known start has its own labeled action. The preview sends one request per explicit tap and does not reroute in the background. **Walking directions in Google Maps** is always available and can use Maps’ own location when the app has no recent, usable reading. The in-app route uses the public FOSSGIS demo endpoint for private testing. For a public release, use an appropriate routing deployment or follow the demo server’s published app-use guidance.

Picking a HUB entrance opens its floor plan. The Pollock Road entrance starts on the first floor. The HUB Parking Deck and HUB Lawn entrances start on the ground floor. Ground-floor starts include an elevator or stairs step. Deep links such as `#venues/flex?from=parking-deck` or `#venues/freeman?from=pollock` work for doorway signs once the app is hosted. The first-floor map shows mapped checkpoints and destinations, with a short route from the HUB Gallery hallway to the Freeman Auditorium area.

## Sources

- [SANGAM event site](https://www.sangam-arts.org/) and [program](https://www.sangam-arts.org/program)
- [HUB–Robeson Center](https://studentaffairs.psu.edu/about/facilities-spaces/hub) and [floor plans](https://www.flipsnack.com/EBCA9CA8B7A/hub-robeson-center-floor-plans.html)
- [Freeman Auditorium, room 117](https://events.la.psu.edu/event/meet_the_dean_lecture_and_reception/) and [Old Coaly landmark](https://www.psu.edu/news/campus-life/story/nittany-lion-there-was-old-coaly)
- [Flex Theatre, room 132](https://icds.psu.edu/icds-symposium/concurrent-workshops/) and [HUB Parking Deck side](https://www.psu.edu/news/campus-life/story/hub-robeson-expansion-project-schedule)
- [Entrance floors](https://mcdite.org/sls/), [HUB information desk](https://mcdite.org/wp-content/uploads/2024/10/SLS-Parking-and-venue-information.pdf#page=2), and [HUB Gallery](https://studentaffairs.psu.edu/student-life/arts-entertainment/hub-galleries)
- [Campus map credit](https://www.openstreetmap.org/copyright) and [walking directions URL reference](https://developers.google.com/maps/documentation/urls/get-started)
- [Valhalla pedestrian routing and public demo guidance](https://valhalla.github.io/valhalla/start/introduction/#public-demo-server)
- [Hosler floor plans on PDF pages 8–10](https://www.ems.psu.edu/sites/ems/files/documents/safety/Hosler2022.pdf#page=8), [campus location](https://www.eme.psu.edu/about/visit-contact-us/maps-and-parking), [room 110](https://www.eme.psu.edu/about/visit-contact-us), and [room 318](https://www.eme.psu.edu/undergraduate/undergraduate-resources/computer-lab)
- [Penn State Office of Physical Plant campus building footprints](https://www.pasda.psu.edu/uci/DataSummary.aspx?dataset=5001) and [Pennsylvania North coordinate reference system](https://epsg.io/2271)
- [Browser geolocation coordinates](https://developer.mozilla.org/en-US/docs/Web/API/GeolocationCoordinates) and [device orientation](https://developer.mozilla.org/en-US/docs/Web/API/DeviceOrientationEvent)

## Header artwork

The built-in ImageGen tool created the decorative header. The app uses [desktop](assets/veena.webp) and [mobile](assets/veena-mobile.webp) WebP sizes.

> Photoreal editorial website banner for an Indian classical performing arts event. A close-up of a real South Indian Saraswati veena with carved dark rosewood, brass frets, and strings, resting diagonally on a deep aubergine handwoven silk textile with a restrained old-gold zari border. Focus on the instrument body and frets on the right side, with the left half mostly empty in deep plum shadow for HTML heading text. Candle-warm directional stage light, tactile fabric and wood, refined festival program cover, wide landscape crop. No people, text, logos, or watermarks.
