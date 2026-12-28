import React, { useState } from 'react'
import pb from '@/lib/pocketbase/client'
import { Kit, Product, KitComponent } from '@/types/store'
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Plus, Trash2, Loader2, Layers } from 'lucide-react'
import { toast } from 'sonner'

interface KitModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  kit?: Kit | null
  products: Product[]
  onSaved: () => void
}

export const KitModal: React.FC<KitModalProps> = ({
  open,
  onOpenChange,
  kit,
  products,
  onSaved,
}) => {
  const isEditing = Boolean(kit)

  const [name, setName] = useState(kit?.name || '')
  const [sku, setSku] = useState(kit?.sku || '')
  const [description, setDescription] = useState(kit?.description || '')
  const [priceSale, setPriceSale] = useState(kit?.price_sale ? String(kit.price_sale) : '')
  const [pricePromo, setPricePromo] = useState(kit?.price_promo ? String(kit.price_promo) : '')
  const [imageUrl, setImageUrl] = useState(kit?.images?.[0] || '')
  const [isPromo, setIsPromo] = useState(kit?.is_promo || false)
  const [active, setActive] = useState(kit?.active !== false)

  const [components, setComponents] = useState<KitComponent[]>(kit?.components || [])
  const [saving, setSaving] = useState(false)

  React.useEffect(() => {
    if (kit) {
      setName(kit.name || '')
      setSku(kit.sku || '')
      setDescription(kit.description || '')
      setPriceSale(String(kit.price_sale))
      setPricePromo(kit.price_promo ? String(kit.price_promo) : '')
      setImageUrl(kit.images?.[0] || '')
      setIsPromo(kit.is_promo || false)
      setActive(kit.active !== false)
      setComponents(kit.components || [])
    } else {
      setName('')
      setSku(`KIT-${Math.floor(1000 + Math.random() * 9000)}`)
      setDescription('')
      setPriceSale('199.00')
      setPricePromo('')
      setImageUrl('https://img.usecurling.com/p/600/600?q=jewelry%20kit&color=gray')
      setIsPromo(false)
      setActive(true)
      setComponents([])
    }
  }, [kit, open])

  const handleAddComponent = () => {
    if (products.length === 0) return
    const firstProd = products[0]
    setComponents([
      ...components,
      {
        product_id: firstProd.id,
        sku: firstProd.sku,
        product_name: firstProd.name,
        quantity: 1,
      },
    ])
  }

  const handleUpdateComponent = (index: number, productId: string) => {
    const found = products.find((p) => p.id === productId)
    if (!found) return
    const updated = [...components]
    updated[index] = {
      product_id: found.id,
      sku: found.sku,
      product_name: found.name,
      quantity: updated[index].quantity || 1,
    }
    setComponents(updated)
  }

  const handleUpdateQuantity = (index: number, qty: number) => {
    const updated = [...components]
    updated[index].quantity = Math.max(1, qty)
    setComponents(updated)
  }

  const handleRemoveComponent = (index: number) => {
    setComponents(components.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !sku.trim() || !priceSale) {
      toast.error('Preencha os campos obrigatórios')
      return
    }
    if (components.length === 0) {
      toast.error('Adicione ao menos 1 produto componente para compor o kit')
      return
    }

    setSaving(true)
    try {
      const payload: Record<string, unknown> = {
        name,
        sku,
        description,
        price_sale: parseFloat(priceSale) || 0,
        price_promo: parseFloat(pricePromo) || 0,
        is_promo: isPromo,
        active,
        images: JSON.stringify([
          imageUrl || 'https://img.usecurling.com/p/600/600?q=jewelry%20kit&color=gray',
        ]),
        components: JSON.stringify(components),
      }

      if (isEditing && kit) {
        await pb.collection('kits').update(kit.id, payload)
        toast.success('Kit atualizado!')
      } else {
        await pb.collection('kits').create(payload)
        toast.success('Kit de montagem criado!')
      }

      onSaved()
      onOpenChange(false)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao salvar kit'
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <Layers className="w-5 h-5 text-primary" />
            <span>{isEditing ? 'Editar Kit de Produção' : 'Criar Kit com Baixa Automática'}</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-5 pt-2 text-xs">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="k-name">Nome do Kit *</Label>
              <Input
                id="k-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Kit Inicial: 50 Pares Argola + Tarraxas"
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="k-sku">SKU do Kit *</Label>
              <Input
                id="k-sku"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value.toUpperCase())}
                placeholder="Ex: KIT-ARG-50"
                className="text-xs h-9 uppercase font-mono"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="k-sale">Preço de Venda (R$) *</Label>
              <Input
                id="k-sale"
                type="number"
                step="0.01"
                required
                value={priceSale}
                onChange={(e) => setPriceSale(e.target.value)}
                className="text-xs h-9 font-bold"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="k-promo">Preço Promocional (R$)</Label>
              <Input
                id="k-promo"
                type="number"
                step="0.01"
                value={pricePromo}
                onChange={(e) => setPricePromo(e.target.value)}
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="k-img">URL da Imagem</Label>
              <Input
                id="k-img"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                className="text-xs h-9"
              />
            </div>
          </div>

          <div className="space-y-1">
            <Label htmlFor="k-desc">Descrição do Kit</Label>
            <Textarea
              id="k-desc"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Explique a finalidade do kit, economia e aplicações..."
              className="text-xs min-h-[60px]"
            />
          </div>

          {/* Componentes do Kit com Baixa Automática */}
          <div className="rounded-xl border border-primary/30 bg-card p-4 space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-primary">
                  Componentes e Insumos do Kit (Baixa Automática)
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  Quando a venda deste kit for confirmada, o sistema dará baixa automática nas
                  quantidades abaixo de cada produto:
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddComponent}
                className="text-xs gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar Insumo
              </Button>
            </div>

            <div className="space-y-2 pt-1">
              {components.map((comp, idx) => (
                <div
                  key={idx}
                  className="flex items-center gap-2 p-2 rounded-lg bg-accent/20 border border-border"
                >
                  <div className="flex-1">
                    <Select
                      value={comp.product_id}
                      onValueChange={(val) => handleUpdateComponent(idx, val)}
                    >
                      <SelectTrigger className="h-8 text-xs">
                        <SelectValue placeholder="Selecione o produto componente..." />
                      </SelectTrigger>
                      <SelectContent>
                        {products.map((p) => (
                          <SelectItem key={p.id} value={p.id}>
                            {p.name} (SKU: {p.sku}) — Estoque: {p.stock}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="flex items-center gap-1">
                    <span className="text-[11px] text-muted-foreground font-semibold">Qtd:</span>
                    <Input
                      type="number"
                      min="1"
                      value={comp.quantity}
                      onChange={(e) => handleUpdateQuantity(idx, parseInt(e.target.value) || 1)}
                      className="text-xs h-8 w-16 text-center font-bold"
                    />
                  </div>

                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveComponent(idx)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-4 pt-1">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={active}
                onChange={(e) => setActive(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary w-4 h-4"
              />
              <span className="font-semibold">Ativo na Loja</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isPromo}
                onChange={(e) => setIsPromo(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary w-4 h-4"
              />
              <span>Destaque Promoção</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-3 border-t">
            <Button type="button" variant="outline" size="sm" onClick={() => onOpenChange(false)}>
              Cancelar
            </Button>
            <Button
              type="submit"
              disabled={saving}
              size="sm"
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin mr-1" /> : null}
              Salvar Kit
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
