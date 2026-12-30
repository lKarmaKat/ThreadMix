<script lang="ts">
  import { view } from './view.svelte';

  let { select }: { select: (id: string) => void } = $props();
</script>

{#if view.total > 0}
  <div class="bar">
    {#each view.dots as dot (dot.id)}
      <button
        type="button"
        class={["dot", { selected: view.open?.id === dot.id }]}
        style:--color={dot.color}
        aria-label={dot.label}
        title={dot.label}
        onclick={() => select(dot.id)}
      ></button>
    {/each}
    <span class="total">{view.total} conversation{view.total > 1 ? 's' : ''}</span>
  </div>
{/if}

<style>
  .bar {
    display: flex;
    align-items: center;
    gap: 2px;
    padding: 6px 12px;
    border-bottom: 1px solid var(--color-border-base, rgba(128, 128, 128, 0.3));
  }
  .dot {
    width: 18px;
    height: 18px;
    padding: 0;
    border: 0;
    background: none;
    cursor: pointer;
    display: grid;
    place-items: center;
  }
  .dot::before {
    content: '';
    width: 10px;
    height: 10px;
    border-radius: 50%;
    background: var(--color);
  }
  .dot:hover::before,
  .dot.selected::before {
    width: 14px;
    height: 14px;
  }
  .total {
    margin-left: 8px;
    color: var(--color-text-alt-2, gray);
  }
</style>
