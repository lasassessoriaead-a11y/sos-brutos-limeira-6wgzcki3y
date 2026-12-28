import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useCart } from '@/contexts/CartContext'
import { formatCurrency } from '@/lib/formatters'
import { applyMask, CEP_MASK } from '@/lib/masks'
import {
  Trash2,
  Plus,
  Minus,
  ArrowRight,
  ShoppingBag,
  Sparkles,
  Truck,
  Tag,
  ShieldCheck,
  Package,
  Layers,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'

export default function Cart() {
  const {
    items,
    updateQuantity,
    removeItem,
    clearCart,
    subtotal,
    discount,
    total,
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
    calculateShipping,
    isCalculatingShipping,
    shippingAddress,
  } = useCart()

  const navigate = useNavigate()
  const [applying, setApplying] = useState(false)

  React.useEffect(() => {
    document.title = 'Carrinho de Compras | SOS Brutos Limeira'
  }, [])

  const handleApplyCoupon = async (e: React.FormEvent) => {
    e.preventDefault()
    setApplying(true)
    await applyCoupon()
    setApplying(false)
  }

  const handleCepSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    await calculateShipping()
  }

  if (items.length === 0) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-full bg-muted/60 text-muted-foreground mx-auto flex items-center justify-center">
          <ShoppingBag className="w-8 h-8" aria-hidden="true" />
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
          Seu carrinho está vazio
        </h1>
        <p className="text-sm text-muted-foreground max-w-md mx-auto">
          Explore nosso catálogo de peças brutas, fechos, argolas e kits prontos direto de Limeira
          para iniciar sua produção.
        </p>
        <div className="pt-2">
          <Button
            asChild
            size="lg"
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold"
          >
            <Link to="/loja">Ver Catálogo de Peças</Link>
          </Button>
        </div>
      </div>
    )
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex items-center justify-between border-b pb-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            Carrinho de Compras
          </h1>
          <p className="text-xs text-muted-foreground mt-0.5">
            Confira seus insumos e calcule o frete de Limeira
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={clearCart}
          className="text-xs text-destructive hover:bg-destructive/10"
        >
          Esvaziar Carrinho
        </Button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Lista de Itens */}
        <div className="lg:col-span-2 space-y-4">
          <div className="rounded-xl border border-border/80 bg-card divide-y divide-border/60">
            {items.map((item) => (
              <div
                key={`${item.id}_${item.is_kit}`}
                className="p-4 sm:p-5 flex flex-col sm:flex-row gap-4 items-start sm:items-center"
              >
                {/* Imagem do Item */}
                <div className="w-20 h-20 rounded-lg overflow-hidden border border-border/60 bg-muted/20 shrink-0 flex items-center justify-center">
                  <img src={item.image} alt={item.name} className="w-full h-full object-cover" />
                </div>

                {/* Detalhes do Item */}
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-[11px] font-mono text-muted-foreground">
                      SKU: {item.sku}
                    </span>
                    {item.is_kit ? (
                      <Badge className="bg-primary/20 text-primary text-[10px] px-1.5 py-0 font-bold">
                        KIT
                      </Badge>
                    ) : item.tier_applied ? (
                      <Badge
                        variant="outline"
                        className="text-primary border-primary/30 text-[10px] px-1.5 py-0 font-bold"
                      >
                        {item.tier_applied}
                      </Badge>
                    ) : null}
                  </div>
                  <h3 className="text-sm font-bold text-foreground">
                    <Link
                      to={item.is_kit ? `/loja?categoria=kits` : `/produto/${item.id}`}
                      className="hover:text-primary transition-colors"
                    >
                      {item.name}
                    </Link>
                  </h3>
                  <div className="text-xs text-muted-foreground">
                    Unitário:{' '}
                    <strong className="text-foreground">{formatCurrency(item.unit_price)}</strong>
                  </div>
                </div>

                {/* Controles de Quantidade */}
                <div className="flex items-center gap-2 border border-border rounded-lg bg-background px-1">
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground"
                    onClick={() => updateQuantity(item.id, item.is_kit, item.quantity - 1)}
                    aria-label={`Diminuir quantidade de ${item.name}`}
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </Button>
                  <span className="w-8 text-center text-xs font-bold text-foreground">
                    {item.quantity}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    className="h-8 w-8 text-muted-foreground"
                    onClick={() => updateQuantity(item.id, item.is_kit, item.quantity + 1)}
                    aria-label={`Aumentar quantidade de ${item.name}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </Button>
                </div>

                {/* Preço Total do Item */}
                <div className="text-right sm:w-28">
                  <span className="text-sm font-extrabold text-foreground block">
                    {formatCurrency(item.total_price)}
                  </span>
                </div>

                {/* Remover */}
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => removeItem(item.id, item.is_kit)}
                  aria-label={`Remover ${item.name} do carrinho`}
                  className="text-muted-foreground hover:text-destructive h-8 w-8"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            ))}
          </div>

          <div className="flex justify-between items-center text-xs text-muted-foreground pt-2">
            <Button variant="outline" asChild size="sm">
              <Link to="/loja">Continuar Comprando</Link>
            </Button>
            <span>Preços progressivos são atualizados dinamicamente conforme a quantidade.</span>
          </div>
        </div>

        {/* Resumo do Pedido, Frete e Cupons */}
        <div className="space-y-5">
          {/* Caixa de Cálculo de Frete por CEP */}
          <div className="rounded-xl border border-border/80 bg-card p-5 space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
              <Truck className="w-4 h-4 text-primary" />
              <span>Simular Frete por CEP</span>
            </div>

            <form onSubmit={handleCepSubmit} className="flex gap-2">
              <Input
                type="text"
                inputMode="numeric"
                placeholder="00000-000"
                value={cep}
                onChange={(e) => setCep(applyMask(e.target.value, CEP_MASK))}
                className="text-xs h-9"
                aria-label="CEP de entrega"
              />
              <Button
                type="submit"
                size="sm"
                variant="secondary"
                disabled={isCalculatingShipping}
                className="text-xs shrink-0"
              >
                {isCalculatingShipping ? 'Calculando…' : 'Calcular'}
              </Button>
            </form>

            {shippingAddress && (
              <div className="space-y-3 pt-2 text-xs border-t border-border/60">
                <p className="text-muted-foreground">
                  Entrega para:{' '}
                  <strong>
                    {shippingAddress.city} - {shippingAddress.state}
                  </strong>
                </p>

                <div className="space-y-2">
                  <label className="flex items-center justify-between p-2.5 rounded-lg border cursor-pointer hover:bg-accent/40 text-xs">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingType === 'pac'}
                        onChange={() => setShippingType('pac')}
                        className="text-primary focus:ring-primary"
                      />
                      <span>PAC Correios (Econômico)</span>
                    </div>
                    <span className="font-bold">{subtotal >= 600 ? 'Grátis' : 'R$ 19,50'}</span>
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded-lg border cursor-pointer hover:bg-accent/40 text-xs">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingType === 'sedex'}
                        onChange={() => setShippingType('sedex')}
                        className="text-primary focus:ring-primary"
                      />
                      <span>SEDEX Correios (Expresso)</span>
                    </div>
                    <span className="font-bold">{subtotal >= 600 ? 'Grátis' : 'R$ 32,00'}</span>
                  </label>

                  <label className="flex items-center justify-between p-2.5 rounded-lg border cursor-pointer hover:bg-accent/40 text-xs">
                    <div className="flex items-center gap-2">
                      <input
                        type="radio"
                        name="shipping"
                        checked={shippingType === 'retirada'}
                        onChange={() => setShippingType('retirada')}
                        className="text-primary focus:ring-primary"
                      />
                      <span>Retirada no Polo (Limeira - SP)</span>
                    </div>
                    <span className="font-bold text-emerald-600">Grátis</span>
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Cupom Promocional */}
          <div className="rounded-xl border border-border/80 bg-card p-5 space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-foreground">
              <Tag className="w-4 h-4 text-primary" />
              <span>Cupom de Desconto</span>
            </div>

            {coupon ? (
              <div className="flex items-center justify-between p-2.5 rounded-lg bg-primary/10 border border-primary/30 text-xs">
                <div>
                  <span className="font-bold text-primary block">{coupon.code}</span>
                  <span className="text-[11px] text-muted-foreground">
                    {coupon.discount_type === 'percentage'
                      ? `${coupon.value}% de desconto`
                      : `R$ ${coupon.value.toFixed(2)} OFF`}
                  </span>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={removeCoupon}
                  className="text-xs text-destructive hover:bg-destructive/10 h-7 px-2"
                >
                  Remover
                </Button>
              </div>
            ) : (
              <form onSubmit={handleApplyCoupon} className="flex gap-2">
                <Input
                  type="text"
                  placeholder="Ex: PRIMEIRACOMPRA"
                  value={couponCodeInput}
                  onChange={(e) => setCouponCodeInput(e.target.value.toUpperCase())}
                  className="text-xs h-9 uppercase"
                  aria-label="Código do cupom"
                />
                <Button
                  type="submit"
                  size="sm"
                  variant="outline"
                  disabled={applying}
                  className="text-xs shrink-0"
                >
                  {applying ? 'Aplicando…' : 'Aplicar'}
                </Button>
              </form>
            )}
          </div>

          {/* Resumo Financeiro */}
          <div className="rounded-xl border border-border/80 bg-card p-5 space-y-4">
            <h2 className="text-base font-bold text-foreground">Resumo do Pedido</h2>

            <div className="space-y-2 text-xs text-muted-foreground divide-y divide-border/60">
              <div className="flex justify-between py-1.5">
                <span>Subtotal dos itens:</span>
                <span className="font-semibold text-foreground">{formatCurrency(subtotal)}</span>
              </div>

              {discount > 0 && (
                <div className="flex justify-between py-1.5 text-emerald-600">
                  <span>Desconto (Cupom):</span>
                  <span className="font-bold">- {formatCurrency(discount)}</span>
                </div>
              )}

              <div className="flex justify-between py-1.5">
                <span>Frete ({shippingType.toUpperCase()}):</span>
                <span className="font-semibold text-foreground">
                  {shippingPrice === 0 ? (
                    <strong className="text-emerald-600">Grátis</strong>
                  ) : (
                    formatCurrency(shippingPrice)
                  )}
                </span>
              </div>

              <div className="flex justify-between pt-3 text-base font-extrabold text-foreground">
                <span>Total a Pagar:</span>
                <span className="text-xl text-primary">{formatCurrency(total)}</span>
              </div>
            </div>

            <Button
              size="lg"
              onClick={() => navigate('/checkout')}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-md gap-2 h-12"
            >
              <span>Avançar para o Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </Button>

            <p className="text-[11px] text-center text-muted-foreground">
              Pagamento combinado diretamente com nosso time após a confirmação.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}
