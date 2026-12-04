"use client";

import { useState, useEffect } from "react";
import { invoke } from "@tauri-apps/api/core";

// Restaurant Interfaces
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
  config_id: string;
}

interface MenuItem {
  menu_item_id: number;
  menu_item_name: string;
  menu_item_photo: number[];
  menu_item_price: number;
  restaurant_id: number;
}

interface RestaurantCartItem {
  menu_item: MenuItem;
  quantity: number;
}

// Store Interfaces
interface Store {
  store_id: number;
  store_name: string;
  store_photo: number[];
  store_location: string;
  store_opening_time: string;
  store_closing_time: string;
  sales_id?: number | null;
  config_id: string;
}

interface Souvenir {
  souvenir_id: number;
  souvenir_name: string;
  souvenir_description: string;
  souvenir_photo: number[];
  souvenir_photoType: string;
  souvenir_price: number;
  souvenir_stock: number;
  store_id: number;
}

interface StoreCartItem {
  souvenir: Souvenir;
  quantity: number;
}

// Ride Interfaces
interface Ride {
  ride_id: number;
  ride_name: string;
  ride_description: string;
  ride_photo: number[];
  ride_photo_type: string;
  ride_price: number;
  ride_opening_time: string;
  ride_closing_time: string;
  ride_status: string;
  ride_staff_id?: number | null;
  config_id: string;
}

interface RideQueueEntry {
  id: number;
  ride_id: number;
  customer_id: number;
  queue_position: number;
  joined_at: string;
}

