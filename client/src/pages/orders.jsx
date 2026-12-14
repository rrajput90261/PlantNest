
import { useEffect, useState } from "react";
import api from "../api";

function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  const getOrders = async () => {
    const token = localStorage.getItem("token");

    if (!token) {
      setLoading(false);
      return;
    }

    try {
      const response = await api.get("/orders", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setOrders(response.data.orders || []);
    } catch (error) {
      console.error("Orders error:", error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    getOrders();
  }, []);

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleString("en-IN", {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const steps = [
    "Pending",
    "Confirmed",
    "Shipped",
    "Delivered",
  ];

  const getStatusIndex = (status) => {
    return steps.indexOf(status);
  };

  if (!localStorage.getItem("token")) {
    return (
      <div className="min-h-screen bg-green-50 p-10 text-center">
        <h1 className="text-4xl font-bold text-green-800">
          📦 My Orders
        </h1>
        <p className="mt-4 text-gray-600">
          Please login to see your orders.
        </p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-green-50 px-5 py-12">
      <div className="mx-auto max-w-5xl">

        {/* HEADER */}

        <div className="text-center">
          <p className="font-semibold uppercase tracking-widest text-green-600">
            PlantNest
          </p>

          <h1 className="mt-2 text-4xl font-bold text-green-900">
            My Orders 📦
          </h1>

          <p className="mt-3 text-gray-600">
            Track and manage your plant purchases.
          </p>
        </div>

        {/* LOADING */}

        {loading ? (
          <p className="mt-10 text-center text-gray-600">
            Loading orders...
          </p>
        ) : orders.length === 0 ? (
          <div className="mt-12 rounded-2xl bg-white p-10 text-center shadow-md">
            <div className="text-6xl">🌱</div>

            <h2 className="mt-4 text-2xl font-bold text-green-800">
              No orders yet
            </h2>

            <p className="mt-2 text-gray-500">
              Your PlantNest orders will appear here.
            </p>
          </div>
        ) : (

          <div className="mt-10 space-y-7">

            {orders.map((order) => {

              const currentStep = getStatusIndex(order.status);

              const isCancelled = order.status === "Cancelled";

              return (
                <div
                  key={order._id}
                  className="overflow-hidden rounded-2xl bg-white shadow-md"
                >

                  {/* ORDER HEADER */}

                  <div className="flex flex-col justify-between gap-4 border-b p-6 sm:flex-row sm:items-center">

                    <div>
                      <p className="text-sm text-gray-500">
                        Order ID
                      </p>

                      <h2 className="font-bold text-green-800">
                        #{order._id.slice(-8).toUpperCase()}
                      </h2>

                      <p className="mt-2 text-sm text-gray-500">
                        Ordered: {formatDate(order.createdAt)}
                      </p>
                    </div>

                    <div>
                      <span className={`rounded-full px-4 py-2 text-sm font-bold ${
                        isCancelled
                          ? "bg-red-100 text-red-700"
                          : order.status === "Delivered"
                          ? "bg-green-100 text-green-700"
                          : "bg-yellow-100 text-yellow-700"
                      }`}>
                        {order.status}
                      </span>
                    </div>

                  </div>

                  {/* ORDER TRACKING */}

                  <div className="border-b p-6">

                    <h3 className="mb-6 text-lg font-bold text-green-900">
                      Order Tracking
                    </h3>

                    {isCancelled ? (
                      <p className="rounded-lg bg-red-50 p-4 font-semibold text-red-700">
                        This order has been cancelled.
                      </p>
                    ) : (
                      <div className="grid grid-cols-4 gap-2">

                        {steps.map((step, index) => (
                          <div
                            key={step}
                            className="text-center"
                          >
                            <div className={`mx-auto flex h-9 w-9 items-center justify-center rounded-full text-sm font-bold ${
                              index <= currentStep
                                ? "bg-green-700 text-white"
                                : "bg-gray-200 text-gray-500"
                            }`}>
                              {index <= currentStep ? "✓" : index + 1}
                            </div>

                            <p className={`mt-2 text-xs font-semibold sm:text-sm ${
                              index <= currentStep
                                ? "text-green-800"
                                : "text-gray-400"
                            }`}>
                              {step}
                            </p>
                          </div>
                        ))}

                      </div>
                    )}

                  </div>

                  {/* PRODUCTS */}

                  <div className="space-y-4 border-b p-6">

                    <h3 className="text-lg font-bold text-green-900">
                      Ordered Products
                    </h3>

                    {order.items.map((item, index) => (
                      <div
                        key={item._id || index}
                        className="flex flex-col gap-4 sm:flex-row sm:items-center"
                      >

                        <img
                          src={
                            item.plant?.image ||
                            "https://images.unsplash.com/photo-1501004318641-b39e6451bec6?auto=format&fit=crop&w=300&q=80"
                          }
                          alt={item.plant?.name || "Plant"}
                          className="h-20 w-20 rounded-xl object-cover"
                        />

                        <div className="flex-1">
                          <h4 className="font-bold text-green-800">
                            {item.plant?.name || "Plant unavailable"}
                          </h4>

                          <p className="mt-1 text-sm text-gray-500">
                            Quantity: {item.quantity}
                          </p>

                          <p className="text-sm text-gray-500">
                            Unit Price: ₹{item.price}
                          </p>
                        </div>

                        <p className="font-bold text-green-700">
                          ₹{item.price * item.quantity}
                        </p>

                      </div>
                    ))}

                  </div>

                  {/* CUSTOMER DETAILS */}

                  <div className="grid gap-6 border-b p-6 sm:grid-cols-2">

                    <div>
                      <h3 className="mb-3 font-bold text-green-900">
                        Customer Details
                      </h3>

                      <p className="text-sm text-gray-600">
                        Name: {order.customerName || "Not available"}
                      </p>

                      <p className="mt-2 text-sm text-gray-600">
                        Email: {order.email || "Not available"}
                      </p>

                      <p className="mt-2 text-sm text-gray-600">
                        Phone: {order.phone || "Not available"}
                      </p>
                    </div>

                    <div>
                      <h3 className="mb-3 font-bold text-green-900">
                        Delivery Address
                      </h3>

                      <p className="text-sm text-gray-600">
                        {order.address}
                      </p>

                      <p className="mt-2 text-sm text-gray-600">
                        {order.city}, {order.state}
                      </p>

                      <p className="mt-2 text-sm text-gray-600">
                        PIN: {order.pincode || "Not available"}
                      </p>
                    </div>

                  </div>

                  {/* PAYMENT DETAILS */}

                  <div className="border-b p-6">

                    <h3 className="mb-4 font-bold text-green-900">
                      Payment Information
                    </h3>

                    <div className="grid gap-4 sm:grid-cols-2">

                      <div>
                        <p className="text-sm text-gray-500">
                          Payment Method
                        </p>

                        <p className="mt-1 font-semibold">
                          {order.paymentMethod || "Cash on Delivery"}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">
                          Payment Status
                        </p>

                        <p className={`mt-1 font-semibold ${
                          order.paymentStatus === "Paid"
                            ? "text-green-700"
                            : order.paymentStatus === "Failed"
                            ? "text-red-600"
                            : "text-yellow-700"
                        }`}>
                          {order.paymentStatus || "Pending"}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">
                          Payment Time
                        </p>

                        <p className="mt-1 text-sm font-medium">
                          {order.paymentTime
                            ? formatDate(order.paymentTime)
                            : "Payment not completed"}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">
                          Transaction ID
                        </p>

                        <p className="mt-1 break-all text-sm font-medium">
                          {order.transactionId || "Not available"}
                        </p>
                      </div>

                    </div>

                  </div>

                  {/* TOTAL */}

                  <div className="flex items-center justify-between bg-green-50 p-6">

                    <span className="text-lg font-bold text-gray-700">
                      Total Amount
                    </span>

                    <span className="text-2xl font-bold text-green-800">
                      ₹{order.totalAmount}
                    </span>

                  </div>

                </div>
              );
            })}

          </div>
        )}
      </div>
    </div>
  );
}

export default Orders;
