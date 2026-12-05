<script lang="ts">
  import { projects } from "$lib/projects";

  export let level: 1 | 2 = 1;

  let sort: "featured" | "date" = "featured";

  $: visible =
    sort === "date"
      ? [...projects].sort((a, b) => b.date.localeCompare(a.date))
      : projects.filter((project) => project.featured);
</script>

<div class="gallery-head">
  <p class="command"><span>$</span> ls projects/</p>
  {#if level === 1}
    <h1>projects/</h1>
  {:else}
    <h2>projects/</h2>
  {/if}
  <div class="sort">
    <button class:active={sort === "featured"} on:click={() => (sort = "featured")}>
      featured
    </button>
    <button class:active={sort === "date"} on:click={() => (sort = "date")}>date</button>
  </div>
</div>

<ul>
  {#each visible as project, i}
    <li>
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
        <span class="tag">{project.category}</span>
        <p>{project.summary}</p>
        <span class="read">read post -&gt;</span>
      </a>
    </li>
  {/each}
</ul>

<style>
  .gallery-head {
    margin-bottom: 36px;
  }

  .sort {
    display: flex;
    gap: 8px;
    margin-top: 14px;
  }

  .sort button {
    border: 1px solid var(--ink);
    background: var(--paper);
    color: var(--ink);
    padding: 3px 8px;
    font-family: var(--mono);
    font-size: 11px;
    font-weight: 700;
    text-transform: uppercase;
    cursor: pointer;
  }

  .sort button.active {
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

  .entry:hover img {
    filter: none;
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
    filter: grayscale(1) contrast(1.1);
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

  .tag {
    align-self: flex-start;
    margin-bottom: 12px;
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
