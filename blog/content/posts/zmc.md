---
title: "ZMC - Asynchronous Minecraft Reverse Proxy in Zig"
date: 2023-02-05
category: "Systems"
summary: "An asynchronous Minecraft reverse proxy in Zig for hosting several Minecraft servers behind a single IP address."
---

Have you ever tried to host multiple Minecraft servers behind a single IP address? No problem, let's just use different ports. But now everyone has to specify the port number when connecting to a server. That's annoying.

Instead, let's build a reverse proxy that allows us to host multiple Minecraft servers behind a single IP address, without requiring players to specify different ports.

We'll use Zig to implement the proxy and take the opportunity to experiment with asynchronous networking along the way.

As it turns out, this is surprisingly simple!

## The handshake parser

Minecraft actually sends the hostname the client wants to connect to as part of its initial handshake packet. This is exactly what we need to decide which backend server should handle the connection.

The handshake packet has the following structure:

| Field | Type | Description |
|---|---|---|
| Packet Length | VarInt | Length of the packet |
| Packet ID | VarInt | Always `0x00` for the handshake |
| Protocol Version | VarInt | Minecraft protocol version |
| Server Address | String | Hostname supplied by the client |
| Server Port | Unsigned Short | Port supplied by the client |
| Next State | VarInt | Status or login |

