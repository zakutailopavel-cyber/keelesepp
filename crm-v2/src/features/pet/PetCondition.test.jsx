import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import PetCondition from './PetCondition.jsx';

describe('PetCondition', () => {
  it('shows „Seisund 8/9”, the hint forward and today\'s three marks', () => {
    render(<PetCondition name="Siil" condition={{ level: 8, daysToShine: 1, todayActive: true }} done={{ harjuta: true, homework: false, words: true }} />);
    expect(screen.getByText('Seisund 8/9 · Rõõmus')).toBeInTheDocument();
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuenow', '8');
    expect(screen.getByRole('meter')).toHaveAttribute('aria-valuemax', '9');
    expect(screen.getByText(/Veel 1 õppepäev — ja ta on särav/)).toBeInTheDocument();
    expect(screen.getAllByText('täna tehtud')).toHaveLength(2);
    expect(screen.getByText('täna veel tegemata')).toBeInTheDocument();
  });

  it('greets a step up and a step down without reproach; staff see no hint', () => {
    const { rerender } = render(<PetCondition name="Siil" condition={{ level: 9, daysToShine: 0 }} change="up" />);
    expect(screen.getByRole('status')).toHaveTextContent('Siil kasvas!');
    rerender(<PetCondition name="Siil" condition={{ level: 6, daysToShine: 3 }} change="down" readOnly />);
    expect(screen.getByRole('status')).toHaveTextContent('Siil igatseb sind. Õpi 5 minutit — ja ta ärkab.');
    expect(screen.queryByText(/Veel 3/)).not.toBeInTheDocument();
  });

  it('a low state shows one way to help and a gentle note on the way down', () => {
    render(<PetCondition name="Siil" condition={{ level: 2, daysToShine: 7, todayActive: false }} change="down" />);
    expect(screen.getByText('Seisund 2/9 · Näljane')).toBeInTheDocument();
    expect(screen.getByText('Ta on näljane — toida teda 3 sõnaga.')).toBeInTheDocument();
    expect(screen.getByRole('status')).toHaveTextContent('Siil vajab sinu abi.');
  });
});
