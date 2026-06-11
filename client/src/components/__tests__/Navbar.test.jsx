import { render, screen } from '@testing-library/react';
import { MemoryRouter } from 'react-router-dom';
import { AuthProvider } from '../../context/AuthContext';
import Navbar from '../Navbar';

const Wrapper = ({ children }) => (
  <MemoryRouter>
    <AuthProvider>{children}</AuthProvider>
  </MemoryRouter>
);

describe('Navbar', () => {
  it('renders brand name', () => {
    render(<Navbar />, { wrapper: Wrapper });
    expect(screen.getByText('RideAway')).toBeInTheDocument();
  });

  it('shows login/register for unauthenticated users', () => {
    render(<Navbar />, { wrapper: Wrapper });
    expect(screen.getByText('Login')).toBeInTheDocument();
    expect(screen.getByText('Register')).toBeInTheDocument();
  });
});
