import { useEffect, useState, ChangeEvent, FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Restaurant {
  restaurant_id: number;
  restaurant_name: string;
  restaurant_description: string;
  restaurant_photo: number[];
  restaurant_photo_type: string;
  restaurant_location: string;
  restaurant_opening_time: string;
  restaurant_closing_time: string;
  restaurant_cuisine_type: string;
  restaurant_status: string;
}

interface MenuItem {
  menu_item_id: number;
  menu_item_name: string;
  menu_item_photo: number[];
  menu_item_price: number;
  restaurant_id: number;
}

interface MenuEdit {
  name: string;
  price: number;
}

export default function UpdateRestaurant() {
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [selectedRestaurantId, setSelectedRestaurantId] = useState<
    number | null
  >(null);
  const [restaurantDetails, setRestaurantDetails] = useState<Restaurant | null>(
    null
  );
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuEdits, setMenuEdits] = useState<{ [id: number]: MenuEdit }>({});
  const [newName, setNewName] = useState("");
  const [newDescription, setNewDescription] = useState("");
  const [newLocation, setNewLocation] = useState("");
  const [newOpeningTime, setNewOpeningTime] = useState("");
  const [newClosingTime, setNewClosingTime] = useState("");
  const [newCuisineType, setNewCuisineType] = useState("");
  const [newPhoto, setNewPhoto] = useState<number[]>([]);
  const [newPhotoType, setNewPhotoType] = useState("");
  const [photoPreview, setPhotoPreview] = useState("");
  const [, setFileInput] = useState<HTMLInputElement | null>(null);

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

  useEffect(() => {
    async function fetchDetails() {
      if (selectedRestaurantId !== null) {
        const details =
          restaurants.find((r) => r.restaurant_id === selectedRestaurantId) ||
          null;
        setRestaurantDetails(details);
        if (details) {
          setNewName(details.restaurant_name);
          setNewDescription(details.restaurant_description);
          setNewLocation(details.restaurant_location);
          setNewOpeningTime(details.restaurant_opening_time);
          setNewClosingTime(details.restaurant_closing_time);
          setNewCuisineType(details.restaurant_cuisine_type);
          setNewPhotoType(details.restaurant_photo_type);
        }
        try {
          const result = await invoke<MenuItem[]>("get_menu_by_restaurant", {
            restaurantId: selectedRestaurantId,
          });
          setMenuItems(result);
          const edits: { [id: number]: MenuEdit } = {};
          result.forEach((item) => {
            edits[item.menu_item_id] = {
              name: item.menu_item_name,
              price: item.menu_item_price,
            };
          });
          setMenuEdits(edits);
        } catch (error) {
          console.error("Failed to fetch menu items:", error);
        }
      }
    }
    fetchDetails();
  }, [selectedRestaurantId, restaurants]);

  const handlePhotoChange = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const result = reader.result;
      if (result && typeof result !== "string") {
        const photoArray = Array.from(new Uint8Array(result));
        setNewPhoto(photoArray);
        setNewPhotoType(file.type);
        setPhotoPreview(URL.createObjectURL(file));
      }
    };
    reader.readAsArrayBuffer(file);
  };

  const handleRestaurantUpdate = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!restaurantDetails) return;
    const payload = {
      restaurantId: restaurantDetails.restaurant_id,
      newName: newName,
      newDescription: newDescription,
      newLocation: newLocation,
      newOpeningTime: newOpeningTime,
      newClosingTime: newClosingTime,
      newCuisineType: newCuisineType,
      newPhoto: newPhoto.length > 0 ? newPhoto : null,
      newPhotoType: newPhoto.length > 0 ? newPhotoType : null,
    };
    console.log("Payload for update_restaurant:", payload);
    try {
      await invoke("update_restaurant", payload);
      alert("Restaurant details updated successfully!");
    } catch (error) {
      console.error("Restaurant update failed:", error);
      alert("Restaurant update failed!");
    }
  };

  const handleMenuItemUpdate = async (menuItemId: number) => {
    const edit = menuEdits[menuItemId];
    try {
      await invoke("update_menu_item", {
        menu_item_id: menuItemId,
        new_name: edit.name,
        new_price: edit.price,
      });
      alert("Menu item updated successfully!");
    } catch (error) {
      console.error("Menu item update failed:", error);
      alert("Menu item update failed!");
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      {!restaurantDetails ? (
        <>
          <h1 className="text-4xl font-bold text-center mb-8">
            Select Restaurant to Update
          </h1>
          <select
            className="p-2 border rounded w-full max-w-md mx-auto"
            onChange={(e) => setSelectedRestaurantId(Number(e.target.value))}
            defaultValue=""
          >
            <option value="" disabled>
              -- Select a Restaurant --
            </option>
            {restaurants.map((r) => (
              <option key={r.restaurant_id} value={r.restaurant_id}>
                {r.restaurant_name}
              </option>
            ))}
          </select>
        </>
      ) : (
        <>
          <button
            className="mb-4 px-4 py-2 bg-blue-500 text-white rounded"
            onClick={() => {
              setRestaurantDetails(null);
              setSelectedRestaurantId(null);
            }}
          >
            Back to Selection
          </button>
          <h1 className="text-4xl font-bold text-center mb-8">
            Update Restaurant Details
          </h1>
          <form
            onSubmit={handleRestaurantUpdate}
            className="space-y-4 max-w-md mx-auto"
          >
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Name
              </label>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                className="mt-1 block w-full rounded-md border p-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Description
              </label>
              <textarea
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                className="mt-1 block w-full rounded-md border p-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Location
              </label>
              <input
                type="text"
                value={newLocation}
                onChange={(e) => setNewLocation(e.target.value)}
                className="mt-1 block w-full rounded-md border p-2"
                required
              />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Opening Time
                </label>
                <input
                  type="time"
                  value={newOpeningTime}
                  onChange={(e) => setNewOpeningTime(e.target.value)}
                  className="mt-1 block w-full rounded-md border p-2"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700">
                  Closing Time
                </label>
                <input
                  type="time"
                  value={newClosingTime}
                  onChange={(e) => setNewClosingTime(e.target.value)}
                  className="mt-1 block w-full rounded-md border p-2"
                  required
                />
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Cuisine Type
              </label>
              <input
                type="text"
                value={newCuisineType}
                onChange={(e) => setNewCuisineType(e.target.value)}
                className="mt-1 block w-full rounded-md border p-2"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700">
                Photo
              </label>
              <input
                ref={(ref) => setFileInput(ref)}
                type="file"
                accept="image/*"
                onChange={handlePhotoChange}
                className="mt-1 block w-full text-sm"
              />
              {photoPreview && (
                <img
                  src={photoPreview}
                  alt="Preview"
                  className="mt-2 rounded shadow-md"
                />
              )}
            </div>
            <button
              type="submit"
              className="w-full py-2 bg-green-500 text-white font-bold rounded shadow hover:bg-green-600 transition"
            >
              Update Restaurant
            </button>
          </form>

          <h2 className="text-3xl font-bold text-center mt-8 mb-4">
            Update Menu Items
          </h2>
          <div className="space-y-4">
            {menuItems.map((item) => (
              <div
                key={item.menu_item_id}
                className="border rounded p-4 max-w-md mx-auto"
              >
                <h3 className="text-xl font-bold mb-2">
                  Menu Item ID: {item.menu_item_id}
                </h3>
                <div className="mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Name
                  </label>
                  <input
                    type="text"
                    value={
                      menuEdits[item.menu_item_id]?.name || item.menu_item_name
                    }
                    onChange={(e) =>
                      setMenuEdits((prev) => ({
                        ...prev,
                        [item.menu_item_id]: {
                          name: e.target.value,
                          price:
                            prev[item.menu_item_id]?.price ||
                            item.menu_item_price,
                        },
                      }))
                    }
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
                <div className="mb-2">
                  <label className="block text-sm font-medium text-gray-700">
                    Price
                  </label>
                  <input
                    type="number"
                    value={
                      menuEdits[item.menu_item_id]?.price ||
                      item.menu_item_price
                    }
                    onChange={(e) =>
                      setMenuEdits((prev) => ({
                        ...prev,
                        [item.menu_item_id]: {
                          name:
                            prev[item.menu_item_id]?.name ||
                            item.menu_item_name,
                          price: parseFloat(e.target.value),
                        },
                      }))
                    }
                    className="mt-1 block w-full rounded-md border p-2"
                  />
                </div>
                <button
                  className="w-full py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
                  onClick={() => handleMenuItemUpdate(item.menu_item_id)}
                >
                  Update Menu Item
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
