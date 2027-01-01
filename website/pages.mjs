/** Navigation, and the order of the previous and next links. A page is docs/<slug>.md unless it names a `file`. */
export const groups = [
  { title: null, pages: [
    { slug: '', title: 'Overview' },
    { slug: 'quickstart', title: 'Quickstart' },
    { slug: 'widgets', title: 'All widgets' },
    { slug: 'accessibility', title: 'Accessibility' },
  ] },
  { title: 'Widgets', pages: [
    { slug: 'countdown', title: 'Countdown' },
    { slug: 'calendar', title: 'Calendar' },
    { slug: 'mini-calendar', title: 'Mini calendar' },
    { slug: 'prayer-times', title: 'Prayer times' },
    { slug: 'popups', title: 'Popup buttons' },
    { slug: 'reminders', title: 'Reminders' },
  ] },
  { title: 'Customization', pages: [
    { slug: 'configuration', title: 'Configuration' },
    { slug: 'styling', title: 'Styling' },
    { slug: 'your-own-design', title: 'Your own design' },
    { slug: 'react', title: 'React and shadcn/ui' },
  ] },
  { title: 'Times and dates', pages: [
    { slug: 'announced-dates', title: 'Announced dates' },
    { slug: 'location', title: 'Location' },
    { slug: 'accuracy', title: 'Accuracy' },
  ] },
  { title: 'Community', pages: [
    { slug: 'contributing', title: 'Contributing', file: 'CONTRIBUTING.md' },
  ] },
];
export const pages = groups.flatMap((group) => group.pages);
