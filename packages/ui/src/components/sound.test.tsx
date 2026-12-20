import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { SoundToggle } from './SoundToggle';
import { SpeakerButton } from './SpeakerButton';

describe('SpeakerButton', () => {
  it('has an accessible name and is at least 64×64 px by design (size-16 = 4rem)', () => {
    const onClick = vi.fn();
    render(<SpeakerButton label="Escuchar otra vez" data-testid="speaker" onClick={onClick} />);
    const button = screen.getByRole('button', { name: 'Escuchar otra vez' });
    expect(button.className).toMatch(/min-h-16/);
    expect(button.className).toMatch(/min-w-16/);
    expect(button.className).toMatch(/size-16/);
    expect(button.querySelector('[data-icon="speaker"]')).not.toBeNull();
    fireEvent.click(button);
    expect(onClick).toHaveBeenCalledTimes(1);
  });
});

describe('SoundToggle', () => {
  const labels = { on: 'Sonido: sí', off: 'Sonido: no' };

  it('tells its state with text, icon shape and aria-pressed, not only color', () => {
    const { rerender } = render(<SoundToggle enabled labels={labels} onChange={() => {}} data-testid="t" />);
    let toggle = screen.getByTestId('t');
    expect(toggle.getAttribute('aria-pressed')).toBe('true');
    expect(toggle.textContent).toBe('Sonido: sí');
    expect(toggle.querySelector('[data-icon="speaker"]')).not.toBeNull();

    rerender(<SoundToggle enabled={false} labels={labels} onChange={() => {}} data-testid="t" />);
    toggle = screen.getByTestId('t');
    expect(toggle.getAttribute('aria-pressed')).toBe('false');
    expect(toggle.textContent).toBe('Sonido: no');
    expect(toggle.querySelector('[data-icon="speaker-off"]')).not.toBeNull();
  });

  it('asks for the opposite state when pressed and is at least 44×44 px by design', () => {
    const onChange = vi.fn();
    render(<SoundToggle enabled labels={labels} onChange={onChange} data-testid="t" />);
    fireEvent.click(screen.getByTestId('t'));
    expect(onChange).toHaveBeenCalledWith(false);
    expect(screen.getByTestId('t').className).toMatch(/min-h-14/);
    expect(screen.getByTestId('t').className).toMatch(/min-w-14/);
  });
});
