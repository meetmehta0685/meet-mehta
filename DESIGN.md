---
name: Meet Mehta portfolio
description: A compact steel-grey portfolio whose systems can be broken and repair themselves.
colors:
  ink: "#0d1012"
  plate: "#14181a"
  paper: "#f1f3f4"
  fault: "#ff5a36"
  ground-light: "#d0d6d9"
  surface-light: "#dfe4e6"
  muted-light: "#414a4f"
  ground-dark: "#111517"
  surface-dark: "#1b2124"
  raised-dark: "#2a3135"
  muted-dark: "#a9b3b8"
typography:
  display:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "clamp(52px, 7.4vw, 96px)"
    fontWeight: 800
    lineHeight: 0.92
    letterSpacing: "-0.04em"
  headline:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "clamp(30px, 3.2vw, 40px)"
    fontWeight: 800
    lineHeight: 1
    letterSpacing: "-0.03em"
  title:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "21px"
    fontWeight: 800
    lineHeight: 1.15
  lead:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "21px"
    fontWeight: 500
    lineHeight: 1.4
  body:
    fontFamily: "Hanken Grotesk, sans-serif"
    fontSize: "17px"
    fontWeight: 400
    lineHeight: 1.5
rounded:
  plate: "14px"
components:
  button-primary:
    backgroundColor: "{colors.ink}"
    textColor: "{colors.ground-light}"
    rounded: "{rounded.plate}"
    padding: "0 20px"
    height: "46px"
  button-broken:
    backgroundColor: "{colors.fault}"
    textColor: "{colors.ink}"
---

# Design System: Meet Mehta portfolio

## Overview
**Creative North Star: "Taken apart"**

Meet's systems plan for failure, so the site lets visitors break things and watch them recover. The home page is short and quick to scan. The 3D machines live on the project pages.

**Key Characteristics:**
- One 1120px column. The whole home page is about four desktop screens.
- A breakable network in the opening, a breakable 3D stack on each project page.
- Real screenshots, real recovery behaviour.

## Colors
Steel grounds, near-black plates, one red. Tokens use `light-dark()`; the system decides the theme until the visitor does.

- **Ground**, **Surface**, **Raised**: the page, panels, and controls that sit on panels.
- **Plate** (#14181a): 3D plates, servers and text previews.
- **Project tints**: grey, blue, violet, sand, green and rose behind each project's picture, stage and "Next project" link. Nowhere else.

**The Fault Rule.** Red (#ff5a36) means something is broken right now. It is never decoration, a link or a brand accent. The site icon is the one exception.

## Typography
Hanken Grotesk throughout, self-hosted by `next/font`. Display is for the name only. Monospace is for code and test output only.

## Layout
Column is `min(1120px, 100% - 40px)`. Sections are 64 to 80px apart. Projects sit three to a row, two below 960px. On phones each is a row with a small square picture. Experience is a 4 to 8 column record with hairlines.

## Elevation & Depth
Panels separate by ground colour, without shadows. Only the search bar and the pictures inside project cards cast one.

## Components
### Network
Ten servers as buttons over a canvas of moving requests. A broken server turns red, drops and tilts, traffic reroutes, and it returns after 4.5 seconds. Requests wait when no route is left. Always labelled "A simulation". Reduced motion removes the moving requests and keeps the rest.
### Portrait
A cut-out that stands behind the network panel, whose top edge crops it.
### Project cards
One markup for both views; `data-view` on `<html>` picks gallery or list.
### Search
Fixed at the bottom, opened with `/`. On phones it is a round button in the corner until tapped.
### Breaker and Stage
One button per fault, a live status sentence (Running, Broken, Recovered), the label "A simulation, sped up", and "Put it back". The layers also exist as a list, which becomes visible when 3D is unavailable.

## Do's and Don'ts
### Do:
- **Do** describe only recoveries the real project performs.
- **Do** keep the simulation label beside every breakable thing.
- **Do** check both themes.
### Don't:
- **Don't** give a project its own full screen on the home page.
- **Don't** use #ff5a36 for anything that is not broken.
- **Don't** put an intro, loader or click in front of the work.
