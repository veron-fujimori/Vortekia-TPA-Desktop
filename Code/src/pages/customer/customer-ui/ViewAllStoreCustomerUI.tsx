import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Store {
  store_id: number;
  store_name: string;
  store_photo: number[];
  store_location: string;
  store_opening_time: string;
  store_closing_time: string;
  sales_id?: number | null;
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

interface CartItem {
  souvenir: Souvenir;
  quantity: number;
}

export default function ViewAllStoreCustomerUI() {
  const [page, setPage] = useState<"list" | "souvenirs" | "confirmation">(
    "list"
  );
  const [stores, setStores] = useState<Store[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [openFilter, setOpenFilter] = useState("All");
  const [currentTime, setCurrentTime] = useState(new Date());
  const [selectedStore, setSelectedStore] = useState<Store | null>(null);
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);
  const [souvenirSearchTerm, setSouvenirSearchTerm] = useState("");
  const [cart, setCart] = useState<CartItem[]>([]);

  useEffect(() => {
    const interval = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    async function fetchStores() {
      try {
        const result = await invoke<Store[]>("get_all_stores");
        setStores(result);
      } catch (error) {
        console.error("Error fetching stores:", error);
      }
    }
    fetchStores();
  }, []);

  useEffect(() => {
    async function fetchSouvenirs() {
      if (selectedStore) {
        try {
          const result = await invoke<Souvenir[]>("get_souvenirs_by_store", {
            storeId: selectedStore.store_id,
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
  }, [selectedStore]);

  const getImageUrl = (photoData: number[]): string => {
    return URL.createObjectURL(
      new Blob([new Uint8Array(photoData)], { type: "image/*" })
    );
  };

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

  const filteredStores = stores.filter((store) => {
    const matchesSearch =
      store.store_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      store.store_location.toLowerCase().includes(searchTerm.toLowerCase());
    const status = getStoreStatus(store);
    const matchesOpenFilter =
      openFilter === "All" ||
      (openFilter === "Open" && status.isOpen) ||
      (openFilter === "Closed" && !status.isOpen);
    return matchesSearch && matchesOpenFilter;
  });

  const filteredSouvenirs = souvenirs.filter((souvenir) =>
    souvenir.souvenir_name
      .toLowerCase()
      .includes(souvenirSearchTerm.toLowerCase())
  );

  const addToCart = (souvenir: Souvenir) => {
    setCart((prev) => {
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

  const updateCartQuantity = (souvenirId: number, newQuantity: number) => {
    if (newQuantity <= 0) {
      setCart(cart.filter((item) => item.souvenir.souvenir_id !== souvenirId));
    } else {
      setCart(
        cart.map((item) =>
          item.souvenir.souvenir_id === souvenirId
            ? { ...item, quantity: newQuantity }
            : item
        )
      );
    }
  };

  const checkout = async () => {
    if (!selectedStore || cart.length === 0) {
      alert("No items in cart.");
      return;
    }
    if (!getStoreStatus(selectedStore).isOpen) {
      alert(
        "This store is not available for purchases. " +
          getStoreStatus(selectedStore).message
      );
      return;
    }
    try {
      const orderItems = cart.map((ci) => ({
        souvenir_id: ci.souvenir.souvenir_id,
        quantity: ci.quantity,
      }));
      const user = localStorage.getItem("user")
        ? JSON.parse(localStorage.getItem("user") as string)
        : null;
      const userId = "customer_id" in user ? user.customer_id : user.staff_id;
      const orderData = {
        store_id: selectedStore.store_id,
        customer_id: userId,
        items: orderItems,
      };
      console.log("Order data:", orderData);
      await invoke("place_souvenir_order", { orderData });
      setPage("confirmation");
      setCart([]);
    } catch (error) {
      console.error("Order failed:", error);
      alert("Order failed!");
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-8 px-4">
      {page === "list" && (
        <>
          <h1 className="text-4xl font-bold text-center mb-8">
            Souvenir Stores
          </h1>
          <div className="flex flex-col md:flex-row gap-4 justify-between mb-6">
            <input
              type="text"
              placeholder="Search stores..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="p-3 border rounded-lg w-full md:w-1/3"
            />
            <select
              value={openFilter}
              onChange={(e) => setOpenFilter(e.target.value)}
              className="p-3 border rounded-lg w-full md:w-1/3"
            >
              <option value="All">All Status</option>
              <option value="Open">Open</option>
              <option value="Closed">Closed</option>
            </select>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {filteredStores.length > 0 ? (
              filteredStores.map((store) => {
                const status = getStoreStatus(store);
                return (
                  <div
                    key={store.store_id}
                    className={`border rounded-lg shadow-lg p-6 cursor-pointer transition-shadow ${
                      status.isOpen ? "" : "bg-gray-100"
                    }`}
                    onClick={() => {
                      setSelectedStore(store);
                      setSouvenirSearchTerm("");
                      setCart([]);
                      setPage("souvenirs");
                    }}
                  >
                    <img
                      src={getImageUrl(store.store_photo)}
                      alt={store.store_name}
                      className="w-full h-56 object-cover rounded-lg mb-4"
                    />
                    <h2 className="text-2xl font-bold mb-2">
                      {store.store_name}
                    </h2>
                    <p className="mb-1">
                      <strong>Location:</strong> {store.store_location}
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
                      Opens at: {store.store_opening_time} | Closes at:{" "}
                      {store.store_closing_time}
                    </p>
                  </div>
                );
              })
            ) : (
              <div className="col-span-2 text-center text-gray-500">
                No stores available matching your criteria.
              </div>
            )}
          </div>
        </>
      )}

      {page === "souvenirs" && selectedStore && (
        <>
          <button
            className="mb-4 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 transition"
            onClick={() => {
              setSelectedStore(null);
              setCart([]);
              setPage("list");
            }}
          >
            Back to Stores
          </button>
          <h1 className="text-4xl font-bold text-center mb-8">
            {selectedStore.store_name} Souvenirs
          </h1>
          <div className="mb-6">
            <input
              type="text"
              placeholder="Search souvenirs..."
              value={souvenirSearchTerm}
              onChange={(e) => setSouvenirSearchTerm(e.target.value)}
              className="p-2 border rounded w-full"
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {filteredSouvenirs.length > 0 ? (
              filteredSouvenirs.map((souvenir) => (
                <div
                  key={souvenir.souvenir_id}
                  className="border rounded-lg shadow-lg p-4 hover:shadow-xl transition-shadow bg-white"
                >
                  <img
                    src={getImageUrl(souvenir.souvenir_photo)}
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
                </div>
              ))
            ) : (
              <div className="col-span-full text-center text-gray-500">
                No souvenirs available for this store.
              </div>
            )}
          </div>
          {cart.length > 0 && (
            <div className="mt-8">
              <h2 className="text-3xl font-bold text-center mb-4">Your Cart</h2>
              <div className="bg-white/90 rounded-xl shadow-2xl p-6 max-w-md mx-auto">
                <ul className="divide-y divide-gray-300">
                  {cart.map((ci) => (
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
                              updateCartQuantity(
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
                              updateCartQuantity(
                                ci.souvenir.souvenir_id,
                                ci.quantity + 1
                              )
                            }
                            className="px-2 py-1 bg-gray-200 rounded-r hover:bg-gray-300"
                            disabled={ci.quantity >= ci.souvenir.souvenir_stock}
                          >
                            +
                          </button>
                        </div>
                      </div>
                      <span className="text-lg font-medium">
                        ${(ci.souvenir.souvenir_price * ci.quantity).toFixed(2)}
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
                          total + ci.souvenir.souvenir_price * ci.quantity,
                        0
                      )
                      .toFixed(2)}
                  </span>
                </div>
                <div className="mt-6 flex justify-center">
                  <button
                    disabled={!getStoreStatus(selectedStore).isOpen}
                    onClick={() => {
                      if (getStoreStatus(selectedStore).isOpen) {
                        checkout();
                      } else {
                        alert(
                          "This store is not available for purchases. " +
                            getStoreStatus(selectedStore).message
                        );
                      }
                    }}
                    className={`px-8 py-3 rounded-full shadow-lg transition ${
                      getStoreStatus(selectedStore).isOpen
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

      {page === "confirmation" && (
        <>
          <h1 className="text-4xl font-bold text-center mb-8">
            Purchase Confirmation
          </h1>
          <div className="bg-white/90 rounded-xl shadow-2xl p-6 max-w-md mx-auto">
            <p className="text-center text-green-600 text-2xl font-bold mb-4">
              Souvenirs purchased successfully!
            </p>
            <div className="flex justify-center">
              <button
                className="px-8 py-3 rounded-full shadow-lg bg-blue-500 text-white hover:bg-blue-600 transition"
                onClick={() => {
                  setSelectedStore(null);
                  setCart([]);
                  setPage("list");
                }}
              >
                Back to Stores
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
