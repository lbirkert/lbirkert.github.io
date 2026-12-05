---
title: "The Alchemist Assistant"
date: 2026-11-13
category: "Game dev"
summary: "A Bevy game jam game about brewing potions and getting employee of the month back."
---

A failed stock trader needs a new job. The listing says laboratory assistant, the employer turns out to be an alchemist, and the work is brewing potions. The Alchemist Assistant turns that into a game loop built in Bevy.

<img src="/blog/images/alchemists.webp" alt="The Alchemist Assistant gameplay with a cauldron" />

## Setting up the engine

Let's start with the engine. Bevy 0.20, avian3d and the `bevy_new_2d` template form the base. Models arrive and a small test scene proves glTF loading works. First, physics goes into player movement, because a game about carrying ingredients needs someone who can walk to the stations.

```toml
bevy = { version = "0.20", default-features = false, features = [
  "3d",
  "ui",
  "audio",
  "bevy_feathers",
  "serialize",
  "bevy_gltf",
  "jpeg",
] }
```

## Building the inventory

With movement in place, the scene setup moves into Blender and an inventory arrives. When physics raycasting behaves badly, mesh picking becomes a workable replacement for item pickup and placing. Merge fallout shows up as picking breaks while another change fixes an item that only deletes its mesh entity.

Each item state knows which station processes it next.

```rust
impl ItemState {
    pub fn needs_station(&self) -> Option<Station> {
        match self {
            Self::Unprocessed => None,
            Self::Sliced => Some(Station::CuttingBoard),
            Self::Grinded | Self::FineGrinded => Some(Station::Mortar),
        }
    }
}
```

## Adding recipes

Recipe generation follows. Stations become interactable, the mortar animates and items move through washed, sliced, ground and fine ground states. Stations and potion types unlock as the player earns money.

The recipe text turns the current state into an instruction the player can follow.

```rust
fn steps_description(state: &ItemState, is_washed: bool) -> &'static str {
    match (is_washed, state) {
        (false, ItemState::Unprocessed) => "Just add to the cauldron.",
        (false, ItemState::Sliced) => "Slice and add to the cauldron.",
        (false, ItemState::Grinded) => "Grind and add to the cauldron.",
        (false, ItemState::FineGrinded) => "Grind fine! and add to the cauldron.",
        (true, ItemState::Unprocessed) => "Wash and add to the cauldron.",
        (true, ItemState::Sliced) => "Wash, slice and add to the cauldron.",
        (true, ItemState::Grinded) => "Wash, grind and add to the cauldron.",
        (true, ItemState::FineGrinded) => "Wash, grind fine! and add to the cauldron.",
    }
}
```

You may think the ordering is obvious, but a race condition can appear between labelling a potion and picking it up. The ordering becomes explicit, with a comment so nobody removes it later.

## Making it feel like a game

The game layer arrives with a main menu, a paused menu, a settings screen and a small HUD. The NPC gets a walk animation and speech text. A clock, a calendar, a potion report and a scoreboard turn the loop into a day at work. It finishes with a basic ending, sleeping, an intro scene and sounds.

CI is useful during development, but a jam deadline can make build time more expensive than the checks are worth. Disabling it for the final push is a tradeoff made under deadline.

## Links

- [Source](https://github.com/lbirkert/the-alchemists-assistant)
- [Play on itch.io](https://faervan.itch.io/the-alchemists-assistant)
