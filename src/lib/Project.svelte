<script lang="ts">
  export let index: string;
  export let title: string;
  export let year: string;
  export let category: string;
  export let summary: string;
  export let href: string;
</script>

<a class="row" {href}>
  <span class="index">{index}</span>
  <span class="main">
    <span class="title">{title}</span>
    <span class="summary">{summary}</span>
  </span>
  <span class="category">{category}</span>
  <span class="year">{year}</span>
</a>

<style>
  .row {
    display: grid;
    grid-template-columns: 34px 1fr auto 54px;
    gap: 14px;
    align-items: baseline;
    border: 0;
    border-bottom: var(--line) solid var(--ink);
    padding: 12px 4px;
    text-decoration: none;
  }

  .row:hover {
    background: var(--ink);
    color: var(--paper);
  }

  .index,
  .category,
  .year {
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
  }

  .main {
    display: flex;
    flex-direction: column;
    gap: 2px;
  }

  .title {
    font-weight: 700;
    font-size: 17px;
    text-transform: uppercase;
  }

  .summary {
    font-size: 13px;
    line-height: 1.4;
  }

  @media (max-width: 640px) {
    .row {
      grid-template-columns: 28px 1fr;
      gap: 8px;
    }

    .category,
    .year {
      display: none;
    }
  }
</style>
