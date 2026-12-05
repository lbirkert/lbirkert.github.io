<nav>
  <a class="brand" href="/" aria-label="Home">
    <img src="/brand/logo/svg/logo_mark.svg" alt="" />
    <span class="name">Lucas Birkert</span>
  </a>

  <ul>
    <li><a href="/#about">about</a></li>
    <li><a href="/#projects">projects</a></li>
    <li><a href="/#contact">contact</a></li>
    <li><a href="/blog/">blog</a></li>
  </ul>
</nav>

<style>
  nav {
    position: sticky;
    top: 0;
    z-index: 100;
    background: var(--nav-bg, var(--paper));
    color: var(--nav-fg, var(--ink));
    transition: background-color 0.3s ease, color 0.3s ease;
    display: flex;
    align-items: center;
    justify-content: space-between;
    gap: 16px;
    padding: 10px 20px;
    font-size: 13px;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 10px;
    border: 0;
    font-weight: 700;
    color: var(--nav-fg, var(--ink));
  }

  .brand .name {
    border-bottom: 1px solid transparent;
    padding-bottom: 2px;
  }

  .brand:hover {
    background: transparent;
    color: var(--nav-fg, var(--ink));
  }

  .brand:hover .name {
    border-bottom-color: var(--nav-fg, var(--ink));
  }

  .brand img {
    width: 24px;
    height: 24px;
    max-width: 24px;
    max-height: 24px;
    flex: 0 0 24px;
    object-fit: contain;
    display: block;
    filter: var(--logo-filter, none);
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
    color: var(--nav-fg, var(--ink));
    border-bottom-color: var(--nav-fg, var(--ink));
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
