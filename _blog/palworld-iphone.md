---
title: "I got Palworld running on an iPhone, no JIT"
date: "2026-12-28"
description: "Palworld is a Windows game for PC processors. I translated it on a Mac ahead of time so an iPhone runs it as ordinary signed code. What JIT is, why I dropped it, what broke, and the numbers."
image: "/blog/images/palworld-iphone/px-banner.png"
---

I was on vacation over the holidays, so I spent four days getting Palworld, the PC game from Steam, to run on an iPhone 16 Pro Max with no JIT, no debugger and no VPN. It started at 17.6 real frames a second and ended at 42.7 (same quiet spot in the world, Low settings), and with frame generation you see about 60.

The part I didn't expect: once it ran, the translated game code was not the slow piece. The graphics chip was. In a crowd it's the other way round, and that one I haven't solved.

This post goes through what JIT is and why iOS blocks it, what I tried first, what I built instead, and what still doesn't work.

For legal reasons, a few things up front:

- This is for personal use, with my own copy of the game. I'm not sharing the app or any game files.
- The game's copy protection was left intact. Steam checks that I own the game, same as on a PC.
- It builds on [Madeira](https://github.com/willfaust/Madeira), an open-source project that combines [Wine](https://www.winehq.org/), [FEX](https://github.com/FEX-Emu/FEX) and [DXMT](https://github.com/3Shain/dxmt) on iOS. Most of the hard pieces already existed.
- I did this with an AI coding agent.
- The method, tools and guides are in a public repo, [nojit](https://github.com/sidpremkumar/nojit), set up so you can add other games. More on that at the end.

<!-- screen recording goes here -->

## Why a PC game doesn't just run on an iPhone

Palworld is built for a PC processor, for Windows, and for Windows' graphics system. An iPhone has none of the three. Open-source projects already bridge each of those gaps, and [Madeira](https://github.com/willfaust/Madeira) puts them together in one iOS app.

The fourth gap is an iOS rule: an app may only run code that was signed before it was installed.

![Four gaps between a PC game and an iPhone: processor, operating system, graphics, and the rule that only signed code runs](/blog/images/palworld-iphone/four-layers.svg)

## What even is JIT?

![Pixel art: new pieces of code arrive at a phone and are stopped at a barrier marked signed code only](/blog/images/palworld-iphone/px-jit-blocked.svg)

A processor only understands its own instruction set. A PC uses x86-64, an iPhone uses ARM64. To run PC code on ARM, something has to translate it.

There are two times you can do that:

- **JIT ("just in time")** translates while the game runs. It takes the next piece of PC code, writes the ARM version into memory, and runs it.
- **Ahead of time** translates everything before the game starts and ships the result.

Say you're handed a book in a language you don't speak. JIT is an interpreter sitting next to you, whispering each sentence in your language as you get to it. Ahead of time is having the whole book translated and printed before you open it. The iPhone's chip is the reader who doesn't speak the PC's language.

JIT is the usual choice because it's easier: you only translate the code the game actually reaches, at the moment it reaches it.

The problem is iOS. Signing means the code is sealed before install, and iOS checks that seal on everything it runs. Code a JIT wrote a millisecond ago has no seal, so iOS refuses it. The one exception is an app with a debugger attached, because developers need that to test their own apps.

![JIT translates on the phone while you play and is blocked by iOS unless a debugger is attached. Ahead of time translates and signs on a Mac first.](/blog/images/palworld-iphone/jit-vs-aot.svg)

So every JIT app on iOS needs a way to look like it's being debugged. Here's what that trick does, step by step.

![Four steps: iOS refuses code written after install; it allows it when a debugger is attached; JIT apps make the phone attach a debugger to itself through a pairing step and a VPN app that routes back to the phone; code translated and signed ahead of time needs none of that](/blog/images/palworld-iphone/debugger-trick.svg)

*What the debugger exception is and how JIT apps get it. A diagram of the mechanism, not a measurement.*

## What I tried first: Madeira with JIT

[Madeira](https://github.com/willfaust/Madeira) uses JIT. To get the debugger exception, the phone connects to its own debugger through a VPN app that routes back to the phone itself, after a pairing step.

It works. I didn't like it for two reasons.

**The setup.** It took about 30 hours on the calendar (about 3.4 of them active) to get through signing, pairing and a 40 GB copy of the game. And the VPN step has to work every time you want to play. I've had setups like this stop working on a plane.

**The speed.** After a day of setup and memory tuning, walking around the world went from about 1 fps to about 20 fps. That was on a different phone, an iPhone Duo. It hit 55 to 60 fps for the first few seconds, before iOS cut the processor's power.

So the phone was strong enough. What I wanted was an app you open and play.

## What I built instead: translate first, then sign

![Pixel art: code leaves a Mac, passes through a signing machine and is accepted by the phone](/blog/images/palworld-iphone/px-sign-first.svg)

I moved the translation onto a Mac. [FEX](https://github.com/FEX-Emu/FEX), the same translator [Madeira](https://github.com/willfaust/Madeira) uses for JIT, runs over Palworld's own Windows files and turns them into ARM code. That code gets signed as normal app libraries. The phone runs it like any other app.

![The pipeline: the game's files are translated by FEX on a Mac, joined, signed and run on the iPhone. Code nobody translated yet is recorded and goes into the next build.](/blog/images/palworld-iphone/pipeline.svg)

The hard part is finding all the code. A program isn't read front to back. It jumps around, and some jump targets are only computed while it runs. Miss one and the game stops. It took three methods:

- **The game's own function tables.** Windows programs list their functions for error handling. That gave 421,783 starting points.
- **Jump tables read out of the files.** A jump table is a list of addresses the game picks from while it runs, like "if the item is a sword go here, a bow go there". The translator can't see where those jumps land by following the code, because the destination is only looked up at the last moment. Reading the lists straight out of the files found 10,859 places in one sweep. Finding them one crash at a time, at one per 4-minute round, would have taken about a month.
- **Recording.** Run the game, note what was missing, rebuild, repeat.

Here is how much each method found:

![Pieces of game code found by each method: 421,783 from function tables, 229,000 from one recording pass, 10,859 from jump tables](/blog/images/palworld-iphone/finding-code.svg)

*Counts from the build notes. Each method catches code the others miss.*

To check the translation, I ran original and translated code side by side on the Mac with random inputs. 99.92% of 78,638 runs matched. That's strong evidence, not proof, and one rounding difference is still open.

Steam's part stayed as it is. The game starts inside a wrapper made by Steam that checks ownership and unpacks the real code. I translated the wrapper's own code and let it run. Valve's client runs inside the app, I sign in, and Steam confirms I own the game. Nothing was removed, patched or faked.

![How the game starts: you sign in with Valve's client, Steam checks ownership, Steam's wrapper unpacks the game code, the game starts. Nothing is removed, patched or faked.](/blog/images/palworld-iphone/steam-start.svg)

*The start-up path, the same one a PC uses.*

## What broke: signed code can't fix itself

A JIT edits its own output all the time. Signed code is read-only, so each of those edits needed an answer at build time. Two of them mattered most.

**Uneven memory addresses.** A PC processor doesn't care if a number sits at an uneven address. The ARM instructions used to imitate a PC's memory ordering do, and they raise an exception. A JIT patches the instruction once. Mine couldn't, so every visit took a detour through the operating system: 6.5 million of them in one test run. Rewriting those spots at build time left 10.

**Jumps.** A JIT rewrites a jump to go straight to its target the first time it's used. Mine all queued at one lock, on every core. Joining the jumps before signing fixed it.

![Before and after: first frame 42 to 9 seconds, launch to menu 77 to 29 seconds, main menu 28 to 60 fps](/blog/images/palworld-iphone/build-time-fixes.svg)

*First frame: simulator, 26 Dec. Launch and menu: iPhone 16 Pro Max, 27 Dec. One measurement each.*

## So did it work?

Yes. It goes from launch into the world with no JIT, VPN or debugger. The whole thing took about 95 hours on the calendar, about 31 of them active.

![Hours per phase from 24 to 28 December, active time against calendar time](/blog/images/palworld-iphone/time-by-phase.png)

*Active time adds up gaps of 10 minutes or less between events in the work session.*

The same four days as a list of firsts:

![Timeline from 24 to 28 December: Madeira with JIT, first signed code, first game frame, title screen, in the world, 42.7 fps and frame generation](/blog/images/palworld-iphone/timeline.svg)

*Times are US Eastern, from the work session's timestamps.*

Getting from a black screen to the title screen took 20 hours. I was standing in the world 13 minutes after that, because the missing code had already been collected by then.

The first time I walked around, it ran at 17.6 fps. I assumed translated code was slow. Measuring said otherwise: the graphics chip was 99% busy and needed 69 ms a frame, while the main game thread worked about a third of the time.

So the wins came from the graphics layer. [DXMT](https://github.com/3Shain/dxmt) sees everything the game draws, and I can change it without touching the game. Distant ground was being drawn at close-up detail. The game asked iOS for graphics memory thousands of times a second. The 3D world now renders at 60% size while text and menus stay sharp.

![Frame rate step by step in the same quiet spot, from 17.6 to 42.7 fps](/blog/images/palworld-iphone/fps-by-step.png)

*Same quiet spot, Low settings, iPhone 16 Pro Max, cooled-down phone, no generated frames. One run per step, 27 Dec.*

The work behind each frame fell as well:

![Work per frame in the same quiet spot fell between the first and latest build: instructions 43 percent, processor time 35 percent, energy 48 percent](/blog/images/palworld-iphone/work-per-frame.svg)

*Same quiet spot, iPhone 16 Pro Max, Low settings. First against last build measured this way.*

And this is how it varies by scene:

![Real frames a second by scene on the iPhone 16 Pro Max: 52.3 in a small base, 43.8 in a large base, 42.7 in the quiet spot, 41.5 in a meadow, 31.9 with 6 times the Pals, 29.8 with 20 times the Pals, about 21 on High](/blog/images/palworld-iphone/scenes.svg)

*iPhone 16 Pro Max, no generated frames. Single runs on different builds, so read it as a rough map.*

To be fair to JIT: most of that gain would help a JIT build too. Translating ahead of time removed the debugger and the VPN. It didn't make the game faster by itself.

## How I measured

Two runs with identical settings can differ by up to 15% (32.8 and 38.3 ms a frame in one pair). Heat, scenery and wandering Pals all move the number. When the phone gets hot, iOS cuts the fast cores from about 3.9 GHz to 1.3.

![Two identical runs gave 32.8 and 38.3 milliseconds a frame, so settings are compared by switching them on and off inside one run](/blog/images/palworld-iphone/run-noise.svg)

*Crowd world, iPhone 16 Pro Max, Low settings, 28 Dec. Lower is faster.*

Heat matters just as much. The same fix looked useless on a rested phone and large on a hot one:

![The same change measured on a rested phone gave 32.0 then 31.4 fps, no gain; on a hot phone it gave 15.8 then 22.2 fps](/blog/images/palworld-iphone/heat.svg)

*iPhone 16 Pro Max, Low settings, single runs.*

So the tests I trust switch one change on and off many times inside a single run:

![What each graphics change saved in milliseconds per frame, with uncertainty](/blog/images/palworld-iphone/on-off-tests.png)

*Each bar is one run with the change switched on and off repeatedly. iPhone 16 Pro Max, Low settings.*

A lot of ideas landed at zero. Telling iOS the app is a game: nothing. Skipping hidden shapes: 0.7 ms at best. Capping at 30 fps to stay cool: steadier, but it heated up just as fast.

## The 60 is half generated

![Pixel art: a strip of frames that alternates real frames with made-up ones](/blog/images/palworld-iphone/px-frame-generation.svg)

The game draws 30 real frames a second. Between each pair, Apple's MetalFX builds one more from the picture, depth and motion of its neighbors. You see about 60. The controls still respond like 30.

![Timeline of frames: a real frame every 1/30 of a second, with a generated frame between each pair](/blog/images/palworld-iphone/frame-generation.svg)

*30 real plus 30 generated held for 5 minutes on a hot phone. iPhone 16 Pro Max, Low settings.*

This had one bug worth mentioning. With frame generation on, the game locked to exactly 20 fps, even in menus where the graphics chip was mostly idle, so it wasn't a speed problem. One game frame was holding two of the screen's three picture buffers, which forced a 50 ms wait. Now each frame holds one.

## So what's the catch?

![Pixel art: the same phone at 32 fps when cool and 16 fps when hot](/blog/images/palworld-iphone/px-heat.svg)

**It isn't 60 real fps.** A frame would have to fit in 16.7 ms. Graphics alone takes about 22 to 26 ms in a normal scene.

**Crowds sit at about 30 real fps.** I built a test world with 20 times the wild Pals. There the graphics chip is idle most of the time and one game thread is the limit.

![In the crowd world the graphics chip is busy 39% of the time and the main game thread about 90% of one core](/blog/images/palworld-iphone/crowd-limit.svg)

*Two separate recordings in the 20x crowd world, iPhone 16 Pro Max, Low settings, 28 Dec.*

I spent most of a day on that thread. The game has its own hidden speed settings, and several looked good when tested alone. Together they gave about 1 fps.

![Settings tested alone gained about 1 to 3 fps each, but together only 0.6 to 1.1 fps](/blog/images/palworld-iphone/settings-stack.svg)

*On/off tests inside single runs in the crowd world, 28 Dec. "Together" is 7 on/off pairs. Low settings, no generated frames.*

The single results were partly noise. I believe the next real gain there has to come from the translator, not from more settings.

The rest:

- **Stutters.** Short drops when entering a new area. Opening the bag is slow, around 22 to 26 fps.
- **The JIT comparison isn't like for like.** My JIT numbers are from the iPhone Duo. I haven't measured this build on that phone yet.
- **You need a Mac.** The game isn't downloaded inside the app, and every game update means translating and installing again.
- **High settings.** About 21 real fps in the one spot I checked.
- **Online play** shows a network error at the start. Single player is fine.
- **Untested.** Fights, long sessions and sound haven't had a proper test.
- **Unseen code.** Anything nobody has reached yet can still stop the game once.

If you just want to play PC games on an iPhone today, use [Madeira](https://github.com/willfaust/Madeira). It doesn't need a Mac build per game.

## To conclude

JIT is the easy way to run PC code on ARM, and iOS only allows it under a debugger. Translating ahead of time and signing the result gets rid of the debugger and the VPN. It costs a lot of build-time work, because everything a JIT fixes on the fly has to be fixed before signing.

It runs: about 42 real fps in a quiet spot on Low, about 30 in a crowd, and about 60 on screen with generated frames. It isn't finished.

One thing worth taking from this even if you never touch an iPhone: when a benchmark can swing 15% between identical runs, compare inside one run. Switch the change on and off and look at the difference.

## Add your own game

The method, tools, patches and guides are in a public repo: [github.com/sidpremkumar/nojit](https://github.com/sidpremkumar/nojit). There are no game files in it, and it's free for non-commercial use.

Palworld is the first game. The repo is set up so people can add more: start with [CONTRIBUTING.md](https://github.com/sidpremkumar/nojit/blob/main/CONTRIBUTING.md) and the step-by-step guide in [docs/adding-a-game.md](https://github.com/sidpremkumar/nojit/blob/main/docs/adding-a-game.md). It also includes agent skills that say what to measure and what to optimize, and they're meant to be updated as people learn more.

It's rough. You need a Mac, Xcode and your own copy of the game, and getting a new game building takes real work. If you try one, I'd like to hear how it went.
