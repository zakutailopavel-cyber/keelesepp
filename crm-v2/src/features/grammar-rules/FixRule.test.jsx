import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import FixRule from './FixRule.jsx';

describe('FixRule', () => {
  it('learner: a button with the rule opens the rule card', () => {
    render(<FixRule ruleId="eitus-minevikus" />);
    const open = screen.getByRole('button', { name: /Reegel: Eitus minevikus/ });
    expect(screen.queryByAltText(/Skeem/)).toBeNull();
    fireEvent.click(open);
    expect(open).toHaveAttribute('aria-expanded', 'true');
    expect(screen.getAllByAltText(/Skeem/).length).toBeGreaterThan(0);
  });
  it('learner: nothing without a rule', () => {
    const { container } = render(<FixRule ruleId="" />);
    expect(container).toBeEmptyDOMElement();
  });
  it('teacher: picks another rule or none', () => {
    const onPick = vi.fn();
    render(<FixRule ruleId="tahan-hakkan" onPick={onPick} />);
    const select = screen.getByRole('combobox', { name: 'Reegel' });
    expect(select).toHaveValue('tahan-hakkan');
    fireEvent.change(select, { target: { value: '' } });
    expect(onPick).toHaveBeenCalledWith('');
  });
});
