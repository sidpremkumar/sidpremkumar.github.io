---
title: "I got Palworld running on an iPhone, no JIT"
date: "2026-12-28"
description: "Palworld is a Windows game for PC processors. I translated it on a Mac ahead of time so an iPhone runs it as ordinary signed code. What worked, what didn't, and the numbers."
---

Over the holidays I got Palworld, the actual PC game from Steam, running on an iPhone 16 Pro Max. No JIT, no debugger attached, no VPN trick. You open the app, sign in to Steam, and walk around the world.

It is not done. I'll get to what's broken. But it runs, and the way it runs is the fun part.

A few things up front:

- This is for personal use, with my own copy of the game. I'm not sharing the app or any game files.
- The game's copy protection was left intact. Steam checks that I own the game, same as on a PC.
- It builds on [Madeira](https://github.com/willfaust/Madeira), an open-source project that puts Wine, FEX and DXMT together on iOS. Most of the hard pieces already existed. I changed how one of them gets used.
- I did this with an AI coding agent. One person, one AI, four days.

## The problem

Four things stand between Palworld and an iPhone:

1. **Wrong processor.** The game is x86-64. The phone is ARM64.
2. **Wrong operating system.** The game calls Windows. The phone runs iOS.
3. **Wrong graphics API.** The game speaks Direct3D. The phone speaks Metal.
4. **iOS won't run new code.** An app can only run code that was signed before it was installed.

Madeira already solves the first three. Wine provides Windows, FEX translates the processor code, DXMT turns Direct3D into Metal.

For the fourth it uses JIT: translate a piece of the game, write it to memory, run it. iOS only allows that for a program being debugged, so the phone has to connect to its own debugger through a VPN to itself. It works, but it's a ritual.

I tried that route first. After a day of setup and memory tuning, the world went from about 1 fps to about 20 fps while walking. It hit 55 to 60 for the first few seconds, before iOS cut the processor's power. So the phone was strong enough. Good to know.

## The idea: translate it first

JIT is like an interpreter whispering each sentence of a book as you read it. I wanted the whole book translated and printed before I opened it.

So the translation moved onto a Mac, ahead of time:

1. Take Palworld's own Windows files, unchanged.
2. Run FEX over them on the Mac to turn PC code into ARM code.
3. Join the pieces together and fix the known slow spots.
4. Sign the result as normal app libraries.

The phone gets ordinary signed code, like any other app. Wine and DXMT run next to it. If the game reaches code nobody translated yet, it stops and records where it was, and that goes into the next build.

The catch is that a program isn't read front to back. It jumps around, and some jump targets only get computed while it runs. Miss one and the game falls through the floor. Finding all the code took a few methods:

- **The game's own function tables.** Windows programs list their functions for error handling. That gave 421,783 starting points.
- **Jump tables read out of the files.** One sweep found 10,859 missing places. Found one at a time, a 4-minute round each, that would have been about a month.
- **Recording.** Run the game, note what was missing, rebuild, repeat.

To check the translation I ran original and translated code side by side on the Mac with random inputs. 99.92% of 78,638 runs matched. That's strong evidence, not proof, and one rounding difference is still open.

## Signed code can't patch itself

This caused most of the trouble. A JIT edits its own output all the time. Signed code is read-only, so every one of those tricks needed a build-time answer.

The best example: PC processors don't care if a number sits at an uneven memory address. The ARM instructions used to imitate PC memory ordering do care, and they raise an exception. A JIT fixes the instruction once and moves on. I couldn't, so every visit paid the full price. Rewriting those spots at build time took the first frame from 42 seconds to 9.

The other big one: with JIT, a jump gets rewritten to go straight to its target the first time it's used. Mine all queued at one lock, on every core. Joining the jumps before signing took the main menu from 28 to 60 fps and the launch from 77 seconds to 29.

## About Steam

The game starts inside a wrapper made by Steam that checks ownership and unpacks the real code. I translated the wrapper's own code and let it run normally. Valve's client runs inside the app, I sign in, Steam confirms I own the game, and the wrapper does its job. Nothing was removed, patched or faked.

## Four days

![Hours per phase from 24 to 28 December, active time against calendar time](/blog/images/palworld-iphone/time-by-phase.png)

About 95 hours on the calendar, about 31 of them active.

My favorite part: getting from a black screen to the title screen took 20 hours. The menu came a minute later, and I was standing in the world 13 minutes after the title. All the missing code had already been collected by then.

## We blamed the wrong chip

Once I was in the world it ran at 17.6 fps. My first guess was that translated code is slow.

Measuring said no. The graphics chip was 99% busy and needed 69 ms a frame. The main game thread was working about a third of the time.

So the wins came from the graphics layer. DXMT sees everything the game draws, and I can change it without touching the game. Distant ground was being drawn at close-up detail. The game asked iOS for graphics memory thousands of times a second. The 3D world now renders at 60% size while text and menus stay sharp.

![Frame rate step by step in the same quiet spot, from 17.6 to 42.7 fps](/blog/images/palworld-iphone/fps-by-step.png)

Same quiet spot, Low settings, cooled-down phone, one run each: 17.6 to 42.7 real fps in a day.

One of those steps was a lie, by the way. A build hit 33.3 fps, and its shortcut drew a brown slope over a river. Check the picture, not just the number.

## Benchmarks lie

Two runs with identical settings can differ by up to 15%. Heat, scenery and wandering Pals all move the number. When the phone gets hot, iOS cuts the fast cores from about 3.9 GHz to 1.3.

So the only tests I trust now switch one change on and off many times inside a single run:

![What each graphics change saved in milliseconds per frame, with uncertainty](/blog/images/palworld-iphone/on-off-tests.png)

A lot of clever ideas landed at zero. Telling iOS the app is a game: nothing. Skipping hidden shapes: 0.7 ms at best. Capping at 30 fps to stay cool: steadier, but it heated up just as fast.

## The 60 is half made up

The game draws 30 real frames a second. Between each pair, Apple's MetalFX builds one more from the picture, depth and motion of its neighbors. You see about 60. The controls still respond like 30.

Getting there had one good bug. With frame generation on, the game locked to exactly 20 fps, even in menus where the graphics chip was mostly idle. A number that round isn't "too slow". One game frame was holding two of the screen's three picture buffers, which forced a 50 ms wait. Now each frame holds one, and it sits at 29.9 real frames plus as many generated ones.

## What doesn't work yet

- **60 real fps in the open world.** A frame has to fit in 16.7 ms. Graphics alone takes about 22 to 26 ms in a normal scene.
- **Crowds.** With the wild Pal count turned up, it's about 30 real fps, and there the processor is the limit, not the graphics chip.

![Real fps by number of wild Pals: about 42 at normal, 33 at 3x, 29 at 6x, 8 at 20x](/blog/images/palworld-iphone/pals-and-speed.png)

- **Stutters.** Short drops when entering a new area. Opening the bag is slow, around 22 to 26 fps.
- **High settings.** About 21 real fps in the one spot I checked.
- **Downloading the game inside the app.** Not built.
- **Online play.** Shows a network error at the start. Single player is fine.
- **Untested.** Fights, long sessions and sound haven't had a proper test.
- **Unseen code.** Anything nobody has reached yet can still stop the game once.
- **Game updates.** Every update means translating and installing again.

## Things I broke along the way

I crashed the Mac. The program comparing original and translated code grew to about 9 GB of records until macOS panicked. Those runs now go through a guard with time and memory limits.

I overheated the phone. Tests ran back to back for about an hour while iOS rated it "very hot". The warning was in the logs, unread. Tests now wait for the phone to cool and close the game afterwards.

And I lost two hours to running a build script directly instead of through its wrapper, which silently left out about 80 libraries.

## What's next

More real frames, fewer stutters, and the in-app download. There's nothing to download today, and I'm not sharing anything that contains game code.

The session ended up with 137 recorded speed tests and more than 2,700 shell commands. A week ago I'd have said an iPhone can't do this without JIT. Turns out it can, you just have to do the translating before you get there.