export default function UnifiedRouter() {
  // Common states
  const [entityType, setEntityType] = useState<
    "input" | "restaurant" | "store" | "ride"
  >("input");
  const [configId, setConfigId] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Restaurant states
  const [restaurantPage, setRestaurantPage] = useState<
    "details" | "confirmation"
  >("details");
  const [restaurant, setRestaurant] = useState<Restaurant | null>(null);
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [menuSearchTerm, setMenuSearchTerm] = useState("");
  const [restaurantCart, setRestaurantCart] = useState<RestaurantCartItem[]>(
    []
  );

  // Store states
  const [storePage, setStorePage] = useState<"details" | "confirmation">(
    "details"
  );
  const [store, setStore] = useState<Store | null>(null);
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [souvenirSearchTerm, setSouvenirSearchTerm] = useState("");
  const [storeCart, setStoreCart] = useState<StoreCartItem[]>([]);

  // Ride states
  const [ridePage, setRidePage] = useState<"details" | "queue">("details");
  const [ride, setRide] = useState<Ride | null>(null);
  const [queueEntries, setQueueEntries] = useState<RideQueueEntry[]>([]);

  // Update current time
  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  // Image URL helper
  const getImageUrl = (photoData: number[]): string => {
    const uint8Array = new Uint8Array(photoData);
    const blob = new Blob([uint8Array], { type: "image/*" });
    return URL.createObjectURL(blob);
  };

  // Function to fetch entity by config ID
  const fetchEntityByConfigId = async () => {
    setIsLoading(true);
    setError(null);

    try {
      // First try to fetch restaurant
      try {
        const result = await invoke<Restaurant>("get_restaurant_by_config_id", {
          configId: configId.trim(),
        });

        if (result) {
          setRestaurant(result);
          setEntityType("restaurant");
          setIsLoading(false);
          return;
        }
      } catch (error) {
        console.log("Not a restaurant ID, trying store...");
      }

      // Then try to fetch store
      try {
        const result = await invoke<Store>("get_store_by_config_id", {
          configId: configId.trim(),
        });

        if (result) {
          setStore(result);
          setEntityType("store");
          setIsLoading(false);
          return;
        }
      } catch (error) {
        console.log("Not a store ID, trying ride...");
      }

      // Finally try to fetch ride
      try {
        const result = await invoke<Ride>("get_ride_by_config_id", {
          configId: configId.trim(),
        });

        if (result) {
          setRide(result);
          setEntityType("ride");
          setIsLoading(false);
          return;
        }
      } catch (error) {
        console.log("Not a ride ID either");
      }

      // If we get here, no entity was found
      setError(`No entity found with ID: ${configId}`);
    } catch (error) {
      console.error("Failed to fetch entity:", error);
      setError(`Failed to fetch entity: ${error}`);
    } finally {
      setIsLoading(false);
    }
  };

  // Restaurant functions
  useEffect(() => {
    async function fetchMenuItems() {
      if (restaurant) {
        try {
          const result = await invoke<MenuItem[]>("get_menu_by_restaurant", {
            restaurantId: restaurant.restaurant_id,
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
  }, [restaurant]);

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

  const filteredMenuItems = menuItems.filter((item) =>
    item.menu_item_name.toLowerCase().includes(menuSearchTerm.toLowerCase())
  );

  const addToRestaurantCart = (item: MenuItem) => {
    setRestaurantCart((prev) => {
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

  const updateRestaurantCartQuantity = (
    menuItemId: number,
    newQuantity: number
  ) => {
    if (newQuantity <= 0) {
      setRestaurantCart(
        restaurantCart.filter(
          (item) => item.menu_item.menu_item_id !== menuItemId
        )
      );
    } else {
      setRestaurantCart(
        restaurantCart.map((item) =>
          item.menu_item.menu_item_id === menuItemId
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    }
  };

  const checkoutRestaurant = async () => {
    if (!restaurant || restaurantCart.length === 0) {
      alert("No items in order.");
      return;
    }
    if (!getRestaurantStatus(restaurant).isOpen) {
      alert(
        "This restaurant is not available for orders. " +
          getRestaurantStatus(restaurant).message
      );
      return;
    }
    try {
      const orderItems = restaurantCart.map((ci) => ({
        menu_item_id: ci.menu_item.menu_item_id,
        quantity: ci.quantity,
      }));
      const user = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user") as string)
        : null;
      const userId = "customer_id" in user ? user.customer_id : user.staff_id;
      const orderData = {
        restaurant_id: restaurant.restaurant_id,
        customer_id: userId,
        items: orderItems,
      };
      console.log("Order data:", orderData);
      await invoke("place_order", { orderData });
      setRestaurantPage("confirmation");
      setRestaurantCart([]);
    } catch (error) {
      console.error("Order failed:", error);
      alert("Order failed!");
    }
  };

  // Store functions
  useEffect(() => {
    async function fetchSouvenirs() {
      if (store) {
        try {
          const result = await invoke<Souvenir[]>("get_souvenirs_by_store", {
            storeId: store.store_id,
          });
          setSouvenirs(result);
        } catch (error) {
          console.error("Failed to fetch souvenirs:", error);
          setSouvenirs([]);
        }
      } else {
        setSouvenirs([]);
      }
    }
    fetchSouvenirs();
  }, [store]);

  const getStoreStatus = (
    store: Store
  ): { isOpen: boolean; message: string } => {
    const nowMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();
    const [openHour, openMinute] = store.store_opening_time
      .split(":")
      .map(Number);
    const [closeHour, closeMinute] = store.store_closing_time
      .split(":")
      .map(Number);
    const withinHours =
      nowMinutes >= openHour * 60 + openMinute &&
      nowMinutes < closeHour * 60 + closeMinute;
    const staffAssigned = store.sales_id != null;

    if (withinHours && staffAssigned) {
      return { isOpen: true, message: "Open" };
    } else if (!withinHours && !staffAssigned) {
      return {
        isOpen: false,
        message: `Not operating hours (Opens at ${store.store_opening_time}) • Staff not allocated`,
      };
    } else if (!withinHours) {
      return {
        isOpen: false,
        message: `Not operating hours (Opens at ${store.store_opening_time})`,
      };
    } else if (!staffAssigned) {
      return { isOpen: false, message: "Staff not allocated" };
    }
    return { isOpen: false, message: "Closed" };
  };

  const filteredSouvenirs = souvenirs.filter((souvenir) =>
    souvenir.souvenir_name
      .toLowerCase()
      .includes(souvenirSearchTerm.toLowerCase())
  );

  const addToStoreCart = (souvenir: Souvenir) => {
    setStoreCart((prev) => {
      const existing = prev.find(
        (ci) => ci.souvenir.souvenir_id === souvenir.souvenir_id
      );
      if (existing) {
        return prev.map((ci) =>
          ci.souvenir.souvenir_id === souvenir.souvenir_id
            ? { ...ci, quantity: ci.quantity + 1 }
            : ci
        );
      }
      return [...prev, { souvenir, quantity: 1 }];
    });
  };

  const updateStoreCartQuantity = (souvenirId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      setStoreCart(
        storeCart.filter((item) => item.souvenir.souvenir_id !== souvenirId)
      );
    } else {
      setStoreCart(
        storeCart.map((item) =>
          item.souvenir.souvenir_id === souvenirId
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    }
  };

  const checkoutStore = async () => {
    if (!store || storeCart.length === 0) {
      alert("No items in cart.");
      return;
    }
    if (!getStoreStatus(store).isOpen) {
      alert(
        "This store is not available for purchases. " +
          getStoreStatus(store).message
      );
      return;
    }
    try {
      const orderItems = storeCart.map((ci) => ({
        souvenir_id: ci.souvenir.souvenir_id,
        quantity: ci.quantity,
      }));
      const user = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user") as string)
        : null;
      const userId = "customer_id" in user ? user.customer_id : user.staff_id;

      await invoke("place_souvenir_order", {
        storeId: store.store_id,
        customerId: userId,
        items: orderItems.map((item) => [item.souvenir_id, item.quantity]),
      });

      setStorePage("confirmation");
      setStoreCart([]);
    } catch (error) {
      console.error("Order failed:", error);
      const errorMessage = error instanceof Error ? error.message : String(error);
      if (errorMessage.includes("Insufficient balance")) {
        alert(
          "Top up dulu bro."
        );
      } else {
        alert("Order failed: " + errorMessage);
      }
    }
  };

  // Ride functions
  useEffect(() => {
    async function fetchRideQueue() {
      if (ride) {
        try {
          const entries: RideQueueEntry[] = await invoke("get_ride_queue", {
            rideId: ride.ride_id,
          });
          setQueueEntries(entries);
        } catch (error) {
          console.error(
            `Failed to fetch queue for ride ${ride.ride_id}:`,
            error
          );
        }
      }
    }
    fetchRideQueue();
  }, [ride]);

  const getRideStatus = (ride: Ride): { isOpen: boolean; message: string } => {
    const currentMinutes =
      currentTime.getHours() * 60 + currentTime.getMinutes();
    const [openHour, openMinute] = ride.ride_opening_time
      .split(":")
      .map(Number);
    const openingMinutes = openHour * 60 + openMinute;
    const [closeHour, closeMinute] = ride.ride_closing_time
      .split(":")
      .map(Number);
    const closingMinutes = closeHour * 60 + closeMinute;
    const withinOperatingHours =
      currentMinutes >= openingMinutes && currentMinutes < closingMinutes;
    const staffAssigned = ride.ride_staff_id != null;

    if (withinOperatingHours && staffAssigned) {
      return { isOpen: true, message: "Open" };
    } else if (!withinOperatingHours && !staffAssigned) {
      return {
        isOpen: false,
        message: `Not operating hours (Opens at ${ride.ride_opening_time}) • Staff not allocated`,
      };
    } else if (!withinOperatingHours) {
      return {
        isOpen: false,
        message: `Not operating hours (Opens at ${ride.ride_opening_time})`,
      };
    } else if (!staffAssigned) {
      return { isOpen: false, message: "Staff not allocated" };
    }
    return { isOpen: false, message: "Closed" };
  };

  const joinRideQueue = async () => {
    if (!ride) {
      alert("No ride selected.");
      return;
    }
    if (!getRideStatus(ride).isOpen) {
      alert("This ride is not available. " + getRideStatus(ride).message);
      return;
    }
    try {
      const user = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user") as string)
        : null;
      const userId = "customer_id" in user ? user.customer_id : user.staff_id;
      await invoke("join_ride_queue", {
        rideId: ride.ride_id,
        customerId: userId,
      });
      setRidePage("queue");
      // Refresh queue data
      const entries: RideQueueEntry[] = await invoke("get_ride_queue", {
        rideId: ride.ride_id,
      });
      setQueueEntries(entries);
    } catch (error) {
      console.error("Failed to join queue:", error);
      alert("Failed to join queue!");
    }
  };

  // Reset function
  const resetToInputPage = () => {
    setConfigId("");
    setRestaurant(null);
    setMenuItems([]);
    setRestaurantCart([]);
    setStore(null);
    setSouvenirs([]);
    setStoreCart([]);
    setRide(null);
    setQueueEntries([]);
    setEntityType("input");
    setRestaurantPage("details");
    setStorePage("details");
    setRidePage("details");
    setError(null);
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      {entityType === "input" && (
        <div className="bg-white rounded-lg shadow-xl p-8 max-w-md mx-auto">
          <h1 className="text-3xl font-bold text-center mb-6">
            Theme Park Access
          </h1>

          <div className="mb-6">
            <label
              htmlFor="configId"
              className="block text-sm font-medium text-gray-700 mb-2"
            >
              Enter ID
            </label>
            <input
              id="configId"
              type="text"
              placeholder="e.g., RE-001, ST-001, RI-001"
              value={configId}
              onChange={(e) => setConfigId(e.target.value)}
              className="w-full p-3 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
            />
            <p className="mt-2 text-sm text-gray-500">
              Enter a unique ID to access restaurants, stores, or rides.
            </p>
          </div>

          <button
            onClick={fetchEntityByConfigId}
            disabled={isLoading || !configId.trim()}
            className={`w-full py-3 rounded-lg font-medium text-white ${
              isLoading || !configId.trim()
                ? "bg-gray-400 cursor-not-allowed"
                : "bg-blue-600 hover:bg-blue-700"
            }`}
          >
            {isLoading ? "Loading..." : "Access"}
          </button>

          {error && (
            <div className="mt-4 p-3 bg-red-100 border border-red-400 text-red-700 rounded-lg">
              {error}
            </div>
          )}
        </div>
      )}

      {/* Restaurant UI */}
      {entityType === "restaurant" && restaurant && (
        <>
          {restaurantPage === "details" && (
            <>
              <div className="flex justify-between items-center mb-6">
                <button
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
                  onClick={resetToInputPage}
                >
                  Enter Different ID
                </button>
                <h1 className="text-3xl font-bold">
                  {restaurant.restaurant_name}
                </h1>
                <div className="w-32"></div> {/* For alignment */}
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                <div className="flex flex-col md:flex-row gap-6">
                  <img
                    src={
                      getImageUrl(restaurant.restaurant_photo) ||
                      "/placeholder.svg"
                    }
                    alt={restaurant.restaurant_name}
                    className="w-full md:w-1/3 h-64 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">
                      {restaurant.restaurant_name}
                    </h2>
                    <p className="text-gray-700 mb-4">
                      {restaurant.restaurant_description}
                    </p>

                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="mb-1">
                          <strong>Location:</strong>{" "}
                          {restaurant.restaurant_location}
                        </p>
                        <p className="mb-1">
                          <strong>Cuisine:</strong>{" "}
                          {restaurant.restaurant_cuisine_type}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1">
                          <strong>Hours:</strong>{" "}
                          {restaurant.restaurant_opening_time} -{" "}
                          {restaurant.restaurant_closing_time}
                        </p>
                        <p className="mb-1">
                          <strong>Status:</strong>
                          <span
                            className={`ml-2 px-2 py-1 rounded ${
                              getRestaurantStatus(restaurant).isOpen
                                ? "bg-green-200 text-green-800"
                                : "bg-red-200 text-red-800"
                            }`}
                          >
                            {getRestaurantStatus(restaurant).message}
                          </span>
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm text-gray-500">
                      Restaurant ID: {restaurant.config_id}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-4">Menu</h2>
                <input
                  type="text"
                  placeholder="Search menu items..."
                  value={menuSearchTerm}
                  onChange={(e) => setMenuSearchTerm(e.target.value)}
                  className="p-2 border rounded w-full mb-6"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {filteredMenuItems.length > 0 ? (
                    filteredMenuItems.map((item) => (
                      <div
                        key={item.menu_item_id}
                        className="border rounded shadow-lg p-4 hover:shadow-xl transition-shadow"
                      >
                        <img
                          src={
                            getImageUrl(item.menu_item_photo) ||
                            "/placeholder.svg"
                          }
                          alt={item.menu_item_name}
                          className="w-full h-48 object-cover rounded mb-4"
                        />
                        <h2 className="text-xl font-bold mb-2">
                          {item.menu_item_name}
                        </h2>
                        <p className="mb-2">
                          <strong>Price:</strong> $
                          {item.menu_item_price.toFixed(2)}
                        </p>
                        <button
                          disabled={!getRestaurantStatus(restaurant).isOpen}
                          onClick={() => {
                            if (getRestaurantStatus(restaurant).isOpen) {
                              addToRestaurantCart(item);
                            }
                          }}
                          className={`w-full py-2 rounded transition ${
                            getRestaurantStatus(restaurant).isOpen
                              ? "bg-green-500 hover:bg-green-600 text-white"
                              : "bg-gray-400 text-gray-700 cursor-not-allowed"
                          }`}
                        >
                          {getRestaurantStatus(restaurant).isOpen
                            ? "Add to Order"
                            : getRestaurantStatus(restaurant).message}
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full text-center text-gray-500">
                      No menu items available for this restaurant.
                    </div>
                  )}
                </div>
              </div>

              {restaurantCart.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-3xl font-bold text-center mb-4">
                    Your Order
                  </h2>
                  <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md mx-auto">
                    <ul className="divide-y divide-gray-300">
                      {restaurantCart.map((ci) => (
                        <li
                          key={ci.menu_item.menu_item_id}
                          className="flex justify-between items-center py-3"
                        >
                          <div className="flex flex-col">
                            <span className="text-lg">
                              {ci.menu_item.menu_item_name}
                            </span>
                            <div className="flex items-center mt-1">
                              <button
                                onClick={() =>
                                  updateRestaurantCartQuantity(
                                    ci.menu_item.menu_item_id,
                                    ci.quantity - 1
                                  )
                                }
                                className="px-2 py-1 bg-gray-200 rounded-l hover:bg-gray-300"
                              >
                                -
                              </button>
                              <span className="px-3 py-1 bg-gray-100">
                                {ci.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateRestaurantCartQuantity(
                                    ci.menu_item.menu_item_id,
                                    ci.quantity + 1
                                  )
                                }
                                className="px-2 py-1 bg-gray-200 rounded-r hover:bg-gray-300"
                              >
                                +
                              </button>
                            </div>
                          </div>
                          <span className="text-lg font-medium">
                            $
                            {(
                              ci.menu_item.menu_item_price * ci.quantity
                            ).toFixed(2)}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 pt-3 border-t border-gray-300 flex justify-between items-center">
                      <span className="text-xl font-bold">Total:</span>
                      <span className="text-xl font-bold">
                        $
                        {restaurantCart
                          .reduce(
                            (total, ci) =>
                              total +
                              ci.menu_item.menu_item_price * ci.quantity,
                            0
                          )
                          .toFixed(2)}
                      </span>
                    </div>
                    <div className="mt-6 flex justify-center">
                      <button
                        disabled={!getRestaurantStatus(restaurant).isOpen}
                        onClick={() => {
                          if (getRestaurantStatus(restaurant).isOpen) {
                            checkoutRestaurant();
                          } else {
                            alert(
                              "This restaurant is not available for orders. " +
                                getRestaurantStatus(restaurant).message
                            );
                          }
                        }}
                        className={`px-8 py-3 rounded-full shadow-lg transition ${
                          getRestaurantStatus(restaurant).isOpen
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

          {restaurantPage === "confirmation" && (
            <>
              <h1 className="text-4xl font-bold text-center mb-8">
                Order Confirmation
              </h1>
              <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md mx-auto">
                <p className="text-center text-green-600 text-2xl font-bold mb-4">
                  Order placed successfully!
                </p>
                <div className="flex justify-center">
                  <button
                    className="px-8 py-3 rounded-full shadow-lg bg-blue-500 text-white hover:bg-blue-600 transition mr-4"
                    onClick={resetToInputPage}
                  >
                    Enter New ID
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* Store UI */}
      {entityType === "store" && store && (
        <>
          {storePage === "details" && (
            <>
              <div className="flex justify-between items-center mb-6">
                <button
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
                  onClick={resetToInputPage}
                >
                  Enter Different ID
                </button>
                <h1 className="text-3xl font-bold">{store.store_name}</h1>
                <div className="w-32"></div> {/* For alignment */}
              </div>

              <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
                <div className="flex flex-col md:flex-row gap-6">
                  <img
                    src={getImageUrl(store.store_photo) || "/placeholder.svg"}
                    alt={store.store_name}
                    className="w-full md:w-1/3 h-64 object-cover rounded-lg"
                  />
                  <div className="flex-1">
                    <h2 className="text-2xl font-bold mb-2">
                      {store.store_name}
                    </h2>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <p className="mb-1">
                          <strong>Location:</strong> {store.store_location}
                        </p>
                      </div>
                      <div>
                        <p className="mb-1">
                          <strong>Hours:</strong> {store.store_opening_time} -{" "}
                          {store.store_closing_time}
                        </p>
                        <p className="mb-1">
                          <strong>Status:</strong>
                          <span
                            className={`ml-2 px-2 py-1 rounded ${
                              getStoreStatus(store).isOpen
                                ? "bg-green-200 text-green-800"
                                : "bg-red-200 text-red-800"
                            }`}
                          >
                            {getStoreStatus(store).message}
                          </span>
                        </p>
                      </div>
                    </div>

                    <p className="mt-4 text-sm text-gray-500">
                      Store ID: {store.config_id}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mb-6">
                <h2 className="text-2xl font-bold mb-4">Souvenirs</h2>
                <input
                  type="text"
                  placeholder="Search souvenirs..."
                  value={souvenirSearchTerm}
                  onChange={(e) => setSouvenirSearchTerm(e.target.value)}
                  className="p-2 border rounded w-full mb-6"
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                  {filteredSouvenirs.length > 0 ? (
                    filteredSouvenirs.map((souvenir) => (
                      <div
                        key={souvenir.souvenir_id}
                        className="border rounded-lg shadow-lg p-4 hover:shadow-xl transition-shadow bg-white"
                      >
                        <img
                          src={
                            getImageUrl(souvenir.souvenir_photo) ||
                            "/placeholder.svg"
                          }
                          alt={souvenir.souvenir_name}
                          className="w-full h-48 object-cover rounded-lg mb-4"
                        />
                        <h2 className="text-2xl font-bold mb-2">
                          {souvenir.souvenir_name}
                        </h2>
                        <p className="text-gray-600 mb-2 text-sm line-clamp-2">
                          {souvenir.souvenir_description}
                        </p>
                        <div className="flex justify-between items-center mb-3">
                          <p className="font-semibold">
                            <span className="text-blue-600">
                              ${souvenir.souvenir_price}
                            </span>
                          </p>
                          <p className="font-semibold">
                            <span
                              className={`${
                                souvenir.souvenir_stock > 0
                                  ? "text-green-600"
                                  : "text-red-600"
                              }`}
                            >
                              {souvenir.souvenir_stock} in stock
                            </span>
                          </p>
                        </div>
                        <button
                          disabled={
                            !getStoreStatus(store).isOpen ||
                            souvenir.souvenir_stock <= 0
                          }
                          onClick={() => {
                            if (
                              getStoreStatus(store).isOpen &&
                              souvenir.souvenir_stock > 0
                            ) {
                              addToStoreCart(souvenir);
                            }
                          }}
                          className={`w-full py-2 rounded transition ${
                            getStoreStatus(store).isOpen &&
                            souvenir.souvenir_stock > 0
                              ? "bg-green-500 hover:bg-green-600 text-white"
                              : "bg-gray-400 text-gray-700 cursor-not-allowed"
                          }`}
                        >
                          {!getStoreStatus(store).isOpen
                            ? getStoreStatus(store).message
                            : souvenir.souvenir_stock <= 0
                            ? "Out of Stock"
                            : "Add to Cart"}
                        </button>
                      </div>
                    ))
                  ) : (
                    <div className="col-span-full text-center text-gray-500">
                      No souvenirs available for this store.
                    </div>
                  )}
                </div>
              </div>

              {storeCart.length > 0 && (
                <div className="mt-8">
                  <h2 className="text-3xl font-bold text-center mb-4">
                    Your Cart
                  </h2>
                  <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md mx-auto">
                    <ul className="divide-y divide-gray-300">
                      {storeCart.map((ci) => (
                        <li
                          key={ci.souvenir.souvenir_id}
                          className="flex justify-between items-center py-2"
                        >
                          <div className="flex flex-col">
                            <span className="text-lg">
                              {ci.souvenir.souvenir_name}
                            </span>
                            <div className="flex items-center mt-1">
                              <button
                                onClick={() =>
                                  updateStoreCartQuantity(
                                    ci.souvenir.souvenir_id,
                                    ci.quantity - 1
                                  )
                                }
                                className="px-2 py-1 bg-gray-200 rounded-l hover:bg-gray-300"
                              >
                                -
                              </button>
                              <span className="px-3 py-1 bg-gray-100">
                                {ci.quantity}
                              </span>
                              <button
                                onClick={() =>
                                  updateStoreCartQuantity(
                                    ci.souvenir.souvenir_id,
                                    ci.quantity + 1
                                  )
                                }
                                className="px-2 py-1 bg-gray-200 rounded-r hover:bg-gray-300"
                                disabled={
                                  ci.quantity >= ci.souvenir.souvenir_stock
                                }
                              >
                                +
                              </button>
                            </div>
                          </div>
                          <span className="text-lg font-medium">
                            $
                            {(ci.souvenir.souvenir_price * ci.quantity).toFixed(
                              2
                            )}
                          </span>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-4 pt-3 border-t border-gray-300 flex justify-between items-center">
                      <span className="text-xl font-bold">Total:</span>
                      <span className="text-xl font-bold">
                        $
                        {storeCart
                          .reduce(
                            (total, ci) =>
                              total + ci.souvenir.souvenir_price * ci.quantity,
                            0
                          )
                          .toFixed(2)}
                      </span>
                    </div>
                    <div className="mt-6 flex justify-center">
                      <button
                        disabled={!getStoreStatus(store).isOpen}
                        onClick={() => {
                          if (getStoreStatus(store).isOpen) {
                            checkoutStore();
                          } else {
                            alert(
                              "This store is not available for purchases. " +
                                getStoreStatus(store).message
                            );
                          }
                        }}
                        className={`px-8 py-3 rounded-full shadow-lg transition ${
                          getStoreStatus(store).isOpen
                            ? "bg-gradient-to-r from-blue-500 to-purple-500 text-white hover:from-blue-600 hover:to-purple-600"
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

          {storePage === "confirmation" && (
            <>
              <h1 className="text-4xl font-bold text-center mb-8">
                Purchase Confirmation
              </h1>
              <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md mx-auto">
                <p className="text-center text-green-600 text-2xl font-bold mb-4">
                  Souvenirs purchased successfully!
                </p>
                <div className="flex justify-center">
                  <button
                    className="px-8 py-3 rounded-full shadow-lg bg-blue-500 text-white hover:bg-blue-600 transition"
                    onClick={resetToInputPage}
                  >
                    Enter New ID
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}

      {/* Ride UI */}
      {entityType === "ride" && ride && (
        <>
          {ridePage === "details" && (
            <>
              <div className="flex justify-between items-center mb-6">
                <button
                  className="px-4 py-2 bg-gray-200 hover:bg-gray-300 rounded-lg transition"
                  onClick={resetToInputPage}
                >
                  Enter Different ID
                </button>
                <h1 className="text-3xl font-bold">{ride.ride_name}</h1>
                <div className="w-32"></div> {/* For alignment */}
              </div>

              <div className="max-w-4xl mx-auto p-6 bg-white shadow-lg rounded">
                <div className="flex flex-col md:flex-row gap-4">
                  <img
                    src={getImageUrl(ride.ride_photo) || "/placeholder.svg"}
                    alt={ride.ride_name}
                    className="w-full md:w-1/2 h-40 object-cover rounded"
                  />
                  <div className="flex-1">
                    <h1 className="text-3xl font-bold">{ride.ride_name}</h1>
                    <p className="mt-2 text-gray-600">
                      {ride.ride_description}
                    </p>
                    <p className="mt-2 font-bold">
                      Price: ${ride.ride_price.toFixed(2)}
                    </p>
                    <p className="text-sm text-gray-500">
                      {ride.ride_opening_time} - {ride.ride_closing_time}
                    </p>
                    <p className="mt-2">
                      <strong>Status:</strong>{" "}
                      <span
                        className={`ml-1 px-2 py-1 rounded ${
                          getRideStatus(ride).isOpen
                            ? "bg-green-200 text-green-800"
                            : "bg-red-200 text-red-800"
                        }`}
                      >
                        {getRideStatus(ride).message}
                      </span>
                    </p>
                    <div className="mt-4">
                      <h2 className="text-xl font-bold">Queue</h2>
                      <p>
                        <strong>Total Queue:</strong> {queueEntries.length}
                      </p>
                      <button
                        onClick={joinRideQueue}
                        disabled={!getRideStatus(ride).isOpen}
                        className={`mt-2 w-full py-2 rounded transition ${
                          !getRideStatus(ride).isOpen
                            ? "bg-gray-400 text-white cursor-not-allowed"
                            : "bg-blue-500 text-white hover:bg-blue-600"
                        }`}
                      >
                        {getRideStatus(ride).isOpen
                          ? "Join Queue"
                          : getRideStatus(ride).message}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </>
          )}

          {ridePage === "queue" && (
            <>
              <h1 className="text-4xl font-bold text-center mb-8">
                Queue Confirmation
              </h1>
              <div className="bg-white rounded-xl shadow-2xl p-6 max-w-md mx-auto">
                <p className="text-center text-green-600 text-2xl font-bold mb-4">
                  You have successfully joined the queue!
                </p>
                <p className="text-center mb-4">
                  <strong>Total Queue:</strong> {queueEntries.length}
                </p>
                <div className="flex justify-center">
                  <button
                    className="px-8 py-3 rounded-full shadow-lg bg-blue-500 text-white hover:bg-blue-600 transition"
                    onClick={resetToInputPage}
                  >
                    Enter New ID
                  </button>
                </div>
              </div>
            </>
          )}
        </>
      )}
    </div>
  );
}
