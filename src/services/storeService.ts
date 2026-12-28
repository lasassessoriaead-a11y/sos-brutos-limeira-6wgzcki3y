import pb from '@/lib/pocketbase/client'
import {
  Product,
  Category,
  Kit,
  Banner,
  Coupon,
  Order,
  StockMove,
  StoreSettings,
} from '@/types/store'

function parseJsonField<T>(value: unknown, fallback: T): T {
  if (value === null || value === undefined || value === '') return fallback
  if (typeof value === 'string') {
    try {
      return JSON.parse(value) as T
    } catch {
      return fallback
    }
  }
  return value as T
}

// 1. Categorias
export async function getCategories(): Promise<Category[]> {
  try {
    const records = await pb.collection('categories').getFullList({
      sort: 'order',
      filter: 'active = true',
    })
    return records.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      order: r.order,
      active: r.active,
      description: r.description,
    }))
  } catch (err) {
    console.error('Erro ao buscar categorias:', err)
    return []
  }
}

export async function getAllCategoriesAdmin(): Promise<Category[]> {
  try {
    const records = await pb.collection('categories').getFullList({
      sort: 'order',
    })
    return records.map((r) => ({
      id: r.id,
      name: r.name,
      slug: r.slug,
      order: r.order,
      active: r.active,
      description: r.description,
    }))
  } catch (err) {
    console.error('Erro admin categorias:', err)
    return []
  }
}

