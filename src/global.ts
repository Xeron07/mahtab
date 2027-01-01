import { defineElements, mountReminders } from './ui';

export * from './index';
export * from './ui';

// The script-tag build works with no JavaScript from the page author.
defineElements();
mountReminders();
