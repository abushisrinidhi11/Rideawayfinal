import { Routes, Route, useLocation } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import { AuthProvider } from './context/AuthContext';
import { ThemeProvider } from './context/ThemeContext';
import { CompareProvider } from './context/CompareContext';
import Navbar from './components/Navbar';
import Footer from './components/Footer';
import ProtectedRoute from './components/ProtectedRoute';
import ScrollProgress from './components/ScrollProgress';
// Lazy-loaded page components for code splitting
const Home = lazy(() => import('./pages/Home'));
const About = lazy(() => import('./pages/About'));
const Login = lazy(() => import('./pages/Login'));
const Register = lazy(() => import('./pages/Register'));
const OTPLogin = lazy(() => import('./pages/OTPLogin'));
const ForgotPassword = lazy(() => import('./pages/ForgotPassword'));
const Cars = lazy(() => import('./pages/Cars'));
const CarDetail = lazy(() => import('./pages/CarDetail'));
const MyBookings = lazy(() => import('./pages/MyBookings'));
const BookingDetails = lazy(() => import('./pages/BookingDetails'));
const PaymentSimulation = lazy(() => import('./pages/PaymentSimulation'));
const Profile = lazy(() => import('./pages/Profile'));
const Contact = lazy(() => import('./pages/Contact'));
const RenterDashboard = lazy(() => import('./pages/RenterDashboard'));
const OwnerDashboard = lazy(() => import('./pages/OwnerDashboard'));
const MyVehicles = lazy(() => import('./pages/MyVehicles'));
const AddVehicleWizard = lazy(() => import('./pages/AddVehicleWizard'));
const EditVehicle = lazy(() => import('./pages/EditVehicle'));
const OwnerBookings = lazy(() => import('./pages/OwnerBookings'));
const Wishlist = lazy(() => import('./pages/Wishlist'));
const Notifications = lazy(() => import('./pages/Notifications'));
const Messages = lazy(() => import('./pages/Messages'));
const Chat = lazy(() => import('./pages/Chat'));
const PaymentHistory = lazy(() => import('./pages/PaymentHistory'));
const OwnerVerification = lazy(() => import('./pages/OwnerVerification'));
const OwnerAnalytics = lazy(() => import('./pages/OwnerAnalytics'));
const OwnerLocationOpportunities = lazy(() => import('./pages/OwnerLocationOpportunities'));
const RenterDashboardAnalytics = lazy(() => import('./pages/RenterDashboardAnalytics'));
const OwnerDashboardAnalytics = lazy(() => import('./pages/OwnerDashboardAnalytics'));
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
const AdminLocationAnalytics = lazy(() => import('./pages/AdminLocationAnalytics'));
const AdminTrustSafety = lazy(() => import('./pages/AdminTrustSafety'));
const TripHistory = lazy(() => import('./pages/TripHistory'));
const OwnerEarnings = lazy(() => import('./pages/OwnerEarnings'));
const VehicleCompare = lazy(() => import('./pages/VehicleCompare'));
const SupportTickets = lazy(() => import('./pages/SupportTickets'));
const TicketDetail = lazy(() => import('./pages/TicketDetail'));
const AdminTickets = lazy(() => import('./pages/AdminTickets'));
import AIFloatingButton from './components/AIFloatingButton';
import CompareTray from './components/CompareTray';
import PageLoader from './components/PageLoader';

