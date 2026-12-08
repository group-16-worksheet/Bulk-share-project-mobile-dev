export type GroupPurchase = {
  id: string;
  title: string;
  description: string | null;
  product_id: string;
  target_quantity: number;
  current_quantity: number;
  price_per_unit: number;
  currency: string;
  status: 'open' | 'funded' | 'processing' | 'completed' | 'cancelled';
  closes_at: string | null;
  created_at: string;
  products?: { name: string; image_url: string | null; unit: string; pack_size: number | null } | null;
};
