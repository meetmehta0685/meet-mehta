---
name: Meet Mehta portfolio
description: A short, warm near-black portfolio with a large greeting and a plain project list.
colors:
  ink: "#0d1012"
  plate: "#14181a"
  paper: "#f1f3f4"
  cream: "#f5f2eb"
  fault: "#ff5a36"
  ground-light: "#f4f1ea"
  surface-light: "#e8e4da"
  muted-light: "#5a574f"
  ground-dark: "#191917"
  surface-dark: "#242421"
  raised-dark: "#30302c"
  muted-dark: "#a8a49a"
typography:
  display:
    fontFamily: "Familjen Grotesk, sans-serif"
    fontSize: "clamp(46px, 7vw, 84px)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.03em"
  headline:
    fontFamily: "Familjen Grotesk, sans-serif"
    fontSize: "clamp(34px, 3.6vw, 44px)"
    fontWeight: 600
    lineHeight: 1.05
    letterSpacing: "-0.02em"
  title:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "20px"
    fontWeight: 700
    lineHeight: 1.2
  lead:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "22px"
    fontWeight: 500
    lineHeight: 1.4
  body:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  plate: "14px"
  pill: "24px"
components:
  button-primary:
    backgroundColor: "{colors.cream}"
    textColor: "{colors.ground-dark}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "46px"
  button-broken:
    backgroundColor: "{colors.fault}"
    textColor: "{colors.ink}"
---

# Design System: Meet Mehta portfolio

## Overview
A greeting, a list, a record and an email address. The owner pinned the opening to a reference: place and time, a large greeting with an underlined italic name, two short lines, a filled and an outlined pill button, and three icons.

## Colors
Warm near-black (#191917) and cream (#f5f2eb), reversed in the light theme. Dark is the default. Tokens use `light-dark()`.

- **Ground**, **Surface**, **Raised**: the page, quiet fills, and things that float.
- **Project tints**: grey, blue, violet, sand, green and rose behind each project's preview, 3D stage and "Next project" link. Nowhere else.

**The Fault Rule.** Red (#ff5a36) means something is broken right now, on the project pages.

## Typography
- **Familjen Grotesk**, 600: h1, h2, the job title and the "Next project" name. No serif anywhere. Italic only for the name in the greeting.
- **Hanken Grotesk**: everything else.
- **Geist Mono**: the place and time line, and code in project previews.
- **Oooh Baby**, thickened with a stroke: the MM mark only. The tab icon is the same letters as outlines, without the dot so they stay readable at 16px.

## Layout
Column is `min(1120px, 100% - 40px)`. The portrait stands on the line above the projects. Projects are rows separated by hairlines. Experience has no hairlines: the job leads on the left, study sits beside it, and tools fill one quiet panel below.

## Elevation & Depth
Only floating things cast a shadow: search, the résumé menu and the project preview.

## Components
### Greeting
Morning, Afternoon or Evening and a sun or moon, from the time in India.
### Project list and preview
Hovering a row dims the others and floats its picture beside the pointer. Keyboard focus shows it beside the row. Touch screens cannot hover, so each row carries its picture, which swings up in 3D as it scrolls into view. With reduced motion it stays still.
### About me
Short paragraphs at one size, text only, starting on the same column as the project descriptions.
### Résumé menu
A native popover with the full-stack and SDE PDFs.
### Search
Fixed at the bottom, opened with `/`. On phones it is a round button in the corner until tapped.
### Breaker and Stage
One button per fault, a live status sentence (Running, Broken, Recovered), the label "A simulation, sped up", and "Put it back". When WebGL will not start, the same stack is drawn with CSS 3D (`Stack.tsx`), with the same breaks, pulses and drag. The layers also exist as a list for screen readers.

## Do's and Don'ts
### Do:
- **Do** describe only recoveries the real project performs.
- **Do** check both themes.
### Don't:
- **Don't** bring back a gallery or a game on the home page.
- **Don't** use #ff5a36 for anything that is not broken.
