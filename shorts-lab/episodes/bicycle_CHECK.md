# Bicycles: recheck notes

Checked on 2026-12-25 after the topic was finished, before packing.

## Sources
All five pages were opened again (Cornell Chronicle: Researchers explain why bicycles balance themselves; MIT School of Engineering: Why is a bicycle easier to control when it's moving?; Scientific American: A bicycle built for none; Wikipedia: Bicycle and motorcycle dynamics; University of Cambridge: How does a bike stay upright?). Each of the 49 quoted claim sentences was found on its page.

## This batch's rules
- Every scene runs 13 to 17 words (about 6.3 to 7.9 s), and no two scenes in a row use the same template in the same mode.
- At most two pieces of text per scene: the title and one large label. Scenes that show the speed range or a year drop their label.
- The long video and Short 1 open on a bicycle, matching "A bicycle can't stand up on its own" and "A bicycle with nobody on it". Short 2 opens on a clown face, matching "Clowns and street performers ride bikes that steer backwards".
- Titles raise a question instead of "How does X work".

## Fixed
- 30 scenes ran 18 to 20 words, and seven ran 10 to 12; all now 13 to 17.
- Five places showed the same picture twice in a row; those scenes now use another view.
- The long video fell short after trimming; four scenes were added, now 87 scenes and 1,351 words.
- One scene named two scientists; the names were dropped to keep one name per scene.
- "A chemist named David Jones" had no source for "chemist"; now "a researcher".
- "Engineer David Gordon Wilson" had no source for "engineer"; now "MIT's David Gordon Wilson".
- The slow-ride label and the speed-range figures ran past the stage edge; both moved or got shorter.
- Heroes: bicycle and clown_face, the standard emoji names.

## Checked
- JSON valid; titles and chapters within limits; every number shown (12 to 18 mph, one- or two-inch, four inches, 19th century, 1970) appears in a claim; long video 1,351 words (87 scenes, 10:36 in the Studio estimate); Shorts 124 and 123 words (8 scenes each, about 58 s each); layout and motion checks 0 problems.
- No overlap with earlier topics. The two Shorts do not overlap: Short 1 is about the riderless bike, Short 2 about the backwards-steering bike.
- At most one name and one year per scene.

## Still uncertain
- The 12 to 18 mph range is for one example bike that Wikipedia analyzes, and the narration says so. No speed range is given for ordinary bikes.
- "Like a caster" (scene 58) is a plain comparison built from Cornell's line on the lever arm, not a quote.
- "Turn the bars left and the wheel goes right" spells out what reverse-geared steering means; Cambridge does not word it that way.
- The video says the gyroscope and trail both help but neither is needed, which follows Cornell and Wikipedia; MIT notes that people still argue about it.
- No temperatures come up, so the °F rule did not apply.
- The code has not been run in Molikit Studio.
