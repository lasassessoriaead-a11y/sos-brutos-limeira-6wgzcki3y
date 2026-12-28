import React, { createContext, useContext, useState, useEffect } from 'react'
import { OrderItem, Product, Kit, Coupon, ShippingAddress } from '@/types/store'
import { getEffectivePrice } from '@/lib/formatters'
import { getCouponByCode, getStoreSettings } from '@/services/storeService'
import { toast } from 'sonner'

interface CartContextType {
  items: OrderItem[]
  addItem: (item: { product?: Product; kit?: Kit; quantity?: number }) => void
  updateQuantity: (id: string, is_kit: boolean, quantity: number) => void
  removeItem: (id: string, is_kit: boolean) => void
  clearCart: () => void
  subtotal: number
  discount: number
  total: number
  itemsCount: number
  coupon: Coupon | null
  couponCodeInput: string
  setCouponCodeInput: (code: string) => void
  applyCoupon: (code?: string) => Promise<boolean>
  removeCoupon: () => void
  cep: string
  setCep: (cep: string) => void
  shippingType: 'sedex' | 'pac' | 'retirada' | 'transportadora'
  setShippingType: (type: 'sedex' | 'pac' | 'retirada' | 'transportadora') => void
  shippingPrice: number
  shippingAddress: ShippingAddress | null
  setShippingAddress: (addr: ShippingAddress | null) => void
  calculateShipping: (cepValue?: string) => Promise<void>
  isCalculatingShipping: boolean
}

const CartContext = createContext<CartContextType | undefined>(undefined)

const CART_STORAGE_KEY = 'sos_limeira_cart_v1'

