import { createElement } from 'react';

export const NOTE_COLOURS = [
  { hex: '#FFFFFF', name: 'Crisp White' },
  { hex: '#FFF0D9', name: 'Warm Peach' },
  { hex: '#FDE8EE', name: 'Soft Rose' },
  { hex: '#E4F3F1', name: 'Sage Mint' },
  { hex: '#FEF6D8', name: 'Buttercream' },
  { hex: '#F0EBFA', name: 'Lavender Mist' },
];

export const SAFE_MARKDOWN_COMPONENTS = {
  a: ({ node, ...props }) =>
    createElement('a', { ...props, target: '_blank', rel: 'noopener noreferrer' }),
};
