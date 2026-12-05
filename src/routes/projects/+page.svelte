<script lang="ts">
  import ProjectGallery from "$lib/ProjectGallery.svelte";
</script>

<svelte:head>
  <title>Projects / Lucas Birkert</title>
</svelte:head>

<main>
  <ProjectGallery level={1} />
</main>

<style>
  main {
    width: min(1100px, 92%);
    margin: 0 auto;
    padding: clamp(40px, 7vw, 80px) 0 90px;
  }
</style>