export const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [items, setItems] = useState<OrderItem[]>(() => {
    try {
      const saved = localStorage.getItem(CART_STORAGE_KEY)
      return saved ? JSON.parse(saved) : []
    } catch {
      return []
    }
  })

  const [coupon, setCoupon] = useState<Coupon | null>(null)
  const [couponCodeInput, setCouponCodeInput] = useState('')
  const [cep, setCep] = useState('')
  const [shippingType, setShippingType] = useState<'sedex' | 'pac' | 'retirada' | 'transportadora'>(
    'pac',
  )
  const [shippingPrice, setShippingPrice] = useState(0)
  const [shippingAddress, setShippingAddress] = useState<ShippingAddress | null>(null)
  const [isCalculatingShipping, setIsCalculatingShipping] = useState(false)

  // Persistir itens no localStorage
  useEffect(() => {
    try {
      localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items))
    } catch (e) {
      console.error('Falha ao salvar carrinho no localStorage', e)
    }
  }, [items])

  const addItem = ({
    product,
    kit,
    quantity = 1,
  }: {
    product?: Product
    kit?: Kit
    quantity?: number
  }) => {
    if (product) {
      setItems((prev) => {
        const existingIndex = prev.findIndex((i) => i.id === product.id && !i.is_kit)
        const newQty = existingIndex > -1 ? prev[existingIndex].quantity + quantity : quantity

        // Calcular preço considerando faixas progressivas
        const { unitPrice, tierDescription } = getEffectivePrice(product, newQty)
        const totalPrice = unitPrice * newQty
        const img =
          product.images && product.images.length > 0
            ? product.images[0]
            : 'https://img.usecurling.com/p/300/300?q=jewelry%20metal&color=gray'

        if (existingIndex > -1) {
          const updated = [...prev]
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: newQty,
            unit_price: unitPrice,
            tier_applied: tierDescription,
            total_price: totalPrice,
          }
          toast.success(`Quantidade atualizada: ${product.name}`)
          return updated
        } else {
          toast.success(`Adicionado ao carrinho: ${product.name}`)
          return [
            ...prev,
            {
              id: product.id,
              is_kit: false,
              name: product.name,
              sku: product.sku,
              quantity: newQty,
              unit_price: unitPrice,
              original_price: product.price_sale,
              tier_applied: tierDescription,
              total_price: totalPrice,
              image: img,
            },
          ]
        }
      })
    } else if (kit) {
      setItems((prev) => {
        const existingIndex = prev.findIndex((i) => i.id === kit.id && i.is_kit)
        const newQty = existingIndex > -1 ? prev[existingIndex].quantity + quantity : quantity
        const unitPrice = kit.is_promo && kit.price_promo ? kit.price_promo : kit.price_sale
        const totalPrice = unitPrice * newQty
        const img =
          kit.images && kit.images.length > 0
            ? kit.images[0]
            : 'https://img.usecurling.com/p/300/300?q=jewelry%20kit&color=gray'

        if (existingIndex > -1) {
          const updated = [...prev]
          updated[existingIndex] = {
            ...updated[existingIndex],
            quantity: newQty,
            unit_price: unitPrice,
            total_price: totalPrice,
          }
          toast.success(`Quantidade do kit atualizada: ${kit.name}`)
          return updated
        } else {
          toast.success(`Kit adicionado ao carrinho: ${kit.name}`)
          return [
            ...prev,
            {
              id: kit.id,
              is_kit: true,
              name: kit.name,
              sku: kit.sku,
              quantity: newQty,
              unit_price: unitPrice,
              original_price: kit.price_sale,
              tier_applied: kit.is_promo ? 'Kit Promocional' : undefined,
              total_price: totalPrice,
              image: img,
            },
          ]
        }
      })
    }
  }

  const updateQuantity = (id: string, is_kit: boolean, quantity: number) => {
    if (quantity <= 0) {
      removeItem(id, is_kit)
      return
    }
    setItems((prev) =>
      prev.map((item) => {
        if (item.id === id && item.is_kit === is_kit) {
          // Re-calcular unit_price (se tiver produto correspondente com faixa progressiva, preserva a lógica)
          const newTotal = item.unit_price * quantity
          return {
            ...item,
            quantity,
            total_price: newTotal,
          }
        }
        return item
      }),
    )
  }

  const removeItem = (id: string, is_kit: boolean) => {
    setItems((prev) => prev.filter((i) => !(i.id === id && i.is_kit === is_kit)))
    toast.info('Item removido do carrinho')
  }

  const clearCart = () => {
    setItems([])
    setCoupon(null)
    setShippingPrice(0)
    setShippingAddress(null)
    localStorage.removeItem(CART_STORAGE_KEY)
  }

  // Cálculos financeiros
  const subtotal = items.reduce((acc, item) => acc + item.total_price, 0)

  let discount = 0
  if (coupon) {
    if (coupon.discount_type === 'percentage') {
      discount = (subtotal * coupon.value) / 100
      if (coupon.max_discount && discount > coupon.max_discount) {
        discount = coupon.max_discount
      }
    } else {
      discount = coupon.value
    }
    if (discount > subtotal) discount = subtotal
  }

  const total = Math.max(0, subtotal - discount + (shippingType === 'retirada' ? 0 : shippingPrice))
  const itemsCount = items.reduce((acc, i) => acc + i.quantity, 0)

  // Cupons
  const applyCoupon = async (codeToUse?: string): Promise<boolean> => {
    const code = (codeToUse || couponCodeInput).trim()
    if (!code) {
      toast.error('Informe o código do cupom')
      return false
    }

    const foundCoupon = await getCouponByCode(code)
    if (!foundCoupon) {
      toast.error('Cupom inválido ou expirado')
      return false
    }

    if (foundCoupon.min_order_value && subtotal < foundCoupon.min_order_value) {
      toast.error(`Este cupom exige pedido mínimo de R$ ${foundCoupon.min_order_value.toFixed(2)}`)
      return false
    }

    setCoupon(foundCoupon)
    toast.success(`Cupom "${foundCoupon.code}" aplicado com sucesso!`)
    return true
  }

  const removeCoupon = () => {
    setCoupon(null)
    setCouponCodeInput('')
    toast.info('Cupom removido')
  }

  // Frete por CEP
  const calculateShipping = async (cepValue?: string) => {
    const targetCep = (cepValue || cep).replace(/\D/g, '')
    if (targetCep.length !== 8) {
      toast.error('Digite um CEP válido com 8 dígitos')
      return
    }

    setIsCalculatingShipping(true)
    try {
      const settings = await getStoreSettings()

      // Buscar logradouro via ViaCEP público
      const res = await fetch(`https://viacep.com.br/ws/${targetCep}/json/`)
      const data = await res.json()

      if (data.erro) {
        toast.error('CEP não encontrado nos Correios')
        setIsCalculatingShipping(false)
        return
      }

      setShippingAddress({
        cep: targetCep,
        street: data.logradouro || '',
        number: '',
        complement: data.complemento || '',
        neighborhood: data.bairro || '',
        city: data.localidade || '',
        state: data.uf || '',
      })

      // Cálculo de valor: se atingir o frete grátis
      if (subtotal >= settings.free_shipping_min) {
        setShippingPrice(0)
        toast.success(
          `Parabéns! Pedido acima de R$ ${settings.free_shipping_min.toFixed(2)} tem Frete Grátis`,
        )
      } else {
        // Flat configurável por tipo
        if (shippingType === 'sedex') {
          setShippingPrice(settings.sedex_flat)
        } else if (shippingType === 'retirada') {
          setShippingPrice(0)
        } else {
          setShippingPrice(settings.pac_flat)
        }
        toast.success(`Frete calculado para ${data.localidade} - ${data.uf}`)
      }
    } catch (err) {
      console.error('Erro ao calcular frete:', err)
      // Fallback
      setShippingPrice(19.9)
      toast.info('Frete padrão estimado em R$ 19,90')
    } finally {
      setIsCalculatingShipping(false)
    }
  }

  // Re-ajustar preço do frete se mudar shippingType
  useEffect(() => {
    if (shippingType === 'retirada') {
      setShippingPrice(0)
    } else if (subtotal >= 600) {
      setShippingPrice(0)
    } else if (shippingType === 'sedex') {
      setShippingPrice(32.0)
    } else {
      setShippingPrice(19.5)
    }
  }, [shippingType, subtotal])

  return (
    <CartContext.Provider
      value={{
        items,
        addItem,
        updateQuantity,
        removeItem,
        clearCart,
        subtotal,
        discount,
        total,
        itemsCount,
        coupon,
        couponCodeInput,
        setCouponCodeInput,
        applyCoupon,
        removeCoupon,
        cep,
        setCep,
        shippingType,
        setShippingType,
        shippingPrice,
        shippingAddress,
        setShippingAddress,
        calculateShipping,
        isCalculatingShipping,
      }}
    >
      {children}
    </CartContext.Provider>
  )
}

export const useCart = () => {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart deve ser usado dentro de CartProvider')
  return ctx
}
