---
title: "The Alchemist Assistant"
date: 2026-11-13
category: "Game dev"
summary: "A Bevy game jam game about brewing potions and getting employee of the month back."
---

I want a game where a boring job turns into a small machine: wash, slice, grind, brew, sell, upgrade. Faervan and I build The Alchemist Assistant in nine days for Bevy Game Jam 2026, and we ship playable builds at the end.

## Day one: a scene that moves

On 1 November I start the project with Bevy 0.20, avian3d and the `bevy_new_2d` template. The first commits add models and a simple test scene to prove glTF loading works. I wire physics into player movement early, because a game about carrying ingredients needs someone who can walk to the stations.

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

On 2 November I move the scene setup into Blender and add an inventory. Physics raycasting behaves badly, so I switch to mesh picking for item pickup and placing. Merge fixes dominate this part of the log: one commit fixes mesh picking broken by merges, another fixes an item that only deletes its mesh entity.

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

I add the game layer, a main menu, a paused menu and a settings screen. A simple HUD follows. Then I start on recipe generation, an interactable mortar and station processing. Items become washed, sliced, ground or fine ground, and stations unlock as the player earns money.

The recipe text is where the whole loop becomes readable. The code turns the current item state into an instruction the player can follow.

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

During this stretch I hit a race condition between labelling a potion and picking it up. The fix is explicit ordering in `potion.rs`, and the comment still warns to be careful.

## Days six to nine: making it feel like a game

On 6 November the NPC walks and speaks. A clock, a calendar, a potion report and a scoreboard arrive over the next two days, followed by a basic ending and sleeping. I add CI, then disable it because the jam deadline is closer than the build time. On 9 November I add the intro scene, clean the transition into the game, layer in sounds and fix a critical gameplay bug found during final testing.

## Links

- [Source](https://github.com/lbirkert/the-alchemists-assistant)
- [Play on itch.io](https://faervan.itch.io/the-alchemists-assistant)
