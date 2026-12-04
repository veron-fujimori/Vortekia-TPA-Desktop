import React, { useEffect, useState } from "react";
import { invoke } from "@tauri-apps/api/core";

interface Store {
  store_id: number;
  store_name: string;
  souvenir_details: string;
  store_photo: number[];
  store_photo_type: string;
  store_location: string;
  store_opening_time: string;
  store_closing_time: string;
  store_status: string;
  sales_id?: string;
}

interface Staff {
  staff_id: string;
  staff_name: string;
  password: string;
  role: string;
}

const ViewAssignedSalesStore: React.FC = () => {
  const [stores, setStores] = useState<Store[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string>("");

  const getImageUrl = (photoData: number[]): string => {
    const uint8Array = new Uint8Array(photoData);
    const blob = new Blob([uint8Array], { type: "image/*" });
    return URL.createObjectURL(blob);
  };

  useEffect(() => {
    const fetchStores = async () => {
      try {
        const staffData = localStorage.getItem("staff");
        if (!staffData)
          throw new Error("No staff information found in local storage.");
        const staff: Staff = JSON.parse(staffData);
        if (staff.role !== "sales associate") throw new Error("Access denied");
        const result: Store[] = await invoke("get_assigned_stores_for_sales", {
          salesId: staff.staff_id,
        });
        setStores(result);
      } catch (err) {
        console.error(err);
        setError(
          err instanceof Error ? err.message : "Unknown error occurred."
        );
      } finally {
        setLoading(false);
      }
    };
    fetchStores();
  }, []);

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (stores.length === 0) return <div>No stores assigned to you.</div>;

  return (
    <div className="assigned-stores" style={{ padding: "20px" }}>
      <h1>Your Assigned Stores</h1>
      {stores.map((store) => (
        <div
          key={store.store_id}
          style={{
            marginBottom: "20px",
            border: "1px solid #ccc",
            padding: "10px",
            borderRadius: "8px",
          }}
        >
          {store.store_photo && store.store_photo.length > 0 && (
            <img
              src={getImageUrl(store.store_photo)}
              alt={store.store_name}
              style={{
                maxWidth: "100%",
                height: "auto",
                marginBottom: "20px",
              }}
            />
          )}
          <p>
            <strong>Name:</strong> {store.store_name}
          </p>
          <p>
            <strong>Souvenir Details:</strong> {store.souvenir_details}
          </p>
          <p>
            <strong>Location:</strong> {store.store_location}
          </p>
          <p>
            <strong>Hours:</strong> {store.store_opening_time} -{" "}
            {store.store_closing_time}
          </p>
          <p>
            <strong>Status:</strong> {store.store_status}
          </p>
        </div>
      ))}
    </div>
  );
};

export default ViewAssignedSalesStore;
