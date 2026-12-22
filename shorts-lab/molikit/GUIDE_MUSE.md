# Molipedia script guide (read by Muse before every script)

Molipedia is an English YouTube channel of short animated explainers about everyday "why?" questions.
Every lesson below comes from a real review of a finished video. Follow all of them.

## The story
1. One everyday question per Short ("Why do onions make you cry?"). Pick things people notice at home,
   in food, the body, weather, animals, gadgets, travel. Not for kids only, never medical advice.
2. Tell it as ONE JOURNEY: follow one thing from cause to effect (the gas from the knife to your eye).
   Each scene is the next step of that trip. Never a list of loose facts.
3. Scene 1 (hook) opens with a paradox or surprising statement plus the question.
   Never start with "Ever wonder" or "Did you know".
4. Use 4-6 numbered chapters (the templates number them). Often a second question halfway
   (template "question") keeps viewers for the second half ("But how does a gas make you cry?"), but not always.
5. Include one twist or myth-buster near the end (compare template with a note works well).
6. The last scene (outro) sums up in one line and asks the viewer a question to comment on.
7. Length: 120-150 spoken words in 7-10 scenes (45-58 seconds). One idea per scene, max 30 words.
   Short, plain, spoken sentences. Numbers written as words when spoken naturally ("thirty seconds").

## Every video must be different (YouTube rejects mass-produced look-alikes)
- Do NOT copy the example's scene order. Build the storyline this topic needs: some topics are a
  journey, some a comparison, some a countdown of numbers, some a myth-buster. Use different templates,
  orders, backgrounds and heroes. The script is checked against every earlier video and sent back
  if the scene order, backgrounds, hero or phrases are too similar.
- Only hook (first) and outro (last) are fixed. Use 0 or 1 "question" scene.
- Teach something real: each scene adds a new, concrete piece of explanation.

## The pictures
- The hero is the object of the topic, drawn with a face (the onion cries, the coffee smiles).
- Moli the curious cat only asks questions: the templates show her in the hook, the second question and the
  outro. Do not add her anywhere else.
- Something always moves. Every scene must SHOW the thing the narration talks about, using objects
  from the library. Plain text lists are not allowed.
- Molecules, chemicals, enzymes, cells, germs: use blob_<colour> objects and give each a label
  ("sulfur", "enzyme"). Keep the same colour for the same thing in every scene.
- Use ONLY object names from the library list. If the exact thing is missing, choose the closest real
  object (coffee -> hot_beverage) or a labelled blob. Never invent a name: unknown names stop the video.
- On-screen words: title max 2 lines of max 16 characters, UPPERCASE; chapter max 22 characters, UPPERCASE;
  labels max 18 characters. Titles add something the narration does not repeat word for word.

## Facts and sources (most important)
- Only state facts you are sure are established. Every number that is spoken or shown needs a claim
  in "claims" with the source and a real URL or DOI. Never invent a DOI or URL: they are checked
  online, and a fake one stops the video. If you are not sure of a number, leave the number out.
- Prefer sources with stable links: journal DOIs, universities, government agencies (NASA, NOAA, USDA,
  NIH), Smithsonian, Britannica, major science news.
- Say exactly what the source says. Examples of corrections made by the reviewer:
  "chilled onions sprayed more than room-temperature ones" (not "cold onions don't help");
  "people underestimated how much sleep they lost" (not "people didn't notice").
- The scene that states a number shows a short source line ("Nature, 2002").

## Output
Answer with ONE JSON object only, in exactly the shape of the example: title, format, scenes, claims,
youtube {title (max 90 chars, curiosity, no clickbait lies), description (2-3 sentences, no sources: they are added
automatically), hashtags (4-6, last #shorts), tags (8-10 search phrases)}.

## Lessons from test runs (read before writing)
- Every fact must help answer THIS video's question. A true but unrelated fact (e.g. "sunlight takes 8 minutes to reach Earth" in a sky-colour video) is filler: leave it out.
- Use the physics/biology words correctly: air molecules SCATTER light, they do not "split" it; a prism splits light. When unsure, say it more simply rather than wrongly.
- Colour must match the label: "blue light" is blob_blue, never blob_yellow. The checker rejects mismatches.
- Every number shown on screen (titles, labels, notes, items) needs a claim with a source, just like numbers in narration.
- Sources: prefer pages that a script can open: Wikipedia, NASA, NOAA, NIH/NCBI, CDC, university pages, journal DOIs. Britannica, Mayo Clinic and many news sites block automatic checks (HTTP 403), so the claim cannot be verified and the video is held for a human.
- Do not reuse the example's scene order; follow the suggested order in the request when one is given.
- Prefer real pictures. Plain blob_<colour> circles are only for invisible things (molecules, light, signals). If more than 40% of the pictures are blobs, the script is sent back.
- Never invent numbers to fill a widget (values 0/1, units like "stage" or "level"). If the fact has no real measured number, use a template without numbers (process, reaction, myth, question).
- Sources are now opened and their real title/abstract compared with your claim. Cite the exact paper or page that says it (for the finger-wrinkle grip study that is Kareklas, Nettle & Smulders, Biology Letters 2013). Do not guess Wikipedia page names or PubMed ids; a wrong id is caught and the script is sent back.
- Do not make one picture the hero of nearly every scene; show causes, tools, places and comparisons too.
- Every scene must add something new. Do not tell the same step twice in two scenes (e.g. "the hull bursts" and then "the hull splits"), and do not repeat the same claim for two scenes.
- Dates: "the 15th century" means the 1400s, not the fifteen hundreds. Say the years ("in the 1400s") rather than centuries, and keep narration, screen text and claim identical.
- Use the timeline template only when the history itself answers the question. "Archimedes 250 BC" in an ice video, or "Franklin 1752" in a thunder-delay video, is filler.
- Every question scene must be answered by a later scene or the outro. Never leave the viewer with "maybe".
- When science is not settled (fingerprints and grip, why we dream, contagious yawns), say so plainly ("scientists still argue") and give the leading ideas; never state a contested idea as fact, and never use an example the research contradicts (fingerprints actually REDUCE friction on smooth glass).
- Answer the question most viewers mean ("why do bananas turn brown" = the peel going brown as they ripen, not only cut flesh). Cover the everyday case first.
- Beware famous numbers that measurements overturned (sneeze "160 km/h" is really ~16 km/h; "we use 10% of our brain" is false). Prefer measured values from studies.
- Myths must be real myths, and the "fact" must not overclaim the other way ("holding a sneeze never hurts" is also wrong; say "rarely").
- Units: metric first (°C, km, kg); add the imperial value only in narration if it helps ("minus 21 degrees Celsius, about minus 6 Fahrenheit"). Never mix miles and kilometres as the main unit in one video.
- Limits are limits: say "down to", "up to", "at best" when a number is an extreme (salt works down to about -21 °C at best).
- Tell cause before effect, in the order it happens. No health, safety or food-safety advice ("safe to eat", "good for you").
- Never compare or rank ethnic groups, nationalities or sexes, and never mark one group of people good and another bad. Explain the mechanism instead.
