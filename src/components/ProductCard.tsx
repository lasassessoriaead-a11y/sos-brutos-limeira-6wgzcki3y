import React from 'react'
import { Link } from 'react-router-dom'
import { Product } from '@/types/store'
import { formatCurrency, getEffectivePrice } from '@/lib/formatters'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { Heart, ShoppingBag, Eye, Sparkles } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface ProductCardProps {
  product: Product
}

export const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const { user, isFavorite, toggleFavorite } = useAuth()
  const { addItem } = useCart()
  const fav = isFavorite(product.id)

  const mainImage =
    product.images && product.images.length > 0
      ? product.images[0]
      : 'https://img.usecurling.com/p/400/400?q=jewelry%20metal&color=gray'

  const { unitPrice } = getEffectivePrice(product, 1)
  const hasTier = product.tiered_pricing && product.tiered_pricing.length > 0
  const bestTierPrice = hasTier
    ? product.tiered_pricing!.reduce((min, t) => (t.price < min ? t.price : min), unitPrice)
    : null

  return (
    <div className="group relative flex flex-col rounded-xl border border-border/70 bg-card p-3 shadow-sm hover:shadow-md transition-all hover:border-primary/40">
      {/* Badges superiores */}
      <div className="absolute top-4 left-4 z-10 flex flex-col gap-1 items-start">
        {product.is_promo && (
          <Badge className="bg-rose-500 hover:bg-rose-600 text-white font-bold text-[10px] px-2 py-0.5">
            OFERTA
          </Badge>
        )}
        {product.is_new && !product.is_promo && (
          <Badge className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-[10px] px-2 py-0.5">
            LANÇAMENTO
          </Badge>
        )}
        {hasTier && (
          <Badge
            variant="outline"
            className="bg-card/90 text-foreground font-semibold text-[10px] px-1.5 border-primary/30"
          >
            PREÇO PROGRESSIVO
          </Badge>
        )}
      </div>

      {/* Botão de Favorito */}
      <Button
        variant="ghost"
        size="icon"
        onClick={() => toggleFavorite(product.id)}
        aria-label={fav ? `Remover ${product.name} dos favoritos` : `Favoritar ${product.name}`}
        className="absolute top-3.5 right-3.5 z-10 w-8 h-8 rounded-full bg-card/80 backdrop-blur hover:bg-card shadow-sm text-muted-foreground hover:text-rose-500"
      >
        <Heart
          className={`w-4 h-4 ${fav ? 'fill-rose-500 text-rose-500' : ''}`}
          aria-hidden="true"
        />
      </Button>

      {/* Imagem do Produto */}
      <Link
        to={`/produto/${product.id}`}
        className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted/20 mb-3 flex items-center justify-center"
      >
        <img
          src={mainImage}
          alt={product.name}
          width={400}
          height={400}
          loading="lazy"
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
        />
        {product.stock <= 0 && (
          <div className="absolute inset-0 bg-background/80 backdrop-blur-xs flex items-center justify-center">
            <span className="text-xs font-bold text-destructive uppercase tracking-wider bg-card px-2.5 py-1 rounded border">
              Sob Encomenda
            </span>
          </div>
        )}
      </Link>

      {/* Informações */}
      <div className="flex flex-1 flex-col">
        <div className="flex items-center justify-between text-[11px] text-muted-foreground mb-1">
          <span className="font-mono">{product.sku}</span>
          <span>{product.unit ? `Preço por ${product.unit}` : 'Unidade'}</span>
        </div>

        <h3 className="font-semibold text-sm line-clamp-2 text-foreground mb-2 group-hover:text-primary transition-colors">
          <Link
            to={`/produto/${product.id}`}
            className="focus-visible:outline-none focus-visible:underline"
          >
            {product.name}
          </Link>
        </h3>

        {/* Preço (NUNCA exibe custo ou fornecedor) */}
        <div className="mt-auto pt-2 border-t border-border/50">
          <div className="flex flex-col">
            {product.is_promo && product.price_promo ? (
              <div className="flex items-baseline gap-1.5">
                <span className="text-xs text-muted-foreground line-through">
                  {formatCurrency(product.price_sale)}
                </span>
                <span className="text-base font-extrabold text-rose-600 dark:text-rose-400">
                  {formatCurrency(product.price_promo)}
                </span>
              </div>
            ) : (
              <span className="text-base font-extrabold text-foreground">
                {formatCurrency(product.price_sale)}
              </span>
            )}

            {/* Indicação de faixa progressiva */}
            {hasTier && bestTierPrice && bestTierPrice < unitPrice && (
              <span className="text-[11px] font-medium text-primary flex items-center gap-1 mt-0.5">
                <Sparkles className="w-3 h-3" />
                No atacado a partir de {formatCurrency(bestTierPrice)}
              </span>
            )}
          </div>

          {/* Botão de Adicionar ao Carrinho */}
          <div className="mt-3 flex gap-2">
            <Button
              size="sm"
              onClick={() => addItem({ product, quantity: 1 })}
              className="flex-1 bg-secondary hover:bg-secondary/90 text-secondary-foreground text-xs font-semibold gap-1.5 h-9"
              aria-label={`Comprar ${product.name}`}
            >
              <ShoppingBag className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              <span>Comprar</span>
            </Button>
            <Button
              size="sm"
              variant="outline"
              asChild
              className="h-9 px-2.5"
              aria-label={`Ver detalhes de ${product.name}`}
            >
              <Link to={`/produto/${product.id}`}>
                <Eye className="w-4 h-4 text-muted-foreground" aria-hidden="true" />
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
