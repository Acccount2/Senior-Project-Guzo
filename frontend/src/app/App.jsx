import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import API from "../shared/api/api";

// Pages
import Home from "../features/landing/pages/Home";
import Help from "../features/landing/pages/Help";
import Privacy from "../features/landing/pages/Privacy";
import Terms from "../features/landing/pages/Terms";
import DestinationModule from "../features/catalog/CatalogRoutes";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import AuthSuccess from "../features/users/auth/AuthSuccess";
import ItineraryBuilder from "../features/trip/pages/ItineraryBuilder";
import PublicItineraryPage from '../features/trip/pages/PublicItineraryPage';

// Admin
import AdminRouter from "../admin/AdminRouter";

// Components
import Navbar from "./layout/Navbar";
import About from "../features/landing/pages/About";
import Footer from "./layout/Footer";
import { AuthProvider } from "../features/users/context/AuthContext";
import ProtectedRoute from "../features/users/ProtectedRoute";
import AuthPage from "../features/users/auth/AuthPage";
import ProfilePage from "../features/users/profile/ProfilePage";
import ForgotPassword from "../features/users/auth/ForgotPassword";
import ItineraryForm from "../features/trip/components/ItineraryForm";
import ResetPassword from "../features/users/auth/ResetPassword";

//Bookings
import BookingPage from "../features/bookings/pages/BookingPage";
import PaymentStatus from "../features/payments/pages/PaymentStatus";

import CulturalHeritageDetail from '../features/heritage/components/CulturalHeritageDetail';
// import CulturalHighlights from './components/CulturalHighlights';

function App() {
  const [message, setMessage] = useState("Loading...");

  useEffect(() => {
    // Test API connection
    API.get("/")
      .then(res => setMessage(res.data.message))
      .catch(err => {
        console.log("Backend connection error:", err);
        setMessage("Backend not connected - but app is working!");
      });
  }, []);

  return (
    <Router>
      <AuthProvider>
        <Routes>
          <Route path="/admin/*" element={<AdminRouter />} />
             <Route path="/booking/:departureId" element={<BookingPage />} />
                <Route path="/payment-status" element={<PaymentStatus />} />
          <Route path="/*" element={
            <>
              <Navbar />
              <Routes>
                <Route path="/" element={<Home />} />
                <Route path="/auth" element={<AuthPage />} />
                <Route path="/about" element={<About />} />
                <Route path="/help" element={<Help />} />
                <Route path="/privacy" element={<Privacy />} />
                <Route path="/terms" element={<Terms />} />
                <Route path="/profile/itinerary-form" element={<ProtectedRoute fallback={<AuthPage />}> <ItineraryForm /></ProtectedRoute>}/>
                <Route path="/profile" element={<ProtectedRoute fallback={<AuthPage />}> <ProfilePage /></ProtectedRoute>}/>
                <Route path="/itinerary-builder" element={<ProtectedRoute fallback={<AuthPage />}> <ItineraryBuilder /></ProtectedRoute>}/>
                <Route path="/itinerary-builder/:id" element={<ProtectedRoute fallback={<AuthPage />}> <ItineraryBuilder /></ProtectedRoute>}/>
                <Route path="/share/itinerary/:shareId" element={<PublicItineraryPage />} 
        />

                <Route path="/auth/success" element={<AuthSuccess />} />
                <Route path="/forgot-password" element={<ForgotPassword />} />
                <Route path="/reset-password/:token" element={<ResetPassword />} />

                <Route path="/destinations/*" element={<DestinationModule />} />
                <Route path="/cultural-heritage/:id" element={<CulturalHeritageDetail />} />
        {/* <Route path="/" element={<CulturalHighlights />} /> */}
              </Routes>
              <Footer />
            </>
          } />
        </Routes>
      </AuthProvider>
    </Router>
  );
  
}

export default App;
