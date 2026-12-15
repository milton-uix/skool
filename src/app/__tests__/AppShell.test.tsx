import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import AppShell from '../AppShell';

describe('AppShell', () => {
  it('renders children within the app shell container', () => {
    render(
      <AppShell>
        <div data-testid="child-element">Skool Shell Test</div>
      </AppShell>
    );

    const shell = screen.getByTestId('app-shell');
    const child = screen.getByTestId('child-element');

    expect(shell).toBeDefined();
    expect(child).toBeDefined();
    expect(child.textContent).toBe('Skool Shell Test');
  });
});
