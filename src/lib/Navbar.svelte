<script lang="ts">
  import { onDestroy } from "svelte";
  import { browser } from "$app/environment";

  let open = false;

  function setOpen(value: boolean) {
    open = value;
    if (browser) document.body.style.overflow = open ? "hidden" : "";
  }

  onDestroy(() => {
    if (browser) document.body.style.overflow = "";
  });
</script>

<nav>
  <a class="brand" href="/" aria-label="Home" on:click={() => (setOpen(false))}>
    <img src="/brand/logo/svg/logo_mark.svg" alt="" />
    <span class="name">Lucas Birkert</span>
  </a>

  <button
    class="burger"
    class:open
    type="button"
    aria-label="Toggle navigation"
    aria-expanded={open}
    on:click={() => (setOpen(!open))}
  >
    <svg viewBox="0 0 28 28" aria-hidden="true">
      <path d="M4 9 H24" />
      <path d="M4 14 H24" />
      <path d="M4 19 H24" />
    </svg>
  </button>

  <ul class:open>
    <li><a href="/#about" on:click={() => (setOpen(false))}>about</a></li>
    <li><a href="/#projects" on:click={() => (setOpen(false))}>projects</a></li>
    <li><a href="/#contact" on:click={() => (setOpen(false))}>contact</a></li>
    <li><a href="/blog/" on:click={() => (setOpen(false))}>blog</a></li>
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
    height: 44px;
    padding: 0 20px;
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

  .brand:hover {
    background: transparent;
    color: var(--nav-fg, var(--ink));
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

  .burger {
    display: none;
    position: relative;
    z-index: 100;
    width: 32px;
    height: 32px;
    padding: 2px;
    border: 0;
    background: transparent;
    color: var(--nav-fg, var(--ink));
    cursor: pointer;
  }

  .burger svg {
    display: block;
    width: 100%;
    height: 100%;
  }

  .burger path {
    fill: none;
    stroke: currentColor;
    stroke-width: 2;
    transition: transform 0.25s ease, opacity 0.2s ease;
    transform-origin: 14px 14px;
  }

  .burger.open path {
    transform-origin: 15.8px 14px;
  }

  .burger.open path:first-child {
    transform: translateY(5px) rotate(45deg);
  }

  .burger.open path:nth-child(2) {
    opacity: 0;
  }

  .burger.open path:last-child {
    transform: translateY(-5px) rotate(-45deg);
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
      height: auto;
      padding: 10px 14px;
    }

    .burger {
      display: block;
    }

    ul {
      display: none;
    }

    ul.open {
      position: fixed;
      inset: 0;
      z-index: 99;
      display: flex;
      flex-direction: column;
      justify-content: center;
      align-items: center;
      gap: 24px;
      width: 100vw;
      height: 100vh;
      padding: 0;
      background: var(--nav-bg, var(--paper));
      color: var(--nav-fg, var(--ink));
    }

    ul.open a {
      font-size: 34px;
      font-weight: 700;
    }
  }
</style>
