<script lang="ts">
  import { tick } from 'svelte';
  import type { GraphChain, GraphLayout } from '../core/graphLayout';
  import { strings } from './strings';
  import { view } from './view.svelte';

  let { select, close }: { select: (id: string) => void; close: () => void } = $props();

  const ROW = 14;
  const TOP = 10;
  const LABEL = 40;
  const LANE = 16;

  let width = $state(0);
  let scroller = $state<HTMLElement>();
  let pinned = true;

  // Conservé à la fermeture, le temps du repli.
  const layout = $derived<GraphLayout | null>(view.graph);
  // Resserrer les colonnes plutôt que de déborder.
  const lane = $derived(
    layout ? Math.min(LANE, Math.max(6, (width - LABEL - 16) / Math.max(1, layout.lanes - 1))) : LANE,
  );
  const x = (index: number) => LABEL + 6 + index * lane;
  const y = (row: number) => TOP + row * ROW;

  const path = (chain: GraphChain) => {
    const column = x(chain.lane);
    const last = y(chain.rows.at(-1)!);
    if (!chain.from) return `M${column} ${y(chain.rows[0]!)}V${last}`;
    const startX = x(chain.from.lane);
    const startY = y(chain.from.row);
    return `M${startX} ${startY}C${startX} ${startY + ROW * 0.7} ${column} ${startY + ROW * 0.3} ${column} ${startY + ROW}V${last}`;
  };

  // Sur 24 h : « 03:48 PM » déborderait sur les lignes du graphe.
  const time = (timestamp: number) =>
    new Date(timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });

  const onkeydown = (event: KeyboardEvent, id: string) => {
    if (event.key !== 'Enter' && event.key !== ' ') return;
    event.preventDefault();
    select(id);
  };

  const onscroll = () => {
    pinned = !!scroller && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 30;
  };

  // Rester sur le direct tant que le lecteur ne remonte pas.
  $effect(() => {
    void layout?.rows;
    if (pinned) void tick().then(() => scroller && (scroller.scrollTop = scroller.scrollHeight));
  });
</script>

{#if layout}
<div class="panel">
  <button type="button" class="close" aria-label={strings().closeGraph} title={strings().closeGraph} onclick={close}>✕</button>
  <div class="graph" bind:this={scroller} bind:clientWidth={width} {onscroll}>
    {#if layout.rows === 0}
      <p>{strings().noConversation}</p>
    {:else}
      <svg {width} height={y(layout.rows)}>
        {#each layout.times as mark (mark.row)}
          <text x="6" y={y(mark.row) + 4}>{time(mark.timestamp)}</text>
        {/each}
        {#each layout.conversations as conversation (conversation.id)}
          <g
            role="button"
            tabindex="0"
            aria-label={strings().openConversation}
            class={{ other: view.open && view.open.id !== conversation.id }}
            style:--color={conversation.color}
            data-conversation={conversation.id}
            onclick={() => select(conversation.id)}
            onkeydown={(event) => onkeydown(event, conversation.id)}
          >
            {#each conversation.chains as chain, index (index)}
              <path class="line" d={path(chain)} />
              <path class="hit" d={path(chain)} />
            {/each}
            {#each layout.nodes as node (node.id)}
              {#if node.conversationId === conversation.id}
                <circle class={{ faded: node.faded }} cx={x(node.lane)} cy={y(node.row)} r="4" />
              {/if}
            {/each}
          </g>
        {/each}
      </svg>
    {/if}
  </div>
</div>
{/if}

<style>
  .panel {
    display: flex;
    flex-direction: column;
    height: 100%;
    /* Largeur fixe : le volet se découvre au lieu de se comprimer. */
    width: var(--threadmix-graph-width, 100%);
    background: var(--color-background-base, #18181b);
    border-right: 1px solid var(--color-border-base, rgba(128, 128, 128, 0.3));
  }
  .close {
    flex: none;
    display: flex;
    justify-content: flex-end;
    align-items: center;
    padding: 6px 10px;
    border: 0;
    border-bottom: 1px solid var(--color-border-base, rgba(128, 128, 128, 0.3));
    background: none;
    color: var(--color-text-base, inherit);
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .close:hover {
    background: var(--color-background-button-text-hover, rgba(128, 128, 128, 0.2));
  }
  .graph {
    flex: 1;
    overflow: hidden auto;
    /* La colonne est trop étroite pour une barre de défilement : la molette suffit. */
    scrollbar-width: none;
  }
  p {
    padding: 8px 4px;
    font-size: 10px;
    text-align: center;
    color: var(--color-text-alt-2, gray);
  }
  svg {
    display: block;
  }
  text {
    fill: var(--color-text-alt-2, gray);
    font-size: 10px;
  }
  g {
    cursor: pointer;
    /* Le contour du navigateur encadrerait toute la conversation d'un carré blanc. */
    outline: none;
  }
  g:focus-visible .line {
    stroke-width: 4;
  }
  .line {
    fill: none;
    stroke: var(--color);
    stroke-width: 2;
  }
  .hit {
    fill: none;
    stroke: transparent;
    stroke-width: 10;
  }
  circle {
    fill: var(--color);
  }
  .faded {
    opacity: 0.4;
  }
  .other {
    opacity: 0.3;
  }
</style>
