import { fireEvent, render } from '@testing-library/react';
import { scenelabel } from './blocks/picture.jsx';

const ctx = (patch) => ({ interactive: false, get: () => '', set: () => {}, state: () => '', patch });

describe('„Märgi pildile”: numbers dragged with the mouse', () => {
  it('moves a number to where it is dropped and saves it in %', () => {
    const patch = vi.fn();
    const data = { ...scenelabel.create(), img: null };
    const { container } = render(<scenelabel.View data={data} ctx={ctx(patch)} id="b1" />);
    const pin = container.querySelector('.ws-pin');
    pin.parentElement.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 100 });
    fireEvent.pointerDown(pin, { button: 0, clientX: 60, clientY: 30 });
    fireEvent.pointerMove(globalThis, { clientX: 100, clientY: 50 });
    fireEvent.pointerUp(globalThis);
    expect(patch).toHaveBeenCalledTimes(1);
    expect(patch.mock.calls[0][0].pins[0]).toMatchObject({ x: 50, y: 50, answer: 'pööning' });
    expect(patch.mock.calls[0][0].pins[1]).toEqual(data.pins[1]);
  });

  it('cannot be dragged on the student sheet', () => {
    const { container } = render(<scenelabel.View data={scenelabel.create()} ctx={ctx(null)} id="b1" />);
    expect(container.querySelector('.ws-pin.is-draggable')).toBeNull();
  });
});
