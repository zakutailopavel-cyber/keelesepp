import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PetCondition from './PetCondition.jsx';

describe('PetCondition', () => {
  it('shows „Seisund 4/5”, the hint forward and today\'s three marks', () => {
    render(<PetCondition name="Siil" condition={{ level: 4, daysToShine: 1, todayActive: true }} done={{ harjuta: true, homework: false, words: true }} />);
    expect(screen.getByText('Seisund 4/5 · Rõõmus')).toBeInTheDocument();
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '4');
    expect(screen.getByText(/Veel 1 õppepäev — ja ta on särav/)).toBeInTheDocument();
    expect(screen.getAllByText('täna tehtud')).toHaveLength(2);
    expect(screen.getByText('täna veel tegemata')).toBeInTheDocument();
  });

  it('greets a step up and a step down without reproach; staff see no hint', () => {
    const { rerender } = render(<PetCondition name="Siil" condition={{ level: 5, daysToShine: 0 }} change="up" />);
    expect(screen.getByRole('status')).toHaveTextContent('Siil kasvas!');
    rerender(<PetCondition name="Siil" condition={{ level: 2, daysToShine: 2 }} change="down" readOnly />);
    expect(screen.getByRole('status')).toHaveTextContent('Siil igatseb sind. Õpi 5 minutit — ja ta ärkab.');
    expect(screen.queryByText(/Veel 2/)).not.toBeInTheDocument();
  });
});
