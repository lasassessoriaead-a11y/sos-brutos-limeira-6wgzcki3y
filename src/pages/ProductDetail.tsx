import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { getProductById, getProducts } from '@/services/storeService'
import { Product } from '@/types/store'
import {
  formatCurrency,
  formatWeight,
  getEffectivePrice,
  generateWhatsAppLink,
} from '@/lib/formatters'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { ProductCard } from '@/components/ProductCard'
import {
  Heart,
  Share2,
  MessageCircle,
  ShoppingBag,
  Truck,
  ShieldCheck,
  Sparkles,
  ArrowLeft,
  Layers,
  CheckCircle2,
  Plus,
  Minus,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

export default function ProductDetail() {
  const { id } = useParams<{ id: string }>()
  const [product, setProduct] = useState<Product | null>(null)
  const [related, setRelated] = useState<Product[]>([])
  const [loading, setLoading] = useState(true)
  const [quantity, setQuantity] = useState(1)
  const [activeImageIndex, setActiveImageIndex] = useState(0)

  const { isFavorite, toggleFavorite } = useAuth()
  const { addItem } = useCart()

  useEffect(() => {
    if (!id) return
    setLoading(true)
    getProductById(id).then(async (p) => {
      setProduct(p)
      if (p) {
        document.title = `${p.name} | SOS Brutos Limeira`
        const rel = await getProducts({ categoryId: p.category_id, limit: 4 })
        setRelated(rel.filter((r) => r.id !== p.id))
      }
      setLoading(false)
    })
  }, [id])

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center">
        <p className="text-muted-foreground animate-pulse text-sm">
          Carregando detalhes da peça bruta...
        </p>
      </div>
    )
  }

  if (!product) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-16 text-center space-y-4">
        <h1 className="text-2xl font-bold">Produto não encontrado</h1>
        <p className="text-muted-foreground text-sm">
          Esta peça pode ter sido descontinuada ou o código está incorreto.
        </p>
        <Button asChild>
          <Link to="/loja">Voltar à Loja</Link>
        </Button>
      </div>
    )
  }

  const fav = isFavorite(product.id)
  const images =
    product.images && product.images.length > 0
      ? product.images
      : ['https://img.usecurling.com/p/600/600?q=jewelry%20findings&color=gray']

  const { unitPrice, tierDescription } = getEffectivePrice(product, quantity)
  const totalItemPrice = unitPrice * quantity

  const handleShareWhatsApp = () => {
    const text = `Confira a peça bruta "${product.name}" (SKU: ${product.sku}) na SOS Brutos Limeira: ${window.location.href}`
    window.open(generateWhatsAppLink('5519998765432', text), '_blank')
  }

  const handleDirectDoubt = () => {
    const text = `Olá! Gostaria de tirar uma dúvida sobre a peça ${product.name} (SKU: ${product.sku}) da SOS Brutos Limeira.`
    window.open(generateWhatsAppLink('5519998765432', text), '_blank')
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-12">
      {/* Breadcrumb */}
      <nav
        aria-label="Navegação estrutural"
        className="flex items-center gap-2 text-xs text-muted-foreground"
      >
        <Link to="/" className="hover:text-foreground">
          Início
        </Link>
        <span>/</span>
        <Link to="/loja" className="hover:text-foreground">
          Loja
        </Link>
        <span>/</span>
        <span className="text-foreground font-semibold truncate max-w-xs">{product.name}</span>
      </nav>

      {/* Grid Principal do Produto */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-14">
        {/* Galeria de Fotos */}
        <div className="space-y-4">
          <div className="relative aspect-square w-full rounded-2xl overflow-hidden border border-border/80 bg-muted/20 flex items-center justify-center">
            <img
              src={images[activeImageIndex] || images[0]}
              alt={product.name}
              width={600}
              height={600}
              className="w-full h-full object-cover object-center"
            />
            {product.is_promo && (
              <Badge className="absolute top-4 left-4 bg-rose-500 font-bold text-xs px-2.5 py-1">
                OFERTA ESPECIAL
              </Badge>
            )}
            <Button
              variant="ghost"
              size="icon"
              onClick={() => toggleFavorite(product.id)}
              aria-label={fav ? 'Remover dos favoritos' : 'Adicionar aos favoritos'}
              className="absolute top-4 right-4 w-10 h-10 rounded-full bg-card/80 backdrop-blur shadow-sm text-muted-foreground hover:text-rose-500"
            >
              <Heart
                className={`w-5 h-5 ${fav ? 'fill-rose-500 text-rose-500' : ''}`}
                aria-hidden="true"
              />
            </Button>
          </div>

          {/* Miniaturas se houver mais de uma */}
          {images.length > 1 && (
            <div className="flex gap-2 overflow-x-auto pb-2">
              {images.map((img, i) => (
                <button
                  key={i}
                  type="button"
                  onClick={() => setActiveImageIndex(i)}
                  className={`w-16 h-16 rounded-lg overflow-hidden border-2 shrink-0 transition-all ${
                    activeImageIndex === i
                      ? 'border-primary ring-2 ring-primary/20'
                      : 'border-border/60 opacity-70 hover:opacity-100'
                  }`}
                  aria-label={`Ver foto ${i + 1}`}
                >
                  <img src={img} alt="" className="w-full h-full object-cover" />
                </button>
              ))}
            </div>
          )}

          {/* Alerta de qualidade Limeira */}
          <div className="rounded-xl bg-accent/40 border border-primary/20 p-4 flex items-start gap-3 text-xs text-foreground/90">
            <ShieldCheck className="w-5 h-5 text-primary shrink-0 mt-0.5" aria-hidden="true" />
            <div>
              <strong className="block text-foreground font-semibold">
                Peça em Latão Bruto Direto de Limeira
              </strong>
              <span>
                Pronta para procedimentos galvânicos (ouro 18k, prata 925, ródio ou verniz
                cataforético). Isenta de níquel prejudicial.
              </span>
            </div>
          </div>
        </div>

        {/* Informações de Compra e Preços */}
        <div className="space-y-6">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="text-xs font-mono font-bold text-muted-foreground bg-muted px-2 py-0.5 rounded">
                SKU: {product.sku}
              </span>
              {product.barcode && (
                <span className="text-xs font-mono text-muted-foreground">
                  EAN: {product.barcode}
                </span>
              )}
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
              {product.name}
            </h1>
            <p className="text-xs text-muted-foreground mt-1">
              Unidade de venda: <strong>{product.unit ? product.unit.toUpperCase() : 'UN'}</strong>
            </p>
          </div>

          {/* Preço e Faixa Ativa */}
          <div className="p-4 rounded-xl border border-border/80 bg-card space-y-2">
            <div className="flex items-baseline gap-3">
              {product.is_promo && product.price_promo ? (
                <>
                  <span className="text-sm text-muted-foreground line-through">
                    {formatCurrency(product.price_sale)}
                  </span>
                  <span className="text-3xl font-extrabold text-rose-600 dark:text-rose-400">
                    {formatCurrency(unitPrice)}
                  </span>
                  <span className="text-xs text-muted-foreground">/ {product.unit || 'un'}</span>
                </>
              ) : (
                <>
                  <span className="text-3xl font-extrabold text-foreground">
                    {formatCurrency(unitPrice)}
                  </span>
                  <span className="text-xs text-muted-foreground">/ {product.unit || 'un'}</span>
                </>
              )}
            </div>

            {tierDescription && (
              <Badge className="bg-primary/20 text-primary border-primary/30 font-semibold text-xs">
                {tierDescription}
              </Badge>
            )}
          </div>

          {/* Tabela de Preços Progressivos (Atacado) */}
          {product.tiered_pricing && product.tiered_pricing.length > 0 && (
            <div className="space-y-2">
              <div className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-primary">
                <Sparkles className="w-4 h-4" />
                <span>Tabela de Preços Progressivos no Atacado</span>
              </div>
              <div className="grid grid-cols-3 gap-2">
                {product.tiered_pricing.map((tier, idx) => {
                  const min = tier.min || 1
                  const max = tier.max
                  const isCurrentTier =
                    quantity >= min && (max === null || max === undefined || quantity <= max)

                  return (
                    <div
                      key={idx}
                      className={`p-3 rounded-lg border text-center transition-all ${
                        isCurrentTier
                          ? 'border-primary bg-primary/10 text-primary font-bold shadow-xs'
                          : 'border-border/70 bg-muted/30 text-muted-foreground'
                      }`}
                    >
                      <span className="text-[11px] block font-semibold">
                        {max
                          ? `${min} a ${max} ${product.unit || 'un'}`
                          : `${min}+ ${product.unit || 'un'}`}
                      </span>
                      <span className="text-sm font-extrabold text-foreground block mt-1">
                        {formatCurrency(tier.price)}
                      </span>
                      <span className="text-[10px] text-muted-foreground">cada</span>
                    </div>
                  )
                })}
              </div>
            </div>
          )}

          {/* Quantidade e Botões de Ação */}
          <div className="space-y-4 pt-2">
            <div className="flex items-center gap-4">
              <label
                htmlFor="product-qty"
                className="text-xs font-bold uppercase tracking-wider text-muted-foreground"
              >
                Quantidade:
              </label>
              <div className="flex items-center border border-border rounded-lg bg-background">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  aria-label="Diminuir quantidade"
                >
                  <Minus className="w-3.5 h-3.5" />
                </Button>
                <input
                  id="product-qty"
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Math.max(1, parseInt(e.target.value) || 1))}
                  className="w-14 text-center text-sm font-bold bg-transparent focus:outline-none"
                />
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="h-9 w-9"
                  onClick={() => setQuantity((q) => q + 1)}
                  aria-label="Aumentar quantidade"
                >
                  <Plus className="w-3.5 h-3.5" />
                </Button>
              </div>

              <div className="text-xs text-muted-foreground">
                Total deste item:{' '}
                <strong className="text-foreground text-sm">
                  {formatCurrency(totalItemPrice)}
                </strong>
              </div>
            </div>

            {/* Ações principais */}
            <div className="flex flex-col sm:flex-row gap-3">
              <Button
                size="lg"
                onClick={() => addItem({ product, quantity })}
                className="flex-1 bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold text-sm gap-2 h-12 shadow-md"
              >
                <ShoppingBag className="w-5 h-5 text-primary" aria-hidden="true" />
                <span>Adicionar ao Carrinho</span>
              </Button>

              <Button
                size="lg"
                variant="outline"
                onClick={handleDirectDoubt}
                className="border-emerald-600 text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 font-semibold gap-2 h-12"
              >
                <MessageCircle className="w-5 h-5" aria-hidden="true" />
                <span>Tirar Dúvida WhatsApp</span>
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={handleShareWhatsApp}
              className="text-xs text-muted-foreground hover:text-foreground gap-1.5"
            >
              <Share2 className="w-3.5 h-3.5" />
              <span>Compartilhar peça por WhatsApp</span>
            </Button>
          </div>

          {/* Ficha Técnica */}
          <div className="border-t border-border/80 pt-6 space-y-3">
            <h3 className="font-bold text-sm text-foreground uppercase tracking-wide text-xs">
              Especificações Técnicas
            </h3>
            <div className="grid grid-cols-2 gap-2 text-xs bg-muted/30 p-3.5 rounded-xl border border-border/60">
              <div>
                <span className="text-muted-foreground">Material:</span>
                <p className="font-semibold text-foreground">
                  {product.material || 'Latão Especial Limeira'}
                </p>
              </div>
              <div>
                <span className="text-muted-foreground">Peso Estimado:</span>
                <p className="font-semibold text-foreground">{formatWeight(product.weight)}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Dimensões:</span>
                <p className="font-semibold text-foreground">{product.dimensions || 'Padrão'}</p>
              </div>
              <div>
                <span className="text-muted-foreground">Disponibilidade:</span>
                <p className="font-semibold text-emerald-600 dark:text-emerald-400">
                  {product.stock > 0
                    ? `${product.stock} ${product.unit || 'un'} em estoque`
                    : 'Sob encomenda'}
                </p>
              </div>
            </div>
          </div>

          {/* Descrição Detalhada */}
          {product.description && (
            <div className="border-t border-border/80 pt-4 space-y-2">
              <h3 className="font-bold text-sm text-foreground uppercase tracking-wide text-xs">
                Descrição do Produto
              </h3>
              <p className="text-xs sm:text-sm text-muted-foreground leading-relaxed">
                {product.description}
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Peças Relacionadas */}
      {related.length > 0 && (
        <section className="border-t border-border/80 pt-10 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-foreground">Peças Complementares</h2>
              <p className="text-xs text-muted-foreground">
                Insumos do mesmo departamento para compor suas criações
              </p>
            </div>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-primary font-semibold text-xs"
            >
              <Link to="/loja">Ver tudo</Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {related.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
