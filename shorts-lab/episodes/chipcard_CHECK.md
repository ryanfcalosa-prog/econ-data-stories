# Chip cards: recheck notes

Checked on 2026-12-25 after the topic was finished, before packing.

## Sources
All six pages were opened again (Stripe: What are EMV chip cards?; Secure Technology Alliance: Smart cards primer; Worldpay: How does a chip card work?; HowStuffWorks: How Chip and PIN Credit Cards Work; CFPB: What's that chip doing on my credit card?; Wikipedia: EMV). Each of the 62 quoted claim sentences was found on its page. One of the six sources is Wikipedia.

## This batch's rules
- Every scene runs 13 to 17 words (about 6.3 to 7.9 s in the Studio estimate), and no two scenes in a row use the same template in the same mode.
- At most two pieces of text per scene: the title and one large label (42 px). The chapter pill and source credit are the renderer's fixed elements. History scenes that show a big year drop the label. One-time codes and card data are drawn as colored symbol tiles, never as real-looking numbers.
- The long video and both Shorts open on a credit card, matching the first sentence.
- Titles raise a question instead of "How does X work".

## Kept out on purpose
- Nothing on how card data is stolen, copied or bypassed. The video says only that stripes are easier to steal from and to fake, as the sources say, and explains how the chip works.

## Fixed
- Four scenes ran 18 words (over 8 seconds); shortened.
- The stripe "same every swipe" scene used a "x1, x2, x3" text counter, which made a third piece of text; it is now three dots.
- The history scene showed a year and a label together; the label now hides when a year is shown.
- The chip close-up and the memory-chip scene had too little motion; the chip now drifts and sparkles, and a highlight slides along the memory slots.
- The row of symbol tiles in the stripe scene sat under the label; moved down.
- Hero: credit_card, the standard emoji name. The card, chip and terminal are drawn in the cc_ templates.

## Checked
- JSON valid; titles and chapters within limits; every number over 10 (1980s, 1984, 2015, 2016, 70 percent) appears in a claim; long video 1,347 words (86 scenes, 10:33 in the Studio estimate); Shorts 120 and 123 words (8 scenes each, about 57 and 58 s); layout and motion checks 0 problems.
- No overlap with earlier topics. The wireless charger topic explained induction in detail; here the contactless power gets one scene, quoted from the Secure Technology Alliance, without the coil story. The two Shorts do not overlap: Short 1 is about why the card stays in the reader, Short 2 about the new code each time.
- History: two years (1984 and 2015) in separate scenes, no person named.

## Still uncertain
- Stripe and Wikipedia list the three EMV companies in a different order; Stripe's wording is used.
- Wikipedia's names for the bank check (ARQC, TC) are put in plain words as "a cryptographic check".
- "Think of it like a ticket that gets torn" (scene 45) is a plain-language comparison, not a quote.
- The code has not been run in Molikit Studio.
