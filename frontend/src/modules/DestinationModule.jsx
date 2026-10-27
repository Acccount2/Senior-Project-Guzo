import React from "react";
import { Routes, Route } from "react-router-dom";

// Destination pages
import Destinations from "../pages/Destinations/Destinations";
import DestinationDetail from "../pages/Destinations/DestinationDetail";
import Categories from "../pages/Destinations/Categories";
import CategoryDetail from "../pages/Destinations/CategoryDetail";
import Locations from "../pages/Destinations/Locations";
import LocationDetail from "../pages/Destinations/LocationDetail";


//tours pages
import Tours from "../pages/Destinations/Tours";
import TourDetail from "../pages/Destinations/TourDetail";

function DestinationModule() {
  return (
    <Routes>
    
  {/* Destinations */}
      <Route path="" element={<Destinations />} />
      <Route path=":id" element={<DestinationDetail />} />

      {/* Categories */}
      <Route path="/categories" element={<Categories />} />
      <Route path="/categories/:id" element={<CategoryDetail />} />

      {/* Locations */}
      <Route path="locations" element={<Locations />} />
      <Route path="locations/:id" element={<LocationDetail />} />
        {/* Tours */}
        <Route path="/tours" element={<Tours />} />
        <Route path="/tours/:id" element={<TourDetail />} />
    </Routes>
  );
}

export default DestinationModule;
