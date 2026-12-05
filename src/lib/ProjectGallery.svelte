<script lang="ts">
  import { projects } from "$lib/projects";

  export let level: 1 | 2 = 1;

  let expanded = false;

  $: featured = projects.filter((project) => project.featured);
  $: visible = expanded
    ? [...featured, ...projects.filter((project) => !project.featured)]
    : featured;
</script>

<div class="gallery-head">
  <p class="command"><span class="command-prompt" data-command-prompt>$</span> <span data-command-text></span><span class="command-cursor" data-command-cursor aria-hidden="true"></span></p>
  {#if level === 1}
    <h1 data-reveal>projects/</h1>
  {:else}
    <h2 data-reveal>projects/</h2>
  {/if}
</div>

<ul>
  {#each visible as project, i}
    <li data-reveal>
      <a class="entry" href={project.href}>
        <div class="top">
          <span>{String(i + 1).padStart(2, "0")}</span>
          <span>{project.date.slice(0, 7)}</span>
        </div>
        {#if project.image}
          <img src={project.image} alt="Preview of {project.title}" />
        {:else}
          <div class="no-preview">no preview</div>
        {/if}
        <h3>{project.title}</h3>
        <p>{project.summary}</p>
        <span class="read">read post -&gt;</span>
      </a>
    </li>
  {/each}
</ul>

<button class="more" data-reveal on:click={() => (expanded = !expanded)}>
  {expanded ? "show less" : "show more"}
</button>

<style>
  .gallery-head {
    margin-bottom: 36px;
  }

  .more {
    display: block;
    margin: 28px 0 0;
    border: 1px solid var(--ink);
    background: var(--paper);
    color: var(--ink);
    padding: 6px 12px;
    font-family: var(--mono);
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    cursor: pointer;
  }

  .more:hover {
    background: var(--ink);
    color: var(--paper);
  }

  .command {
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 10px;
  }

  .command span {
    margin-right: 6px;
  }

  h1,
  h2 {
    font-size: clamp(44px, 9vw, 86px);
    letter-spacing: -0.06em;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 12px;
    list-style: none;
  }

  .entry {
    display: flex;
    flex-direction: column;
    height: 100%;
    border: var(--line) solid var(--ink);
    padding: 14px;
    text-decoration: none;
  }

  .entry:hover {
    background: var(--ink);
    color: var(--paper);
  }

  .top {
    display: flex;
    justify-content: space-between;
    font-size: 12px;
    font-weight: 700;
    margin-bottom: 12px;
  }

  img,
  .no-preview {
    width: 100%;
    aspect-ratio: 16 / 9;
    object-fit: cover;
    border: var(--line) solid var(--ink);
    margin-bottom: 14px;
  }

  .no-preview {
    display: grid;
    place-items: center;
    font-size: 12px;
    text-transform: uppercase;
  }

  h3 {
    font-size: 20px;
    margin-bottom: 10px;
  }

  p {
    font-size: 13px;
    margin-bottom: 18px;
    flex: 1;
  }

  .read {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
  }

  @media (max-width: 520px) {
    ul {
      grid-template-columns: 1fr;
    }
  }
</style>
