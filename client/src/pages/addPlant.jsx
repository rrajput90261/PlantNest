
import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api";

function AddPlant() {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Indoor",
    sunlight: "Medium",
    watering: "Weekly",
    image: "",
    stock: "",
  });

  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      setLoading(true);
      setMessage("");

      const token = localStorage.getItem("token");

      const response = await api.post("/plants", {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      }, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (response.data.success) {
        alert("Plant added successfully!");
        navigate("/admin/dashboard");
      }
    } catch (error) {
      setMessage(
        error.response?.data?.message || "Unable to add plant"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-green-50 px-4 py-10">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow-lg">

        <Link
          to="/admin/dashboard"
          className="font-semibold text-green-700 hover:text-green-900"
        >
          ← Back to Dashboard
        </Link>

        <h1 className="mt-5 text-3xl font-bold text-green-900">
          Add New Plant 🌱
        </h1>

        <p className="mt-2 text-gray-500">
          Enter plant details below.
        </p>

        <form onSubmit={handleSubmit} className="mt-8 space-y-5">

          <div>
            <label className="mb-2 block font-medium">Plant Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="Enter plant name"
              className="w-full rounded-lg border p-3"
              required
            />
          </div>

          <div>
            <label className="mb-2 block font-medium">Description</label>
            <textarea
              name="description"
              value={form.description}
              onChange={handleChange}
              placeholder="Enter plant description"
              className="w-full rounded-lg border p-3"
              rows="4"
            />
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">Price (₹)</label>
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={handleChange}
                min="0"
                placeholder="Enter price"
                className="w-full rounded-lg border p-3"
                required
              />
            </div>

            <div>
              <label className="mb-2 block font-medium">Stock</label>
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={handleChange}
                min="0"
                placeholder="Enter stock"
                className="w-full rounded-lg border p-3"
              />
            </div>
          </div>

          <div>
            <label className="mb-2 block font-medium">Category</label>
            <select
              name="category"
              value={form.category}
              onChange={handleChange}
              className="w-full rounded-lg border p-3"
            >
              <option>Indoor</option>
              <option>Outdoor</option>
              <option>Succulents</option>
              <option>Flowering</option>
              <option>Medicinal</option>
            </select>
          </div>

          <div className="grid gap-5 sm:grid-cols-2">
            <div>
              <label className="mb-2 block font-medium">Sunlight</label>
              <select
                name="sunlight"
                value={form.sunlight}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              >
                <option>Low</option>
                <option>Medium</option>
                <option>Bright</option>
                <option>Direct</option>
              </select>
            </div>

            <div>
              <label className="mb-2 block font-medium">Watering</label>
              <select
                name="watering"
                value={form.watering}
                onChange={handleChange}
                className="w-full rounded-lg border p-3"
              >
                <option>Daily</option>
                <option>Weekly</option>
                <option>Twice a week</option>
                <option>Monthly</option>
              </select>
            </div>
          </div>

          <div>
            <label className="mb-2 block font-medium">Plant Image URL</label>
            <input
              type="url"
              name="image"
              value={form.image}
              onChange={handleChange}
              placeholder="https://example.com/plant.jpg"
              className="w-full rounded-lg border p-3"
            />
          </div>

          {form.image && (
            <div>
              <p className="mb-2 font-medium">Image Preview</p>
              <img
                src={form.image}
                alt="Plant preview"
                className="h-48 w-full rounded-xl object-cover"
                onError={(e) => {
                  e.currentTarget.style.display = "none";
                }}
              />
            </div>
          )}

          {message && (
            <p className="text-center text-red-600">{message}</p>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-lg bg-green-700 py-3 font-semibold text-white hover:bg-green-800 disabled:opacity-60"
          >
            {loading ? "Adding Plant..." : "Add Plant"}
          </button>

        </form>
      </div>
    </div>
  );
}

export default AddPlant;