You can find the complete protocol specification on the [Minecraft Wiki](https://minecraft.wiki/w/Java_Edition_protocol#Handshake).

We don't actually need most of these fields. All we care about is the server address, which tells us which backend server the client wants to reach.

Minecraft uses VarInts for several fields in the protocol. A VarInt is a variable-length integer where each byte contains seven bits of data and one bit indicating whether another byte follows.

We can implement a small helper function to read these values:

```zig
inline fn readVarInt(buf: []const u8, offset: *usize) !i32 {
    const SEGMENT_BITS = 0x7F;
    const CONTINUE_BIT = 0x80;

    var value: i32 = 0;
    var i: u3 = 0;

    return while (i < 5) : (i += 1) {
        const currentByte = buf[offset.*];
        offset.* += 1;

        value |= (currentByte & SEGMENT_BITS) << (i * 7);

        if ((currentByte & CONTINUE_BIT) == 0)
            break value;
    } else error.TOO_BIG;
}
```

With this helper in place, parsing the handshake is straightforward:

```zig
var offset: usize = 0;

// Discard packet length
_ = try readVarInt(slice, &offset);

// Read packet ID
const packet_id = try readVarInt(slice, &offset);

// The first packet should always be 0x00
if (packet_id != 0x00) return error.Close;

// Discard protocol version
_ = try readVarInt(slice, &offset);

// Read hostname length
const hostname_l = @intCast(
    usize,
    try readVarInt(slice, &offset),
);

// Read hostname
const hostname = slice[offset .. offset + hostname_l];
```

That's all we need to extract the hostname!

Of course, this is a deliberately minimal parser. A production implementation should validate buffer boundaries and handle incomplete packets, since TCP does not guarantee that an entire handshake arrives in a single receive operation.

## Configuration

Now that we have the hostname, we need to figure out which backend server to connect to.

For this, we'll use Zig's native configuration format, ZON (Zig Object Notation).

The idea is simple: we load a configuration file containing a list of gateways and their corresponding hostnames. We can then use the hostname from the handshake to look up the correct gateway.

An optional fallback gateway can also be configured. This allows us to forward connections with unknown hostnames to a default server instead of immediately dropping them.

The lookup itself is just one line:

```zig
const gateway = config.gateways.get(hostname) orelse
    (config.fallback orelse return error.GatewayNotFound);
```

If the hostname isn't present in our gateway map, we try the fallback gateway. If neither exists, we return an error.

The configuration file looks like this:

```zig
.{
    .address = "localhost",
    .port = 25565,

    .gateways = .{
        .{
            .hostname = "mctest1.local",
            .address = "localhost",
            .port = 25566,
        },
        .{
            .hostname = "mctest2.local",
            .address = "localhost",
            .port = 25567,
        },
    },

    .fallback = .{
        .address = "localhost",
        .port = 25566,
    },
}
```

Here, the proxy listens on port `25565` and forwards connections to either port `25566` or `25567`, depending on the hostname.

The configuration loader takes care of parsing the ZON file and building the gateway lookup map.

## Connecting clients to a gateway

Once we've identified the correct gateway, we can establish a TCP connection to it.

After that, our job is essentially just to forward data in both directions:

- Everything received from the client gets forwarded to the gateway.
- Everything received from the gateway gets forwarded to the client.

We can implement this with a small helper function:

```zig
fn pipe(src: Socket, dest: Socket) !void {
    var buffer: [buffer_size]u8 = undefined;

    const len = try src.receive(&buffer);
    if (len == 0) return error.Close;

    _ = try dest.send(buffer[0..len]);
}
```

The function reads data from one socket and forwards it to the other. If `receive` returns zero bytes, the remote side has closed the connection.

We simply call this function in both directions whenever data becomes available.

Before forwarding regular traffic, however, we need to establish the gateway connection and forward the original handshake packet as well. This is important because the backend Minecraft server still needs the handshake to initialize its own connection.

Our `handshake` function therefore performs the following steps:

1. Read the initial packet from the client.
2. Extract the hostname.
3. Look up the corresponding gateway.
4. Establish a connection to that gateway.
5. Register the gateway socket for reading.
6. Forward the original handshake packet.
7. Mark the client as handshaked.

After this, we no longer need to inspect the packets. We can simply forward everything between the two sockets.

## Handling multiple clients concurrently

So far, we've only talked about forwarding data for a single client. But obviously, a reverse proxy needs to handle multiple connections simultaneously.

This is where [zig-network](https://github.com/MasterQ32/zig-network) comes in.

Instead of creating a separate thread for every client, we'll use its socket event handling functionality to multiplex multiple connections through a single event loop.

The library provides a `SocketSet` that allows us to register sockets and specify which events we're interested in. In our case, we only care about read events.

We start by creating a socket set and registering our listening socket:

```zig
var socket_set = try network.SocketSet.init(allocator);
defer socket_set.deinit();

try socket_set.add(server, .{
    .read = true,
    .write = false,
});
```

We can then wait for socket events:

```zig
while (true) {
    var n = try network.waitForSocketEvent(&socket_set, null);

    // Handle incoming connections and client events...
}
```

The call to `waitForSocketEvent` waits until one or more registered sockets are ready for an operation. Passing `null` means we don't specify a timeout.

Whenever the listening socket becomes readable, a new connection is waiting to be accepted:

```zig
if (socket_set.isReadyRead(server)) {
    const socket = try server.accept();

    try socket_set.add(socket, .{
        .read = true,
        .write = false,
    });

    const client = try allocator.create(Client);
    client.socket = socket;

    clients.append(&client.node);

    n -= 1;
}
```

We register the newly accepted client socket and add it to our linked list of active clients.

The event loop then iterates over all connected clients and checks which sockets are ready to be read.

For clients that haven't completed their handshake yet, we call our `handshake` function. Once the handshake is complete, we start forwarding data in both directions:

```zig
if (client.handshaked) {
    if (socket_set.isReadyRead(client.socket)) {
        try pipe(client.socket, client.gateway);
        n.* -= 1;
    }

    if (socket_set.isReadyRead(client.gateway)) {
        try pipe(client.gateway, client.socket);
        n.* -= 1;
    }
} else {
    if (socket_set.isReadyRead(client.socket)) {
        try handshake(config, client, socket_set);
        n.* -= 1;
    }
}
```

This way, we can handle multiple clients without having to spawn a thread for every connection.

The event loop simply waits for socket activity and processes whichever clients need attention.

We also keep track of the number of unprocessed events returned by the event poller. This allows us to stop iterating once all ready events have been handled.

When a connection is closed or an error occurs, we remove its sockets from the socket set, close them, and free the associated client structure.

One important detail: this is event-driven I/O, not Zig's `async`/`await` functionality. The networking library handles socket readiness, while our event loop decides what to do next.

For a small reverse proxy like this, that is more than enough!

## Trying it out

With the proxy running, we can now connect to multiple Minecraft servers using the same IP address and port.

For example, assuming we've configured the appropriate hostnames:

- `mctest1.local` gets forwarded to the first Minecraft server.
- `mctest2.local` gets forwarded to the second Minecraft server.
- Any unknown hostname gets forwarded to our fallback server.

No more remembering different port numbers!

[TODO: Insert demo footage here]

## Links

- [Source code on GitHub](https://github.com/lbirkert/ZMC)
- [zig-network](https://github.com/MasterQ32/zig-network)
- [Minecraft Java Edition protocol specification](https://minecraft.wiki/w/Java_Edition_protocol#Handshake)
