# Full Plate

Workout builder, weekly plan, meal planner, shopping list and nutrition tracker. Plain HTML, CSS and JavaScript. No build step, server, account or paid API.

Run it: `cd site && python3 -m http.server 8000`, then open http://localhost:8000. To host it free, put the `site` folder on any static host.

- `site/js/train.js` workouts and week. `kitchen.js` foods and meal patterns. `meals.js` planning and shopping. `track.js` log and targets. `core.js` storage and data.
- `site/js/figure.js` the rotating figure, in plain WebGL2. When 3D cannot run, Train shows a flat front and back map instead.
- `build/figure.py` rebuilds the two figure files from the human-muscle-rig release. `build/data.py` rebuilds the other files in `site/data` from the sources below. `build/extra.json` holds 28 basic moves written for this app.

## Sources
- USDA FoodData Central, SR Legacy, April 2018. Public domain.
- free-exercise-db by yuhonas. Unlicense. Its photos are not used because their copyright is unclear.
- react-native-body-highlighter 3.2.0. MIT, copyright 2022 ELABBASSI Hicham. See `site/data/LICENSE-body.txt`.
- human-muscle-rig 1.2.0 © 2026 Robin Neubauer, licensed under CC BY 4.0. Adapted from BodyParts3D, © The Database Center for Life Science, CC BY 4.0. Posed, trimmed and recolored for this app; the two figure files stay under CC BY 4.0. See `site/data/LICENSE-figure.txt`.
