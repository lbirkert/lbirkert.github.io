---
title: "LightDrive"
date: 2026-06-13
category: "Web app"
summary: "Self hosted cloud storage with sharing, collaboration and a REST API."
---

LightDrive is a self hosted file storage app built with SvelteKit and Prisma. It is what I use instead of handing files to a third party drive.

## What it does

You get a folder tree with list and grid views, drag and drop uploads, and previews for images, PDFs, documents, audio and video. Share links have separate permissions for view, edit, insert and structure. Folders can be shared with other users at a chosen role, so a group gets access without a separate account on each file.

There is also a usage dashboard with storage and transfer charts, Argon2 password hashing, HTTP-only session cookies, and a REST API documented at `/api-docs`.

## Setup

The Linux installer is one command. It installs Node, clones the repo, builds the app and registers a systemd service. Running it again updates the install. For development, copy `.env.example` to `.env`, install dependencies and run the dev server. SQLite through Prisma is the default database, with PostgreSQL as an option.

The front end uses FlewUI, a Svelte 5 component library I keep in the same repository tree.
