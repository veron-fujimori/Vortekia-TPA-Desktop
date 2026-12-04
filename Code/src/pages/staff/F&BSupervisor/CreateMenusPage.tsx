import { useEffect, useState, ChangeEvent, FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Restaurant {
  restaurant_id: number;
  restaurant_name: string;
}

interface AddMenuItemFormData {
  menuItemName: string;
  menuItemPhoto: Uint8Array;
  menuItemPhotoType: string;
  menuItemPrice: number;
  restaurantId: number;
}

export default function CreateMenu() {
  const [formData, setFormData] = useState<AddMenuItemFormData>({
    menuItemName: "",
    menuItemPhoto: new Uint8Array(),
    menuItemPhotoType: "",
    menuItemPrice: 0,
    restaurantId: 0,
  });
  const [photoPreview, setPhotoPreview] = useState<string>("");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);

  useEffect(() => {
    async function fetchRestaurants() {
      try {
        const result = await invoke<Restaurant[]>("get_all_restaurants");
        setRestaurants(result);
      } catch (error) {
        console.error("Failed to fetch restaurants:", error);
      }
    }
    fetchRestaurants();
  }, []);

  const handleChange = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    if (name === "restaurantSelection") {
      const selectedId = Number(value);
      const selectedRestaurant = restaurants.find(
        (r) => r.restaurant_id === selectedId
      );
      if (selectedRestaurant) {
        setFormData({
          ...formData,
          restaurantId: selectedRestaurant.restaurant_id,
        });
      }
    } else if (name === "menuItemPrice") {
      setFormData({
        ...formData,
        [name]: Number(value),
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (result && typeof result !== "string") {
        setFormData((prev) => ({
          ...prev,
          menuItemPhoto: new Uint8Array(result),
          menuItemPhotoType: file.type,
        }));
        setPhotoPreview(URL.createObjectURL(file));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    try {
      const submittedData = {
        ...formData,
        menuItemPhoto: Array.from(formData.menuItemPhoto),
      };
      await invoke("create_menu_item", { ...submittedData });
      alert("Menu item added successfully!");
      setFormData({
        menuItemName: "",
        menuItemPhoto: new Uint8Array(),
        menuItemPhotoType: "",
        menuItemPrice: 0,
        restaurantId: 0,
      });
      setPhotoPreview("");
    } catch (error) {
      console.error("Failed to add menu item:", error);
      alert("Submission failed!");
    }
  };

  return (
    <div className="max-w-lg mx-auto p-4 border rounded">
      <h1 className="text-2xl font-bold text-center mb-4">Add New Menu Item</h1>
      <form onSubmit={handleSubmit} className="space-y-3">
        <div>
          <label className="block">Menu Item Name:</label>
          <input
            type="text"
            name="menuItemName"
            value={formData.menuItemName}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div>
          <label className="block">Price:</label>
          <input
            type="number"
            name="menuItemPrice"
            value={formData.menuItemPrice}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>
        <div>
          <label className="block">Select Restaurant:</label>
          <select
            name="restaurantSelection"
            value={formData.restaurantId || ""}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          >
            <option value="">-- Select Restaurant --</option>
            {restaurants.map((restaurant) => (
              <option
                key={restaurant.restaurant_id}
                value={restaurant.restaurant_id}
              >
                {restaurant.restaurant_id} - {restaurant.restaurant_name}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label className="block">Photo:</label>
          <input
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="w-full p-2 border rounded"
          />
          {photoPreview && (
            <img
              src={photoPreview}
              alt="Preview"
              className="w-32 h-32 object-cover mt-2 rounded"
            />
          )}
        </div>
        <button
          type="submit"
          className="w-full p-2 bg-blue-500 text-white rounded"
        >
          Add Menu Item
        </button>
      </form>
    </div>
  );
}
