import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../api";

function Cart() {
  const [cart, setCart] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCheckout, setShowCheckout] = useState(false);
  const [placingOrder, setPlacingOrder] = useState(false);
  const [updatingItemId, setUpdatingItemId] = useState(null);

  const [form, setForm] = useState({
    customerName: "",
    email: "",
    phone: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    paymentMethod: "Cash on Delivery",
  });

  // Get saved user details
  useEffect(() => {
    try {
      const user = JSON.parse(localStorage.getItem("user") || "{}");

      setForm((prev) => ({
        ...prev,
        customerName: user.name || "",
        email: user.email || "",
      }));
    } catch (error) {
      console.error("User details error:", error);
    }
  }, []);

  // Get Cart
  const getCart = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get("/users/cart", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCart(response.data.cart || []);
    } catch (error) {
      console.error("Cart error:", error);
    } finally {
      setLoading(false);
    }
  };

  // Update Cart Quantity
  const updateQuantity = async (item, newQuantity) => {
    if (newQuantity < 1) return;

    const token = localStorage.getItem("token");
    const plantId = item.plant?._id;
    const stock = Number(item.plant?.stock ?? 0);

    if (!plantId) return;

    if (newQuantity > stock) {
      alert(`Only ${stock} plants available in stock`);
      return;
    }

    setUpdatingItemId(plantId);

    try {
      await api.put(
        `/users/cart/${plantId}`,
        { quantity: newQuantity },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        },
      );

      await getCart();

      window.dispatchEvent(new Event("cartUpdate"));
    } catch (error) {
      alert(error.response?.data?.message || "Unable to update quantity");
    } finally {
      setUpdatingItemId(null);
    }
  };

  // Remove Item From Cart
  const removeFromCart = async (plantId) => {
    const token = localStorage.getItem("token");

    try {
      await api.delete(`/users/cart/${plantId}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      await getCart();

      window.dispatchEvent(new Event("cartUpdate"));
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to remove plant from cart",
      );
    }
  };

  // Cart Update Listener
  useEffect(() => {
    getCart();

    const handleCartUpdate = () => {
      getCart();
    };

    window.addEventListener("cartUpdate", handleCartUpdate);

    return () => {
      window.removeEventListener("cartUpdate", handleCartUpdate);
    };
  }, []);

  // Total Amount
  const total = cart.reduce(
    (sum, item) => sum + (item.plant?.price || 0) * item.quantity,
    0,
  );

  // Handle Input Changes
  const handleChange = (e) => {
    const { name, value } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  // Place Order
  const handleCheckout = async (e) => {
    e.preventDefault();

    const token = localStorage.getItem("token");

    if (!token) {
      alert("Please login first");
      return;
    }

    setPlacingOrder(true);

    try {
      const response = await api.post("/orders", form, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      alert(response.data.message || "Order placed successfully!");

      setCart([]);
      setShowCheckout(false);

      window.dispatchEvent(new Event("cartUpdate"));

      setForm((prev) => ({
        ...prev,
        phone: "",
        address: "",
        city: "",
        state: "",
        pincode: "",
      }));
    } catch (error) {
      alert(error.response?.data?.message || "Unable to place order");
    } finally {
      setPlacingOrder(false);
    }
  };

  // Login Check
  if (!localStorage.getItem("token")) {
    return (
      <div className="min-h-screen bg-green-50 p-10 text-center">
        <h1 className="text-4xl font-bold text-green-800">🛒 My Cart</h1>

        <p className="mt-4 text-gray-600">Please login to see your cart.</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 px-5 py-10">
      <h1 className="text-center text-4xl font-bold text-green-900">
        🌱 PlantNest Checkout
      </h1>

      {loading ? (
        <p className="mt-10 text-center">Loading cart...</p>
      ) :  cart.length === 0 ? (
  <div className="mx-auto mt-16 max-w-xl rounded-3xl bg-white px-6 py-12 text-center shadow-lg">

    {/* EMPTY CART ICON */}
    <div className="mx-auto flex h-28 w-28 items-center justify-center rounded-full bg-green-100">
      <span className="text-6xl">🛒</span>
    </div>

    {/* HEADING */}
    <h2 className="mt-6 text-3xl font-bold text-green-900">
      Your Cart is Empty!
    </h2>

    {/* DESCRIPTION */}
    <p className="mx-auto mt-3 max-w-sm text-gray-500">
      Looks like you haven't added any plants to your cart yet.
      Explore our beautiful collection and bring nature home!
    </p>

    {/* CONTINUE SHOPPING */}
    <Link
      to="/plants"
      className="mt-8 inline-block rounded-xl bg-green-700 px-8 py-3 font-semibold text-white shadow-md transition hover:bg-green-800 hover:shadow-lg"
    >
      Continue Shopping →
    </Link>

    <p className="mt-5 text-sm text-green-700">
      🌿 Let's make your space greener!
    </p>

  </div>
): (
        <div className="mx-auto mt-10 max-w-5xl">
          {/* CART ITEMS */}

          <div className="space-y-5">
            {cart.map((item) => (
              <div
                key={item.plant?._id}
                className="flex flex-col gap-5 rounded-2xl bg-white p-5 shadow-md sm:flex-row sm:items-center"
              >
                <img
                  src={
                    item.plant?.image ||
                    "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=800&q=80"
                  }
                  alt={item.plant?.name || "Plant"}
                  className="h-32 w-full rounded-xl object-cover sm:w-32"
                />

                <div className="flex-1">
                  <h2 className="text-xl font-bold text-green-800">
                    {item.plant?.name || "Unavailable Plant"}
                  </h2>

                  {/* QUANTITY CONTROLS */}
                  <div className="mt-4 flex items-center gap-3">
                    <span className="font-medium text-gray-600">Quantity:</span>

                    <button
                      onClick={() => removeFromCart(item.plant?._id)}
                      className="mt-3 rounded-lg bg-red-50 px-4 py-2 text-sm font-semibold text-red-600 hover:bg-red-100 transition"
                    >
                      Remove
                    </button>

                    <button
                      onClick={() => updateQuantity(item, item.quantity - 1)}
                      disabled={
                        item.quantity <= 1 || updatingItemId === item.plant?._id
                      }
                      className="h-9 w-9 rounded-lg border border-green-600 text-xl font-bold text-green-700 hover:bg-green-100 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      −
                    </button>

                    <span className="min-w-6 text-center font-bold">
                      {item.quantity}
                    </span>

                    <button
                      onClick={() => updateQuantity(item, item.quantity + 1)}
                      disabled={
                        item.quantity >= Number(item.plant?.stock ?? 0) ||
                        updatingItemId === item.plant?._id
                      }
                      className="h-9 w-9 rounded-lg border border-green-600
    text-xl font-bold text-green-700
    hover:bg-green-100 disabled:cursor-not-allowed
    disabled:opacity-40"
                    >
                      +
                    </button>
                  </div>

                  <p className="mt-2 text-sm text-gray-500">
                    Available Stock: {item.plant?.stock ?? 0}
                  </p>

                  <p className="mt-2 font-semibold text-green-700">
                    ₹{(item.plant?.price || 0) * item.quantity}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* ORDER SUMMARY */}

          <div className="mt-8 rounded-2xl bg-white p-6 shadow-md">
            <h2 className="text-2xl font-bold text-green-900">Order Summary</h2>

            <div className="mt-5 flex justify-between">
              <span className="text-gray-600">Total Amount</span>

              <span className="text-2xl font-bold text-green-700">
                ₹{total}
              </span>
            </div>

            <button
              onClick={() => setShowCheckout(true)}
              className="mt-6 w-full rounded-lg bg-green-700 py-3 font-semibold text-white hover:bg-green-800"
            >
              Proceed to Checkout →
            </button>
          </div>

          {/* CHECKOUT FORM */}

          {showCheckout && (
            <div className="mt-8 rounded-2xl bg-white p-6 shadow-lg sm:p-8">
              <div className="mb-6 flex items-center justify-between">
                <h2 className="text-2xl font-bold text-green-900">
                  Delivery Details
                </h2>

                <button
                  onClick={() => setShowCheckout(false)}
                  className="font-semibold text-red-500"
                >
                  Close ✕
                </button>
              </div>

              <form onSubmit={handleCheckout} className="space-y-5">
                {/* CUSTOMER NAME */}

                <div>
                  <label className="mb-2 block font-semibold">
                    Full Name *
                  </label>

                  <input
                    type="text"
                    name="customerName"
                    value={form.customerName}
                    onChange={handleChange}
                    placeholder="Enter your full name"
                    required
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-green-600"
                  />
                </div>

                {/* EMAIL */}

                <div>
                  <label className="mb-2 block font-semibold">
                    Email Address *
                  </label>

                  <input
                    type="email"
                    name="email"
                    value={form.email}
                    onChange={handleChange}
                    placeholder="Enter your email"
                    required
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-green-600"
                  />
                </div>

                {/* PHONE */}

                <div>
                  <label className="mb-2 block font-semibold">
                    Phone Number *
                  </label>

                  <input
                    type="tel"
                    name="phone"
                    value={form.phone}
                    onChange={handleChange}
                    placeholder="10 digit mobile number"
                    pattern="[0-9]{10}"
                    maxLength={10}
                    required
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-green-600"
                  />
                </div>

                {/* ADDRESS */}

                <div>
                  <label className="mb-2 block font-semibold">
                    House / Street Address *
                  </label>

                  <textarea
                    name="address"
                    value={form.address}
                    onChange={handleChange}
                    placeholder="Enter complete delivery address"
                    required
                    rows="3"
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-green-600"
                  />
                </div>

                {/* CITY AND STATE */}

                <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
                  <div>
                    <label className="mb-2 block font-semibold">City *</label>

                    <input
                      type="text"
                      name="city"
                      value={form.city}
                      onChange={handleChange}
                      placeholder="Enter city"
                      required
                      className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-green-600"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block font-semibold">State *</label>

                    <input
                      type="text"
                      name="state"
                      value={form.state}
                      onChange={handleChange}
                      placeholder="Enter state"
                      required
                      className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-green-600"
                    />
                  </div>
                </div>

                {/* PINCODE */}

                <div>
                  <label className="mb-2 block font-semibold">PIN Code *</label>

                  <input
                    type="text"
                    name="pincode"
                    value={form.pincode}
                    onChange={handleChange}
                    placeholder="6 digit PIN code"
                    pattern="[0-9]{6}"
                    maxLength={6}
                    required
                    className="w-full rounded-lg border border-gray-300 p-3 outline-none focus:border-green-600"
                  />
                </div>

                {/* PAYMENT METHOD */}

                <div>
                  <label className="mb-3 block font-semibold">
                    Payment Method *
                  </label>

                  <div className="space-y-3">
                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 hover:border-green-600">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Cash on Delivery"
                        checked={form.paymentMethod === "Cash on Delivery"}
                        onChange={handleChange}
                      />

                      <span className="font-medium">💵 Cash on Delivery</span>
                    </label>

                    <label className="flex cursor-pointer items-center gap-3 rounded-lg border p-4 hover:border-green-600">
                      <input
                        type="radio"
                        name="paymentMethod"
                        value="Demo Online Payment"
                        checked={form.paymentMethod === "Demo Online Payment"}
                        onChange={handleChange}
                      />

                      <span className="font-medium">
                        💳 Demo Online Payment
                      </span>
                    </label>
                  </div>

                  <p className="mt-2 text-sm text-gray-500">
                    Online payment is currently in demo mode.
                  </p>
                </div>

                {/* FINAL TOTAL */}

                <div className="rounded-lg bg-green-50 p-5">
                  <div className="flex justify-between">
                    <span className="font-semibold">Total Payable</span>

                    <span className="text-xl font-bold text-green-800">
                      ₹{total}
                    </span>
                  </div>
                </div>

                {/* PLACE ORDER */}

                <button
                  type="submit"
                  disabled={placingOrder}
                  className="w-full rounded-lg bg-green-700 py-4 font-bold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {placingOrder
                    ? "Placing Order..."
                    : `Place Order • ₹${total}`}
                </button>
              </form>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default Cart;
