# Quartz clocks and watches: recheck notes

Checked on 2026-12-25 after the topic was finished, before packing.

## Sources
All five pages were opened again (Explain that Stuff: Quartz watches and clocks; Smithsonian National Museum of American History: On Time; Indiana Public Media, A Moment of Science: Keeping time with quartz; Wikipedia: Quartz clock; HowStuffWorks: How Quartz Watches Work). Each of the 55 quoted claim sentences was found on its page. The Smithsonian page says "a Canadian engineer working at Bell Telephone Laboratories"; the narration says "an engineer at Bell Telephone Laboratories".

## This batch's rules
- Every scene runs 13 to 17 words (about 6.3 to 7.9 s), and no two scenes in a row use the same template in the same mode.
- At most two pieces of text per scene: the title and one large label. Scenes that show a big number or year drop their label. The digital watch shows plain bars, not real digits.
- The long video and Short 1 open on a watch, matching "Inside a cheap watch" and "Your watch is quietly counting". Short 2 opens on a gem stone, matching "Squeeze a quartz crystal".
- Titles raise a question instead of "How does X work".

## Fixed
- 13 scenes ran 18 to 19 words, and five ran 12; all now 13 to 17.
- Nine places showed the same picture twice in a row; those scenes now use another view.
- The long video was short (75 scenes, 1,168 words); 12 scenes were added from five more quoted lines on each source, now 87 scenes and 1,357 words.
- The digital watch drew the digits of a real time, which were not in any source; it now shows plain segments.
- "Engineers at Bell Telephone Laboratories" is now singular, as the Smithsonian has it.
- Two labels sat below the stage edge; both moved. Four scenes had too little motion; the crystal, the dots and the big number now drift.
- Heroes: watch and gem_stone, the standard emoji names.

## Checked
- JSON valid; titles and chapters within limits; every number shown (32,768, 15, 15 seconds per 30 days, 0.16 to 0.24 inches, 1927, 1969, early 1970s, 1980s, a second in three years) appears in a claim; long video 1,357 words (87 scenes, 10:38 in the Studio estimate); Shorts 121 and 122 words (8 scenes each, about 57 and 58 s); layout and motion checks 0 problems.
- No overlap with earlier topics. The two Shorts do not overlap: Short 1 is about the number 32,768, Short 2 about squeezing a crystal for electricity.
- At most one name and one year per scene. No person is named; Seiko is the one brand.

## Still uncertain
- Wikipedia writes 32,768 as 2 to the 15th power; the page text shows it as "215" because the superscript is lost. The narration says "two multiplied by itself 15 times".
- The stepping motor's magnet turning half a turn per pulse (scene 48) is a plain description, not a quote.
- "Each swing squeezes the crystal and sends voltage back" (scene 31) is built from the two directions of the piezoelectric effect, not one sentence.
- "A watch on your warm wrist and one in a cold drawer can drift differently" (scene 64) is an example built from Wikipedia's line on temperature.
- Sources credit different people with the first quartz clock, so the video names none.
- The code has not been run in Molikit Studio.
