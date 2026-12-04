"use client";

import { useState, type ChangeEvent, type FormEvent } from "react";
import { invoke } from "@tauri-apps/api/core";

interface CreateItemFormData {
  name: string;
  itemType: string;
  color: string;
  lastSeenLocation: string;
  owner: string;
}

export default function CreateLostFoundItem() {
  const [formData, setFormData] = useState<CreateItemFormData>({
    name: "",
    itemType: "",
    color: "",
    lastSeenLocation: "",
    owner: "",
  });

  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleChange = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await invoke("create_lost_found_item", { ...formData });
      setFormData({
        name: "",
        itemType: "",
        color: "",
        lastSeenLocation: "",
        owner: "",
      });
    } catch (error) {
      alert("Error: " + error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-100">
      <div className="max-w-lg w-full bg-white p-6 rounded-lg shadow-md">
        <h2 className="text-2xl font-semibold text-gray-800 text-center mb-4">
          Lost & Found Submission
        </h2>
        <p className="text-sm text-gray-500 text-center mb-6">
          Report a lost item and help find its owner.
        </p>

        <form onSubmit={handleSubmit} className="space-y-4">
          {(Object.keys(formData) as Array<keyof CreateItemFormData>).map(
            (field) => (
              <div key={field}>
                <label className="block text-gray-700 text-sm font-medium capitalize">
                  {field.replace(/([A-Z])/g, " $1")}
                </label>
                <input
                  name={field}
                  value={formData[field]}
                  onChange={handleChange}
                  placeholder={`Enter ${field}`}
                  className="w-full p-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
              </div>
            )
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full py-2 px-4 bg-blue-600 text-white font-medium rounded-md hover:bg-blue-500 transition-all"
          >
            {isSubmitting ? "Submitting..." : "Create Item"}
          </button>
        </form>
      </div>
    </div>
  );
}
