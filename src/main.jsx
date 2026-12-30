import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import "./index.css";
import { BrowserRouter, Routes, Route } from "react-router";
import Layout from "./Layout.jsx";
import Homepage from "./cli/homepage/Homepage.jsx";
import About from "./cli/About.jsx";
import Transfers from "./cli/transfers/Transfers.jsx";
import Tours from "./cli/tours/Tours.jsx";
import Contact from "./cli/Contact.jsx";
import Experiences from "./cli/experiences/Experiences.jsx";
import "leaflet/dist/leaflet.css";
import TransferProduct from "./cli/transfers/TransferProduct.jsx";
import { Provider } from "react-redux";
import { store } from "./redux/store.js";
import TourProduct from "./cli/tours/TourProduct.jsx";
import ExperienceProduct from "./cli/experiences/ExperienceProduct.jsx";
import HashScroll from "./cli/common/HashScroll.jsx";
import DashboardLayout from "./DashboardLayout.jsx";
import DashboardHome from "./dashboard/DashboardHome.jsx";
import Reservations from "./dashboard/Reservations.jsx";
import Reviews from "./dashboard/Reviews.jsx";
import DashboardTours from "./dashboard/DashboardTours.jsx";
import DashboardTransfers from "./dashboard/DashboardTransfers.jsx";
import DashboardExperiences from "./dashboard/DashboardExperiences.jsx";
import ScrollToTop from "./cli/common/ScrollToTop.jsx";

createRoot(document.getElementById("root")).render(
  <Provider store={store}>
    <BrowserRouter>
      <HashScroll />
      <ScrollToTop />
      <Routes>
        <Route element={<Layout />}>
          <Route path="/" element={<Homepage />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/services/transfers/:id" element={<TransferProduct />} />
          <Route path="/services/tours/:id" element={<TourProduct />} />
          <Route
            path="/services/experiences/:id"
            element={<ExperienceProduct />}
          />

          <Route path="/services/transfers" element={<Transfers />} />
          <Route path="/services/tours" element={<Tours />} />
          <Route path="/services/experiences" element={<Experiences />} />
        </Route>
        <Route path="/dashboard" element={<DashboardLayout />}>
          <Route index element={<DashboardHome />} />
          <Route path="reservations" element={<Reservations />} />
          <Route path="reviews" element={<Reviews />} />
          <Route path="tours" element={<DashboardTours />} />
          <Route path="transfers" element={<DashboardTransfers />} />
          <Route path="experiences" element={<DashboardExperiences />} />
        </Route>
      </Routes>
    </BrowserRouter>
  </Provider>,
);
