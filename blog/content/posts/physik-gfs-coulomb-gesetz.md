---
title: "Physik GFS: Coulomb Gesetz"
date: 2024-01-01
category: "School project"
summary: "A Manim starting point for a physics presentation about Coulomb's law."
---

A physics presentation about Coulomb's law does not have to be a slide deck. The idea here is to build the explanation as a Manim animation. This repo holds the environment for that, and for now the starting point rather than the finished explanation.

## 16 November 2024: one commit

Let's look at what lands in the initial commit. There are four files: a `.gitignore` for `.venv`, `.vscode` and `media`, a German README with virtual environment commands, a pinned requirements list and a five line scene.

```python
from manim import Scene, Write, Text

class MyScene(Scene):
    def construct(self):
        self.play(Write(Text("Hello World!")))
```

The setup is deliberately reproducible.

```sh
python3 -m venv .venv
.venv/bin/pip install -r requirements.txt
```

The requirements file is a raw pip freeze with Manim 0.18.1, numpy 1.26.4, scipy 1.13.1, pycairo and a few macOS only packages. It keeps the environment stable, even if it is not the cleanest list to hand to someone else.

## What is still missing

Let's now focus on the gap between the scaffold and the presentation. There is no render command in the README, no description of the physics content and no scene beyond the placeholder. The commit history stops here. The next step is clear: turn the Hello World scene into the derivation that the presentation needs.

## Links

- [Source](https://github.com/lbirkert/Physik_GFS_Coulomb_Gesetz)
