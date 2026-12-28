export function formatCurrency(value: number | undefined | null): string {
  if (value === undefined || value === null || isNaN(value)) {
    return 'R$ 0,00'
  }
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(value)
}

export function formatWeight(grams: number | undefined | null): string {
  if (!grams) return '-'
  if (grams >= 1000) {
    return `${(grams / 1000).toFixed(2).replace('.', ',')} kg`
  }
  return `${grams.toFixed(1).replace('.', ',')} g`
}

export function cleanPhone(phone: string): string {
  return phone.replace(/\D/g, '')
}

export function generateWhatsAppLink(phone: string, text: string): string {
  const clean = cleanPhone(phone)
  return `https://wa.me/${clean}?text=${encodeURIComponent(text)}`
}

export function getEffectivePrice(
  product: {
    price_sale: number
    price_promo?: number
    is_promo?: boolean
    tiered_pricing?: Array<{ min: number; max: number | null; price: number }>
  },
  quantity: number = 1,
): { unitPrice: number; tierDescription?: string } {
  // 1. Checa se tem faixa progressiva aplicável
  if (product.tiered_pricing && product.tiered_pricing.length > 0) {
    // Procura a faixa que abrange a quantidade
    const matchedTier = product.tiered_pricing.find((tier) => {
      const min = tier.min || 1
      const max = tier.max === null || tier.max === undefined ? Infinity : tier.max
      return quantity >= min && quantity <= max
    })

    if (matchedTier) {
      const tierLabel = matchedTier.max
        ? `${matchedTier.min} a ${matchedTier.max} un`
        : `a partir de ${matchedTier.min} un`
      return {
        unitPrice: matchedTier.price,
        tierDescription: `Preço progressivo (${tierLabel})`,
      }
    }
  }

  // 2. Se promocional
  if (product.is_promo && product.price_promo && product.price_promo > 0) {
    return {
      unitPrice: product.price_promo,
      tierDescription: 'Preço promocional',
    }
  }

  // 3. Preço normal de venda
  return {
    unitPrice: product.price_sale,
    tierDescription: undefined,
  }
}
