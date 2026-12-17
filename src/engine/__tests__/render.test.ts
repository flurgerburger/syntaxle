import React from 'react';
import { renderToString } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import App from '../../App';

describe('App SSR Render', () => {
  it('renders without throwing', () => {
    const html = renderToString(React.createElement(App));
    expect(html).toContain('Syntaxle');
  });
});
