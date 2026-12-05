<script lang="ts">
  export let index: string;
  export let title: string;
  export let year: string;
  export let kind: string;
  export let summary: string;
  export let href: string;
</script>

<article>
  <span class="index">{index}</span>
  <div class="body">
    <div class="heading">
      <h3>{title}</h3>
      <span class="year">{year}</span>
    </div>
    <p>{summary}</p>
    <div class="foot">
      <span class="tag">{kind}</span>
      <a {href}>Read post</a>
    </div>
  </div>
</article>

<style>
  article {
    display: grid;
    grid-template-columns: 64px 1fr;
    border: var(--line) solid var(--ink);
    background: var(--paper);
  }

  .index {
    display: grid;
    place-items: center;
    border-right: var(--line) solid var(--ink);
    background: var(--ink);
    color: var(--paper);
    font-family: var(--mono);
    font-size: 14px;
    font-weight: 700;
  }

  .body {
    padding: 20px 22px;
  }

  .heading {
    display: flex;
    justify-content: space-between;
    align-items: baseline;
    gap: 12px;
  }

  h3 {
    font-size: clamp(24px, 4vw, 38px);
  }

  .year {
    font-family: var(--mono);
    font-size: 12px;
    font-weight: 700;
  }

  p {
    max-width: 65ch;
    margin: 12px 0 18px;
    font-size: 15px;
  }

  .foot {
    display: flex;
    align-items: center;
    gap: 18px;
  }

  .foot a {
    font-family: var(--mono);
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
  }

  @media (max-width: 520px) {
    article {
      grid-template-columns: 40px 1fr;
    }

    .body {
      padding: 16px;
    }
  }
</style>
