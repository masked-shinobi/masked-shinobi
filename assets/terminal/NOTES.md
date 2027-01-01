# Profile artwork

The terminal header uses the Phosphor layout and portrait brightness mapping from [README Templates by Anandhu Suresh](https://github.com/Dr-At0mic/README-Templates/tree/18b88bd28b64eed85d4280fe2555411eb21412b2/src/templates/phosphor). The [portrait module](https://github.com/Dr-At0mic/README-Templates/blob/18b88bd28b64eed85d4280fe2555411eb21412b2/src/lib/portrait.js) supplied the level mapping. The lettering comes from Sanjay Baskar’s supplied portrait, sampled at 124 columns by 76 rows. The photo itself is excluded. The header links to the plain ASCII version, which is easiest to read in a monospace font with wrapping off.

## Data

The chart counts public repositories owned by [masked-shinobi](https://github.com/masked-shinobi?tab=repositories) on 1 January 2027, grouped by their 2026 creation month in UTC, including forks. From January to December the counts are 1, 17, 7, 7, 5, 2, 2, 0, 1, 2, 2 and 4. The chart is a fixed 2026 snapshot. The existing stats and snake links point to separate files managed by the profile's own workflow.

The LiDAR illustration replays planar positions from [Gazebo run H4-101, route 206203003](https://github.com/masked-shinobi/Major_Lidar_Follow/blob/main/lesson20b/artifacts/core/gazebo/core-dynamic-206203003/H4-101/trace.jsonl). The paths show the full 15-second run. The four symbols move at 10 recorded samples per second with interpolation. The moving dots are enlarged for visibility. The ring around the robot is a visual reference. This is a simulation.

The linked [benchmark](https://github.com/masked-shinobi/Major_Lidar_Follow/blob/main/lesson20b/artifacts/core/report/results.csv) includes 420 runs across all configurations and simulators. The selected comparison uses 30 matched Gazebo routes, with the three Hybrid V4 checkpoints averaged against Classical V4. The endpoint is the share of scheduled steps within 0.8–1.2 m of the target. See the [paired comparisons](https://github.com/masked-shinobi/Major_Lidar_Follow/blob/main/lesson20b/artifacts/core/report/confirmatory.csv) for the estimate and intervals.

## Editing

Each illustration is an editable SVG. Files ending in `-small.svg` are used up to 760 pixels of viewport width. Change the matching desktop and phone text together. The remaining project drawings are schematic illustrations. The waterfront is an interpretation of Chennai at sunset. All motion uses CSS with a reduced-motion setting.
