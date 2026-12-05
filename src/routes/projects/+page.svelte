<script lang="ts">
  import { projects } from "$lib/projects";
</script>

<svelte:head>
  <title>Projects / Lucas Birkert</title>
</svelte:head>

<main>
  <header>
    <p class="command"><span>$</span> ls projects/</p>
    <h1>projects/</h1>
    <p class="count">{projects.length} entries. Open one for the write-up.</p>
  </header>

  <ul>
    {#each projects as project, i}
      <li>
        <a class="entry" href={project.href}>
          <div class="top">
            <span>{String(i + 1).padStart(2, "0")}</span>
            <span>{project.year}</span>
          </div>
          {#if project.image}
            <img src={project.image} alt="Preview of {project.title}" />
          {:else}
            <div class="no-preview">no preview</div>
          {/if}
          <h2>{project.title}</h2>
          <span class="tag">{project.category}</span>
          <p>{project.summary}</p>
          <span class="read">read post -&gt;</span>
        </a>
      </li>
    {/each}
  </ul>
</main>

<style>
  main {
    width: min(1100px, 92%);
    margin: 0 auto;
    padding: clamp(40px, 7vw, 80px) 0 90px;
  }

  .command {
    font-size: 13px;
    font-weight: 700;
    margin-bottom: 10px;
  }

  .command span {
    margin-right: 6px;
  }

  h1 {
    font-size: clamp(44px, 9vw, 86px);
    letter-spacing: -0.06em;
  }

  .count {
    margin: 12px 0 36px;
    font-size: 13px;
  }

  ul {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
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
    filter: grayscale(1) contrast(1.1);
    margin-bottom: 14px;
  }

  .no-preview {
    display: grid;
    place-items: center;
    font-size: 12px;
    text-transform: uppercase;
  }

  h2 {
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