function AppRoutes() {
  const location = useLocation();
  return (
    <main className="flex-grow pt-20">
      <Suspense fallback={<PageLoader />}>
        <Routes location={location} key={location.pathname}>
            <Route path="/" element={<Home />} />
            <Route path="/about" element={<About />} />
            <Route path="/login" element={<Login />} />
            <Route path="/otp-login" element={<OTPLogin />} />
            <Route path="/register" element={<Register />} />
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/cars" element={<Cars />} />
            <Route path="/cars/:id" element={<CarDetail />} />
            <Route path="/my-bookings" element={
              <ProtectedRoute>
                <MyBookings />
              </ProtectedRoute>
            } />
            <Route path="/bookings/:id" element={
              <ProtectedRoute>
                <BookingDetails />
              </ProtectedRoute>
            } />
            <Route path="/payment/:bookingId" element={
              <ProtectedRoute>
                <PaymentSimulation />
              </ProtectedRoute>
            } />
            <Route path="/profile" element={
              <ProtectedRoute>
                <Profile />
              </ProtectedRoute>
            } />
            <Route path="/dashboard" element={
              <ProtectedRoute roles={['renter']}>
                <RenterDashboard />
              </ProtectedRoute>
            } />
            <Route path="/renter/analytics" element={
              <ProtectedRoute roles={['renter']}>
                <RenterDashboardAnalytics />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/renter/trips" element={
              <ProtectedRoute roles={['renter']}>
                <TripHistory />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/renter/support" element={
              <ProtectedRoute roles={['renter']}>
                <SupportTickets />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/renter/support/:ticketId" element={
              <ProtectedRoute roles={['renter']}>
                <TicketDetail />
              </ProtectedRoute>
            } />
            <Route path="/owner" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <OwnerDashboard />
              </ProtectedRoute>
            } />
            <Route path="/owner/dashboard-analytics" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <OwnerDashboardAnalytics />
              </ProtectedRoute>
            } />
            <Route path="/owner/vehicles" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <MyVehicles />
              </ProtectedRoute>
            } />
            <Route path="/owner/add-vehicle" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <AddVehicleWizard />
              </ProtectedRoute>
            } />
            <Route path="/owner/edit-vehicle/:id" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <EditVehicle />
              </ProtectedRoute>
            } />
            <Route path="/owner/bookings" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <OwnerBookings />
              </ProtectedRoute>
            } />
            <Route path="/owner/analytics" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <OwnerAnalytics />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/owner/analytics" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <OwnerEarnings />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/owner/support" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <SupportTickets />
              </ProtectedRoute>
            } />
            <Route path="/dashboard/owner/support/:ticketId" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <TicketDetail />
              </ProtectedRoute>
            } />
            <Route path="/owner/location-opportunities" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <OwnerLocationOpportunities />
              </ProtectedRoute>
            } />
            <Route path="/admin/location-analytics" element={
              <ProtectedRoute roles={['admin']}>
                <AdminLocationAnalytics />
              </ProtectedRoute>
            } />
            <Route path="/admin/trust-safety" element={
              <ProtectedRoute roles={['admin']}>
                <AdminTrustSafety />
              </ProtectedRoute>
            } />
            <Route path="/wishlist" element={
              <ProtectedRoute>
                <Wishlist />
              </ProtectedRoute>
            } />
            <Route path="/notifications" element={
              <ProtectedRoute>
                <Notifications />
              </ProtectedRoute>
            } />
            <Route path="/messages" element={
              <ProtectedRoute>
                <Messages />
              </ProtectedRoute>
            } />
            <Route path="/chat/:chatId" element={
              <ProtectedRoute>
                <Chat />
              </ProtectedRoute>
            } />
            <Route path="/payments" element={
              <ProtectedRoute>
                <PaymentHistory />
              </ProtectedRoute>
            } />
            <Route path="/owner/verification" element={
              <ProtectedRoute roles={['owner', 'admin']}>
                <OwnerVerification />
              </ProtectedRoute>
            } />
            <Route path="/contact" element={<Contact />} />
            <Route path="/admin" element={
              <ProtectedRoute roles={['admin']}>
                <AdminDashboard />
              </ProtectedRoute>
            } />
            <Route path="/admin/tickets" element={
              <ProtectedRoute roles={['admin']}>
                <AdminTickets />
              </ProtectedRoute>
            } />
            <Route path="/compare" element={<VehicleCompare />} />
        </Routes>
      </Suspense>
    </main>
  );
}

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <CompareProvider>
          <div className="min-h-screen flex flex-col bg-[#F8FAFC] dark:bg-[#0B1120]">
            <ScrollProgress />
            <Navbar />
            <AppRoutes />
            <Footer />
            <CompareTray />
            <AIFloatingButton />
          </div>
        </CompareProvider>
      </AuthProvider>
    </ThemeProvider>
  );
}

export default App;
