export const tabs = [
  { key: 'home', label: '홈', symbol: '⌂', sf: { default: 'house', selected: 'house.fill' } },
  { key: 'agent', label: '질문', symbol: '✧', sf: { default: 'sparkles', selected: 'sparkles' } },
  { key: 'playbook', label: '기록', symbol: '▤', sf: { default: 'book', selected: 'book.fill' } },
  { key: 'my', label: '내 정보', symbol: '○', sf: { default: 'person.crop.circle', selected: 'person.crop.circle.fill' } },
] as const;
