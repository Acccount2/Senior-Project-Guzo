import React from "react";
import { Routes, Route } from "react-router-dom";

// Destination pages
import Destinations from "../../user_side/Destinations/Destinations";
import DestinationDetail from "../../user_side/DestinationDetail/DestinationDetail";
import Categories from "../../user_side/Categories/Categories";
import CategoryDetail from "../../user_side/CategoryDetail/CategoryDetail";
import Locations from "../../user_side/Locations/Locations";
import LocationDetail from "../../user_side/LocationDetail/LocationDetail";


//tours pages
import Tours from "../../user_side/Tours/Tours";
import TourDetail from "../../user_side/TourDetail/TourDetail";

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
