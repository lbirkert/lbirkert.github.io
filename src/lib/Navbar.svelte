<nav>
  <a class="prompt" href="/" aria-label="Home">lucas@portfolio<span>:~$</span></a>

  <ul>
    <li><a href="/#work">work</a></li>
    <li><a href="/projects">projects</a></li>
    <li><a href="/blog/">blog</a></li>
    <li><a href="/contact">contact</a></li>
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
    gap: 16px;
    padding: 10px 20px;
    font-size: 13px;
  }

  .prompt {
    font-weight: 700;
    border: 0;
    white-space: nowrap;
  }

  .prompt span {
    font-weight: 400;
  }

  ul {
    display: flex;
    gap: 16px;
    list-style: none;
    text-transform: lowercase;
  }

  a {
    border: 0;
  }

  ul a {
    border-bottom: 1px solid transparent;
  }

  ul a:hover {
    background: transparent;
    color: var(--ink);
    border-bottom-color: var(--ink);
  }

  @media (max-width: 560px) {
    nav {
      flex-wrap: wrap;
      padding: 10px 14px;
    }

    ul {
      width: 100%;
      justify-content: space-between;
    }
  }
</style>
