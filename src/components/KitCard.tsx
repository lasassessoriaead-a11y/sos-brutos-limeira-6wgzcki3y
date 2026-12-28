import React from 'react'
import { Link } from 'react-router-dom'
import { Kit } from '@/types/store'
import { formatCurrency } from '@/lib/formatters'
import { useCart } from '@/contexts/CartContext'
import { ShoppingBag, Sparkles, Layers } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

interface KitCardProps {
  kit: Kit
}

export const KitCard: React.FC<KitCardProps> = ({ kit }) => {
  const { addItem } = useCart()

  const mainImage =
    kit.images && kit.images.length > 0
      ? kit.images[0]
      : 'https://img.usecurling.com/p/400/400?q=jewelry%20kit&color=gray'

  const price = kit.is_promo && kit.price_promo ? kit.price_promo : kit.price_sale

  return (
    <div className="group relative flex flex-col rounded-xl border border-primary/20 bg-gradient-to-b from-card to-accent/20 p-3.5 shadow-sm hover:shadow-md transition-all hover:border-primary/50">
      <div className="absolute top-4 left-4 z-10 flex gap-1">
        <Badge className="bg-primary hover:bg-primary text-primary-foreground font-bold text-[10px] px-2 py-0.5">
          KIT PRODUÇÃO
        </Badge>
        {kit.is_promo && (
          <Badge className="bg-rose-500 text-white font-bold text-[10px] px-2 py-0.5">
            ECONÔMICO
          </Badge>
        )}
      </div>

      <div className="relative aspect-square w-full overflow-hidden rounded-lg bg-muted/20 mb-3 flex items-center justify-center">
        <img
          src={mainImage}
          alt={kit.name}
          width={400}
          height={400}
          loading="lazy"
          className="h-full w-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
        />
      </div>

      <div className="flex flex-1 flex-col">
        <div className="flex items-center gap-1 text-[11px] text-primary font-medium mb-1">
          <Layers className="w-3.5 h-3.5" aria-hidden="true" />
          <span>{kit.components.length} componentes inclusos</span>
        </div>

        <h3 className="font-bold text-sm text-foreground line-clamp-2 mb-1.5 group-hover:text-primary transition-colors">
          {kit.name}
        </h3>

        <p className="text-xs text-muted-foreground line-clamp-2 mb-3">{kit.description}</p>

        {/* Lista prévia dos componentes */}
        <div className="bg-background/80 rounded-md p-2 mb-3 border text-[11px] text-muted-foreground space-y-1">
          <span className="font-semibold text-foreground text-[10px] uppercase tracking-wider block">
            Contém:
          </span>
          {kit.components.slice(0, 2).map((c, i) => (
            <div key={i} className="flex justify-between items-center">
              <span className="truncate max-w-[180px]">{c.product_name}</span>
              <span className="font-bold text-foreground">x{c.quantity}</span>
            </div>
          ))}
          {kit.components.length > 2 && (
            <span className="text-[10px] text-primary italic block">
              + {kit.components.length - 2} outros insumos
            </span>
          )}
        </div>

        <div className="mt-auto pt-2 border-t border-border/50 flex items-center justify-between">
          <div>
            {kit.is_promo && kit.price_promo ? (
              <div className="flex flex-col">
                <span className="text-[11px] text-muted-foreground line-through">
                  {formatCurrency(kit.price_sale)}
                </span>
                <span className="text-lg font-extrabold text-rose-600 dark:text-rose-400">
                  {formatCurrency(kit.price_promo)}
                </span>
              </div>
            ) : (
              <span className="text-lg font-extrabold text-foreground">
                {formatCurrency(kit.price_sale)}
              </span>
            )}
          </div>

          <Button
            size="sm"
            onClick={() => addItem({ kit, quantity: 1 })}
            className="bg-primary hover:bg-primary/90 text-primary-foreground font-semibold text-xs gap-1.5 h-9 px-3"
            aria-label={`Comprar kit ${kit.name}`}
          >
            <ShoppingBag className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Adicionar Kit</span>
          </Button>
        </div>
      </div>
    </div>
  )
}
