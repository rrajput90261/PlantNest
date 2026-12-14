import { BrowserRouter, Routes, Route } from "react-router-dom";
import Navbar from "./components/Navbar/navbar";
import AdminProtectedRoute from "./components/AdminProtectedRoute/adminProtectedRoute";
import Home from "./pages/home";
import Plants from "./pages/plants";
import Wishlist from "./pages/wishlist";
import Cart from "./pages/cart";
import Orders from "./pages/orders";
import Login from "./pages/login";
import Register from "./pages/register";
import PlantDetails from "./pages/plantDetails";
import AdminLogin from "./pages/adminLogin";
import AdminDashboard from "./pages/adminDashboard";
import AddPlant from "./pages/addPlant";
import EditPlant from "./pages/editPlant";

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />

        {/* User Routes */}
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/plants" element={<Plants />} />
        <Route path="/plants/:id" element={<PlantDetails />} />
        <Route path="/wishlist" element={<Wishlist />} />
        <Route path="/cart" element={<Cart />} />
        <Route path="/orders" element={<Orders />} />

        {/* Admin Route */}
        <Route path="/admin/login" element={<AdminLogin />} />

        <Route element={<AdminProtectedRoute />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} /> 

          <Route path="/admin/plants/add" element={<AddPlant />} />
          <Route path="/admin/plants/edit/:id" element={<EditPlant />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
