export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];
export type UserRole = 'customer' | 'admin';
export type ProductStatus = 'draft' | 'active' | 'archived';
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'refunded';
export type PaymentStatus = 'pending' | 'authorized' | 'paid' | 'failed' | 'refunded' | 'partially_refunded';
export type DiscountType = 'percentage' | 'fixed';

type Row<T> = { Row: T; Insert: Partial<T> & Record<string, unknown>; Update: Partial<T> & Record<string, unknown>; Relationships: [] };
export interface Database {
  public: { Tables: {
    profiles: Row<{ id:string; email:string; full_name:string|null; phone:string|null; avatar_path:string|null; role:UserRole; marketing_opt_in:boolean; created_at:string; updated_at:string }>;
    addresses: Row<{ id:string; user_id:string; label:string; recipient_name:string; line1:string; line2:string|null; city:string; state:string|null; postal_code:string; country_code:string; phone:string|null; is_default:boolean; created_at:string; updated_at:string }>;
    categories: Row<{ id:string; parent_id:string|null; name:string; slug:string; description:string|null; banner_path:string|null; sort_order:number; is_active:boolean; created_at:string; updated_at:string }>;
    brands: Row<{ id:string; name:string; slug:string; description:string|null; logo_path:string|null; website_url:string|null; is_active:boolean; created_at:string; updated_at:string }>;
    products: Row<{ id:string; category_id:string|null; brand_id:string|null; name:string; slug:string; sku:string; description:string|null; short_description:string|null; status:ProductStatus; base_price:number; compare_at_price:number|null; currency:string; specifications:Json; is_featured:boolean; is_limited_edition:boolean; limited_edition_number:string|null; seo_title:string|null; seo_description:string|null; created_at:string; updated_at:string }>;
    product_images: Row<{ id:string; product_id:string; storage_path:string; alt_text:string|null; sort_order:number; is_primary:boolean; created_at:string }>;
    product_variants: Row<{ id:string; product_id:string; name:string; sku:string; price:number|null; option_values:Json; is_active:boolean; created_at:string; updated_at:string }>;
    inventory: Row<{ id:string; product_id:string; variant_id:string|null; quantity_on_hand:number; quantity_reserved:number; reorder_level:number; updated_at:string }>;
    carts: Row<{ id:string; user_id:string|null; session_id:string|null; currency:string; created_at:string; updated_at:string }>;
    cart_items: Row<{ id:string; cart_id:string; product_id:string; variant_id:string|null; quantity:number; created_at:string; updated_at:string }>;
    wishlists: Row<{ id:string; user_id:string; created_at:string; updated_at:string }>;
    wishlist_items: Row<{ id:string; wishlist_id:string; product_id:string; created_at:string }>;
    coupons: Row<{ id:string; code:string; description:string|null; discount_type:DiscountType; discount_value:number; minimum_order_amount:number; maximum_discount_amount:number|null; usage_limit:number|null; usage_count:number; starts_at:string; expires_at:string|null; is_active:boolean; created_at:string; updated_at:string }>;
    coupon_redemptions: Row<{ id:string; coupon_id:string; order_id:string; status:'reserved'|'redeemed'|'released'; created_at:string; updated_at:string }>;
    orders: Row<{ id:string; order_number:string; user_id:string|null; status:OrderStatus; payment_status:PaymentStatus; currency:string; subtotal:number; discount_total:number; shipping_total:number; tax_total:number; total:number; coupon_id:string|null; coupon_code:string|null; shipping_address:Json; billing_address:Json|null; customer_email:string; notes:string|null; reservation_expires_at:string|null; created_at:string; updated_at:string }>;
    order_items: Row<{ id:string; order_id:string; product_id:string|null; variant_id:string|null; product_name:string; sku:string; unit_price:number; quantity:number; line_total:number; created_at:string }>;
    payments: Row<{ id:string; order_id:string; provider:string; provider_payment_id:string|null; amount:number; currency:string; status:PaymentStatus; raw_response:Json; created_at:string; updated_at:string }>;
    reviews: Row<{ id:string; product_id:string; user_id:string; order_id:string|null; rating:number; title:string|null; body:string|null; is_published:boolean; created_at:string; updated_at:string }>;
    product_comparisons: Row<{ id:string; user_id:string; product_id:string; created_at:string }>;
    newsletter_subscribers: Row<{ id:string; email:string; user_id:string|null; is_confirmed:boolean; subscribed_at:string; unsubscribed_at:string|null }>;
    contact_messages: Row<{ id:string; user_id:string|null; name:string; email:string; subject:string; message:string; status:string; created_at:string; updated_at:string }>;
  }; Functions: { validate_coupon: { Args:{ p_code:string; p_subtotal:number }; Returns:Json }; create_order: { Args:{ p_user_id:string; p_email:string; p_shipping_address:Json; p_items:Json; p_coupon_code?:string|null }; Returns:Database['public']['Tables']['orders']['Row'] }; cancel_order: { Args:{ p_order_id:string }; Returns:Database['public']['Tables']['orders']['Row'] }; search_products: { Args:{ p_query?:string|null; p_category_slug?:string|null; p_brand_slug?:string|null; p_min_price?:number|null; p_max_price?:number|null; p_featured?:boolean|null; p_limited_edition?:boolean|null; p_limit?:number|null; p_offset?:number|null }; Returns<Array<Json>> }; finalize_paid_order: { Args:{ p_order_id:string; p_provider:string; p_provider_payment_id:string; p_amount:number; p_currency:string; p_raw_response?:Json }; Returns<Database['public']['Tables']['orders']['Row'] }; admin_analytics: { Args:{ p_from:string; p_to:string }; Returns:Json }; admin_update_order_status: { Args:{ p_order_id:string; p_status:OrderStatus }; Returns<Database['public']['Tables']['orders']['Row'] }; expire_pending_orders: { Args:{ p_limit?:number }; Returns:number } } };
}
