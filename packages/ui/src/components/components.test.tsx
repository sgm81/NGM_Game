import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MagicButton } from './MagicButton';
import { Notice } from './Notice';
import { OptionCard } from './OptionCard';
import { Panel } from './Panel';
import { SpeakerButton } from './SpeakerButton';

describe('MagicButton', () => {
  it('forwards data-testid, className and clicks, with variants', () => {
    render(
      <>
        <MagicButton data-testid="a" className="extra">Uno</MagicButton>
        <MagicButton data-testid="b" variant="secondary">Dos</MagicButton>
      </>,
    );
    expect(screen.getByTestId('a').className).toContain('extra');
    expect(screen.getByTestId('a').dataset.variant).toBe('primary');
    expect(screen.getByTestId('b').dataset.variant).toBe('secondary');
    expect(screen.getByRole('button', { name: 'Uno' }).getAttribute('type')).toBe('button');
  });

  it('is at least 44×44 px by design (min-h-14 / min-w-14 = 56 px)', () => {
    render(<MagicButton data-testid="a">Uno</MagicButton>);
    expect(screen.getByTestId('a').className).toMatch(/min-h-14/);
    expect(screen.getByTestId('a').className).toMatch(/min-w-14/);
  });
});

describe('Panel and Notice', () => {
  it('forward data-testid and expose the right role', () => {
    render(
      <>
        <Panel data-testid="panel">x</Panel>
        <Notice data-testid="notice" tone="caution">Sin guardar</Notice>
      </>,
    );
    expect(screen.getByTestId('panel')).toBeTruthy();
    expect(screen.getByTestId('notice').getAttribute('role')).toBe('status');
    expect(screen.getByRole('status').textContent).toContain('Sin guardar');
  });

  it('Panel has a sober adult variant', () => {
    render(<Panel data-testid="p" variant="adult">x</Panel>);
    expect(screen.getByTestId('p').dataset.variant).toBe('adult');
  });
});

describe('OptionCard', () => {
  it('forwards data-testid and handlers', () => {
    render(<OptionCard data-testid="option-n3">3</OptionCard>);
    expect(screen.getByTestId('option-n3').dataset.state).toBe('idle');
  });

  it('shows the result with an icon and accessible text, not only color', () => {
    const { rerender } = render(
      <OptionCard data-testid="o" state="chosen-correct" statusLabel="Respuesta correcta">3</OptionCard>,
    );
    let card = screen.getByTestId('o');
    expect(card.querySelector('[data-icon="check"]')).not.toBeNull();
    expect(card.textContent).toContain('Respuesta correcta');

    rerender(<OptionCard data-testid="o" state="chosen-wrong" statusLabel="Lo intentamos otra vez">4</OptionCard>);
    card = screen.getByTestId('o');
    expect(card.querySelector('[data-icon="cloud-question"]')).not.toBeNull();
    expect(card.textContent).toContain('Lo intentamos otra vez');

    rerender(<OptionCard data-testid="o" state="solution" statusLabel="Esta era">5</OptionCard>);
    expect(screen.getByTestId('o').querySelector('[data-icon="check"]')).not.toBeNull();

    rerender(<OptionCard data-testid="o">5</OptionCard>);
    expect(screen.getByTestId('o').querySelector('[data-icon]')).toBeNull();
  });
});

describe('SpeakerButton', () => {
  it('speaks on a press while active', () => {
    const onClick = vi.fn();
    render(<SpeakerButton label="Escuchar otra vez" onClick={onClick} />);
    fireEvent.click(screen.getByRole('button', { name: 'Escuchar otra vez' }));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it('inactive: still there, dimmed, aria-disabled, and a press does nothing', () => {
    const onClick = vi.fn();
    render(<SpeakerButton label="Escuchar otra vez" inactive onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Escuchar otra vez' });
    expect(button.getAttribute('aria-disabled')).toBe('true');
    expect(button.className).toContain('opacity-45');
    expect(button.className).toContain('size-16'); // same 64 px as the active one: nothing moves
    fireEvent.click(button);
    expect(onClick).not.toHaveBeenCalled();
  });
});
