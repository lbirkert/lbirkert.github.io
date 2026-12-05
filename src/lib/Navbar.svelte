<nav>
  <a class="brand" href="/" aria-label="Home">
    <span class="mark">LB</span>
    <span class="name">Lucas Birkert</span>
  </a>

  <ul>
    <li><a href="/#work">Work</a></li>
    <li><a href="/blog/">Blog</a></li>
    <li><a href="/contact">Contact</a></li>
    <li><a href="https://github.com/lbirkert">GitHub</a></li>
  </ul>
</nav>

<style>
  nav {
    position: sticky;
    top: 0;
    z-index: 100;
    background: var(--paper);
    border-bottom: var(--line) solid var(--ink);
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 20px;
    padding: 12px 24px;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    border: 0;
    font-weight: 900;
    font-size: 16px;
    letter-spacing: -0.03em;
    text-transform: uppercase;
  }

  .mark {
    display: grid;
    place-items: center;
    width: 38px;
    height: 38px;
    background: var(--ink);
    color: var(--paper);
    font-family: var(--mono);
    font-size: 13px;
    letter-spacing: 0;
  }

  .brand:hover .mark {
    background: var(--paper);
    color: var(--ink);
    outline: var(--line) solid var(--ink);
  }

  ul {
    display: flex;
    align-items: center;
    gap: 22px;
    list-style: none;
    font-family: var(--mono);
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.06em;
  }

  a {
    border: 0;
  }

  ul a {
    padding: 4px 0;
    border-bottom: 2px solid transparent;
  }

  ul a:hover {
    background: transparent;
    color: var(--ink);
    border-bottom-color: var(--ink);
  }

  @media (max-width: 620px) {
    nav {
      flex-wrap: wrap;
      padding: 12px 16px;
    }

    ul {
      width: 100%;
      justify-content: space-between;
      gap: 10px;
      font-size: 11px;
    }
  }
</style>
