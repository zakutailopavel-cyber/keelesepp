import { fireEvent, render, screen } from '@testing-library/react';
import { addMark, marksOf, resizeMark } from './marksModel.js';
import MarksLayer from './Marks.jsx';

globalThis.ResizeObserver = globalThis.ResizeObserver || class { observe() {} disconnect() {} };

describe('number marks on a picture', () => {
  it('count up by themselves and line up across the picture', () => {
    let block = { id: 'b1', type: 'image', data: {} };
    for (let i = 0; i < 3; i += 1) block = addMark(block, 'number').block;
    const nums = marksOf(block);
    expect(nums.map((m) => m.n)).toEqual([1, 2, 3]);
    expect(nums[1].x).toBeGreaterThan(nums[0].x);
    // after a deleted one the next is still after the biggest
    block = { ...block, marks: [nums[0], nums[2]] };
    expect(addMark(block, 'number').mark.n).toBe(4);
    expect(resizeMark({ ...nums[0], x: 10 }, 'size', 14, 0, 2.5).size).toBe(10);
  });

  it('shows the digit; − and + change it in edit mode', () => {
    const onChange = vi.fn();
    const block = { id: 'b1', type: 'image', marks: [{ id: 'n1', kind: 'number', x: 10, y: 10, size: 8, n: 2, color: 'navy' }] };
    render(<MarksLayer block={block} editable onChange={onChange} />);
    fireEvent.click(screen.getByLabelText('Number 2'));
    fireEvent.click(screen.getByLabelText('Suurem number'));
    expect(onChange.mock.calls.at(-1)[0].marks[0].n).toBe(3);
    fireEvent.click(screen.getByLabelText('Väiksem number'));
    expect(onChange.mock.calls.at(-1)[0].marks[0].n).toBe(1);
  });

  it('stays on the picture on the phone', () => {
    const block = { id: 'b1', type: 'image', marks: [{ id: 'n1', kind: 'number', x: 10, y: 10, n: 5 }] };
    const { container } = render(<MarksLayer block={block} flow />);
    expect(container.querySelector('.ws-mark.is-number').textContent).toBe('5');
  });
});
