<script lang="ts">
  import { tick } from 'svelte';
  import type { ChatMessage } from '../core/types';
  import { strings } from './strings';
  import { view } from './view.svelte';

  let { close }: { close: () => void } = $props();

  let scroller = $state<HTMLElement>();
  let pinned = true;
  let shownId: string | undefined;

  // Suivre les nouveaux messages tant que le lecteur reste en bas.
  $effect(() => {
    const open = view.open;
    if (!open) {
      shownId = undefined;
      return;
    }
    void open.messages.length;
    if (open.id !== shownId) pinned = true;
    shownId = open.id;
    if (pinned) void tick().then(() => scroller && (scroller.scrollTop = scroller.scrollHeight));
  });

  const onscroll = () => {
    pinned = !!scroller && scroller.scrollHeight - scroller.scrollTop - scroller.clientHeight < 30;
  };

  const time = (message: ChatMessage) =>
    new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

  const parentOf = (message: ChatMessage) => message.reply?.parentAuthor;

  // Twitch répète « @auteur » au début d'une réponse.
  const body = (message: ChatMessage) => {
    const prefix = `@${parentOf(message)} `;
    const text = message.text ?? '';
    return parentOf(message) && text.toLowerCase().startsWith(prefix.toLowerCase())
      ? text.slice(prefix.length)
      : text;
  };
</script>

{#if view.open}
  <section class="panel" style:--color={view.open.color}>
    <header>
      <button type="button" onclick={close}>{strings().back}</button>
      <span>{view.open.messages.length} messages</span>
    </header>
    <div class="messages" bind:this={scroller} {onscroll}>
      {#each view.open.messages as message (message.id)}
        <article class={{ dimmed: message.visibility === 'dimmed' }}>
          {#if parentOf(message)}
            <div class="context">{strings().replyingTo(parentOf(message)!)}</div>
          {:else if message.mention}
            <div class="context">{strings().mentionOf(message.mention.parentAuthor)}</div>
          {/if}
          {#if !message.unseen}<span class="time">{time(message)}</span>{/if}
          <strong style:color={message.authorColor}>{message.author}</strong>:
          {#if message.visibility === 'hidden'}
            <em>{strings().deleted}</em>
          {:else if message.text === null}
            <em>{strings().earlier}</em>
          {:else}
            {body(message)}
            {#if message.visibility === 'dimmed'}<em>{strings().deletedSuffix}</em>{/if}
          {/if}
        </article>
      {/each}
    </div>
  </section>
{/if}

<style>
  .panel {
    position: absolute;
    inset: 0;
    z-index: 10;
    display: flex;
    flex-direction: column;
    background: var(--color-background-base, #18181b);
    color: var(--color-text-base, #efeff1);
  }
  header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 6px 12px;
    border-bottom: 2px solid var(--color);
  }
  header button {
    border: 0;
    background: none;
    color: inherit;
    font: inherit;
    font-weight: 600;
    cursor: pointer;
  }
  .messages {
    flex: 1;
    overflow-y: auto;
    overflow-wrap: anywhere;
  }
  article {
    padding: 4px 12px;
    border-left: 4px solid var(--color);
  }
  .dimmed {
    opacity: 0.5;
  }
  .context,
  .time {
    color: var(--color-text-alt-2, gray);
  }
  .context {
    font-size: 0.9em;
  }
</style>
