<script lang="ts">
  import { strings } from './strings';
  import { view } from './view.svelte';

  let { select, toggleGraph }: { select: (id: string) => void; toggleGraph: () => void } = $props();
</script>

{#if view.total > 0 || view.graphOpen || view.graph?.rows}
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
    <button type="button" class="toggle" aria-pressed={view.graphOpen} onclick={toggleGraph}>{strings().graph}</button>
  </div>
{/if}

<style>
  .bar {
    display: flex;
    align-items: center;
    padding: 6px 12px;
    border-bottom: 1px solid var(--color-border-base, rgba(128, 128, 128, 0.3));
  }
  .dot {
    width: 15px;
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
  .toggle {
    margin-left: auto;
    padding: 2px 10px;
    border: 1px solid var(--color-border-base, rgba(128, 128, 128, 0.5));
    border-radius: 4px;
    background: none;
    color: inherit;
    font: inherit;
    cursor: pointer;
  }
  .toggle[aria-pressed='true'] {
    background: var(--color-background-interable-selected, rgba(128, 128, 128, 0.25));
  }
  .total {
    margin: 0 8px;
    white-space: nowrap;
    color: var(--color-text-alt-2, gray);
  }
</style>
