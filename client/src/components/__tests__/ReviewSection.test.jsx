import { render, screen } from '@testing-library/react';
import ReviewSection from '../ReviewSection';

jest.mock('../../api/axios', () => ({
  get: jest.fn(() => Promise.resolve({ data: { reviews: [], averageRating: 0 } })),
}));

describe('ReviewSection', () => {
  it('renders loading state initially', () => {
    render(<ReviewSection carId="123" />);
    expect(screen.getByText(/loading reviews/i)).toBeInTheDocument();
  });
});
