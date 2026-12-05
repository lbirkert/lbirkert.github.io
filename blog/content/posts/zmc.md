---
title: "ZMC"
date: 2023-06-26
category: "Systems"
summary: "An asynchronous Minecraft reverse proxy in Zig for several servers on one IP."
---

I write ZMC in Zig to host several Minecraft servers behind one IP address. Each domain name routes to a different local server.

The config is a ZON file. Every gateway has a hostname, an upstream address and an upstream port. The proxy listens on an address and port, reads the hostname from the handshake and forwards the connection to the matching backend. Asynchronous I/O comes from zig-network, so one process handles concurrent players without a thread per connection.

I build with `zig build -Doptimize=ReleaseSafe`, `ReleaseSmall` or `ReleaseFast`, and the binary lands in `zig-out`. Nightly CI checks the master branch. The project needs a Zig build from master instead of a stable release, so the README is worth reading before use.

The repo has been quiet since 2023, but ZMC is released under MIT and does the job I intend it to do.

## Links

- [Source](https://github.com/lbirkert/ZMC)
