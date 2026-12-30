<script lang="ts">
  import { isFrench } from '../ui/strings';
  import { ISSUES_URL, KOFI_URL } from './links';

  const t = isFrench()
    ? { help: 'Aide', issue: 'Signaler un problème', kofi: 'Me soutenir sur Ko-fi' }
    : { help: 'Help', issue: 'Report an issue', kofi: 'Support me on Ko-fi' };
</script>

<main>
  <header>
    <img src="/icon/48.png" alt="" width="28" height="28" />
    <h1>ThreadMix</h1>
    <a class="help" href="/help.html" target="_blank" aria-label={t.help} title={t.help}>?</a>
  </header>
  <a class="button" href={ISSUES_URL} target="_blank" rel="noreferrer">🐞 {t.issue}</a>
  <a class="button" href={KOFI_URL} target="_blank" rel="noreferrer">☕ {t.kofi}</a>
</main>

<style>
  main {
    display: flex;
    flex-direction: column;
    gap: 10px;
    width: 280px;
    padding: 14px;
  }
  header {
    display: flex;
    align-items: center;
    gap: 10px;
  }
  h1 {
    flex: 1;
    margin: 0;
    font-size: 16px;
  }
  .help {
    display: grid;
    place-items: center;
    width: 28px;
    height: 28px;
    border-radius: 50%;
    background: #9147ff;
    color: #fff;
    font-weight: 700;
    text-decoration: none;
  }
</style>
