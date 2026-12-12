import { describe, it, expect, beforeEach } from 'vitest';
import { render, screen, fireEvent, act } from '@testing-library/react';
import App from './App.jsx';

// jsdom has no Web Audio, so the engine stays silent; the interface still has to react.
describe('App', () => {
  beforeEach(() => window.localStorage.clear());

  it('renders 24 keys and the four panels', () => {
    render(<App />);
    expect(document.querySelectorAll('.key')).toHaveLength(24);
    for (const title of ['Tuning bench', 'The Bard’s Trial', 'Scribe’s roll', 'Treadle metronome']) {
      expect(screen.getByRole('heading', { name: title })).toBeInTheDocument();
    }
  });

  it('presses a key from the computer keyboard and counts the strike', () => {
    render(<App />);
    const key = document.querySelector('[data-note="C4"]');
    fireEvent.keyDown(window, { code: 'KeyZ' });
    expect(key).toHaveClass('active');
    expect(screen.getByTestId('strikes')).toHaveTextContent('1');
    fireEvent.keyUp(window, { code: 'KeyZ' });
    expect(key).not.toHaveClass('active');
  });

  it('shows the Pythagorean deviation on the tuning gauge', () => {
    render(<App />);
    fireEvent.change(screen.getByLabelText('Temperament'), { target: { value: 'pythagorean' } });
    fireEvent.keyDown(window, { code: 'KeyZ' }); // C4 sits 5.9 cents low when A4 is fixed
    expect(screen.getByText(/-5\.9 cents/)).toBeInTheDocument();
  });

  it('keeps playing after a voice is chosen from the list', () => {
    render(<App />);
    const select = screen.getByLabelText('Voice');
    select.focus();
    fireEvent.change(select, { target: { value: 'psaltery' } });
    expect(select).not.toHaveFocus();
    const checkbox = screen.getByLabelText(/Drone strings/);
    checkbox.focus();
    fireEvent.keyDown(checkbox, { code: 'KeyB' });
    expect(document.querySelector('[data-note="G4"]')).toHaveClass('active');
    fireEvent.keyUp(checkbox, { code: 'KeyB' });
  });

  it('remembers settings after a reload', () => {
    const { unmount } = render(<App />);
    fireEvent.change(screen.getByLabelText('Voice'), { target: { value: 'gurdy' } });
    unmount();
    render(<App />);
    expect(screen.getByLabelText('Voice')).toHaveValue('gurdy');
  });

  it('records a tune on the scribe’s roll', () => {
    render(<App />);
    fireEvent.click(screen.getByRole('button', { name: /Record/ }));
    act(() => {
      fireEvent.keyDown(window, { code: 'KeyZ' });
      fireEvent.keyUp(window, { code: 'KeyZ' });
      fireEvent.keyDown(window, { code: 'KeyX' });
      fireEvent.keyUp(window, { code: 'KeyX' });
    });
    fireEvent.click(screen.getByRole('button', { name: /Stop/ }));
    expect(screen.getByText(/Saved tune: 2 notes/)).toBeInTheDocument();
  });
});
