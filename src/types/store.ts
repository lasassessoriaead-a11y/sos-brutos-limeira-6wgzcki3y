export interface TierPrice {
  min: number
  max: number | null
  price: number
}

export interface Product {
  id: string
  name: string
  sku: string
  barcode?: string
  category_id?: string
  subcategory?: string
  description?: string
  material?: string
  weight?: number
  dimensions?: string
  stone?: string
  stock: number
  min_stock?: number
  unit: 'un' | 'g' | 'kg' | 'm' | 'par' | 'cento'
  price_cost?: number // Visível somente a administradores!
  price_sale: number
  price_wholesale?: number
  price_promo?: number
  tiered_pricing?: TierPrice[]
  is_promo?: boolean
  is_new?: boolean
  is_featured?: boolean
  active: boolean
  images?: string[]
  supplier?: string // Visível somente a administradores!
  created?: string
  updated?: string
}

export interface KitComponent {
  product_id: string
  sku?: string
  product_name: string
  quantity: number
}

export interface Kit {
  id: string
  name: string
  sku: string
  description: string
  price_sale: number
  price_promo?: number
  is_promo?: boolean
  is_featured?: boolean
  active: boolean
  components: KitComponent[]
  images?: string[]
  created?: string
  updated?: string
}

export interface Category {
  id: string
  name: string
  slug: string
  order: number
  active: boolean
  description?: string
}

export interface Banner {
  id: string
  title: string
  subtitle?: string
  tag?: string
  image: string
  link?: string
  button_text?: string
  order: number
  active: boolean
}

export interface Coupon {
  id: string
  code: string
  discount_type: 'percentage' | 'fixed'
  value: number
  min_order_value?: number
  max_discount?: number
  active: boolean
  expires_at?: string
  uses_count?: number
  max_uses?: number
}

export interface OrderItem {
  id: string // product_id or kit_id
  is_kit: boolean
  name: string
  sku: string
  quantity: number
  unit_price: number
  original_price: number
  tier_applied?: string
  total_price: number
  image?: string
}

export interface ShippingAddress {
  cep: string
  street: string
  number: string
  complement?: string
  neighborhood: string
  city: string
  state: string
}

export interface Order {
  id: string
  code: string
  user_id?: string
  customer_name: string
  customer_email: string
  customer_phone: string
  customer_doc?: string
  shipping_type: 'sedex' | 'pac' | 'retirada' | 'transportadora'
  shipping_price: number
  shipping_address?: ShippingAddress
  items: OrderItem[]
  subtotal: number
  discount: number
  coupon_code?: string
  total: number
  payment_method: 'combinar' | 'pix' | 'boleto' | 'cartao'
  payment_status: 'aguardando_combinacao' | 'pendente' | 'pago' | 'cancelado'
  status: 'recebido' | 'em_separacao' | 'enviado' | 'entregue' | 'cancelado'
  tracking_code?: string
  notes?: string
  stock_decremented?: boolean
  created?: string
  updated?: string
}

export interface StockMove {
  id: string
  product_id: string
  product_name: string
  type: 'in' | 'out' | 'kit_sale' | 'adjustment'
  quantity: number
  previous_stock: number
  new_stock: number
  reason?: string
  order_code?: string
  created?: string
}

export interface UserAddress extends ShippingAddress {
  id: string
  name: string // ex: "Matriz", "Ateliê"
}

export interface UserProfile {
  id: string
  email: string
  name: string
  avatar?: string
  user_type?: 'pf' | 'pj'
  cpf_cnpj?: string
  phone?: string
  role?: 'admin' | 'customer' | 'staff'
  addresses?: UserAddress[]
  favorites?: string[] // IDs de produtos
}

export interface StoreSettings {
  name: string
  slogan: string
  phone: string
  whatsapp: string
  email: string
  address: string
  cnpj: string
  min_order: number
  free_shipping_min: number
  sedex_flat: number
  pac_flat: number
}
