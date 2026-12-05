---
title: "ZMC"
date: 2023-06-26
category: "Systems"
summary: "An asynchronous Minecraft reverse proxy in Zig that serves several servers on one IP."
---

ZMC is a reverse proxy for Minecraft written in Zig. It lets you host several Minecraft servers behind one IP address by routing each domain name to a different local server.

The config is a ZON file. Each gateway has a hostname, an upstream address and an upstream port. The proxy listens on an address and port, looks at the hostname in the handshake and forwards the connection to the matching backend. Asynchronous I/O comes from zig-network, so one process can handle concurrent players without a thread per connection.

Builds are made with `zig build -Doptimize=ReleaseSafe`, `ReleaseSmall` or `ReleaseFast`, and the binary ends up in `zig-out`. Nightly CI checks the master branch. It needs a Zig build from master rather than a stable release, which is the main reason to read the README before using it.

The project has been quiet since 2023, but it is released under MIT and does the job it was written for.

## Links

- [Source](https://github.com/lbirkert/ZMC)
