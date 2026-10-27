import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import API from "./api/api";

// Pages
import Home from "./pages/Home";
import Help from "./pages/Help";
import Privacy from "./pages/Privacy";
import Terms from "./pages/Terms";
import DestinationModule from "./modules/DestinationModule";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import AuthSuccess from "./pages/AuthSuccess";
import ItineraryBuilder from "./pages/itineraryBuilder";
import PublicItineraryPage from './pages/PublicItineraryPage';

// Admin
import AdminRouter from "./admin/AdminRouter";

// Components
import Navbar from "./components/Navbar";
import About from "./components/About";
import Footer from "./components/Footer";
import { AuthProvider } from "./components/contexts/AuthContext";
import ProtectedRoute from "./components/layout/ProtectedRoute";
import AuthPage from "./components/auth/AuthPage";
import ProfilePage from "./components/profile/ProfilePage";
import ForgotPassword from "./components/auth/ForgotPassword";
import ItineraryForm from "./components/profile/ItineraryForm";
import ResetPassword from "./components/auth/ResetPassword";

//Bookings
import BookingPage from "./components/BookingPage";
import PaymentStatus from "./pages/PaymentStatus";

import CulturalHeritageDetail from './components/CulturalHeritageDetail';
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
