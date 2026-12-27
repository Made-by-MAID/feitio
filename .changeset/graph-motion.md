---
"@feitio/vanilla": minor
"@feitio/astro": minor
"@feitio/react": minor
---

NetworkGraph moves: the zoom buttons, + − 0, Fit, the wheel and a node brought into sight ease to the new view (about 200 ms), with the wheel and a trackpad gliding as one continuous zoom around the pointer, while panning and pinching follow the fingers exactly. On the first paint the nodes settle into their places, and a new local view moves them to their new ones. Dragging a node moves it, its links stretch and its neighbours follow through a light simulation of their neighbourhood that cools down after release; the node stays where it is dropped until Fit, which brings every node home. A hover or a pick crosses over in 150 ms. Frames are drawn only while something moves, and with reduced motion every change lands at once. The table switch now says "Show as a drawing" while the tables are shown (`words.drawing`, and the switch no longer carries `aria-pressed`, since its label says what it does).
