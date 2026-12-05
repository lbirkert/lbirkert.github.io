# Lucas Birkert

Portfolio and project write-ups at [lbirkert.github.io](https://lbirkert.github.io).

The portfolio is a SvelteKit site built with the static adapter. It has a project gallery at `/projects` driven by `src/lib/projects.ts`. The blog is a Hugo site in `blog/` and is published at `/blog/`.

## Development

```bash
npm install
npm run dev
```

For the blog:

```bash
cd blog
hugo server
```

Write new posts as Markdown files in `blog/content/posts/`.

## Deployment

Pushes to `main` build both sites and deploy them to GitHub Pages. Hugo writes into `build/blog`, so keep the SvelteKit build before the Hugo build.

Licensed under the MIT License.
