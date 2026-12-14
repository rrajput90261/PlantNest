
import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import api from "../api";

function EditPlant() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: "",
    description: "",
    price: "",
    category: "Indoor",
    sunlight: "Medium",
    watering: "Weekly",
    image: "",
    stock: 0,
  });

  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchPlant = async () => {
      try {
        const response = await api.get(`/plants/${id}`);
        const plant = response.data.plant;

        setForm({
          name: plant.name || "",
          description: plant.description || "",
          price: plant.price ?? "",
          category: plant.category || "Indoor",
          sunlight: plant.sunlight || "Medium",
          watering: plant.watering || "Weekly",
          image: plant.image || "",
          stock: plant.stock ?? 0,
        });
      } catch (error) {
        alert("Unable to load plant");
        navigate("/admin/dashboard");
      } finally {
        setLoading(false);
      }
    };

    fetchPlant();
  }, [id, navigate]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const token = localStorage.getItem("token");

      const response = await api.put(
        `/plants/${id}`,
        {
          ...form,
          price: Number(form.price),
          stock: Number(form.stock),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        alert("Plant updated successfully!");
        navigate("/admin/dashboard");
      }
    } catch (error) {
      alert(
        error.response?.data?.message || "Unable to update plant"
      );
    }
  };

  if (loading) return <p className="p-6">Loading plant...</p>;

  return (
    <div className="min-h-screen bg-green-50 p-6">
      <div className="mx-auto max-w-2xl rounded-2xl bg-white p-8 shadow">
        <h1 className="mb-6 text-3xl font-bold text-green-900">
          Edit Plant 🌿
        </h1>

        <form onSubmit={handleSubmit} className="space-y-4">
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            placeholder="Plant Name"
            className="w-full rounded-lg border p-3"
            required
          />

          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            placeholder="Description"
            className="w-full rounded-lg border p-3"
          />

          <input
            type="number"
            name="price"
            value={form.price}
            onChange={handleChange}
            placeholder="Price"
            min="0"
            className="w-full rounded-lg border p-3"
            required
          />

          <select
            name="category"
            value={form.category}
            onChange={handleChange}
            className="w-full rounded-lg border p-3"
          >
            {["Indoor", "Outdoor", "Succulents", "Flowering", "Medicinal"].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            name="sunlight"
            value={form.sunlight}
            onChange={handleChange}
            className="w-full rounded-lg border p-3"
          >
            {["Low", "Medium", "Bright", "Direct"].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <select
            name="watering"
            value={form.watering}
            onChange={handleChange}
            className="w-full rounded-lg border p-3"
          >
            {["Daily", "Weekly", "Twice a week", "Monthly"].map((item) => (
              <option key={item} value={item}>{item}</option>
            ))}
          </select>

          <input
            name="image"
            value={form.image}
            onChange={handleChange}
            placeholder="Image URL"
            className="w-full rounded-lg border p-3"
          />

          <input
            type="number"
            name="stock"
            value={form.stock}
            onChange={handleChange}
            placeholder="Stock"
            min="0"
            className="w-full rounded-lg border p-3"
          />

          <button
            type="submit"
            className="w-full rounded-lg bg-green-700 p-3 font-semibold text-white hover:bg-green-800"
          >
            Update Plant
          </button>

          <button
            type="button"
            onClick={() => navigate("/admin/dashboard")}
            className="w-full rounded-lg border p-3 text-gray-700"
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}

export default EditPlant;
