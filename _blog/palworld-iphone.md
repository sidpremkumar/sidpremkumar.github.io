---
title: "I got Palworld running on an iPhone, no JIT"
date: "2026-12-28"
description: "Palworld is a Windows game for PC processors. I translated it on a Mac ahead of time so an iPhone runs it as ordinary signed code. What JIT is, why I dropped it, what broke, and the numbers."
image: "/blog/images/palworld-iphone/px-banner.png"
---

I was on vacation over the holidays, so I spent four days getting Palworld, the PC game from Steam, to run on an iPhone 16 Pro Max with no JIT, no debugger and no VPN. It started at 17.6 real frames a second and ended at 42.7 (same quiet spot in the world, Low settings), and with frame generation you see about 60.

I explain each of those words below.

The part I didn't expect: once the game ran, my translated code was not the slow piece. Drawing the picture was. In a crowd it's the other way round, and that one I haven't solved.

For legal reasons, a few things up front:

- This is for personal use, with my own copy of the game. I'm not sharing the app or any game files.
- The game's copy protection was left intact. Steam checks that I own the game, same as on a PC.
- It builds on [Madeira](https://github.com/willfaust/Madeira), an open-source project that combines [Wine](https://www.winehq.org/), [FEX](https://github.com/FEX-Emu/FEX) and [DXMT](https://github.com/3Shain/dxmt) on iOS. Most of the hard pieces already existed.
- I did this with an AI coding agent.
- The method, tools and guides are in a public repo, [nojit](https://github.com/sidpremkumar/nojit), set up so you can make your own app for another game and send it back. More on that at the end.

<!-- screen recording goes here -->

## Why a PC game doesn't just run on an iPhone

A PC game expects three things an iPhone doesn't have:

- **A PC processor.** The processor is the chip that does the thinking. PC chips and iPhone chips understand different instructions. [FEX](https://github.com/FEX-Emu/FEX) translates between them.
- **Windows.** The game asks Windows to open files, play sound and so on. [Wine](https://www.winehq.org/) answers the way Windows would.
- **Windows' way of drawing.** [DXMT](https://github.com/3Shain/dxmt) turns Windows drawing into iPhone drawing.

This picture shows the first one.

![A game written for PC chips is understood by a PC chip but not by an iPhone chip, which speaks a different language](/blog/images/palworld-iphone/two-languages.svg)

Those three are free, open-source projects. [Madeira](https://github.com/willfaust/Madeira) puts them in one iPhone app.

The fourth gap is a rule: **an iPhone app may only run code that was approved before it was installed.** Apple calls that approval "signing". Think of it as a seal on the code.

This picture shows all four gaps and what fills each.

![Four gaps between a PC game and an iPhone: processor, operating system, graphics, and the rule that only signed code runs](/blog/images/palworld-iphone/four-layers.svg)

## What even is JIT?

![Pixel art: new pieces of code arrive at a phone and are stopped at a barrier marked signed code only](/blog/images/palworld-iphone/px-jit-blocked.svg)

Something has to translate the game for the iPhone's chip. You can do that at two different times:

- **JIT ("just in time")** translates while you play. It takes the next bit of the game, translates it, and runs it straight away.
- **Ahead of time** translates the whole game before you ever open it.

Say you're handed a book in a language you don't speak. JIT is an interpreter sitting next to you, whispering each sentence in your language as you get to it. Ahead of time is having the whole book translated and printed before you open it. The iPhone's chip is the reader who doesn't speak the PC's language.

JIT is the usual choice because it's easier: you only translate the parts the player actually reaches.

The problem is the iPhone's rule. Code a JIT wrote a moment ago has no seal, so the iPhone refuses it. This picture shows the rule.

![Code sealed before the app was installed runs on the iPhone. Code written while you play has no seal and is refused.](/blog/images/palworld-iphone/sealed-code.svg)

There is one exception. Developers test their apps with a tool called a debugger. While one is connected, the iPhone allows unsealed code.

This picture puts the two ways side by side.

![JIT translates on the phone while you play and is blocked by iOS unless a debugger is attached. Ahead of time translates and signs on a Mac first.](/blog/images/palworld-iphone/jit-vs-aot.svg)

So every JIT app on an iPhone has to pretend it's being tested. This picture shows how.

![Four steps: iOS refuses code written after install; it allows it when a debugger is attached; JIT apps make the phone attach a debugger to itself through a pairing step and a VPN app that routes back to the phone; code translated and signed ahead of time needs none of that](/blog/images/palworld-iphone/debugger-trick.svg)

*What the debugger exception is and how JIT apps get it. A diagram of the mechanism, not a measurement.*

## What I tried first: Madeira with JIT

[Madeira](https://github.com/willfaust/Madeira) uses JIT with the trick above: a pairing step, then a VPN app that sends the phone's connection back to itself.

It works. Two things bothered me.

**The setup.** It took about 30 hours on the calendar (about 3.4 of them active) to get through signing, pairing and copying 40 GB of game onto the phone. And the VPN step has to work every time you want to play. I've had setups like this stop working on a plane.

**The speed.** At first, walking around the world ran at about 1 frame a second. After a day of tuning it reached about 20. (A frame is one picture on screen. "fps" means frames per second, and more is smoother.) That was on a different phone, an iPhone Duo. For the first few seconds it hit 55 to 60 fps, before the phone turned its own power down.

So the phone was strong enough. What I wanted was an app you open and play.

## What I built instead: translate first, then sign

![Pixel art: code leaves a Mac, passes through a signing machine and is accepted by the phone](/blog/images/palworld-iphone/px-sign-first.svg)

I moved the translating to a Mac. [FEX](https://github.com/FEX-Emu/FEX), the same translator [Madeira](https://github.com/willfaust/Madeira) uses for JIT, reads Palworld's own Windows files and writes them out in the iPhone chip's language. That gets sealed like any normal app, and the phone runs it with no tricks.

This picture shows the loop.

![The pipeline: the game's files are translated by FEX on a Mac, joined, signed and run on the iPhone. Code nobody translated yet is recorded and goes into the next build.](/blog/images/palworld-iphone/pipeline.svg)

**The hard part is finding all the code.** A game isn't read front to back. It jumps around, and it only decides some jumps while it's running. If it jumps somewhere I didn't translate, it stops. I found the code three ways:

- **The game's own index.** Windows games carry a list of where their functions (small chunks of code) start. That gave 421,783 starting points.
- **Jump tables read out of the files.** A jump table is a list of addresses the game picks from while it runs, like "if the item is a sword go here, a bow go there". The translator can't see where those jumps land by following the code, because the destination is only looked up at the last moment. Reading the lists straight out of the files found 10,859 places in one sweep. Finding them one crash at a time, at one per 4-minute round, would have taken about a month.
- **Recording.** Play the game, write down what was missing, rebuild, repeat.

This picture shows a jump table as a list of doors.

![A jump table is a list: sword leads to the sword code, bow to the bow code, and so on. The game picks one entry at the last moment, so the translator reads the list itself.](/blog/images/palworld-iphone/jump-table.svg)

This chart shows how many pieces each way found.

![Pieces of game code found by each method: 421,783 from function tables, 229,000 from one recording pass, 10,859 from jump tables](/blog/images/palworld-iphone/finding-code.svg)

*Counts from the build notes. Each method catches code the others miss.*

<details>
<summary>For engineers: checking the translation</summary>

I ran original and translated code side by side on the Mac with random inputs. 99.92% of 78,638 runs matched. That's strong evidence, not proof, and one rounding difference is still open.

</details>

**Steam's ownership check stayed.** Valve's own Steam program runs inside the app, I sign in, and it confirms I own Palworld, same as on a PC. Nothing was removed, patched or faked. This picture shows that start-up.

![How the game starts: you sign in with Valve's client, Steam checks ownership, Steam's wrapper unpacks the game code, the game starts. Nothing is removed, patched or faked.](/blog/images/palworld-iphone/steam-start.svg)

*The start-up path, the same one a PC uses.*

## What broke: signed code can't fix itself

A JIT keeps improving its own translation while the game runs. Sealed code can't be changed at all, so each of those improvements had to be made on the Mac, before sealing.

Two mattered most. In both, the game kept taking a slow detour where a JIT would have fixed the road after the first trip. This picture shows one of them.

![Before the fix every visit took a slow detour through the operating system, 6.5 million times in one test run. After fixing on the Mac the path is straight and 10 detours are left.](/blog/images/palworld-iphone/detour.svg)

<details>
<summary>For engineers: the two problems</summary>

**Uneven memory addresses.** A PC processor doesn't care if a number sits at an uneven address. The ARM instructions used to imitate a PC's memory ordering do, and they raise an exception. A JIT patches the instruction once. Mine couldn't, so every visit took a detour through the operating system: 6.5 million of them in one test run. Rewriting those spots at build time left 10.

**Jumps.** A JIT rewrites a jump to go straight to its target the first time it's used. Mine all queued at one lock, on every core. Joining the jumps before signing fixed it.

</details>

This chart shows what those fixes did.

![Before and after: first frame 42 to 9 seconds, launch to menu 77 to 29 seconds, main menu 28 to 60 fps](/blog/images/palworld-iphone/build-time-fixes.svg)

*First frame: simulator, 26 Dec. Launch and menu: iPhone 16 Pro Max, 27 Dec. One measurement each.*

## So did it work?

Yes. You open the app and end up in the world, with no JIT, VPN or debugger.

The whole thing took about 95 hours on the calendar, about 31 of them active. This chart splits that by stage.

![Hours per phase from 24 to 28 December, active time against calendar time](/blog/images/palworld-iphone/time-by-phase.png)

*Active time adds up gaps of 10 minutes or less between events in the work session.*

This timeline shows the firsts.

![Timeline from 24 to 28 December: Madeira with JIT, first signed code, first game frame, title screen, in the world, 42.7 fps and frame generation](/blog/images/palworld-iphone/timeline.svg)

*Times are US Eastern, from the work session's timestamps.*

Getting from a black screen to the title screen took 20 hours. I was standing in the world 13 minutes after that, because the missing code had already been collected.

**Then I made it faster.** The first walk around ran at 17.6 fps. I assumed my translated code was the slow part. I measured, and it wasn't.

The processor runs the game's logic and the graphics chip draws the picture. The graphics chip was busy 99% of the time. The game's logic worked only about a third of the time.

So I worked on the drawing:

- Far-away ground was being drawn with close-up detail. Now it isn't.
- The game asked the phone for graphics memory thousands of times a second. Now it reuses what it has.
- The 3D world is drawn at 60% size and scaled up, while text and menus stay sharp.

None of this touches the game. I changed [DXMT](https://github.com/3Shain/dxmt), which sits between the game and the graphics chip.

<details>
<summary>For engineers: the numbers behind that</summary>

At 17.6 fps the graphics chip needed 69 ms for a frame, while the main game thread worked about a third of the time.

</details>

This chart shows the frame rate after each change, in the same spot.

![Frame rate step by step in the same quiet spot, from 17.6 to 42.7 fps](/blog/images/palworld-iphone/fps-by-step.png)

*Same quiet spot, Low settings, iPhone 16 Pro Max, cooled-down phone, no generated frames. One run per step, 27 Dec.*

The phone also does less work per picture now.

![Work per frame in the same quiet spot fell between the first and latest build: instructions 43 percent, processor time 35 percent, energy 48 percent](/blog/images/palworld-iphone/work-per-frame.svg)

*Same quiet spot, iPhone 16 Pro Max, Low settings. First against last build measured this way.*

The speed depends on where you are. This chart shows a few places.

![Real frames a second by scene on the iPhone 16 Pro Max: 52.3 in a small base, 43.8 in a large base, 42.7 in the quiet spot, 41.5 in a meadow, 31.9 with 6 times the Pals, 29.8 with 20 times the Pals, about 21 on High](/blog/images/palworld-iphone/scenes.svg)

*iPhone 16 Pro Max, no generated frames. Single runs on different builds, so read it as a rough map.*

To be fair to JIT: most of that speed-up would help a JIT app too. Translating ahead of time got rid of the debugger and the VPN. It didn't make the game faster by itself.

## How I measured

Two runs with identical settings can differ by up to 15%. The phone warms up, the scenery changes, and Pals (the game's creatures) wander into view. A hot phone slows its own processor to about a third of full speed.

This picture shows two identical runs that disagreed.

![Two identical runs gave 32.8 and 38.3 milliseconds a frame, so settings are compared by switching them on and off inside one run](/blog/images/palworld-iphone/run-noise.svg)

*Crowd world, iPhone 16 Pro Max, Low settings, 28 Dec. Lower is faster.*

Heat fools you too. This chart shows the same fix looking useless on a cool phone and big on a hot one.

![The same change measured on a rested phone gave 32.0 then 31.4 fps, no gain; on a hot phone it gave 15.8 then 22.2 fps](/blog/images/palworld-iphone/heat.svg)

*iPhone 16 Pro Max, Low settings, single runs.*

So the tests I trust switch one change on and off many times inside a single run. This chart shows what each change saved that way.

![What each graphics change saved in milliseconds per frame, with uncertainty](/blog/images/palworld-iphone/on-off-tests.png)

*Each bar is one run with the change switched on and off repeatedly. iPhone 16 Pro Max, Low settings.*

A lot of ideas did nothing.

<details>
<summary>For engineers: the numbers and the ideas that did nothing</summary>

The two identical runs took 32.8 and 38.3 ms a frame. When the phone gets hot, iOS cuts the fast cores from about 3.9 GHz to 1.3.

Telling iOS the app is a game: nothing. Skipping hidden shapes: 0.7 ms at best. Capping at 30 fps to stay cool: steadier, but it heated up just as fast.

</details>

## The 60 is half generated

![Pixel art: a strip of frames that alternates real frames with made-up ones](/blog/images/palworld-iphone/px-frame-generation.svg)

The game draws 30 real pictures a second. Between each pair, the phone makes up one more by looking at the pictures on either side. Apple calls this MetalFX. You see about 60, so it looks smooth. The controls still respond like 30.

This picture shows real and made-up frames taking turns.

![Timeline of frames: a real frame every 1/30 of a second, with a generated frame between each pair](/blog/images/palworld-iphone/frame-generation.svg)

*30 real plus 30 generated held for 5 minutes on a hot phone. iPhone 16 Pro Max, Low settings.*

<details>
<summary>For engineers: the one bug this had</summary>

With frame generation on, the game locked to exactly 20 fps, even in menus where the graphics chip was mostly idle, so it wasn't a speed problem. One game frame was holding two of the screen's three picture buffers, which forced a 50 ms wait. Now each frame holds one.

</details>

## So what's the catch?

![Pixel art: the same phone at 32 fps when cool and 16 fps when hot](/blog/images/palworld-iphone/px-heat.svg)

**It isn't 60 real fps.** For that, each picture would have to be ready in 16.7 ms (thousandths of a second). Drawing alone takes about 22 to 26 ms in a normal scene.

**Crowds sit at about 30 real fps.** I built a test world with 20 times the wild Pals. There it flips: the graphics chip sits idle most of the time and the game's logic can't keep up.

Most of that logic runs in a single lane called the main thread. The processor has several cores, like separate workers, but one lane can only use one of them. This picture shows it.

![In a crowd the main thread is busy about 90 percent of the time while the graphics chip is busy 39 percent and waits the rest](/blog/images/palworld-iphone/main-thread.svg)

And this is the measurement behind it.

![In the crowd world the graphics chip is busy 39% of the time and the main game thread about 90% of one core](/blog/images/palworld-iphone/crowd-limit.svg)

*Two separate recordings in the 20x crowd world, iPhone 16 Pro Max, Low settings, 28 Dec.*

I spent most of a day on that. The game has hidden speed settings, and several looked good tested alone. Together they gave about 1 fps. This chart shows the gap.

![Settings tested alone gained about 1 to 3 fps each, but together only 0.6 to 1.1 fps](/blog/images/palworld-iphone/settings-stack.svg)

*On/off tests inside single runs in the crowd world, 28 Dec. "Together" is 7 on/off pairs. Low settings, no generated frames.*

The single results were partly noise. I believe the next real gain there has to come from the translator, not from more settings.

**Stutters.** The game pauses for a moment when you walk into a new area. Opening the bag is slow too, around 22 to 26 fps. This picture shows a stutter.

![A stutter: the picture moves smoothly, pauses once when you walk into a new area, then moves smoothly again. The cause has not been found yet.](/blog/images/palworld-iphone/stutter.svg)

*An illustration, not a measurement.*

The rest:

- **The JIT comparison isn't like for like.** My JIT numbers are from the iPhone Duo. I haven't measured this version on that phone yet.
- **You need a Mac.** The app doesn't download the game by itself, and every game update means translating and installing again.
- **High settings.** About 21 real fps in the one spot I checked.
- **Online play** shows a network error at the start. Single player is fine.
- **Untested.** Fights, long sessions and sound.
- **Unseen code.** Any part of the game nobody has visited yet can still stop it once.

If you just want to play PC games on an iPhone today, use [Madeira](https://github.com/willfaust/Madeira). It doesn't need a Mac build per game.

## To conclude

JIT is the easy way to run a PC game on a phone chip, and an iPhone only allows it while a debugger is attached. Translating the whole game first and sealing it gets rid of the debugger and the VPN. The price is a lot of work on the Mac, because everything a JIT fixes while you play has to be fixed beforehand. And when a test can swing 15% between identical runs, compare inside one run.

It runs: about 42 real fps in a quiet spot on Low, about 30 in a crowd, and about 60 on screen with generated frames. It isn't finished.

## Make your own

I made my thing and I'm happy with it. Now go make yours.

Everything I used is in a public repo: [github.com/sidpremkumar/nojit](https://github.com/sidpremkumar/nojit). The method, the tools, the patches and the guides. There are no game files in it, and it's free for non-commercial use.

Three ways in:

- **Make an app for your game.** Each game is one folder with one settings file. Copy the template, point it at a game you own, and build. Palworld is the first one. The steps are in [docs/adding-a-game.md](https://github.com/sidpremkumar/nojit/blob/main/docs/adding-a-game.md).
- **Write your own skill.** The repo has instructions for AI coding agents: how to add a game, what to measure, what to speed up, how to test on a phone safely. If you learn something new, add it or write a new one.
- **Send it back.** A new game, a fix, a skill, or just "it starts and then stops at the title screen". All of it helps the next person. Start with [CONTRIBUTING.md](https://github.com/sidpremkumar/nojit/blob/main/CONTRIBUTING.md).

It's rough. You need a Mac, Xcode and your own copy of the game, and getting a new game to build takes real work. If you try one, I'd like to hear how it went.
