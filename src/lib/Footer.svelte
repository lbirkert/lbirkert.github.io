<footer>
  <span>© 2026 Lucas Birkert</span>
  <ul>
    <li><a href="/projects">projects</a></li>
    <li><a href="/blog/">blog</a></li>
    <li><a href="/contact">contact</a></li>
    <li><a href="/imprint">imprint</a></li>
    <li><a href="https://github.com/lbirkert">github</a></li>
  </ul>
</footer>

<style>
  footer {
    margin-top: auto;
    border-top: var(--line) solid var(--ink);
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;
    padding: 14px 20px;
    font-size: 12px;
  }

  ul {
    display: flex;
    gap: 16px;
    list-style: none;
  }

  a {
    border: 0;
    border-bottom: 1px solid transparent;
  }

  a:hover {
    background: transparent;
    color: var(--ink);
    border-bottom-color: var(--ink);
  }

  @media (max-width: 520px) {
    footer {
      flex-direction: column;
      align-items: flex-start;
    }

    ul {
      flex-wrap: wrap;
      gap: 10px;
    }
  }
</style>
