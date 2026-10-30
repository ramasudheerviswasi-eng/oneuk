export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  __InternalSupabase: {
    PostgrestVersion: "14.18";
  };
  public: {
    Tables: {
      checkouts: {
        Row: {
          created_at: string;
          customer_name: string;
          customer_phone: string;
          grand_total: number;
          id: string;
          pickup_code: string;
          pickup_time: string;
          user_id: string | null;
          order_type: "pickup" | "delivery";
          delivery_address: string | null;
          delivery_postcode: string | null;
          delivery_fee: number;
        };
        Insert: {
          created_at?: string;
          customer_name: string;
          customer_phone: string;
          grand_total: number;
          id?: string;
          pickup_code: string;
          pickup_time: string;
          user_id?: string | null;
          order_type?: "pickup" | "delivery";
          delivery_address?: string | null;
          delivery_postcode?: string | null;
          delivery_fee?: number;
        };
        Update: {
          created_at?: string;
          customer_name?: string;
          customer_phone?: string;
          grand_total?: number;
          id?: string;
          pickup_code?: string;
          pickup_time?: string;
          user_id?: string | null;
          order_type?: "pickup" | "delivery";
          delivery_address?: string | null;
          delivery_postcode?: string | null;
          delivery_fee?: number;
        };
        Relationships: [];
      };
      marketplace_settings: {
        Row: {
          id: string;
          delivery_enabled: boolean;
          delivery_fee: number;
          free_delivery_threshold: number;
          max_delivery_radius_miles: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          delivery_enabled?: boolean;
          delivery_fee?: number;
          free_delivery_threshold?: number;
          max_delivery_radius_miles?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          delivery_enabled?: boolean;
          delivery_fee?: number;
          free_delivery_threshold?: number;
          max_delivery_radius_miles?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      master_products: {
        Row: {
          brand: string;
          category: string;
          category_icon: string;
          created_at: string;
          id: string;
          image_url: string | null;
          name: string;
          pack_size: string;
        };
        Insert: {
          brand?: string;
          category: string;
          category_icon?: string;
          created_at?: string;
          id?: string;
          image_url?: string | null;
          name: string;
          pack_size: string;
        };
        Update: {
          brand?: string;
          category?: string;
          category_icon?: string;
          created_at?: string;
          id?: string;
          image_url?: string | null;
          name?: string;
          pack_size?: string;
        };
        Relationships: [];
      };
      order_items: {
        Row: {
          created_at: string;
          id: string;
          line_total: number;
          master_product_id: string;
          pack_size: string;
          product_brand: string | null;
          product_name: string;
          quantity: number;
          store_order_id: string;
          unit_price: number;
        };
        Insert: {
          created_at?: string;
          id?: string;
          line_total: number;
          master_product_id: string;
          pack_size: string;
          product_brand?: string | null;
          product_name: string;
          quantity: number;
          store_order_id: string;
          unit_price: number;
        };
        Update: {
          created_at?: string;
          id?: string;
          line_total?: number;
          master_product_id?: string;
          pack_size?: string;
          product_brand?: string | null;
          product_name?: string;
          quantity?: number;
          store_order_id?: string;
          unit_price?: number;
        };
        Relationships: [
          {
            foreignKeyName: "order_items_master_product_id_fkey";
            columns: ["master_product_id"];
            isOneToOne: false;
            referencedRelation: "master_products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "order_items_store_order_id_fkey";
            columns: ["store_order_id"];
            isOneToOne: false;
            referencedRelation: "store_orders";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          created_at: string;
          full_name: string | null;
          id: string;
          phone: string | null;
          role: Database["public"]["Enums"]["user_role"];
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          full_name?: string | null;
          id: string;
          phone?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          full_name?: string | null;
          id?: string;
          phone?: string | null;
          role?: Database["public"]["Enums"]["user_role"];
          updated_at?: string;
        };
        Relationships: [];
      };
      store_inventory: {
        Row: {
          created_at: string;
          id: string;
          is_available: boolean;
          master_product_id: string;
          price: number;
          store_id: string;
          updated_at: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_available?: boolean;
          master_product_id: string;
          price: number;
          store_id: string;
          updated_at?: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_available?: boolean;
          master_product_id?: string;
          price?: number;
          store_id?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_inventory_master_product_id_fkey";
            columns: ["master_product_id"];
            isOneToOne: false;
            referencedRelation: "master_products";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_inventory_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      store_orders: {
        Row: {
          checkout_id: string;
          created_at: string;
          id: string;
          rejection_reason: string | null;
          status: Database["public"]["Enums"]["order_status"];
          store_id: string;
          subtotal: number;
          updated_at: string;
        };
        Insert: {
          checkout_id: string;
          created_at?: string;
          id?: string;
          rejection_reason?: string | null;
          status?: Database["public"]["Enums"]["order_status"];
          store_id: string;
          subtotal: number;
          updated_at?: string;
        };
        Update: {
          checkout_id?: string;
          created_at?: string;
          id?: string;
          rejection_reason?: string | null;
          status?: Database["public"]["Enums"]["order_status"];
          store_id?: string;
          subtotal?: number;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "store_orders_checkout_id_fkey";
            columns: ["checkout_id"];
            isOneToOne: false;
            referencedRelation: "checkouts";
            referencedColumns: ["id"];
          },
          {
            foreignKeyName: "store_orders_store_id_fkey";
            columns: ["store_id"];
            isOneToOne: false;
            referencedRelation: "stores";
            referencedColumns: ["id"];
          },
        ];
      };
      stores: {
        Row: {
          address_line1: string;
          city: string;
          created_at: string;
          description: string | null;
          id: string;
          lat: number;
          lng: number;
          logo_url: string | null;
          name: string;
          owner_id: string | null;
          phone: string;
          postcode: string;
          status: Database["public"]["Enums"]["store_status"];
          updated_at: string;
        };
        Insert: {
          address_line1: string;
          city: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          lat: number;
          lng: number;
          logo_url?: string | null;
          name: string;
          owner_id?: string | null;
          phone: string;
          postcode: string;
          status?: Database["public"]["Enums"]["store_status"];
          updated_at?: string;
        };
        Update: {
          address_line1?: string;
          city?: string;
          created_at?: string;
          description?: string | null;
          id?: string;
          lat?: number;
          lng?: number;
          logo_url?: string | null;
          name?: string;
          owner_id?: string | null;
          phone?: string;
          postcode?: string;
          status?: Database["public"]["Enums"]["store_status"];
          updated_at?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      get_nearby_stores: {
        Args: { radius_miles?: number; user_lat: number; user_lng: number };
        Returns: {
          address_line1: string;
          city: string;
          description: string;
          distance_miles: number;
          id: string;
          lat: number;
          lng: number;
          name: string;
          phone: string;
          postcode: string;
          status: Database["public"]["Enums"]["store_status"];
        }[];
      };
      search_nearby_products: {
        Args: {
          radius_miles?: number;
          search_term?: string;
          user_lat: number;
          user_lng: number;
        };
        Returns: {
          category: string;
          category_icon: string;
          distance_miles: number;
          inventory_id: string;
          is_available: boolean;
          master_product_id: string;
          pack_size: string;
          price: number;
          product_brand: string;
          product_name: string;
          store_address: string;
          store_id: string;
          store_name: string;
        }[];
      };
      search_nearby_products_v2: {
        Args: {
          radius_miles?: number;
          search_term?: string;
          user_lat: number;
          user_lng: number;
        };
        Returns: {
          category: string;
          category_icon: string;
          distance_miles: number;
          image_url: string | null;
          inventory_id: string;
          is_available: boolean;
          master_product_id: string;
          pack_size: string;
          price: number;
          product_brand: string;
          product_name: string;
          store_address: string;
          store_id: string;
          store_logo_url: string | null;
          store_name: string;
        }[];
      };
      register_store_owner_account: {
        Args: {
          p_address_line1: string;
          p_city: string;
          p_email: string;
          p_full_name: string;
          p_lat: number;
          p_lng: number;
          p_password: string;
          p_phone: string;
          p_postcode: string;
          p_store_name: string;
        };
        Returns: {
          success: boolean;
          message?: string;
          user_id?: string;
          store_id?: string;
        };
      };
      provision_admin_account: {
        Args: {
          p_email: string;
          p_password: string;
          p_full_name?: string;
        };
        Returns: {
          success: boolean;
          message?: string;
          user_id?: string;
          is_new?: boolean;
        };
      };
      get_customer_checkout_pass: {
        Args: {
          p_checkout_id: string;
        };
        Returns: Json;
      };
      search_customer_orders: {
        Args: {
          p_query: string;
        };
        Returns: Json;
      };
      cancel_customer_checkout: {
        Args: {
          p_checkout_id: string;
          p_reason?: string;
        };
        Returns: Json;
      };
      place_multistore_checkout: {
        Args: {
          p_customer_name: string;
          p_customer_phone: string;
          p_pickup_time: string;
          p_pickup_code: string;
          p_order_type?: string;
          p_delivery_address?: string | null;
          p_delivery_postcode?: string | null;
          p_delivery_fee?: number;
          p_user_id?: string | null;
          p_items?: Json;
        };
        Returns: Json;
      };
    };
    Enums: {
      order_status: "pending" | "accepted" | "ready" | "out_for_delivery" | "completed" | "rejected";
      store_status: "pending" | "approved" | "suspended";
      user_role: "customer" | "store_owner" | "admin";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};
