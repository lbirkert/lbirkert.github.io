<footer>
  <span>&copy; 2026 Lucas Birkert</span>
  <ul>
    <li><a href="/blog/">Blog</a></li>
    <li><a href="/contact">Contact</a></li>
    <li><a href="/imprint">Imprint</a></li>
    <li><a href="https://github.com/lbirkert">GitHub</a></li>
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
    padding: 20px 24px;
    font-family: var(--mono);
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
    letter-spacing: 0.04em;
  }

  ul {
    display: flex;
    gap: 18px;
    list-style: none;
  }

  a {
    border: 0;
    border-bottom: 2px solid transparent;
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
  }
</style>
