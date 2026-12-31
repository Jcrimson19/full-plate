# Full Plate

Workout builder, weekly plan, meal planner, shopping list and nutrition tracker. Plain HTML, CSS and JavaScript. No build step, server, account or paid API.

Run it: `cd site && python3 -m http.server 8000`, then open http://localhost:8000. To host it free, put the `site` folder on any static host, or turn on GitHub Pages for branch `main`, folder `/ (root)`. Each visitor's data stays in their own browser.

- `site/js/train.js` workouts and week. `kitchen.js` foods and meal patterns. `meals.js` planning and shopping. `track.js` log and targets. `core.js` storage and data.
- `site/js/figure.js` the rotating figure, in plain WebGL2. When 3D cannot run, Train shows a flat front and back map instead.
- `site/js/rig.js` draws the jointed figure. `site/js/moves.js` plays an exercise on it: `CLIPS` there says which exercises have a demo.
- `build/figure.py` rebuilds the two figures and the clips that human-muscle-rig ships. `build/lifts.py` makes the weighted lifts, using the pose rules in `build/pose.py`. `build/data.py` rebuilds the other files in `site/data` from the sources below. `build/extra.json` holds 28 basic moves written for this app.

## Sources
- USDA FoodData Central, SR Legacy, April 2018. Public domain.
- free-exercise-db by yuhonas. Unlicense. Its photos are not used because their copyright is unclear.
- react-native-body-highlighter 3.2.0. MIT, copyright 2022 ELABBASSI Hicham. See `site/data/LICENSE-body.txt`.
- human-muscle-rig 1.2.0 © 2026 Robin Neubauer, licensed under CC BY 4.0. Adapted from BodyParts3D, © The Database Center for Life Science, CC BY 4.0. Trimmed and recolored for this app, with weighted lifts added; the figure and `move-` files stay under CC BY 4.0. See `site/data/LICENSE-figure.txt`.

## Goal weight

Set a goal weight and a date and the daily calories follow: about 7,700 kcal per kg over the days left. Loss is held to 1% of body weight or 0.9 kg (2 lb) a week, gain to 0.5% a week, and never under 1,200 (women) or 1,500 (men) kcal. Goals under a BMI of 18.5 are refused. See `goalPlan` in `site/js/core.js`.

Light and dark follow the device. The button at the top right sets one or the other.
