import { useEffect, useState } from "react";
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
  chef_id?: number | null;
  waiter_id?: number | null;
}

interface MenuItem {
  menu_item_id: number;
  menu_item_name: string;
  menu_item_photo: number[];
  menu_item_price: number;
  restaurant_id: number;
}

interface CartItem {
  menu_item: MenuItem;
  quantity: number;
}

export default function RestaurantUI() {
  const [page, setPage] = useState<"list" | "menu" | "confirmation">("list");
  const [restaurants, setRestaurants] = useState<Restaurant[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCuisine, setSelectedCuisine] = useState("All");
  const [openFilter, setOpenFilter] = useState("All");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedRestaurant, setSelectedRestaurant] =
    useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuSearchTerm, setMenuSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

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
    async function fetchMenuItems() {
      if (selectedRestaurant) {
        try {
          const result = await invoke<MenuItem[]>("get_menu_by_restaurant", {
            restaurantId: selectedRestaurant.restaurant_id,
          });
          setMenuItems(result);
        } catch (error) {
          console.error("Failed to fetch menu items:", error);
        }
      } else {
        setMenuItems([]);
      }
    }
    fetchMenuItems();
  }, [selectedRestaurant]);

  const getImageUrl = (photoData: number[]): string => {
    const uint8Array = new Uint8Array(photoData);
    const blob = new Blob([uint8Array], { type: "image/*" });
    return URL.createObjectURL(blob);
  };

  const getRestaurantStatus = (
    restaurant: Restaurant
  ): { isOpen: boolean; message: string } => {
    const currentMinutes =
      currentTime.getHours() * 60 + currentTime.getMinutes();
    const [openHour, openMinute] = restaurant.restaurant_opening_time
      .split(":")
      .map(Number);
    const openingMinutes = openHour * 60 + openMinute;
    const [closeHour, closeMinute] = restaurant.restaurant_closing_time
      .split(":")
      .map(Number);
    const closingMinutes = closeHour * 60 + closeMinute;
    const withinOperatingHours =
      currentMinutes >= openingMinutes && currentMinutes < closingMinutes;
    const staffAssigned =
      restaurant.chef_id != null && restaurant.waiter_id != null;

    if (withinOperatingHours && staffAssigned) {
      return { isOpen: true, message: "Open" };
    } else if (!withinOperatingHours && !staffAssigned) {
      return {
        isOpen: false,
        message: `Not operating hours (Opens at ${restaurant.restaurant_opening_time}) • Staff not allocated`,
      };
    } else if (!withinOperatingHours) {
      return {
        isOpen: false,
        message: `Not operating hours (Opens at ${restaurant.restaurant_opening_time})`,
      };
    } else if (!staffAssigned) {
      return { isOpen: false, message: "Staff not allocated" };
    }
    return { isOpen: false, message: "Closed" };
  };

  const filteredRestaurants = restaurants.filter((restaurant) => {
    const matchesSearch =
      restaurant.restaurant_name
        .toLowerCase()
        .includes(searchTerm.toLowerCase()) ||
      restaurant.restaurant_description
        .toLowerCase()
        .includes(searchTerm.toLowerCase());
    const matchesCuisine =
      selectedCuisine === "All" ||
      restaurant.restaurant_cuisine_type === selectedCuisine;
    const status = getRestaurantStatus(restaurant);
    const matchesOpenFilter =
      openFilter === "All" ||
      (openFilter === "Open" && status.isOpen) ||
      (openFilter === "Closed" && !status.isOpen);
    return matchesSearch && matchesCuisine && matchesOpenFilter;
  });

  const cuisineOptions = Array.from(
    new Set(restaurants.map((r) => r.restaurant_cuisine_type))
  );

  const filteredMenuItems = menuItems.filter((item) =>
    item.menu_item_name.toLowerCase().includes(menuSearchTerm.toLowerCase())
  );

  const addToCart = (item: MenuItem) => {
    setCart((prev) => {
      const existing = prev.find(
        (ci) => ci.menu_item.menu_item_id === item.menu_item_id
      );
      if (existing) {
        return prev.map((ci) =>
          ci.menu_item.menu_item_id === item.menu_item_id
            ? { ...ci, quantity: ci.quantity + 1 }
            : ci
        );
      }
      return [...prev, { menu_item: item, quantity: 1 }];
    });
  };

  const checkout = async () => {
    if (!selectedRestaurant || cart.length === 0) {
      alert("No items in order.");
      return;
    }
    if (!getRestaurantStatus(selectedRestaurant).isOpen) {
      alert(
        "This restaurant is not available for orders. " +
          getRestaurantStatus(selectedRestaurant).message
      );
      return;
    }
    try {
      const orderItems = cart.map((ci) => ({
        menu_item_id: ci.menu_item.menu_item_id,
        quantity: ci.quantity,
      }));
      const user = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user") as string)
        : null;
      const userId = "customer_id" in user ? user.customer_id : user.staff_id;
      const orderData = {
        restaurant_id: selectedRestaurant.restaurant_id,
        customer_id: userId,
        items: orderItems,
      };
      console.log("Order data:", orderData);
      await invoke("place_order", { orderData });
      setPage("confirmation");
      setCart([]);
    } catch (error) {
      console.error("Order failed:", error);
      alert("Order failed!");
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      {/* <DynamicNavbar currentRole={UserType.Customer} navItems={StaffNavbar} /> */}
      {page === "list" && (
        <>
          <h1 className="text-4xl font-bold text-center mb-8">Restaurants</h1>
          <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
            <input
              type="text"
              placeholder="Search restaurants..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="p-2 border rounded w-full md:w-1/3"
            />
            <select
              value={selectedCuisine}
              onChange={(e) => setSelectedCuisine(e.target.value)}
              className="p-2 border rounded w-full md:w-1/3"
            >
              <option value="All">All Cuisines</option>
              {cuisineOptions.map((cuisine, idx) => (
                <option key={idx} value={cuisine}>
                  {cuisine}
                </option>
              ))}
            </select>
            <select
              value={openFilter}
              onChange={(e) => setOpenFilter(e.target.value)}
              className="p-2 border rounded w-full md:w-1/3"
            >
              <option value="All">All Status</option>
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredRestaurants.length > 0 ? (
              filteredRestaurants.map((restaurant) => {
                const status = getRestaurantStatus(restaurant);
                return (
                  <div
                    key={restaurant.restaurant_id}
                    className={`border rounded shadow-lg p-4 cursor-pointer transition-shadow ${
                      status.isOpen ? "" : "bg-gray-100"
                    }`}
                    onClick={() => {
                      setSelectedRestaurant(restaurant);
                      setMenuSearchTerm("");
                      setCart([]);
                      setPage("menu");
                    }}
                  >
                    <img
                      src={getImageUrl(restaurant.restaurant_photo)}
                      alt={restaurant.restaurant_name}
                      className="w-full h-48 object-cover rounded mb-4"
                    />
                    <h2 className="text-2xl font-bold mb-2">
                      {restaurant.restaurant_name}
                    </h2>
                    <p className="mb-1">
                      <strong>Location:</strong>{" "}
                      {restaurant.restaurant_location}
                    </p>
                    <p className="mb-1">
                      <strong>Cuisine:</strong>{" "}
                      {restaurant.restaurant_cuisine_type}
                    </p>
                    <p className="mb-1">
                      <strong>Status:</strong>
                      <span
                        className={`ml-2 px-2 py-1 rounded ${
                          status.isOpen
                            ? "bg-green-200 text-green-800"
                            : "bg-red-200 text-red-800"
                        }`}
                      >
                        {status.message}
                      </span>
                    </p>
                    <p className="mt-2 text-sm text-gray-600">
                      Opens at: {restaurant.restaurant_opening_time} | Closes
                      at: {restaurant.restaurant_closing_time}
                    </p>
                  </div>
                );
              })
            ) : (
              <div className="col-span-2 text-center text-gray-500">
                No restaurants available matching your criteria.
              </div>
            )}
          </div>
        </>
      )}

      {page === "menu" && selectedRestaurant && (
        <>
          <button
            className="mb-4 px-4 py-2 bg-blue-500 text-white rounded"
            onClick={() => {
              setSelectedRestaurant(null);
              setCart([]);
              setPage("list");
            }}
          >
            Back to Restaurants
          </button>
          <h1 className="text-4xl font-bold text-center mb-8">
            {selectedRestaurant.restaurant_name} Menu
          </h1>
          <div className="mb-6">
            <input
              type="text"
              placeholder="Search menu items..."
              value={menuSearchTerm}
              onChange={(e) => setMenuSearchTerm(e.target.value)}
              className="p-2 border rounded w-full"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredMenuItems.length > 0 ? (
              filteredMenuItems.map((item) => (
                <div
                  key={item.menu_item_id}
                  className="border rounded shadow-lg p-4 hover:shadow-xl transition-shadow"
                >
                  <img
                    src={getImageUrl(item.menu_item_photo)}
                    alt={item.menu_item_name}
                    className="w-full h-48 object-cover rounded mb-4"
                  />
                  <h2 className="text-2xl font-bold mb-2">
                    {item.menu_item_name}
                  </h2>
                  <p className="mb-2">
                    <strong>Price:</strong> ${item.menu_item_price}
                  </p>
                  <button
                    disabled={!getRestaurantStatus(selectedRestaurant).isOpen}
                    onClick={() => {
                      if (getRestaurantStatus(selectedRestaurant).isOpen) {
                        addToCart(item);
                      }
                    }}
                    className={`w-full py-2 rounded transition ${
                      getRestaurantStatus(selectedRestaurant).isOpen
                        ? "bg-green-500 hover:bg-green-600 text-white"
                        : "bg-gray-400 text-gray-700 cursor-not-allowed"
                    }`}
                  >
                    {getRestaurantStatus(selectedRestaurant).isOpen
                      ? "Add to Order"
                      : getRestaurantStatus(selectedRestaurant).message}
                  </button>
                </div>
              ))
            ) : (
              <div className="col-span-full text-center text-gray-500">
                No menu items available for this restaurant.
              </div>
            )}
          </div>
          {cart.length > 0 && (
            <div className="mt-8">
              <h2 className="text-3xl font-bold text-center mb-4">
                Your Order
              </h2>
              <div className="bg-white/90 rounded-xl shadow-2xl p-6 max-w-md mx-auto">
                <ul className="divide-y divide-gray-300">
                  {cart.map((ci) => (
                    <li
                      key={ci.menu_item.menu_item_id}
                      className="flex justify-between items-center py-2"
                    >
                      <span className="text-lg">
                        {ci.menu_item.menu_item_name} (x{ci.quantity})
                      </span>
                      <span className="text-lg font-medium">
                        $
                        {(ci.menu_item.menu_item_price * ci.quantity).toFixed(
                          2
                        )}
                      </span>
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex justify-between items-center">
                  <span className="text-xl font-bold">Total:</span>
                  <span className="text-xl font-bold">
                    $
                    {cart
                      .reduce(
                        (total, ci) =>
                          total + ci.menu_item.menu_item_price * ci.quantity,
                        0
                      )
                      .toFixed(2)}
                  </span>
                </div>
                <div className="mt-6 flex justify-center">
                  <button
                    disabled={!getRestaurantStatus(selectedRestaurant).isOpen}
                    onClick={() => {
                      if (getRestaurantStatus(selectedRestaurant).isOpen) {
                        checkout();
                      } else {
                        alert(
                          "This restaurant is not available for orders. " +
                            getRestaurantStatus(selectedRestaurant).message
                        );
                      }
                    }}
                    className={`px-8 py-3 rounded-full shadow-lg transition ${
                      getRestaurantStatus(selectedRestaurant).isOpen
                        ? "bg-gradient-to-r from-red-500 to-orange-500 text-white hover:from-red-600 hover:to-orange-600"
                        : "bg-gray-400 text-gray-700 cursor-not-allowed"
                    }`}
                  >
                    Checkout
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}

      {page === "confirmation" && (
        <>
          <h1 className="text-4xl font-bold text-center mb-8">
            Order Confirmation
          </h1>
          <div className="bg-white/90 rounded-xl shadow-2xl p-6 max-w-md mx-auto">
            <p className="text-center text-green-600 text-2xl font-bold mb-4">
              Order placed successfully!
            </p>
            <div className="flex justify-center">
              <button
                className="px-8 py-3 rounded-full shadow-lg bg-blue-500 text-white hover:bg-blue-600 transition"
                onClick={() => {
                  setSelectedRestaurant(null);
                  setCart([]);
                  setPage("list");
                }}
              >
                Back to Restaurants
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
