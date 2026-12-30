import { expect, it } from 'vitest';
import { channelFromPath } from '../../src/twitch/channel';

it('trouve la chaîne dans les différentes adresses', () => {
  expect(channelFromPath('/Summit1g')).toBe('summit1g');
  expect(channelFromPath('/popout/summit1g/chat')).toBe('summit1g');
  expect(channelFromPath('/moderator/summit1g')).toBe('summit1g');
});