// 2. Produtos
export async function getProducts(options?: {
  categoryId?: string
  search?: string
  isPromo?: boolean
  isNew?: boolean
  isFeatured?: boolean
  limit?: number
}): Promise<Product[]> {
  try {
    const filters: string[] = ['active = true']

    if (options?.categoryId) {
      filters.push(`category_id = "${options.categoryId}"`)
    }
    if (options?.isPromo) {
      filters.push('is_promo = true')
    }
    if (options?.isNew) {
      filters.push('is_new = true')
    }
    if (options?.isFeatured) {
      filters.push('is_featured = true')
    }
    if (options?.search) {
      const s = options.search.trim().replace(/"/g, '\\"')
      filters.push(
        `(name ~ "${s}" || sku ~ "${s}" || description ~ "${s}" || subcategory ~ "${s}")`,
      )
    }

    const records = await pb.collection('products').getList(1, options?.limit || 100, {
      filter: filters.join(' && '),
      sort: '-created',
    })

    return records.items.map((r) => ({
      id: r.id,
      name: r.name,
      sku: r.sku,
      barcode: r.barcode,
      category_id: r.category_id,
      subcategory: r.subcategory,
      description: r.description,
      material: r.material,
      weight: r.weight,
      dimensions: r.dimensions,
      stone: r.stone,
      stock: r.stock,
      min_stock: r.min_stock,
      unit: r.unit,
      price_sale: r.price_sale,
      price_wholesale: r.price_wholesale,
      price_promo: r.price_promo,
      tiered_pricing: parseJsonField(r.tiered_pricing, []),
      is_promo: r.is_promo,
      is_new: r.is_new,
      is_featured: r.is_featured,
      active: r.active,
      images: parseJsonField(r.images, []),
      created: r.created,
      updated: r.updated,
    }))
  } catch (err) {
    console.error('Erro ao buscar produtos:', err)
    return []
  }
}

export async function getProductById(id: string): Promise<Product | null> {
  try {
    const r = await pb.collection('products').getOne(id)
    return {
      id: r.id,
      name: r.name,
      sku: r.sku,
      barcode: r.barcode,
      category_id: r.category_id,
      subcategory: r.subcategory,
      description: r.description,
      material: r.material,
      weight: r.weight,
      dimensions: r.dimensions,
      stone: r.stone,
      stock: r.stock,
      min_stock: r.min_stock,
      unit: r.unit,
      price_sale: r.price_sale,
      price_wholesale: r.price_wholesale,
      price_promo: r.price_promo,
      tiered_pricing: parseJsonField(r.tiered_pricing, []),
      is_promo: r.is_promo,
      is_new: r.is_new,
      is_featured: r.is_featured,
      active: r.active,
      images: parseJsonField(r.images, []),
      created: r.created,
      updated: r.updated,
    }
  } catch (err) {
    console.error(`Erro ao buscar produto ${id}:`, err)
    return null
  }
}

export async function getAllProductsAdmin(): Promise<Product[]> {
  try {
    const records = await pb.collection('products').getFullList({
      sort: '-created',
    })
    return records.map((r) => ({
      id: r.id,
      name: r.name,
      sku: r.sku,
      barcode: r.barcode,
      category_id: r.category_id,
      subcategory: r.subcategory,
      description: r.description,
      material: r.material,
      weight: r.weight,
      dimensions: r.dimensions,
      stone: r.stone,
      stock: r.stock,
      min_stock: r.min_stock,
      unit: r.unit,
      price_cost: r.price_cost,
      price_sale: r.price_sale,
      price_wholesale: r.price_wholesale,
      price_promo: r.price_promo,
      tiered_pricing: parseJsonField(r.tiered_pricing, []),
      is_promo: r.is_promo,
      is_new: r.is_new,
      is_featured: r.is_featured,
      active: r.active,
      images: parseJsonField(r.images, []),
      supplier: r.supplier,
      created: r.created,
      updated: r.updated,
    }))
  } catch (err) {
    console.error('Erro admin buscar produtos:', err)
    return []
  }
}

// 3. Kits
export async function getKits(): Promise<Kit[]> {
  try {
    const records = await pb.collection('kits').getFullList({
      filter: 'active = true',
      sort: '-created',
    })
    return records.map((r) => ({
      id: r.id,
      name: r.name,
      sku: r.sku,
      description: r.description,
      price_sale: r.price_sale,
      price_promo: r.price_promo,
      is_promo: r.is_promo,
      is_featured: r.is_featured,
      active: r.active,
      components: parseJsonField(r.components, []),
      images: parseJsonField(r.images, []),
      created: r.created,
      updated: r.updated,
    }))
  } catch (err) {
    console.error('Erro ao buscar kits:', err)
    return []
  }
}

export async function getKitById(id: string): Promise<Kit | null> {
  try {
    const r = await pb.collection('kits').getOne(id)
    return {
      id: r.id,
      name: r.name,
      sku: r.sku,
      description: r.description,
      price_sale: r.price_sale,
      price_promo: r.price_promo,
      is_promo: r.is_promo,
      is_featured: r.is_featured,
      active: r.active,
      components: parseJsonField(r.components, []),
      images: parseJsonField(r.images, []),
      created: r.created,
      updated: r.updated,
    }
  } catch (err) {
    console.error(`Erro ao buscar kit ${id}:`, err)
    return null
  }
}

export async function getAllKitsAdmin(): Promise<Kit[]> {
  try {
    const records = await pb.collection('kits').getFullList({
      sort: '-created',
    })
    return records.map((r) => ({
      id: r.id,
      name: r.name,
      sku: r.sku,
      description: r.description,
      price_sale: r.price_sale,
      price_promo: r.price_promo,
      is_promo: r.is_promo,
      is_featured: r.is_featured,
      active: r.active,
      components: parseJsonField(r.components, []),
      images: parseJsonField(r.images, []),
      created: r.created,
      updated: r.updated,
    }))
  } catch (err) {
    console.error('Erro admin buscar kits:', err)
    return []
  }
}

// 4. Banners
export async function getBanners(): Promise<Banner[]> {
  try {
    const records = await pb.collection('banners').getFullList({
      filter: 'active = true',
      sort: 'order',
    })
    return records.map((r) => ({
      id: r.id,
      title: r.title,
      subtitle: r.subtitle,
      tag: r.tag,
      image: r.image,
      link: r.link,
      button_text: r.button_text,
      order: r.order,
      active: r.active,
    }))
  } catch (err) {
    console.error('Erro ao buscar banners:', err)
    return []
  }
}

// 5. Cupons
export async function getCouponByCode(code: string): Promise<Coupon | null> {
  try {
    const cleanCode = code.trim().toUpperCase()
    const records = await pb.collection('coupons').getFullList({
      filter: `code = "${cleanCode}" && active = true`,
    })
    if (records.length === 0) return null
    const r = records[0]
    return {
      id: r.id,
      code: r.code,
      discount_type: r.discount_type,
      value: r.value,
      min_order_value: r.min_order_value,
      max_discount: r.max_discount,
      active: r.active,
      expires_at: r.expires_at,
      uses_count: r.uses_count,
      max_uses: r.max_uses,
    }
  } catch (err) {
    console.error('Erro ao buscar cupom:', err)
    return null
  }
}

// 6. Pedidos
export async function createOrder(data: {
  userId?: string
  customerName: string
  customerEmail: string
  customerPhone: string
  customerDoc?: string
  shippingType: 'sedex' | 'pac' | 'retirada' | 'transportadora'
  shippingPrice: number
  shippingAddress?: Order['shipping_address']
  items: Order['items']
  subtotal: number
  discount: number
  couponCode?: string
  total: number
  notes?: string
}): Promise<Order> {
  const randomSuffix = Math.floor(1000 + Math.random() * 9000)
  const code = `SOS-${Date.now().toString().slice(-6)}-${randomSuffix}`

  const record = await pb.collection('orders').create({
    code,
    user_id: data.userId || null,
    customer_name: data.customerName,
    customer_email: data.customerEmail,
    customer_phone: data.customerPhone,
    customer_doc: data.customerDoc || '',
    shipping_type: data.shippingType,
    shipping_price: data.shippingPrice,
    shipping_address: JSON.stringify(data.shippingAddress || {}),
    items: JSON.stringify(data.items),
    subtotal: data.subtotal,
    discount: data.discount,
    coupon_code: data.couponCode || '',
    total: data.total,
    payment_method: 'combinar',
    payment_status: 'aguardando_combinacao',
    status: 'recebido',
    notes: data.notes || '',
    stock_decremented: false,
  })

  return {
    id: record.id,
    code: record.code,
    user_id: record.user_id,
    customer_name: record.customer_name,
    customer_email: record.customer_email,
    customer_phone: record.customer_phone,
    customer_doc: record.customer_doc,
    shipping_type: record.shipping_type,
    shipping_price: record.shipping_price,
    shipping_address: parseJsonField(record.shipping_address, undefined),
    items: parseJsonField(record.items, []),
    subtotal: record.subtotal,
    discount: record.discount,
    coupon_code: record.coupon_code,
    total: record.total,
    payment_method: record.payment_method,
    payment_status: record.payment_status,
    status: record.status,
    tracking_code: record.tracking_code,
    notes: record.notes,
    stock_decremented: record.stock_decremented,
    created: record.created,
    updated: record.updated,
  }
}

export async function getUserOrders(userId: string): Promise<Order[]> {
  try {
    const records = await pb.collection('orders').getFullList({
      filter: `user_id = "${userId}"`,
      sort: '-created',
    })
    return records.map((r) => ({
      id: r.id,
      code: r.code,
      user_id: r.user_id,
      customer_name: r.customer_name,
      customer_email: r.customer_email,
      customer_phone: r.customer_phone,
      customer_doc: r.customer_doc,
      shipping_type: r.shipping_type,
      shipping_price: r.shipping_price,
      shipping_address: parseJsonField(r.shipping_address, undefined),
      items: parseJsonField(r.items, []),
      subtotal: r.subtotal,
      discount: r.discount,
      coupon_code: r.coupon_code,
      total: r.total,
      payment_method: r.payment_method,
      payment_status: r.payment_status,
      status: r.status,
      tracking_code: r.tracking_code,
      notes: r.notes,
      stock_decremented: r.stock_decremented,
      created: r.created,
      updated: r.updated,
    }))
  } catch (err) {
    console.error('Erro ao buscar pedidos do usuário:', err)
    return []
  }
}

export async function getAllOrdersAdmin(): Promise<Order[]> {
  try {
    const records = await pb.collection('orders').getFullList({
      sort: '-created',
    })
    return records.map((r) => ({
      id: r.id,
      code: r.code,
      user_id: r.user_id,
      customer_name: r.customer_name,
      customer_email: r.customer_email,
      customer_phone: r.customer_phone,
      customer_doc: r.customer_doc,
      shipping_type: r.shipping_type,
      shipping_price: r.shipping_price,
      shipping_address: parseJsonField(r.shipping_address, undefined),
      items: parseJsonField(r.items, []),
      subtotal: r.subtotal,
      discount: r.discount,
      coupon_code: r.coupon_code,
      total: r.total,
      payment_method: r.payment_method,
      payment_status: r.payment_status,
      status: r.status,
      tracking_code: r.tracking_code,
      notes: r.notes,
      stock_decremented: r.stock_decremented,
      created: r.created,
      updated: r.updated,
    }))
  } catch (err) {
    console.error('Erro admin ao buscar pedidos:', err)
    return []
  }
}

// 7. Confirmação de Venda e Baixa Automática de Estoque (Produtos e Componentes de Kits)
export async function confirmOrderAndDecrementStock(
  orderId: string,
): Promise<{ success: boolean; message: string }> {
  try {
    const orderRecord = await pb.collection('orders').getOne(orderId)
    if (orderRecord.stock_decremented) {
      return { success: false, message: 'O estoque deste pedido já foi baixado anteriormente.' }
    }

    const items: Order['items'] = parseJsonField(orderRecord.items, [])

    for (const item of items) {
      if (item.is_kit) {
        // Obter os componentes do kit
        let kitComponents: Kit['components'] = []
        try {
          const kitRecord = await pb.collection('kits').getOne(item.id)
          kitComponents = parseJsonField(kitRecord.components, [])
        } catch {
          console.warn(`Kit ${item.id} não encontrado pelo id, buscando por sku ${item.sku}`)
          const kitList = await pb
            .collection('kits')
            .getList(1, 1, { filter: `sku = "${item.sku}"` })
          if (kitList.items.length > 0) {
            kitComponents = parseJsonField(kitList.items[0].components, [])
          }
        }

        for (const comp of kitComponents) {
          const totalQtyToDeduct = (comp.quantity || 1) * item.quantity
          try {
            const product = await pb.collection('products').getOne(comp.product_id)
            const currentStock = Number(product.stock) || 0
            const newStock = Math.max(0, currentStock - totalQtyToDeduct)

            // Atualiza estoque do produto componente
            await pb.collection('products').update(comp.product_id, {
              stock: newStock,
            })

            // Registra histórico de movimentação
            await pb.collection('stock_moves').create({
              product_id: comp.product_id,
              product_name: product.name,
              type: 'kit_sale',
              quantity: totalQtyToDeduct,
              previous_stock: currentStock,
              new_stock: newStock,
              reason: `Baixa automática de componente do Kit "${item.name}" (Qtd Kit: ${item.quantity})`,
              order_code: orderRecord.code,
            })
          } catch (err) {
            console.error(`Erro ao dar baixa no componente ${comp.product_id}:`, err)
          }
        }
      } else {
        // Produto individual normal
        try {
          const product = await pb.collection('products').getOne(item.id)
          const currentStock = Number(product.stock) || 0
          const newStock = Math.max(0, currentStock - item.quantity)

          await pb.collection('products').update(item.id, {
            stock: newStock,
          })

          await pb.collection('stock_moves').create({
            product_id: item.id,
            product_name: product.name,
            type: 'out',
            quantity: item.quantity,
            previous_stock: currentStock,
            new_stock: newStock,
            reason: `Venda do pedido ${orderRecord.code}`,
            order_code: orderRecord.code,
          })
        } catch (err) {
          console.error(`Erro ao dar baixa no produto ${item.id}:`, err)
        }
      }
    }

    // Marca pedido como com estoque baixado e aprovado/em separação
    await pb.collection('orders').update(orderId, {
      stock_decremented: true,
      payment_status: 'pago',
      status: 'em_separacao',
    })

    return {
      success: true,
      message: 'Venda confirmada e estoque dos componentes baixado com sucesso!',
    }
  } catch (err: unknown) {
    const errorMsg = err instanceof Error ? err.message : 'Falha ao confirmar pedido'
    return { success: false, message: errorMsg }
  }
}

// 8. Configurações da Loja
export async function getStoreSettings(): Promise<StoreSettings> {
  const fallback: StoreSettings = {
    name: 'SOS Brutos Limeira',
    slogan: 'Sua criatividade começa aqui',
    phone: '(19) 99876-5432',
    whatsapp: '5519998765432',
    email: 'contato@sosbrutoslimeira.com.br',
    address: 'Rua das Semijoias, 1000 - Centro, Limeira - SP',
    cnpj: '12.345.678/0001-90',
    min_order: 50.0,
    free_shipping_min: 600.0,
    sedex_flat: 32.0,
    pac_flat: 19.5,
  }

  try {
    const infoRec = await pb
      .collection('store_settings')
      .getList(1, 1, { filter: 'key = "store_info"' })
    const shipRec = await pb
      .collection('store_settings')
      .getList(1, 1, { filter: 'key = "shipping_rules"' })

    const infoData = infoRec.items.length > 0 ? parseJsonField(infoRec.items[0].data, {}) : {}
    const shipData = shipRec.items.length > 0 ? parseJsonField(shipRec.items[0].data, {}) : {}

    return {
      ...fallback,
      ...infoData,
      ...shipData,
    }
  } catch {
    return fallback
  }
}

// 9. Histórico de Estoque
export async function getStockMovesAdmin(): Promise<StockMove[]> {
  try {
    const records = await pb.collection('stock_moves').getFullList({
      sort: '-created',
    })
    return records.map((r) => ({
      id: r.id,
      product_id: r.product_id,
      product_name: r.product_name,
      type: r.type,
      quantity: r.quantity,
      previous_stock: r.previous_stock,
      new_stock: r.new_stock,
      reason: r.reason,
      order_code: r.order_code,
      created: r.created,
    }))
  } catch (err) {
    console.error('Erro ao buscar movimentações de estoque:', err)
    return []
  }
}
