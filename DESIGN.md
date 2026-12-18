---
name: Meet Mehta portfolio
description: Each project is a machine taken apart in a steel-grey studio.
colors:
  ink: "#0d1012"
  plate: "#14181a"
  plate-raised: "#22282b"
  paper: "#f1f3f4"
  plate-muted: "#b3bcc1"
  steel: "#a3abaf"
  steel-light: "#c3cace"
  fault: "#ff5a36"
typography:
  display:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "clamp(88px, 12.4vw, 216px)"
    fontWeight: 800
    lineHeight: 0.82
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "clamp(48px, 7vw, 120px)"
    fontWeight: 800
    lineHeight: 0.95
    letterSpacing: "-0.04em"
  lead:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "22px"
    fontWeight: 500
    lineHeight: 1.4
  body:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "18px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  plate: "14px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.paper}"
    rounded: "{rounded.plate}"
    padding: "0 22px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.plate-raised}"
  button-broken:
    backgroundColor: "{colors.fault}"
    textColor: "{colors.ink}"
---

# Design System: Meet Mehta portfolio

## Overview
**Creative North Star: "Taken apart"**

Each project is a stack of near-black plates on steel posts, lit by one key light in a grey studio. Visitors break a plate and a replacement slides in. The name and the projects lead; the 3D shows how a project works and is never scenery.

**Key Characteristics:**
- One persistent 3D stage on the home page. Scrolling swaps the machine on it.
- Real screenshots on the top plate, real recovery behaviour in every fault.
- Large Hanken Grotesk at 800, few other devices.

## Colors
Steel grounds, near-black plates, one red.

### Primary
- **Ink** (#0d1012): text on steel, primary buttons.
- **Plate** (#14181a): 3D plates and dark sections.

### Secondary
- **Fault** (#ff5a36): a broken plate, its button and blocked signals.

### Neutral
- **Steel** (#a3abaf), **Steel Light** (#c3cace): grounds. Each project tints the studio slightly: grey, blue, violet, sand, green or rose.
- **Paper** (#f1f3f4) and **Plate Muted** (#b3bcc1): text on plates.

**The Fault Rule.** Red means something is broken right now. It is never decoration, a link or a brand accent.

## Typography
**Display and Body Font:** Hanken Grotesk, self-hosted by `next/font`.

### Hierarchy
- **Display** (800, 0.82): the name only.
- **Headline** (800, 0.95): section and project names.
- **Lead** (500, 22px) and **Body** (400, 18px, 17px on phones): short sentences, up to about 46ch beside the stage.

## Layout
Edge margin is `clamp(20px, 3.9vw, 72px)`. Section padding is `clamp(88px, 10vw, 168px)`. Text and detail pairs use a 5 to 7 column split. Below 900px the stage holds the top half and the text becomes a plate below it.

## Elevation & Depth
Depth belongs to the 3D stage, where plates cast real shadows. The page itself uses no box shadows; sections separate by ground colour.

## Shapes
Plates, buttons and images share a 14px radius. Section edges are square.

## Components
### Buttons
Solid ink or a 2px ink outline, 52px tall. They move down 2px when pressed. Focus is a 3px outline in the current colour.
### Breaker
One button per fault, a live status sentence (Running, Broken, Recovered), the label "A simulation, sped up", and "Put it back".
### Portrait
A cut-out pinned in the opening. The words fade first, then the portrait drifts inward and dissolves while the first machine rises. Reduced motion keeps only the fade.
### Stage
Decorative to assistive tech; the same layers exist as a list, which becomes visible when 3D is unavailable. Reduced motion jumps between states.

## Do's and Don'ts
### Do:
- **Do** describe only recoveries the real project performs.
- **Do** keep the simulation label beside every breaker.
### Don't:
- **Don't** use #ff5a36 for anything that is not broken.
- **Don't** put an intro, loader or click in front of the work.
