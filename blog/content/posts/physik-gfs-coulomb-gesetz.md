---
title: "Physik GFS: Coulomb Gesetz"
date: 2024-01-01
category: "School project"
summary: "A Manim starting point for a physics presentation about Coulomb's law."
---

I want the physics class presentation about Coulomb's law to be an animation instead of a slide deck. This repo is where I prepare Manim for that, and for now it holds the starting point rather than the finished explanation.

## 16 November 2024: one commit

The initial commit adds four files. There is a `.gitignore` for `.venv`, `.vscode` and `media`, a German README with virtual environment commands, a pinned requirements list and a five line scene.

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

The requirements file is a raw pip freeze with Manim 0.18.1, numpy 1.26.4, scipy 1.13.1, pycairo and a few macOS only packages. It keeps the environment stable on my machine, even if it is not the cleanest list to hand to someone else.

## What is still missing

There is no render command in the README, no description of the physics content and no scene beyond the placeholder. The commit history stops here. I keep the repo because the environment works and the next step is clear: turn the Hello World scene into the derivation I want to show.

## Links

- [Source](https://github.com/lbirkert/Physik_GFS_Coulomb_Gesetz)
