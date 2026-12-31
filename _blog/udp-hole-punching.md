---
title: "UDP hole punching is the coolest networking trick I know"
date: "2026-12-31"
description: "Two devices behind two routers that both refuse visitors can still talk directly. How that works, with diagrams you can play with, and what broke when I built it."
unlisted: true
---

I've been building a remote desktop app, so I can use my Mac from my iPhone when I'm not at home. It isn't released yet, but building it taught me about UDP hole punching. I think it's the coolest thing, so I wanted to share it.

My first version sent everything through a small server on EC2 (Amazon's rent-a-computer service). The Mac called the server, the iPhone called the server, and the server passed the packets between them. It worked, but every tap and every bit of the screen took a detour.

I wanted the two to talk directly. The first 16 tries I logged all failed. After a fix that mostly came down to waiting 600 milliseconds, it started working the next morning.

Here's the whole thing in 30 seconds:

- Your router blocks anything from the internet that nobody at home asked for.
- So if two devices are both behind routers, neither one can call the other.
- But when a device sends something out, its router leaves a gap open for the reply.
- If both devices send to each other, both routers open a gap, and the two can talk directly.
- You still need a server to introduce them, and it doesn't work on every network.

Everything in a box below is interactive, so please press the buttons. I built the app with an AI coding agent.

## Why can't my iPhone just call my Mac?

**Your devices share one public address.** At home, your laptop, phone and TV each have a private address that only means something inside your house. To the rest of the internet, all of them look like your router.

So the router keeps a notebook. When your laptop sends something out, the router puts its own address on the packet, picks a number called a port, and writes down which device that port belongs to. When a reply comes back to that port, the router looks it up and passes it on.

**If there's no line in the notebook, the packet is thrown away.**

<figure class="demo" data-demo="router"><noscript>This interactive figure needs JavaScript. It shows a router writing down each outgoing packet, and refusing incoming packets it has no line for.</noscript></figure>

This is great for keeping strangers out. It's a problem when the stranger is your own iPhone. My Mac's router has never heard of it, so it's refused. And calling the other way doesn't help, because the iPhone is behind a router too (the hotel's, or the phone company's).

<details>
<summary>For engineers: the real names</summary>

The address swapping is NAT (network address translation), and a line in the notebook is a mapping. Refusing unknown senders is filtering. The router above does "address and port-dependent filtering" in the terms of [RFC 4787](https://www.rfc-editor.org/rfc/rfc4787). Some routers are looser, and let anyone in on a port that's open.

IPv6 usually removes the address sharing, but most home routers still have a firewall that refuses unknown senders, so you can still need to punch.

</details>

## The easy fix is a server in the middle

**Both devices can call out, so give them something to call.** That was my EC2 server. Both routers allow it, because in both cases the call came from inside.

It's dead simple and it works nearly everywhere. The cost is distance. If my Mac and I are both in New York and the server is in Paris, every tap crosses the Atlantic four times: over and back to reach the Mac, then over and back again to show me the result.

<figure class="demo" data-demo="detour"><noscript>This interactive figure needs JavaScript. It compares the round trip of a direct path with one that goes through a server.</noscript></figure>

*Calculated from distance only: straight lines, at the speed of light in fiber. Real networks are slower, so treat these as the best case.*

You also pay for the server to carry all of that video. So it's a good backup, but I didn't want it as the main road.

## First, find out your own address

**To call each other directly, each device needs to know what it looks like from outside.** A device can't see this by itself. My Mac knows its private address, but the port was picked by the router, and the router doesn't tell it.

The way to get around this is to ask somebody outside. You send a packet to a public server, and it replies with the address and port your packet came from. It's like calling a friend to ask what number shows up on their screen.

<figure class="demo" data-demo="whoami"><noscript>This interactive figure needs JavaScript. It asks two public servers what address and port your connection has.</noscript></figure>

<details>
<summary>For engineers: STUN</summary>

This is [STUN](https://www.rfc-editor.org/rfc/rfc8489). The request is 20 bytes. The important part is that you must ask from the same socket you'll punch with, because a different socket gets a different mapping.

The figure uses your browser's WebRTC support to ask two STUN servers from one connection and compare the ports. It's a hint and not a proper NAT test: a VPN or several network interfaces can confuse it.

</details>

## Now punch the hole

Both sides know where to aim. Both routers still refuse strangers. Try it from either side:

<figure class="demo" data-demo="punch"><noscript>This interactive figure needs JavaScript. The first packet is refused by the other router, but opens the sender's own router. The next packet from the other side then gets in.</noscript></figure>

**The first packet is supposed to fail.** Its job isn't to arrive. Its job is to make your own router write a line in its notebook, so that the other side's packet looks like a reply.

That's the part I love. Neither router was changed or tricked into breaking its rules. Each one thinks its own device started the conversation, and both of them are right.

It also has to keep going. If nobody speaks for a while, the routers erase their lines and the holes close, so an app sends a tiny packet every few seconds to keep them open.

<details>
<summary>For engineers: why UDP, and how long a hole lasts</summary>

UDP has no connection setup. Every packet stands alone, so a router can only guess at a "conversation" from who sent to whom, and that guess is what we use. TCP can be punched too, but it's fussier because both ends have to open a connection to each other at the same moment. In [a 2005 paper by Bryan Ford, Pyda Srisuresh and Dan Kegel](https://bford.info/pub/net/p2pnat/), about 82% of the NATs they tested could be punched with UDP and about 64% with TCP.

RFC 4787 says a UDP mapping must last at least two minutes. Many routers don't wait that long, so keepalives are usually well under 30 seconds apart.

</details>

## All of it together

The server from earlier is still useful. It gets the two talking right away, and it's how they swap addresses.

<figure class="demo" data-demo="steps"><noscript>This interactive figure needs JavaScript. Both devices connect to the server, ask for their public address, swap addresses, then send to each other directly.</noscript></figure>

**The app starts on the server and moves over later.** You see your screen immediately, and the punching happens in the background. If it fails, nothing changes and you stay on the server.

<details>
<summary>For engineers: moving a live session</summary>

The session is encrypted end to end, so the relay forwards packets it can't read, and the addresses travel inside that session. No separate signaling service is needed.

A probe that arrives doesn't move anything by itself. The Mac echoes it, and only the iPhone, having seen the echo, switches. Otherwise a path that works in one direction would swallow the video. The general version of all this is [ICE](https://www.rfc-editor.org/rfc/rfc8445), which is what video calls in your browser use.

</details>

## What broke

**First, I only sent from one side.** The iPhone sent to the Mac's public address, and the Mac sent nothing back towards the iPhone. If you've played with the punch above, you know how that goes.

**Then I sent from both sides, and it still failed.** On 23 December I logged 16 tries, from a plane's Wi-Fi and from a hotel's, and none of them worked. My first theory was that the networks were changing the port each time. I tested the hotel's, and it wasn't.

What the logs did show was that nothing from the Mac ever reached the iPhone. The Mac was sending the moment it announced its address. So its packet got to the iPhone's router before the iPhone had sent anything.

I had assumed that an early packet is just thrown away, and the next one gets in. On that network, going first seemed to spoil it.

<figure class="demo" data-demo="race"><noscript>This interactive figure needs JavaScript. If the Mac waits before sending, the iPhone's packet leaves first and the hole works.</noscript></figure>

*An illustration, not a measurement. It assumes the Mac's packet takes 40 ms to arrive. The time scale is stretched at the start so you can see the short waits.*

**So now the Mac waits.** First by 450 ms, then 600. One try still failed because the "I'm sending now" message got stuck behind another one for 2.1 seconds, so that message now skips the line.

The next morning, on the same hotel Wi-Fi, the app moved from the server to a direct path 19 times. By the end of the day it was 55. (Those are moves, not separate sessions. Some of them were one session going back and forth on bad Wi-Fi, which I had to fix next.)

<details>
<summary>For engineers: why would the order matter?</summary>

I haven't proven this for the hotel's router. The usual explanation is that some routers remember the stranger's packet even though they refused it. When their own device then sends to that same stranger, the port it would normally get looks taken, so the router picks another one. Now the address you passed on is wrong.

</details>

## When it doesn't work

**Some routers pick a new port for every destination.** Then the port the public server saw isn't the one the other side will see. You've told your friend a number that only works for somebody else.

<figure class="demo" data-demo="strict"><noscript>This interactive figure needs JavaScript. If either router picks a new port for each destination, the two sides aim at the wrong port and stay on the server.</noscript></figure>

*Both routers here also check exactly who is knocking, as in the first figure. If the other side is looser about that, some mixed pairs do connect.*

Office and phone networks are often like this. One managed network I tested with my Mac was.

**You can try to guess the port.** One side opens a lot of ports, and the other side sends to random ones until it hits. It sounds hopeless, but the odds are quite good.

<figure class="demo" data-demo="guess"><noscript>This interactive figure needs JavaScript. With 256 open ports out of 64,512, random guesses take about 252 tries on average.</noscript></figure>

I built this too. It ran 13 times on real networks, and it found an open port every time, after 60 to 780 guesses. But the app never managed to move onto a path it found this way.

Twice, the phone's network also stopped answering within seconds of opening all those ports. I believe that's because it looks a lot like someone scanning for a way in. So I switched it off, and on those networks the app stays on the server.

## So what's the catch?

- **You still need a server.** Something has to introduce the two devices, and something has to carry the traffic when punching fails.
- **Direct isn't always faster.** One of my sessions went from 38 ms on the server to 185 ms on the direct path, because the two networks reach each other the long way round. Now the app times both before it moves.
- **A hole isn't a lock.** It only lets packets in. You still need encryption, and a way to check that the other side is really your device.
- **You may not have to build it.** If you want to reach your own computers, use [Tailscale](https://tailscale.com/). If you're building a video call, [WebRTC](https://webrtc.org/) does this for you.

## In conclusion

Two routers that both refuse visitors will still let two devices talk, as long as both devices speak up. You find out your own address, swap it through a server, and send to each other. The first packet is refused, and it opens the door for the next one.

For me it went from 16 failures in a day to 55 moves onto a direct path the day after. It still doesn't work on networks that change the port each time, and the server is there for those.

## Try it for real

Here's a small Python script that does it, with nothing to install. You need two computers on two different networks, for example one on your home Wi-Fi and one on a phone's hotspot. Run it on both, paste each one's address into the other within a few seconds, and see if the hellos arrive.

<details>
<summary>The script</summary>

```python
import os, socket, struct, time

sock = socket.socket(socket.AF_INET, socket.SOCK_DGRAM)
sock.bind(("0.0.0.0", 0))
sock.settimeout(3)

# 1. Ask a public server what we look like from outside.
sock.sendto(struct.pack("!HHI", 1, 0, 0x2112A442) + os.urandom(12),
            ("stun.cloudflare.com", 3478))
reply = sock.recv(1024)
i = 20
while i < len(reply):
    kind, size = struct.unpack("!HH", reply[i:i + 4])
    if kind == 0x0020:  # our address, lightly scrambled
        port = struct.unpack("!H", reply[i + 6:i + 8])[0] ^ 0x2112
        ip = bytes(a ^ b for a, b in zip(reply[i + 8:i + 12], b"\x21\x12\xa4\x42"))
        print(f"I am {socket.inet_ntoa(ip)}:{port}")
    i += 4 + size + (-size % 4)

# 2. You are the server that swaps the addresses.
host, port = input("The other side is: ").strip().split(":")

# 3. Send, listen, repeat. The first few are supposed to fail.
sock.settimeout(0.5)
for n in range(60):
    sock.sendto(f"hello {n}".encode(), (host, int(port)))
    try:
        data, sender = sock.recvfrom(1024)
        print("got", data.decode(errors="replace"), "from", sender)
        time.sleep(0.5)
    except socket.timeout:
        print("nothing yet")
```

There's no encryption and no check on who is sending, so it's for learning only.

</details>

If you want to go deeper, Tailscale's [How NAT traversal works](https://tailscale.com/blog/how-nat-traversal-works) is the best write-up I know of. It covers far more cases than I did.

If you try it, I'd love to hear whether it worked on your network! 🙂
