---
title: "Physik GFS: Coulomb Gesetz"
date: 2024-01-01
category: "School project"
summary: "A Manim starting point for a physics presentation about Coulomb's law."
---

A physics presentation about Coulomb's law does not have to be a slide deck. Manim makes it possible to build the explanation as an animation. This repo holds the environment and a scene to start from.

## Set up the environment

Begin with an isolated Python environment so pinned packages do not collide with a global install.

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

The requirements file is a raw pip freeze with Manim 0.18.1, numpy 1.26.4, scipy 1.13.1, pycairo and a few macOS only packages. It keeps the environment stable, even if the list is not the cleanest one to hand to someone else.

## Write a scene

A Manim scene is a class with a `construct` method. Start with the smallest possible animation to prove the pipeline works.

```python
from manim import Scene, Write, Text

class MyScene(Scene):
    def construct(self):
        self.play(Write(Text("Hello World!")))
```

## What is still missing

Let's now focus on the gap between the scaffold and the presentation. There is no render command in the README, no description of the physics content and no scene beyond the placeholder. The next step is to turn this into the derivation the presentation needs.

## Links

- [Source](https://github.com/lbirkert/Physik_GFS_Coulomb_Gesetz)
