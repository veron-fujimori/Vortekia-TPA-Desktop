// Common types for both restaurants and rides
export interface Restaurant {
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

export interface MenuItem {
  menu_item_id: number;
  menu_item_name: string;
  menu_item_photo: number[];
  menu_item_price: number;
  restaurant_id: number;
}

export interface CartItem {
  menu_item: MenuItem;
  quantity: number;
}

export interface Ride {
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
}

export interface RideQueueEntry {
  id: number;
  ride_id: number;
  customer_id: number;
  queue_position: number;
  joined_at: string;
}
