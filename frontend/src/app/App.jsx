import React, { useEffect, useState } from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import API from "../shared/api/api";

// Pages
import Home from "../user_side/Home/Home";
import Help from "../user_side/Help/Help";
import Privacy from "../user_side/Privacy/Privacy";
import Terms from "../user_side/Terms/Terms";
import DestinationModule from "./routes/CatalogRoutes";
import "slick-carousel/slick/slick.css";
import "slick-carousel/slick/slick-theme.css";
import AuthSuccess from "../user_side/AuthSuccess/AuthSuccess";
import ItineraryBuilder from "../user_side/ItineraryBuilder/ItineraryBuilder";
import PublicItineraryPage from '../user_side/PublicItineraryPage/PublicItineraryPage';

// Admin
import AdminRouter from "../admin_side/AdminRouter";
import ProviderRouter from "../provider_side/ProviderRouter";

// Components
import Navbar from "./layout/Navbar";
import About from "../user_side/About/About";
import Footer from "./layout/Footer";
import { AuthProvider } from "../shared/context/AuthContext";
import ProtectedRoute from "./ProtectedRoute";
import AuthPage from "../user_side/AuthPage/AuthPage";
import ProfilePage from "../user_side/ProfilePage/ProfilePage";
import ForgotPassword from "../user_side/ForgotPassword/ForgotPassword";
import ItineraryForm from "../user_side/ItineraryBuilder/components/ItineraryForm";
import ResetPassword from "../user_side/ResetPassword/ResetPassword";

//Bookings
import BookingPage from "../user_side/BookingPage/BookingPage";
import PaymentStatus from "../user_side/PaymentStatus/PaymentStatus";

import CulturalHeritageDetail from '../user_side/CulturalHeritageDetail/CulturalHeritageDetail';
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
          <Route path="/provider/*" element={<ProviderRouter />} />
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
