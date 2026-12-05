<script>
  import "../app.css";
  import Navbar from "$lib/Navbar.svelte";
  import Footer from "$lib/Footer.svelte";
</script>

<svelte:head>
  <meta name="theme-color" content="#ffffff" />
  <meta
    name="description"
    content="Lucas Birkert. Software, embedded systems and other things I built."
  />
</svelte:head>

<Navbar />
<slot />
<Footer />
