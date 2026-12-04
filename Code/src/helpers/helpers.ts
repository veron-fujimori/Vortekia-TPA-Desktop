import type { Restaurant } from "../types/types";

export const getImageUrl = (photoData: number[]): string => {
  if (!photoData || photoData.length === 0) {
    return "https://via.placeholder.com/300?text=No+Image";
  }
  const uint8Array = new Uint8Array(photoData);
  const blob = new Blob([uint8Array], { type: "image/*" });
  return URL.createObjectURL(blob);
};

export const formatTime = (time: string) => {
  // Formats a time string (HH:MM) into a locale-specific time string.
  return new Date(`2000-01-01T${time}`).toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });
};

export const formatPrice = (price: number) => {
  return `$${price.toFixed(2)}`;
};

export const isVenueOpen = (
  venue: {
    restaurant_opening_time: string;
    restaurant_closing_time: string;
    chef_id?: number | null;
    waiter_id?: number | null;
  },
  currentTime: Date
): boolean => {
  // If either opening or closing time is missing, venue is closed.
  if (!venue.restaurant_opening_time || !venue.restaurant_closing_time) {
    return false;
  }

  // Check if both chef and waiter are assigned.
  const hasStaff = venue.chef_id != null && venue.waiter_id != null;
  if (!hasStaff) return false;

  // Calculate minutes since midnight for the current time.
  const currentMinutes = currentTime.getHours() * 60 + currentTime.getMinutes();

  // Parse the opening time.
  const [openHour, openMinute] = venue.restaurant_opening_time
    .split(":")
    .map(Number);
  const openingMinutes = openHour * 60 + openMinute;

  // Parse the closing time.
  const [closeHour, closeMinute] = venue.restaurant_closing_time
    .split(":")
    .map(Number);
  const closingMinutes = closeHour * 60 + closeMinute;

  // If closing time is less than or equal to opening time,
  // assume the restaurant operates past midnight.
  if (closingMinutes <= openingMinutes) {
    return currentMinutes >= openingMinutes || currentMinutes < closingMinutes;
  } else {
    return currentMinutes >= openingMinutes && currentMinutes < closingMinutes;
  }
};
