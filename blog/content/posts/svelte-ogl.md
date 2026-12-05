---
title: "svelte-ogl"
date: 2023-09-26
category: "WebGL"
summary: "A fully typed Svelte component port of the OGL WebGL library."
---

svelte-ogl wraps OGL in Svelte components. Instead of managing a renderer by hand, you compose a scene with `Canvas`, `Camera`, `Scene` and `Mesh`, and pass OGL programs and geometries to the mesh.

It is written in TypeScript and published as a dev dependency, so the component props are typed. The README example renders a plane with a GLSL fragment shader and a time uniform driven by the canvas render event.

The project is older and quiet now, but it is self contained and installable with `npm i -D svelte-ogl`.
