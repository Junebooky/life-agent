export const tabs = [
  { key: 'home', label: '홈', symbol: '⌂', sf: { default: 'house', selected: 'house.fill' } },
  { key: 'agent', label: 'Agent', symbol: '✧', sf: { default: 'sparkles', selected: 'sparkles' } },
  { key: 'playbook', label: 'Playbook', symbol: '▤', sf: { default: 'book', selected: 'book.fill' } },
  { key: 'my', label: 'My', symbol: '○', sf: { default: 'person.crop.circle', selected: 'person.crop.circle.fill' } },
] as const;
