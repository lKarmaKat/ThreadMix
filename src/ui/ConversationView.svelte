<script lang="ts">
  import { tick } from 'svelte';
  import type { ChatMessage } from '../core/types';
  import { forwardClick, showCopy } from './lineCopies';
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

  // Les messages sortent du chat du plus ancien au plus récent : une seule séparation suffit,
  // avant le premier auquel on peut répondre, ou à la fin s'il n'y en a aucun.
  const separator = $derived.by(() => {
    const messages = view.open?.messages ?? [];
    const first = messages.findIndex((message) => message.live);
    return first === -1 ? messages.length : first;
  });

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
      {#each view.open.messages as message, index (message.id)}
        {#if index === separator && index > 0}<div class="gone">{strings().gone}</div>{/if}
        <article class={{ dimmed: message.visibility === 'dimmed', copied: message.copy, past: !message.live }}>
          <!-- La ligne recopiée affiche déjà « En réponse à » : seule la mention est à ajouter. -->
          {#if message.mention}
            <div class="context">{strings().mentionOf(message.mention.parentAuthor)}</div>
          {:else if !message.copy && parentOf(message)}
            <div class="context">{strings().replyingTo(parentOf(message)!)}</div>
          {/if}
          {#if message.copy}
            <!-- svelte-ignore a11y_click_events_have_key_events, a11y_no_static_element_interactions -->
            <div
              {@attach (target) => showCopy(message.id, target)}
              onclick={(event) => forwardClick(message.id, event.currentTarget, event)}
            ></div>
          {:else}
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
          {/if}
        </article>
      {/each}
      {#if separator > 0 && separator === view.open.messages.length}
        <div class="gone">{strings().gone}</div>
      {/if}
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
  /* La ligne recopiée a déjà ses marges. */
  .copied {
    padding: 0;
  }
  .copied .context {
    padding: 0 20px;
  }
  .past {
    opacity: 0.7;
  }
  /* Sans ligne d'origine, les boutons de la copie ne feraient rien. */
  .past :global([class*='chat-line__reply-icon']),
  .past :global([class*='chat-line__icons']) {
    display: none !important;
  }
  .dimmed {
    opacity: 0.5;
  }
  .gone {
    padding: 4px 12px;
    border-bottom: 1px solid var(--color-border-base, #53535f);
    color: var(--color-text-alt-2, gray);
    font-size: 0.85em;
    text-align: center;
  }
  .context,
  .time {
    color: var(--color-text-alt-2, gray);
  }
  .context {
    font-size: 0.9em;
  }
</style>
