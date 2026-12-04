import { useState, useEffect, ChangeEvent, FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useSearchParams } from "react-router-dom";

interface Souvenir {
  souvenir_id: number;
  souvenir_name: string;
  souvenir_description: string;
  souvenir_photo: number[];
  souvenir_photoType: string;
  souvenir_price: number;
  souvenir_stock: number;
}

export default function BuySouvenir() {
  const [souvenir, setSouvenir] = useState<Souvenir | null>(null);
  const [quantity, setQuantity] = useState(1);
  const [purchaseSuccess, setPurchaseSuccess] = useState(false);
  const [error, setError] = useState("");
  const [searchParams] = useSearchParams();

  useEffect(() => {
    const fetchSouvenir = async () => {
      const selectedId = searchParams.get("selected");
      if (!selectedId) {
        setError("No souvenir selected.");
        return;
      }
      try {
        const result = await invoke<Souvenir>("get_specific_souvenir_detail", {
          souvenirId: Number(selectedId),
        });
        setSouvenir(result);
      } catch (err) {
        console.error("Failed to fetch souvenir:", err);
        setError("Failed to load souvenir details.");
      }
    };
    fetchSouvenir();
  }, [searchParams]);

  const getImageUrl = (photoData: number[]): string => {
    const uint8Array = new Uint8Array(photoData);
    const blob = new Blob([uint8Array], { type: "image/*" });
    return URL.createObjectURL(blob);
  };

  const handleQuantityChange = (e: ChangeEvent<HTMLInputElement>) => {
    const value = parseInt(e.target.value, 10);
    setQuantity(value > 0 ? value : 1);
  };

  const handlePurchase = async (e: FormEvent) => {
    e.preventDefault();
    if (!souvenir) return;
    setError("");
    setPurchaseSuccess(false);
    const user = localStorage.getItem("user")
      ? JSON.parse(localStorage.getItem("user") as string)
      : null;
    const userId = "customer_id" in user ? user.customer_id : user.staff_id;
    try {
      await invoke("buy_souvenir", {
        souvenirId: souvenir.souvenir_id,
        quantity: quantity,
        customerId: userId,
      });
      setPurchaseSuccess(true);
      const updatedSouvenir = await invoke<Souvenir>(
        "get_specific_souvenir_detail",
        { souvenirId: souvenir.souvenir_id }
      );
      setSouvenir(updatedSouvenir);
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : String(err);
      setError(
        `Purchase failed: ${errorMessage.replace("Custom Error: ", "")}`
      );
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4">
      <div className="bg-white shadow-lg p-6 rounded-lg">
        {error && (
          <div className="bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-4 rounded">
            <p>{error}</p>
          </div>
        )}
        {souvenir && (
          <>
            {purchaseSuccess && (
              <div className="bg-green-100 border-l-4 border-green-500 text-green-700 p-4 mb-4 rounded">
                <p>Purchase successful!</p>
              </div>
            )}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="flex flex-col items-center">
                <img
                  src={getImageUrl(souvenir.souvenir_photo)}
                  alt={souvenir.souvenir_name}
                  className="w-full max-w-xs h-auto object-cover rounded-lg mb-4"
                />
                <h3 className="text-xl font-semibold">
                  {souvenir.souvenir_name}
                </h3>
                {souvenir.souvenir_description && (
                  <p className="text-gray-600 mt-2">
                    {souvenir.souvenir_description}
                  </p>
                )}
                <p className="text-gray-600 mt-2">
                  Price: ${souvenir.souvenir_price}
                </p>
                <p className="text-gray-600">
                  Stock: {souvenir.souvenir_stock} units
                </p>
              </div>

              <form onSubmit={handlePurchase} className="space-y-4">
                <div>
                  <label className="block font-medium mb-1">Quantity</label>
                  <input
                    type="number"
                    value={quantity}
                    onChange={handleQuantityChange}
                    className="w-full p-2 border rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    min="1"
                    max={souvenir.souvenir_stock}
                    required
                  />
                </div>

                <div className="pt-4">
                  <button
                    type="submit"
                    className="w-full p-3 rounded-md text-white font-medium bg-blue-500 hover:bg-blue-600 transition-colors"
                  >
                    Buy Now
                  </button>
                </div>
              </form>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
