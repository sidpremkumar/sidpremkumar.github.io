---
title: "I got Palworld running natively on iOS"
date: "2026-12-28"
description: "Palworld is a Windows game for PC processors. I translated it on a Mac ahead of time so an iPhone runs it like a normal app. What that means, what broke, and the numbers."
image: "/blog/images/palworld-iphone/px-banner.png"
---

While on holiday, I decided to challenge myself and contribute to the new wave of native iOS games. I love Palworld and would love to play it while I travel. So I spent four days getting it, the PC game from Steam, to run on an iPhone with no JIT, no debugger and no VPN.

I tested on two phones, an iPhone 16 Pro Max and an iPhone Duo. On the 16 Pro Max it started at 17.6 real FPS (frames per second) and ended at 42.7 (same quiet spot in the world, Low settings), and with frame generation you see about 60.

If half of those words mean nothing to you, that's fine. Here's the whole thing in 30 seconds:

- Palworld is made for Windows PCs. An iPhone can't read it.
- The usual fix translates the game while you play. iPhones block that, so people use a fiddly workaround.
- I translated the whole game on a Mac first. The iPhone then runs it like any other app.
- It works. It's smooth in quiet places, slower in crowds, and it isn't finished.
- The tools are public, so you can try it with your own game.

For legal reasons, a few things up front:

