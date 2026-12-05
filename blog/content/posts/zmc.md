---
title: "ZMC"
date: 2023-06-26
category: "Systems"
summary: "An asynchronous Minecraft reverse proxy in Zig for several servers on one IP."
---

I want to run several Minecraft servers behind one IP address. ZMC reads the hostname from the client handshake and forwards the connection to the matching local server. It is an asynchronous reverse proxy in Zig.

## 5 February 2023: the proxy in one commit

The initial commit already has the event loop, handshake parsing, a ZON config parser, build files and three example configs. `handshake()` reads packet id, protocol version and hostname through `readVarInt`. Two `pipe()` calls move bytes in both directions. A zero length receive closes the connection.

```zig
fn pipe(src: Socket, dest: Socket) !void {
    var buffer: [buffer_size]u8 = undefined;
    const len = try src.receive(&buffer);
    if (len == 0) return error.Close;

    _ = try dest.send(buffer[0..len]);
}
```

Zig-network is committed as raw source in the same commit, even though a `.gitmodules` file exists. Two later commits remove it and add it back as a submodule. That is two commits to store the same dependency in a different way.

## 9 February: fallback and CI

I add an optional fallback gateway for hostnames that are not in the config.

```zig
    const gateway = config.gateways.get(hostname) orelse
        (config.fallback orelse return error.GatewayNotFound);
```

```zon
    .fallback = .{
        .address = "localhost",
        .port = 25566,
    },
```

The same day I make the listening port strict. The old code silently incremented the port when binding failed, which is a good way to run a proxy on the wrong port without noticing. I also add nightly CI for Linux, macOS and Windows, then correct the branch trigger from `master` to `main`.

## February to April: chasing the Zig build system

The dependency moves from submodule to a pinned tarball in `build.zig.zon`. A cache workaround appears in CI and is reverted the same day. In March and April I follow upstream API changes: `std.build.Pkg` goes away, then `install` becomes `installArtifact` and `run` becomes `addRunArtifact`. Most of the work is keeping a moving language and its package manager happy.

The last functional commit is in April. A June commit only fixes badge and license URLs after the repository moves from KekOnTheWorld to lbirkert. The README still says to clone with `--recursive`, which no longer matches the setup.

## Links

- [Source](https://github.com/lbirkert/ZMC)
