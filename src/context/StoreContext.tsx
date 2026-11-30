/* oxlint-disable react/only-export-components -- provider and its colocated hook share one private context */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import { api, errorMessage } from '../lib/api'
import type {
  CartItem,
  OrderType,
  PaymentMethod,
  PlacedOrder,
  Product,
  ProductOptions,
} from '../types'

interface StoreContextValue {
  products: Product[]
  productsLoading: boolean
  productsError: string | null
  refreshProducts: () => Promise<void>
  cart: CartItem[]
  cartCount: number
  subtotal: number
  isCartOpen: boolean
  setCartOpen: (open: boolean) => void
  addToCart: (product: Product, options: ProductOptions, quantity: number) => void
  updateQuantity: (key: string, quantity: number) => void
  removeFromCart: (key: string) => void
  clearCart: () => void
  toast: string | null
  dismissToast: () => void
  lastOrder: PlacedOrder | null
  placeOrder: (details: {
    orderType: OrderType
    payment: PaymentMethod
    customerName: string
    phone: string
  }) => Promise<PlacedOrder>
}

const StoreContext = createContext<StoreContextValue | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [products, setProducts] = useState<Product[]>([])
  const [productsLoading, setProductsLoading] = useState(true)
  const [productsError, setProductsError] = useState<string | null>(null)
  const [cart, setCart] = useState<CartItem[]>([])
  const [isCartOpen, setCartOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)
  const [lastOrder, setLastOrder] = useState<PlacedOrder | null>(null)

  const refreshProducts = useCallback(async () => {
    setProductsLoading(true)
    try {
      setProducts(await api.products.list())
      setProductsError(null)
    } catch (error) {
      setProductsError(errorMessage(error))
    } finally {
      setProductsLoading(false)
    }
  }, [])

  useEffect(() => {
    void Promise.resolve().then(refreshProducts)
  }, [refreshProducts])

  const addToCart = useCallback(
    (product: Product, options: ProductOptions, quantity: number) => {
      const key = `${product.id}-${options.size}-${options.temperature}`
      const sizePrice = options.size === 'Large' ? 5000 : 0
      setCart((current) => {
        const existing = current.find((item) => item.key === key)
        if (existing) {
          return current.map((item) =>
            item.key === key
              ? {
                  ...item,
                  quantity: item.quantity + quantity,
                  note: options.note || item.note,
                }
              : item,
          )
        }
        return [
          ...current,
          {
            key,
            product,
            quantity,
            unitPrice: product.price + sizePrice,
            ...options,
          },
        ]
      })
      setToast(`${product.shortName} masuk keranjang`)
      window.setTimeout(() => setToast(null), 2600)
    },
    [],
  )

  const updateQuantity = useCallback((key: string, quantity: number) => {
    if (quantity <= 0) {
      setCart((current) => current.filter((item) => item.key !== key))
      return
    }
    setCart((current) =>
      current.map((item) => (item.key === key ? { ...item, quantity } : item)),
    )
  }, [])

  const removeFromCart = useCallback((key: string) => {
    setCart((current) => current.filter((item) => item.key !== key))
  }, [])

  const clearCart = useCallback(() => setCart([]), [])

  const subtotal = useMemo(
    () => cart.reduce((total, item) => total + item.unitPrice * item.quantity, 0),
    [cart],
  )

  const cartCount = useMemo(
    () => cart.reduce((total, item) => total + item.quantity, 0),
    [cart],
  )

  const placeOrder = useCallback(
    async (details: {
      orderType: OrderType
      payment: PaymentMethod
      customerName: string
      phone: string
    }) => {
      const order = await api.orders.create({
        ...details,
        tableNumber: details.orderType === 'dine-in' ? '07' : undefined,
        items: cart.map((item) => ({
          productId: item.product.id,
          quantity: item.quantity,
          size: item.size,
          temperature: item.temperature,
          note: item.note,
        })),
      })
      setLastOrder(order)
      setCart([])
      setCartOpen(false)
      void refreshProducts()
      return order
    },
    [cart, refreshProducts],
  )

  const value = useMemo(
    () => ({
      products,
      productsLoading,
      productsError,
      refreshProducts,
      cart,
      cartCount,
      subtotal,
      isCartOpen,
      setCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toast,
      dismissToast: () => setToast(null),
      lastOrder,
      placeOrder,
    }),
    [
      cart,
      products,
      productsLoading,
      productsError,
      refreshProducts,
      cartCount,
      subtotal,
      isCartOpen,
      addToCart,
      updateQuantity,
      removeFromCart,
      clearCart,
      toast,
      lastOrder,
      placeOrder,
    ],
  )

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
  const context = useContext(StoreContext)
  if (!context) {
    throw new Error('useStore must be used inside StoreProvider')
  }
  return context
}
