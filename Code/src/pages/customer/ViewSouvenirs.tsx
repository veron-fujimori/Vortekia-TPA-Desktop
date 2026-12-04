import { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";
import { useNavigate } from "react-router-dom";

interface Souvenir {
  souvenir_id: number;
  souvenir_name: string;
  souvenir_description: string;
  souvenir_photo: number[];
  souvenir_photoType: string;
  souvenir_price: number;
  souvenir_stock: number;
}

export default function ViewSouvenirs() {
  const navigate = useNavigate();
  const [souvenirs, setSouvenirs] = useState<Souvenir[]>([]);

  useEffect(() => {
    async function fetchSouvenirs() {
      try {
        const result = await invoke<Souvenir[]>("get_all_souvenirs");
        if (Array.isArray(result)) {
          setSouvenirs(result);
        } else {
          console.error("Unexpected API response:", result);
          setSouvenirs([]);
        }
      } catch (error) {
        console.error("Failed to fetch souvenirs:", error);
        setSouvenirs([]);
      }
    }
    fetchSouvenirs();
  }, []);

  const getImageUrl = (photoData: number[]): string => {
    const uint8Array = new Uint8Array(photoData);
    const blob = new Blob([uint8Array], { type: "image/*" });
    return URL.createObjectURL(blob);
  };

  return (
    <div className="max-w-5xl mx-auto py-10 px-6">
      <h1 className="text-4xl font-bold text-center mb-10 text-gray-800">
        Souvenir Gallery
      </h1>

      {souvenirs.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {souvenirs.map((souvenir) => (
            <div
              key={souvenir.souvenir_id}
              className="border rounded-lg shadow-lg p-4 bg-white transition-transform transform hover:scale-105 hover:shadow-2xl"
            >
              <img
                src={getImageUrl(souvenir.souvenir_photo)}
                alt={souvenir.souvenir_name}
                className="w-full h-52 object-cover rounded-lg mb-4 cursor-pointer"
                onClick={() =>
                  navigate(
                    `/customer-buySouvenirs?selected=${souvenir.souvenir_id}`
                  )
                }
              />
              <h2 className="text-2xl font-bold text-gray-700">
                {souvenir.souvenir_name}
              </h2>
              {/* <p className="text-gray-600 mb-2 text-sm">
                {souvenir.souvenir_description}
              </p> */}
              <div className="flex justify-between items-center text-gray-700">
                <p className="font-semibold">
                  <span className="text-blue-600">
                    ${souvenir.souvenir_price}
                  </span>
                </p>
                <p className="font-semibold">
                  <span className="text-green-600">
                    {souvenir.souvenir_stock} in stock
                  </span>
                </p>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="text-center text-gray-500 text-xl mt-6">
          No souvenirs available
        </div>
      )}
    </div>
  );
}
