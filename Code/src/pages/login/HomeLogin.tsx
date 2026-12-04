"use client";

import { Link } from "react-router-dom";
import { useEffect } from "react";

export default function Home() {
  useEffect(() => {
    localStorage.clear();
  }, []);

  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-md mx-auto bg-white rounded shadow-sm p-6">
        <header className="mb-6">
          <h1 className="text-2xl font-bold text-center">Vortekia Park</h1>
        </header>
        <main>
          <p className="mb-6 text-center">Select your login type:</p>

          <div className="space-y-4">
            <Link to="/login/customer" className="block w-full">
              <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-3 px-4 rounded text-center">
                Visitor Access
              </button>
            </Link>

            <Link to="/login/staff" className="block w-full">
              <button className="w-full bg-gray-600 hover:bg-gray-700 text-white py-3 px-4 rounded text-center">
                Staff Access
              </button>
            </Link>

            <Link to="/developert" className="block w-full">
              <button className="w-full bg-purple-600 hover:bg-purple-700 text-white py-3 px-4 rounded text-center">
                Developer Tools
              </button>
            </Link>
          </div>
        </main>
      </div>
    </div>
  );
}
