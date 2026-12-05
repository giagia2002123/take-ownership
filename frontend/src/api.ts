import axios from 'axios'

const api = axios.create({ baseURL: '/api' })

export interface Product {
  id: string
  name: string
  category: string
  grade: string
  battery: number | null
  price: number
  stock: number
  description: string | null
  image: string | null
}

export interface OrderItem {
  product_id: string
  quantity: number
}

export interface Order {
  id: string
  code: string
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  subtotal: number
  shipping_fee: number
  total: number
  status: string
  created_at: string
  items: {
    id: number
    order_id: string
    product_id: string
    product_name: string
    quantity: number
    unit_price: number
  }[]
}

export interface Category { slug: string; name: string }
export interface Grade { code: string; name: string }

export const getProducts = (params?: {
  search?: string
  category?: string
  grade?: string
  sort?: string
}) => api.get<Product[]>('/products', { params }).then(r => r.data)

export const getProduct = (id: string) =>
  api.get<Product>(`/products/${id}`).then(r => r.data)

export const createProduct = (data: Omit<Product, 'id'>) =>
  api.post<Product>('/products', data).then(r => r.data)

export const updateProduct = (id: string, data: Partial<Omit<Product, 'id'>>) =>
  api.put<Product>(`/products/${id}`, data).then(r => r.data)

export const deleteProduct = (id: string) =>
  api.delete(`/products/${id}`)

export const getCategories = () =>
  api.get<Category[]>('/categories').then(r => r.data)

export const getGrades = () =>
  api.get<Grade[]>('/grades').then(r => r.data)

export const createOrder = (data: {
  customer_name: string
  customer_phone: string
  customer_email: string
  customer_address: string
  items: OrderItem[]
}) => api.post<{ code: string; total: number; order_id: string }>('/orders', data).then(r => r.data)

export const getOrders = () =>
  api.get<Order[]>('/orders').then(r => r.data)

export const updateOrderStatus = (id: string, status: string) =>
  api.patch<Order>(`/orders/${id}/status`, { status }).then(r => r.data)

export interface Overview {
  revenue: number
  order_count: number
  low_stock: Product[]
}

export const getOverview = () =>
  api.get<Overview>('/overview').then(r => r.data)
