---
title: "ZMC - Asynchronous Minecraft Reverse Proxy in Zig"
date: 2023-06-26
category: "Systems"
summary: "An asynchronous Minecraft reverse proxy in Zig for several servers on one IP."
---

Several Minecraft servers behind one IP address is a routing problem. ZMC reads the hostname from the client handshake and forwards the connection to the matching local server.

## The handshake parser

First, we have to look at the handshake. Minecraft sends the hostname in the handshake packet. The parser reads packet id, protocol version and hostname with `readVarInt`, then looks up the hostname in a config map. An optional fallback gateway catches unknown hosts instead of dropping the connection.

```zig
    const gateway = config.gateways.get(hostname) orelse
        (config.fallback orelse return error.GatewayNotFound);
```

The config is a ZON file. Each gateway has a hostname, an upstream address and an upstream port.

```zon
    .fallback = .{
        .address = "localhost",
        .port = 25566,
    },
```

## Pumping bytes in both directions

Once the upstream socket is open, bytes move between client and server. A zero length receive means one side closed.

```zig
fn pipe(src: Socket, dest: Socket) !void {
    var buffer: [buffer_size]u8 = undefined;
    const len = try src.receive(&buffer);
    if (len == 0) return error.Close;

    _ = try dest.send(buffer[0..len]);
}
```

Asynchronous I/O from zig-network lets one process handle concurrent players without a thread per connection.

## Keeping the build alive

The build system takes most of the effort. Zig's package manager changes quickly. A vendored dependency becomes a submodule, then a pinned tarball in `build.zig.zon`. API names move from `std.build.Pkg` to modules, and `install` becomes `installArtifact`. A strict port setting also matters: silently incrementing the port after a bind failure is a good way to run the proxy on the wrong port without noticing.

Nightly CI for Linux, macOS and Windows catches those breaks early. The README still mentions cloning recursively, a leftover from the older setup.

## Links

- [Source](https://github.com/lbirkert/ZMC)