- This is for personal use, with my own copy of the game. I'm not sharing the app or any game files.
- The game's copy protection was left intact. Steam checks that I own the game, same as on a PC.
- It builds on [Madeira](https://github.com/willfaust/Madeira), an open-source project that combines [Wine](https://www.winehq.org/), [FEX](https://github.com/FEX-Emu/FEX) and [DXMT](https://github.com/3Shain/dxmt) on iOS. Most of the hard pieces already existed.
- I did this with an AI coding agent.
- The method, tools and guides are in a public repo, [nojit](https://github.com/sidpremkumar/nojit). More on that at the end.

<video controls muted loop playsinline preload="metadata" poster="/blog/images/palworld-iphone/duo-demo.jpg" style="width:100%;max-width:720px;display:block;margin:0 auto">
  <source src="/blog/images/palworld-iphone/duo-demo.mp4" type="video/mp4">
</video>

*Palworld running on the iPhone Duo, 29 Dec, no JIT. The counter at the top left is frames per second with frame generation on. The clip has no sound.*

## Why a PC game doesn't just run on an iPhone

**A PC and an iPhone speak different languages.** The chip inside a PC and the chip inside an iPhone understand different instructions. A game written for one is gibberish to the other.

![A game written for PC chips is understood by a PC chip but not by an iPhone chip, which speaks a different language](/blog/images/palworld-iphone/two-languages.svg)

The game also expects Windows, and Windows' way of drawing pictures. Free projects already fill those gaps, and [Madeira](https://github.com/willfaust/Madeira) packs them into one iPhone app.

Then there's a rule: **an iPhone only runs code that was approved before the app was installed.** Think of the approval as a seal.

![Four gaps between a PC game and an iPhone: processor, operating system, graphics, and the rule that only signed code runs](/blog/images/palworld-iphone/four-layers.svg)

<details>
<summary>For engineers: which project fills which gap</summary>

[FEX](https://github.com/FEX-Emu/FEX) translates PC (x86-64) instructions to ARM. [Wine](https://www.winehq.org/) answers the game's Windows calls. [DXMT](https://github.com/3Shain/dxmt) turns Direct3D drawing into Metal. Apple's name for the seal is code signing.

</details>

## What even is JIT?

**JIT means translating the game while you play.** The other way is to translate all of it before you start.

Say you're handed a book in a language you don't speak. JIT is an interpreter sitting next to you, whispering each sentence in your language as you reach it. Translating ahead of time is like having the whole book translated and printed before you open it.

![Pixel art: new pieces of code arrive at a phone and are stopped at a barrier marked signed code only](/blog/images/palworld-iphone/px-jit-blocked.svg)

JIT is the usual choice because it's less work. But the code it writes while you play is brand new, so it has no seal, and the iPhone refuses it.

![Code sealed before the app was installed runs on the iPhone. Code written while you play has no seal and is refused.](/blog/images/palworld-iphone/sealed-code.svg)

There is one exception. Developers test their apps with a tool called a debugger. While one is connected, the iPhone allows unsealed code. So JIT apps on an iPhone pretend they're being tested.

![Four steps: iOS refuses code written after install; it allows it when a debugger is attached; JIT apps make the phone attach a debugger to itself through a pairing step and a VPN app that routes back to the phone; code translated and signed ahead of time needs none of that](/blog/images/palworld-iphone/debugger-trick.svg)

*How JIT apps get the exception. A diagram of the idea, not a measurement.*

<details>
<summary>For engineers: the two ways side by side</summary>

![JIT translates on the phone while you play and is blocked by iOS unless a debugger is attached. Ahead of time translates and signs on a Mac first.](/blog/images/palworld-iphone/jit-vs-aot.svg)

</details>

## What I tried first

**I tried the JIT way first, with [Madeira](https://github.com/willfaust/Madeira). It works, but two things bothered me.**

**The setup.** Getting it running was quick. But it needed two workarounds: custom app signing so iOS would let the game use more memory, and a local VPN app so JIT could switch on. The VPN part has to be running every time you want to play.

**The speed.** Walking around ran at about 1 FPS at first, and about 20 after a day of tuning. That was on a different phone, an iPhone Duo.

For the first few seconds it hit 55 to 60 fps, so the phone was strong enough. What I wanted was an app you open and play.

## What I built instead

**I translated the whole game on a Mac, sealed it, and put it on the phone.** No tricks needed, because the iPhone sees it as a normal app.

![Pixel art: code leaves a Mac, passes through a signing machine and is accepted by the phone](/blog/images/palworld-iphone/px-sign-first.svg)

![The pipeline: the game's files are translated by FEX on a Mac, joined, signed and run on the iPhone. Code nobody translated yet is recorded and goes into the next build.](/blog/images/palworld-iphone/pipeline.svg)

**The hard part is finding all the code.** A game isn't read front to back like a book. It jumps around, and it decides some jumps only while it's running. If it jumps somewhere I didn't translate, it stops.

One example: the game keeps lists that say things like "if the item is a sword, go here; if it's a bow, go there". You can't tell where it will go until it picks. So I read the lists themselves.

![A jump table is a list: sword leads to the sword code, bow to the bow code, and so on. The game picks one entry at the last moment, so the translator reads the list itself.](/blog/images/palworld-iphone/jump-table.svg)

For everything else: play the game, write down what was missing, rebuild, repeat.

<details>
<summary>For engineers: how the code was found, and checked</summary>

- **The game's own index.** Windows games carry a list of where their functions start. That gave 421,783 starting points.
- **Jump tables read out of the files.** These are the lists above. Reading them found 10,859 places in one sweep. Finding them one crash at a time, at one per 4-minute round, would have taken about a month.
- **Recording.** One pass of playing found about 229,000 more pieces.

![Pieces of game code found by each method: 421,783 from function tables, 229,000 from one recording pass, 10,859 from jump tables](/blog/images/palworld-iphone/finding-code.svg)

*Counts from the build notes. Each method catches code the others miss.*

To check the translation, I ran original and translated code side by side on the Mac with random inputs. 99.92% of 78,638 runs matched. That's strong evidence, not proof, and one rounding difference is still open.

</details>

**Steam still checks that I own the game.** Valve's own Steam program runs inside the app and I sign in, same as on a PC. Nothing was removed, patched or faked. This part comes from [Madeira](https://github.com/willfaust/Madeira), which already ran Steam this way.

![How the game starts: you sign in with Valve's client, Steam checks ownership, Steam's wrapper unpacks the game code, the game starts. Nothing is removed, patched or faked.](/blog/images/palworld-iphone/steam-start.svg)

## What broke

**Sealed code can't fix itself.** A JIT keeps improving its translation while you play. Mine is frozen once it's sealed, so every fix has to happen on the Mac first.

So the game kept taking the same slow detours, where a JIT would have fixed the road after the first trip.

![Before the fix every visit took a slow detour through the operating system, 6.5 million times in one test run. After fixing on the Mac the path is straight and 10 detours are left.](/blog/images/palworld-iphone/detour.svg)

Fixing those on the Mac cut the wait from opening the app to the menu from 77 seconds to 29.

![Before and after: first frame 42 to 9 seconds, launch to menu 77 to 29 seconds, main menu 28 to 60 fps](/blog/images/palworld-iphone/build-time-fixes.svg)

*First frame: simulator, 26 Dec. Launch and menu: iPhone 16 Pro Max, 27 Dec. One measurement each.*

<details>
<summary>For engineers: the two problems</summary>

**Uneven memory addresses.** A PC processor doesn't care if a number sits at an uneven address. The ARM instructions used to imitate a PC's memory ordering do, and they raise an exception. A JIT patches the instruction once. Mine couldn't, so every visit took a detour through the operating system: 6.5 million of them in one test run. Rewriting those spots at build time left 10.

**Jumps.** A JIT rewrites a jump to go straight to its target the first time it's used. Mine all queued at one lock, on every core. Joining the jumps before signing fixed it.

</details>

## So did it work?

**Yes. You open the app and end up in the world, with no JIT, VPN or debugger.**

I kept the agent on for about 95 hours. About 31 of them were active work. The rest was waiting for tests, or now and then waiting for me.

I used the iPhone 16 Pro Max for almost all of it for one reason: it could stay plugged into the Mac, so the agent could build, install, test and try again by itself while I walked away or slept.

![Timeline from 24 to 28 December: Madeira with JIT, first signed code, first game frame, title screen, in the world, 42.7 fps and frame generation](/blog/images/palworld-iphone/timeline.svg)

*Times are US Eastern, from the work session's timestamps.*

**Then I made it faster, but the slow part wasn't what I expected.** The first walk around ran at 17.6 fps. I assumed my translation was slow. I measured, and it wasn't. Drawing the picture was.

So I worked on the drawing:

- Far-away ground was being drawn with close-up detail. Now it isn't.
- The game kept asking the phone for fresh graphics memory. Now it reuses what it has.
- The 3D world is drawn smaller and scaled up, while text and menus stay sharp.

None of this changes the game itself.

![Frame rate step by step in the same quiet spot, from 17.6 to 42.7 fps](/blog/images/palworld-iphone/fps-by-step.png)

*Same quiet spot, Low settings, iPhone 16 Pro Max, cooled-down phone, no generated frames. One run per step, 27 Dec.*

The speed depends on where you are.

![Real frames a second by scene on the iPhone 16 Pro Max: 52.3 in a small base, 43.8 in a large base, 42.7 in the quiet spot, 41.5 in a meadow, 31.9 with 6 times the Pals, 29.8 with 20 times the Pals, about 21 on High](/blog/images/palworld-iphone/scenes.svg)

*iPhone 16 Pro Max, no generated frames. Single runs on different builds, so read it as a rough map.*

To be fair to JIT: most of that speed-up would help a JIT app too. Translating first got rid of the workaround. It didn't make the game faster by itself.

<details>
<summary>For engineers: the numbers behind that</summary>

At 17.6 fps the graphics chip was busy 99% of the time and needed 69 ms for a frame, while the main game thread worked about a third of the time. The changes are in [DXMT](https://github.com/3Shain/dxmt), which sits between the game and the graphics chip. The 3D world is drawn at 60% size.

![Hours per phase from 24 to 28 December, active time against calendar time](/blog/images/palworld-iphone/time-by-phase.png)

*Active time adds up gaps of 10 minutes or less between events in the work session.*

Getting from a black screen to the title screen took 20 hours. I was standing in the world 13 minutes after that, because the missing code had already been collected.

![Work per frame in the same quiet spot fell between the first and latest build: instructions 43 percent, processor time 35 percent, energy 48 percent](/blog/images/palworld-iphone/work-per-frame.svg)

*Same quiet spot, iPhone 16 Pro Max, Low settings. First against last build measured this way.*

</details>

## The 60 is half made up

**The game draws 30 real pictures a second, and the phone invents one more between each pair.** Apple calls this MetalFX. You see about 60, so it looks smooth. The controls still respond like 30.

![Pixel art: a strip of frames that alternates real frames with made-up ones](/blog/images/palworld-iphone/px-frame-generation.svg)

![Timeline of frames: a real frame every 1/30 of a second, with a generated frame between each pair](/blog/images/palworld-iphone/frame-generation.svg)

*30 real plus 30 generated held for 5 minutes on a hot phone. iPhone 16 Pro Max, Low settings.*

<details>
<summary>For engineers: the one bug this had</summary>

With frame generation on, the game locked to exactly 20 fps, even in menus where the graphics chip was mostly idle, so it wasn't a speed problem. One game frame was holding two of the screen's three picture buffers, which forced a 50 ms wait. Now each frame holds one.

</details>

## So what's the catch?

**A hot phone is a slow phone.** When the phone heats up it turns its own power down, and the game slows with it. This is common with demanding apps like this one, including other native ports such as [nxnative](https://github.com/seedds/nxnative) and [kid-with-sword-remake](https://github.com/cheemu21/kid-with-sword-remake). They look great in a demo or a short session and get much slower over a long one.

![Pixel art: the same phone at 32 fps when cool and 16 fps when hot](/blog/images/palworld-iphone/px-heat.svg)

**It isn't 60 real fps.** Drawing one picture takes too long for that in a normal scene.

**Crowds sit at about 30 real fps.** I built a test world with 20 times the wild Pals (the game's creatures). There the problem flips. Drawing is fine, but the game's thinking can't keep up, because most of it runs in a single lane and can't spread across the chip.

![In a crowd the main thread is busy about 90 percent of the time while the graphics chip is busy 39 percent and waits the rest](/blog/images/palworld-iphone/main-thread.svg)

I spent most of a day trying to speed up the game's thinking, including testing its hidden speed settings, and gained about 1 fps. I haven't solved it.

**Stutters.** The game pauses for a moment when you walk into a new area or see something for the first time. Opening the bag is slow too. One cause is found and half fixed: every 30 seconds the game saves, and each file it opened took about 100 times longer than it should. The other causes are still open.

![A stutter: the picture moves smoothly, pauses once when you walk into a new area, then moves smoothly again.](/blog/images/palworld-iphone/stutter.svg)

*An illustration, not a measurement.*

The rest:

- **You need a Mac.** The app doesn't download the game by itself, and every game update means translating and installing again.
- **High settings are slow.** About 21 real fps in the one spot I checked.
- **Online play** shows a network error at the start. Single player is fine.
- **Barely tested.** Combat and long sessions. Sound works now. It was silent at first because the app never asked iOS for permission to play it.
- **Unseen code.** Any part of the game nobody has visited yet can still stop it once.
- **The JIT comparison isn't like for like.** My JIT numbers are from the iPhone Duo and most numbers here are from the iPhone 16 Pro Max. This version runs on the Duo too (the clip at the top), but I've only measured it there a few times.

If you just want to play PC games on an iPhone today, use [Madeira](https://github.com/willfaust/Madeira). It doesn't need a Mac build per game.

<details>
<summary>For engineers: the limits in numbers</summary>

For 60 real fps each picture would have to be ready in 16.7 ms. Drawing alone takes about 22 to 26 ms in a normal scene. Opening the bag runs at around 22 to 26 fps.

![In the crowd world the graphics chip is busy 39% of the time and the main game thread about 90% of one core](/blog/images/palworld-iphone/crowd-limit.svg)

*Two separate recordings in the 20x crowd world, iPhone 16 Pro Max, Low settings, 28 Dec.*

The game has hidden speed settings, and several looked good tested alone. Together they gave about 1 fps. The single results were partly noise. I believe the next real gain there has to come from the translator, not from more settings.

![Settings tested alone gained about 1 to 3 fps each, but together only 0.6 to 1.1 fps](/blog/images/palworld-iphone/settings-stack.svg)

*On/off tests inside single runs in the crowd world, 28 Dec. "Together" is 7 on/off pairs. Low settings, no generated frames.*

</details>

<details>
<summary>For engineers: how I measured</summary>

Two runs with identical settings can differ by up to 15%. The phone warms up, the scenery changes, and Pals wander into view. A hot phone slows its own processor to about a third of full speed: iOS cuts the fast cores from about 3.9 GHz to 1.3.

![Two identical runs gave 32.8 and 38.3 milliseconds a frame, so settings are compared by switching them on and off inside one run](/blog/images/palworld-iphone/run-noise.svg)

*Crowd world, iPhone 16 Pro Max, Low settings, 28 Dec. Lower is faster.*

Heat fools you too. The same fix looked useless on a cool phone and big on a hot one.

![The same change measured on a rested phone gave 32.0 then 31.4 fps, no gain; on a hot phone it gave 15.8 then 22.2 fps](/blog/images/palworld-iphone/heat.svg)

*iPhone 16 Pro Max, Low settings, single runs.*

So the tests I trust switch one change on and off many times inside a single run.

![What each graphics change saved in milliseconds per frame, with uncertainty](/blog/images/palworld-iphone/on-off-tests.png)

*Each bar is one run with the change switched on and off repeatedly. iPhone 16 Pro Max, Low settings.*

A lot of ideas did nothing. Telling iOS the app is a game: nothing. Skipping hidden shapes: 0.7 ms at best. Capping at 30 fps to stay cool: steadier, but it heated up just as fast.

</details>

## In conclusion

Translating a PC game while you play is the easy way, and an iPhone only allows it through a workaround. Translating the whole game first gets rid of the workaround. The price is a lot of work on the Mac beforehand.

It runs. On an iPhone 16 Pro Max at Low settings: about 42 real fps in a quiet spot, about 30 in a crowd, and about 60 on screen with made-up frames in between. It also runs on the iPhone Duo. It isn't finished.

## Make your own

I made my thing and I'm happy with it. Now go make yours.

Everything I used is in a public repo: [github.com/sidpremkumar/nojit](https://github.com/sidpremkumar/nojit). The method, the tools, the patches and the guides. There are no game files in it, and it's free for non-commercial use.

Three ways in:

- **Make an app for your game.** Each game is one folder with one settings file. Copy the template, point it at a game you own, and build. Palworld is the first one. The steps are in [docs/adding-a-game.md](https://github.com/sidpremkumar/nojit/blob/main/docs/adding-a-game.md).
- **Write your own skill.** The repo has instructions for AI coding agents: how to add a game, what to measure, what to speed up, how to test on a phone safely. If you learn something new, add it or write a new one.
- **Send it back.** A new game, a fix, a skill, or just "it starts and then stops at the title screen". All of it helps the next person. Start with [CONTRIBUTING.md](https://github.com/sidpremkumar/nojit/blob/main/CONTRIBUTING.md).

It still has rough edges. You need a Mac, Xcode and your own copy of the game, and getting a new game to build takes real work. If you try one, I'd love to hear how it went! Feel free to open a pull request with any new learnings 🙂
