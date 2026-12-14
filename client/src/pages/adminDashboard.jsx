import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import api from "../api";

function AdminDashboard() {
  const navigate = useNavigate();

  const [plants, setPlants] = useState([]);
  const [orders, setOrders] = useState([]);

  const [loading, setLoading] = useState(true);
  const [ordersLoading, setOrdersLoading] = useState(true);

  const [message, setMessage] = useState("");
  const [orderMessage, setOrderMessage] = useState("");

  const [orderUpdates, setOrderUpdates] = useState({});
  const [updatingOrder, setUpdatingOrder] = useState("");

  const [stockUpdates, setStockUpdates] = useState({});
  const [updatingStock, setUpdatingStock] = useState("");

  const token = localStorage.getItem("token");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  useEffect(() => {
    const user = JSON.parse(localStorage.getItem("user") || "null");

    if (!token || user?.role !== "admin") {
      navigate("/admin/login");
      return;
    }

    fetchPlants();
    fetchOrders();
  }, [navigate]);

  // Fetch Plants
  const fetchPlants = async () => {
    try {
      const response = await api.get("/plants");
      const allPlants = response.data.plants || [];

      setPlants(allPlants);

      const initialStock = {};

      allPlants.forEach((plant) => {
        initialStock[plant._id] = plant.stock ?? 0;
      });

      setStockUpdates(initialStock);
    } catch (error) {
      setMessage("Unable to load plants");
    } finally {
      setLoading(false);
    }
  };

  // Fetch All Orders
  const fetchOrders = async () => {
    try {
      const response = await api.get("/orders/admin/all", authConfig);

      const allOrders = response.data.orders || [];
      setOrders(allOrders);

      const initialUpdates = {};

      allOrders.forEach((order) => {
        initialUpdates[order._id] = {
          status: order.status || "Pending",
          paymentStatus: order.paymentStatus || "Pending",
        };
      });

      setOrderUpdates(initialUpdates);
    } catch (error) {
      setOrderMessage(error.response?.data?.message || "Unable to load orders");
    } finally {
      setOrdersLoading(false);
    }
  };

  // Logout
  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    window.dispatchEvent(new Event("authChange"));
    navigate("/admin/login");
  };

  // Delete Plant
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this plant?",
    );

    if (!confirmDelete) return;

    try {
      const response = await api.delete(`/plants/${id}`, authConfig);

      if (response.data.success) {
        setPlants((prevPlants) =>
          prevPlants.filter((plant) => plant._id !== id),
        );

        setMessage("Plant deleted successfully!");
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to delete plant");
    }
  };

  const handleStockChange = (plantId, value) => {
    setStockUpdates((prev) => ({
      ...prev,
      [plantId]: value,
    }));
  };

  const handleUpdateStock = async (plantId) => {
    const stock = Number(stockUpdates[plantId]);

    if (stockUpdates[plantId] === "" || !Number.isInteger(stock) || stock < 0) {
      setMessage("Please enter a valid stock quantity");
      return;
    }

    try {
      setUpdatingStock(plantId);
      setMessage("");

      const response = await api.put(
        `/plants/${plantId}`,
        { stock },
        authConfig,
      );

      if (response.data.success) {
        setPlants((prev) =>
          prev.map((plant) =>
            plant._id === plantId
              ? { ...plant, stock: response.data.plant.stock }
              : plant,
          ),
        );

        setMessage("Stock updated successfully!");
      }
    } catch (error) {
      setMessage(error.response?.data?.message || "Unable to update stock");
    } finally {
      setUpdatingStock("");
    }
  };
  // Change Order Status
  const handleOrderChange = (orderId, field, value) => {
    setOrderUpdates((prev) => ({
      ...prev,
      [orderId]: {
        ...prev[orderId],
        [field]: value,
      },
    }));
  };

  // Update Order
  const handleUpdateOrder = async (orderId) => {
    try {
      setUpdatingOrder(orderId);
      setOrderMessage("");

      const update = orderUpdates[orderId];

      const response = await api.put(
        `/orders/admin/${orderId}`,
        {
          status: update.status,
          paymentStatus: update.paymentStatus,
        },
        authConfig,
      );

      if (response.data.success) {
        setOrders((prevOrders) =>
          prevOrders.map((order) =>
            order._id === orderId
              ? {
                  ...order,
                  status: update.status,
                  paymentStatus: update.paymentStatus,
                }
              : order,
          ),
        );

        setOrderMessage("Order updated successfully!");
      }
    } catch (error) {
      setOrderMessage(
        error.response?.data?.message || "Unable to update order",
      );
    } finally {
      setUpdatingOrder("");
    }
  };

  const formatDate = (date) => {
    if (!date) return "Not available";

    return new Date(date).toLocaleDateString("en-IN", {
      day: "numeric",
      month: "short",
      year: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-green-50 p-4 sm:p-6">
      <div className="mx-auto max-w-7xl">
        {/* Dashboard Header */}
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-green-900">
              Admin Dashboard 🌿
            </h1>
            <p className="mt-2 text-gray-600">
              Welcome to PlantNest administration
            </p>
          </div>

          <button
            onClick={handleLogout}
            className="rounded-lg bg-red-600 px-5 py-2.5 font-semibold text-white hover:bg-red-700"
          >
            Logout
          </button>
        </div>

        {/* Dashboard Cards */}
        <div className="mb-8 grid gap-5 sm:grid-cols-3">
          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-gray-500">Total Plants</p>
            <h2 className="mt-2 text-3xl font-bold text-green-800">
              {loading ? "..." : plants.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-gray-500">Total Orders</p>
            <h2 className="mt-2 text-3xl font-bold text-blue-700">
              {ordersLoading ? "..." : orders.length}
            </h2>
          </div>

          <div className="rounded-2xl bg-white p-6 shadow">
            <p className="text-gray-500">Dashboard Status</p>
            <h2 className="mt-2 text-2xl font-bold text-green-800">Active</h2>
          </div>
        </div>

        {/* Manage Plants */}
        <div className="mb-8 rounded-2xl bg-white p-6 shadow">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-green-900">
              Manage Plants 🌱
            </h2>

            <button
              onClick={() => navigate("/admin/plants/add")}
              className="rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800"
            >
              + Add New Plant
            </button>
          </div>

          {message && <p className="mb-4 text-green-700">{message}</p>}

          {loading ? (
            <p>Loading plants...</p>
          ) : plants.length === 0 ? (
            <p className="text-gray-500">No plants found.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left">
                <thead>
                  <tr className="border-b text-gray-600">
                    <th className="p-3">Plant</th>
                    <th className="p-3">Category</th>
                    <th className="p-3">Price</th>
                    <th className="p-3">Stock</th>
                    <th className="p-3">Actions</th>
                  </tr>
                </thead>

                <tbody>
                  {plants.map((plant) => (
                    <tr key={plant._id} className="border-b">
                      <td className="p-3 font-medium">{plant.name}</td>
                      <td className="p-3">{plant.category}</td>
                      <td className="p-3">₹{plant.price}</td>
                      <td className="p-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <input
                            type="number"
                            min="0"
                            step="1"
                            value={stockUpdates[plant._id] ?? ""}
                            onChange={(e) =>
                              handleStockChange(plant._id, e.target.value)
                            }
                            className="w-20 rounded-lg border p-2"
                          />

                          <button
                            onClick={() => handleUpdateStock(plant._id)}
                            disabled={updatingStock === plant._id}
                            className="rounded-lg bg-green-700 px-3 py-2 text-sm text-white hover:bg-green-800 disabled:opacity-50"
                          >
                            {updatingStock === plant._id ? "Saving..." : "Save"}
                          </button>

                          {plant.stock === 0 ? (
                            <span className="rounded-full bg-red-100 px-2 py-1 text-xs font-semibold text-red-700">
                              Out of Stock
                            </span>
                          ) : plant.stock <= 5 ? (
                            <span className="rounded-full bg-yellow-100 px-2 py-1 text-xs font-semibold text-yellow-700">
                              Low Stock
                            </span>
                          ) : (
                            <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-700">
                              In Stock
                            </span>
                          )}
                        </div>
                      </td>

                      <td className="p-3">
                        <div className="flex gap-2">
                          <button
                            onClick={() =>
                              navigate(`/admin/plants/edit/${plant._id}`)
                            }
                            className="rounded-lg bg-blue-600 px-4 py-2 text-white hover:bg-blue-700"
                          >
                            Edit
                          </button>

                          <button
                            onClick={() => handleDelete(plant._id)}
                            className="rounded-lg bg-red-600 px-4 py-2 text-white hover:bg-red-700"
                          >
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Manage Orders */}
        <div className="rounded-2xl bg-white p-6 shadow">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-xl font-bold text-green-900">
              Manage Orders 📦
            </h2>

            <button
              onClick={fetchOrders}
              className="rounded-lg bg-green-700 px-4 py-2 font-semibold text-white hover:bg-green-800"
            >
              Refresh Orders
            </button>
          </div>

          {orderMessage && <p className="mb-4 text-blue-700">{orderMessage}</p>}

          {ordersLoading ? (
            <p className="text-gray-500">Loading orders...</p>
          ) : orders.length === 0 ? (
            <p className="text-gray-500">No orders found.</p>
          ) : (
            <div className="space-y-6">
              {orders.map((order) => {
                const customerName =
                  order.customerName || order.user?.name || "Customer";

                const customerEmail =
                  order.email || order.user?.email || "Not available";

                const update = orderUpdates[order._id] || {
                  status: order.status || "Pending",
                  paymentStatus: order.paymentStatus || "Pending",
                };

                return (
                  <div
                    key={order._id}
                    className="rounded-xl border border-green-100 p-4 sm:p-5"
                  >
                    {/* Order Header */}
                    <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
                      <div>
                        <h3 className="font-bold text-green-900">
                          Order #{order._id.slice(-8).toUpperCase()}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          Date: {formatDate(order.createdAt)}
                        </p>
                      </div>

                      <p className="text-lg font-bold text-green-800">
                        ₹{order.totalAmount}
                      </p>
                    </div>

                    {/* Customer Details */}
                    <div className="mb-4 grid gap-3 rounded-lg bg-green-50 p-4 sm:grid-cols-2">
                      <div>
                        <p className="text-sm text-gray-500">Customer</p>
                        <p className="font-semibold">{customerName}</p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Email</p>
                        <p className="break-all font-medium">{customerEmail}</p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium">
                          {order.phone || "Not available"}
                        </p>
                      </div>

                      <div>
                        <p className="text-sm text-gray-500">Payment Method</p>
                        <p className="font-medium">
                          {order.paymentMethod || "Not available"}
                        </p>
                      </div>

                      <div className="sm:col-span-2">
                        <p className="text-sm text-gray-500">
                          Delivery Address
                        </p>
                        <p className="font-medium">
                          {[
                            order.address,
                            order.city,
                            order.state,
                            order.pincode,
                          ]
                            .filter(Boolean)
                            .join(", ") || "Not available"}
                        </p>
                      </div>
                    </div>

                    {/* Ordered Plants */}
                    <h4 className="mb-3 font-semibold text-gray-800">
                      Ordered Plants
                    </h4>

                    <div className="mb-5 space-y-3">
                      {order.items?.map((item, index) => (
                        <div
                          key={item._id || index}
                          className="flex flex-wrap items-center justify-between gap-3 border-b pb-3"
                        >
                          <div className="flex items-center gap-3">
                            {item.plant?.image ? (
                              <img
                                src={item.plant.image}
                                alt={item.plant.name || "Plant"}
                                className="h-14 w-14 rounded-lg object-cover"
                              />
                            ) : (
                              <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-green-100 text-2xl">
                                🌱
                              </div>
                            )}

                            <div>
                              <p className="font-medium">
                                {item.plant?.name || "Plant unavailable"}
                              </p>
                              <p className="text-sm text-gray-500">
                                Quantity: {item.quantity}
                              </p>
                            </div>
                          </div>

                          <p className="font-semibold">
                            ₹{item.price * item.quantity}
                          </p>
                        </div>
                      ))}
                    </div>

                    {/* Update Order */}
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Order Status
                        </label>

                        <select
                          value={update.status}
                          onChange={(e) =>
                            handleOrderChange(
                              order._id,
                              "status",
                              e.target.value,
                            )
                          }
                          className="w-full rounded-lg border p-3 outline-none focus:border-green-600"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Confirmed">Confirmed</option>
                          <option value="Shipped">Shipped</option>
                          <option value="Delivered">Delivered</option>
                          <option value="Cancelled">Cancelled</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-2 block text-sm font-semibold text-gray-700">
                          Payment Status
                        </label>

                        <select
                          value={update.paymentStatus}
                          onChange={(e) =>
                            handleOrderChange(
                              order._id,
                              "paymentStatus",
                              e.target.value,
                            )
                          }
                          className="w-full rounded-lg border p-3 outline-none focus:border-green-600"
                        >
                          <option value="Pending">Pending</option>
                          <option value="Paid">Paid</option>
                          <option value="Failed">Failed</option>
                          <option value="Refunded">Refunded</option>
                        </select>
                      </div>
                    </div>

                    <button
                      onClick={() => handleUpdateOrder(order._id)}
                      disabled={updatingOrder === order._id}
                      className="mt-4 rounded-lg bg-green-700 px-5 py-2.5 font-semibold text-white hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {updatingOrder === order._id
                        ? "Updating..."
                        : "Update Order"}
                    </button>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
