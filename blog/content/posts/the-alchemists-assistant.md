---
title: "The Alchemist Assistant"
date: 2026-11-13
category: "Game dev"
summary: "A Bevy game jam game about brewing potions and getting employee of the month back."
---

A failed stock trader needs a new job. The listing says laboratory assistant, the employer turns out to be an alchemist, and the work is brewing potions. The Alchemist Assistant turns that setup into a nine day Bevy Game Jam game by Faervan and Lucas Birkert. Playable builds ship at the end.

## Day one: a scene that moves

Let's start on 1 November with Bevy 0.20, avian3d and the `bevy_new_2d` template. The first commits add models and a simple test scene to prove glTF loading works. Physics goes into player movement early, because a game about carrying ingredients needs someone who can walk to the stations.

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

## Day two: picking things up

Next step is moving the scene setup into Blender and adding an inventory. Physics raycasting behaves badly, so mesh picking takes over for item pickup and placing. Merge fixes dominate this part of the log: one commit fixes mesh picking broken by merges, another fixes an item that only deletes its mesh entity.

The item state grows from a single flag into a small state machine. Each state knows which station it belongs to.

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

## Days three to five: recipes and potions

Now the game layer, a main menu, a paused menu and a settings screen arrive. A simple HUD follows. Recipe generation, an interactable mortar and station processing come next. Items become washed, sliced, ground or fine ground, and stations unlock as the player earns money.

The recipe text is where the loop becomes readable. The code turns the current item state into an instruction the player can follow.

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

During this stretch a race condition appears between labelling a potion and picking it up. The fix is explicit ordering in `potion.rs`, and the comment still warns to be careful.

## Days six to nine: making it feel like a game

On 6 November the NPC walks and speaks. A clock, a calendar, a potion report and a scoreboard arrive over the next two days, followed by a basic ending and sleeping. CI gets added, then disabled because the jam deadline is closer than the build time. On 9 November the intro scene lands, the transition into the game is cleaned up, sounds go in and a critical gameplay bug is fixed during final testing.

## Links

- [Source](https://github.com/lbirkert/the-alchemists-assistant)
- [Play on itch.io](https://faervan.itch.io/the-alchemists-assistant)
