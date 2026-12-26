# What if you fell into a tunnel through the Earth: recheck notes

Checked on 2026-12-25 after the topic was finished, before packing.

## Sources
All eight pages were opened again (Live Science; Phys.org on the Klotz paper; USGS The Interior of the Earth; Scientific American; Science News; West Texas A&M University, Christopher Baird; NASA Science Earth facts; Universe Today on Phys.org). Each of the 54 quoted claim sentences was found on its page.

## Assumption and what is known
- The rules are stated at the start: the tunnel runs straight through the center, it holds no air, Earth is treated as not rotating, and the walls survive the heat and pressure. The video says plainly that nobody can dig this hole.
- Fall times are given as model estimates: the old 42 minutes (uniform marble model), Klotz's 38 minutes (real layers from seismic data), about 19 minutes to the center (King's College study), and 21 minutes to the halfway point in Universe Today's simple model.
- Later, the video breaks its own rules: with air the King's College estimate becomes 1.8 years to the center, and Baird says you would end up floating at the center. Heat and pressure are named as what makes the real trip impossible.
- What we know about the inside comes from earthquake waves (USGS), and the video says so.

## Units
- Miles and Fahrenheit first, as NASA, Live Science and Scientific American give them.
- Kept in kilometers because the source gives no miles: USGS's 5 km oceanic crust, Universe Today's 28,000 km/h and 12,742 km tunnel.

## This batch's rules
- Every scene runs 13 to 17 words, and no two scenes in a row use the same template in the same mode.
- At most two pieces of text per scene: the title and one large label (or one big figure, which replaces the label).
- Opening pictures: the long video opens on a hole ("Imagine a hole straight through the Earth"), Short 1 on a stopwatch ("how long would the fall take?"), Short 2 on the globe ("At the very center of the Earth").
- Shorts end on a question the long video answers; the long video ends on an easy question (would you take the trip?).
- Structure: a ride with stops at each layer, then the center, the far side, how long, what spoils it and whether we could dig it, unlike the four earlier topics.

## Fixed
- The long video was short at first (85 scenes, 1,247 words); seven sourced scenes were added and it now has 92 scenes and 1,357 words.
- The tunnel scene had too little motion at some moments; the globe now sways and a ring of dots circles the center.

## Checked
- JSON valid; titles and chapters within limits; every number shown (42, 38 and 19 minutes, 1.8 years, 17,895 mph, 28,000 km/h, 19, 1,800, 1,400 and 759 miles, 9,800 and 356 degrees Fahrenheit, 7.5 and 9 miles, 20 years, nine inches, 15 percent, 12,742 km, 7,926 miles, 5 km, 100 to 200 km) appears in a claim; long video 1,357 words (92 scenes, 10:44 in the Studio estimate); Shorts 120 and 120 words (8 scenes each, about 57 s); layout and motion checks 0 problems.
- At most one name per scene (Alexander Klotz, Christopher Baird) and at most one year per scene (2015 or 1992).

## Still uncertain
- "The mantle is the thickest layer" (scene 23) and "Kola is shallower than the average land crust" (scene 18) are worked out from NASA's and Scientific American's numbers, not quoted.
- "Well under an hour" (scene 62) sums up the 38 to 42 minute estimates.
- Where you would come out on the other side is left out, because no source on the list covers it.
- The code has not been run in Molikit Studio.

## Rewrite 2026-12-26: "What if you…" style (test against the Moon video)
- Narration only; templates, modes, claims, sources, scene count unchanged. Long 1,377 words (check_spec 0 problems, ≈495 s), Shorts 121 words each.
- Second person present tense throughout (≈6.4 "you" per 100 words, was ≈3): cold open in motion ("You step off the edge…"), the rules framed as "your rules", one decision beat at the far side (scene 50, "climb out quickly, right then"), outro asks "Do you climb out, or ride again?" (title CLIMB OUT / OR RIDE?).
- No new numbers; every number in a scene was already in that scene. Scene 72 says "your neat answer" (no 38 there, to keep numbers tied to claims).
- Short 2 hook title changed to EARTH'S / CENTER so the screen text differs from the spoken line.
