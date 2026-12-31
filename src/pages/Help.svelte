<script lang="ts">
  import { COLORS } from '../core/conversations';
  import { isFrench } from '../ui/strings';
  import { HELP, type Figure, type Topic } from './helpText';
  import { ISSUES_URL, KOFI_URL } from './links';

  // Suit le navigateur à l'ouverture ; le choix n'est pas conservé.
  let language = $state<keyof typeof HELP>(isFrench() ? 'fr' : 'en');
  const t = $derived(HELP[language]);

  $effect(() => {
    document.documentElement.lang = language;
  });
</script>

{#snippet figure(kind: Figure)}
  <figure>
    {#if kind === 'strips'}
      <div class="mock">
        {#each t.chat as line (line.text)}
          <div class="line" style:border-color={line.color === undefined ? 'transparent' : COLORS[line.color]}>
            <strong>{line.author}</strong>: {line.text}
          </div>
        {/each}
      </div>
    {:else if kind === 'counter'}
      <div class="mock bar">
        {#each COLORS.slice(0, 3) as color (color)}<span class="dot" style:background={color}></span>{/each}
        <span class="total">{t.counter}</span>
        <span class="toggle">{t.graph}</span>
      </div>
    {:else if kind === 'graph'}
      <svg class="mock" width="130" height="118" role="img" aria-label={t.captions.graph}>
        <text x="8" y="18">21:04</text>
        <text x="8" y="74">21:05</text>
        <g style:--color={COLORS[0]}>
          <path d="M56 14V98M56 42C56 52 88 46 88 56" />
          {#each [[56, 14], [56, 42], [56, 98], [88, 56]] as [cx, cy] (cy)}<circle {cx} {cy} r="4" />{/each}
        </g>
        <g style:--color={COLORS[1]}>
          <path d="M72 28V84" />
          {#each [28, 70, 84] as cy (cy)}<circle cx="72" {cy} r="4" />{/each}
        </g>
      </svg>
    {:else}
      <div class="swatches">
        {#each COLORS as color (color)}<span style:background={color}></span>{/each}
      </div>
    {/if}
    <figcaption>{t.captions[kind]}</figcaption>
  </figure>
{/snippet}

{#snippet body(topic: Topic)}
  {#if topic.figure}{@render figure(topic.figure)}{/if}
  {#each topic.paragraphs ?? [] as paragraph (paragraph)}<p>{paragraph}</p>{/each}
  {#if topic.items}
    <ul>
      {#each topic.items as item (item)}<li>{item}</li>{/each}
    </ul>
  {/if}
  {#if topic.steps}
    <ol>
      {#each topic.steps as step (step)}<li>{step}</li>{/each}
    </ol>
  {/if}
{/snippet}

<div class="page">
  <aside>
    <select bind:value={language} aria-label={t.language}>
      <option value="en">English</option>
      <option value="fr">Français</option>
    </select>
    <nav aria-label={t.contents}>
      <p class="contents">{t.contents}</p>
      {#each t.sections as section (section.id)}
        <a href="#{section.id}">{section.title}</a>
        {#each section.topics ?? [] as topic (topic.id)}
          <a class="sub" href="#{topic.id}">{topic.title}</a>
        {/each}
      {/each}
    </nav>
  </aside>

  <main>
    <h1><img src="/icon/48.png" alt="" width="36" height="36" /> {t.title}</h1>
    <p>{t.intro}</p>
    {#each t.sections as section (section.id)}
      <section id={section.id}>
        <h2>{section.title}</h2>
        {@render body(section)}
        {#each section.topics ?? [] as topic (topic.id)}
          <h3 id={topic.id}>{topic.title}</h3>
          {@render body(topic)}
        {/each}
      </section>
    {/each}
    <div class="actions">
      <a class="button" href={ISSUES_URL} target="_blank" rel="noreferrer">🐞 {t.issues}</a>
      <a class="button" href={KOFI_URL} target="_blank" rel="noreferrer">☕ {t.kofi}</a>
    </div>
    <p class="notice">{t.notice}</p>
  </main>
</div>

<style>
  .page {
    display: flex;
    align-items: flex-start;
  }
  aside {
    position: sticky;
    top: 0;
    box-sizing: border-box;
    flex: none;
    width: 270px;
    height: 100vh;
    overflow-y: auto;
    padding: 20px 12px;
    background: #0e0e10;
    border-right: 1px solid #35353b;
  }
  select {
    width: 100%;
    padding: 6px 8px;
    border: 1px solid #53535f;
    border-radius: 6px;
    background: #2b2b30;
    color: inherit;
    font: inherit;
  }
  .contents {
    margin: 16px 0 6px;
    color: #a970ff;
    font-size: 12px;
    font-weight: 700;
    text-transform: uppercase;
  }
  nav a {
    display: block;
    padding: 3px 6px;
    border-radius: 4px;
    color: inherit;
    font-size: 13px;
    text-decoration: none;
  }
  nav a:hover {
    background: #2b2b30;
  }
  nav .sub {
    padding-left: 20px;
    color: #adadb8;
  }
  main {
    box-sizing: border-box;
    min-width: 0;
    max-width: 760px;
    padding: 24px 36px 60px;
  }
  h1 {
    display: flex;
    align-items: center;
    gap: 12px;
    color: #bf94ff;
    font-size: 26px;
  }
  h2 {
    margin-top: 36px;
    padding-bottom: 6px;
    border-bottom: 1px solid #35353b;
    color: #bf94ff;
    font-size: 20px;
  }
  h3 {
    margin: 22px 0 6px;
    font-size: 15px;
  }
  figure {
    margin: 16px 0;
  }
  figcaption {
    margin-top: 6px;
    color: #adadb8;
    font-size: 12px;
  }
  .mock {
    display: block;
    width: fit-content;
    border: 1px solid #35353b;
    border-radius: 8px;
    background: #0e0e10;
  }
  div.mock {
    padding: 8px 0;
  }
  .line {
    padding: 2px 14px;
    border-left: 4px solid;
  }
  .bar {
    display: flex;
    align-items: center;
    gap: 7px;
  }
  div.bar {
    padding: 8px 14px;
  }
  .dot {
    width: 10px;
    height: 10px;
    border-radius: 50%;
  }
  .total {
    color: #adadb8;
  }
  .toggle {
    margin-left: 40px;
    padding: 2px 10px;
    border: 1px solid #53535f;
    border-radius: 4px;
  }
  text {
    fill: #adadb8;
    font-size: 10px;
  }
  path {
    fill: none;
    stroke: var(--color);
    stroke-width: 2;
  }
  circle {
    fill: var(--color);
  }
  .swatches {
    display: flex;
    flex-wrap: wrap;
    gap: 8px;
  }
  .swatches span {
    width: 22px;
    height: 22px;
    border-radius: 50%;
  }
  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 10px;
    margin-top: 24px;
  }
  .notice {
    color: #adadb8;
    font-size: 12px;
  }
  @media (max-width: 700px) {
    .page {
      display: block;
    }
    aside {
      position: static;
      width: auto;
      height: auto;
    }
  }
</style>
