import React, { useState } from 'react'
import pb from '@/lib/pocketbase/client'
import { Product, Category, TierPrice } from '@/types/store'
import { formatCurrency } from '@/lib/formatters'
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
import { Plus, Trash2, Loader2, Sparkles, AlertCircle } from 'lucide-react'
import { toast } from 'sonner'

interface ProductModalProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  product?: Product | null
  categories: Category[]
  onSaved: () => void
}

export const ProductModal: React.FC<ProductModalProps> = ({
  open,
  onOpenChange,
  product,
  categories,
  onSaved,
}) => {
  const isEditing = Boolean(product)

  const [name, setName] = useState(product?.name || '')
  const [sku, setSku] = useState(product?.sku || '')
  const [barcode, setBarcode] = useState(product?.barcode || '')
  const [categoryId, setCategoryId] = useState(product?.category_id || '')
  const [subcategory, setSubcategory] = useState(product?.subcategory || '')
  const [description, setDescription] = useState(product?.description || '')
  const [material, setMaterial] = useState(product?.material || 'Latão Fundido Alta Fusão')
  const [weight, setWeight] = useState(product?.weight ? String(product.weight) : '')
  const [dimensions, setDimensions] = useState(product?.dimensions || '')
  const [stock, setStock] = useState(product ? String(product.stock) : '100')
  const [minStock, setMinStock] = useState(product?.min_stock ? String(product.min_stock) : '10')
  const [unit, setUnit] = useState<Product['unit']>(product?.unit || 'un')

  // Preços (Custo, Venda, Atacado, Promo)
  const [priceCost, setPriceCost] = useState(product?.price_cost ? String(product.price_cost) : '')
  const [priceSale, setPriceSale] = useState(product?.price_sale ? String(product.price_sale) : '')
  const [priceWholesale, setPriceWholesale] = useState(
    product?.price_wholesale ? String(product.price_wholesale) : '',
  )
  const [pricePromo, setPricePromo] = useState(
    product?.price_promo ? String(product.price_promo) : '',
  )
  const [supplier, setSupplier] = useState(product?.supplier || '')

  // Faixas progressivas
  const [tiers, setTiers] = useState<TierPrice[]>(
    product?.tiered_pricing || [
      { min: 1, max: 9, price: product?.price_sale || 10 },
      { min: 10, max: 49, price: (product?.price_sale || 10) * 0.85 },
      { min: 50, max: null, price: (product?.price_sale || 10) * 0.7 },
    ],
  )

  const [imageUrl, setImageUrl] = useState(product?.images?.[0] || '')
  const [isPromo, setIsPromo] = useState(product?.is_promo || false)
  const [isNew, setIsNew] = useState(product?.is_new || false)
  const [isFeatured, setIsFeatured] = useState(product?.is_featured || false)
  const [active, setActive] = useState(product?.active !== false)

  const [saving, setSaving] = useState(false)

  // Sincronizar quando abrir modal com outro produto
  React.useEffect(() => {
    if (product) {
      setName(product.name || '')
      setSku(product.sku || '')
      setBarcode(product.barcode || '')
      setCategoryId(product.category_id || '')
      setSubcategory(product.subcategory || '')
      setDescription(product.description || '')
      setMaterial(product.material || '')
      setWeight(product.weight ? String(product.weight) : '')
      setDimensions(product.dimensions || '')
      setStock(String(product.stock))
      setMinStock(product.min_stock ? String(product.min_stock) : '10')
      setUnit(product.unit || 'un')
      setPriceCost(product.price_cost ? String(product.price_cost) : '')
      setPriceSale(String(product.price_sale))
      setPriceWholesale(product.price_wholesale ? String(product.price_wholesale) : '')
      setPricePromo(product.price_promo ? String(product.price_promo) : '')
      setSupplier(product.supplier || '')
      setTiers(product.tiered_pricing || [])
      setImageUrl(product.images?.[0] || '')
      setIsPromo(product.is_promo || false)
      setIsNew(product.is_new || false)
      setIsFeatured(product.is_featured || false)
      setActive(product.active !== false)
    } else {
      setName('')
      setSku(`BR-${Math.floor(1000 + Math.random() * 9000)}`)
      setBarcode('')
      setCategoryId(categories[0]?.id || '')
      setSubcategory('')
      setDescription('')
      setMaterial('Latão Fundido Alta Fusão')
      setWeight('2.5')
      setDimensions('')
      setStock('100')
      setMinStock('10')
      setUnit('un')
      setPriceCost('3.00')
      setPriceSale('9.90')
      setPriceWholesale('7.50')
      setPricePromo('')
      setSupplier('Metais Limeira')
      setTiers([
        { min: 1, max: 9, price: 9.9 },
        { min: 10, max: 49, price: 7.9 },
        { min: 50, max: null, price: 6.5 },
      ])
      setImageUrl('https://img.usecurling.com/p/600/600?q=jewelry%20findings&color=gray')
      setIsPromo(false)
      setIsNew(true)
      setIsFeatured(false)
      setActive(true)
    }
  }, [product, categories, open])

  const handleAddTier = () => {
    const lastTier = tiers[tiers.length - 1]
    const newMin = lastTier && lastTier.max ? lastTier.max + 1 : 50
    setTiers([...tiers, { min: newMin, max: null, price: (Number(priceSale) || 10) * 0.7 }])
  }

  const handleUpdateTier = (index: number, field: keyof TierPrice, value: any) => {
    const updated = [...tiers]
    updated[index] = { ...updated[index], [field]: value }
    setTiers(updated)
  }

  const handleRemoveTier = (index: number) => {
    setTiers(tiers.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || !sku.trim() || !priceSale) {
      toast.error('Preencha os campos obrigatórios (Nome, SKU e Preço de Venda)')
      return
    }

    setSaving(true)
    try {
      const payload: Record<string, unknown> = {
        name,
        sku,
        barcode,
        category_id: categoryId || null,
        subcategory,
        description,
        material,
        weight: parseFloat(weight) || 0,
        dimensions,
        stock: parseInt(stock) || 0,
        min_stock: parseInt(minStock) || 0,
        unit,
        price_cost: parseFloat(priceCost) || 0,
        price_sale: parseFloat(priceSale) || 0,
        price_wholesale: parseFloat(priceWholesale) || 0,
        price_promo: parseFloat(pricePromo) || 0,
        supplier,
        tiered_pricing: JSON.stringify(tiers),
        images: JSON.stringify([
          imageUrl || 'https://img.usecurling.com/p/600/600?q=jewelry%20findings&color=gray',
        ]),
        is_promo: isPromo,
        is_new: isNew,
        is_featured: isFeatured,
        active,
      }

      if (isEditing && product) {
        await pb.collection('products').update(product.id, payload)
        toast.success('Produto atualizado com sucesso!')
      } else {
        await pb.collection('products').create(payload)
        toast.success('Produto criado com sucesso no catálogo!')
      }

      onSaved()
      onOpenChange(false)
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao salvar produto'
      toast.error(msg)
    } finally {
      setSaving(false)
    }
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-xl font-bold flex items-center gap-2">
            <span>{isEditing ? 'Editar Peça Bruta' : 'Cadastrar Nova Peça Bruta'}</span>
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-6 pt-2 text-xs">
          {/* Dados Principais */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div className="space-y-1 sm:col-span-2">
              <Label htmlFor="p-name">Nome do Produto *</Label>
              <Input
                id="p-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Base de Brinco Argola 15mm"
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="p-sku">SKU / Código Único *</Label>
              <Input
                id="p-sku"
                required
                value={sku}
                onChange={(e) => setSku(e.target.value.toUpperCase())}
                placeholder="Ex: BR-ARG-15MM"
                className="text-xs h-9 uppercase font-mono"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="p-cat">Categoria</Label>
              <Select value={categoryId} onValueChange={setCategoryId}>
                <SelectTrigger id="p-cat" className="h-9 text-xs">
                  <SelectValue placeholder="Selecione..." />
                </SelectTrigger>
                <SelectContent>
                  {categories.map((c) => (
                    <SelectItem key={c.id} value={c.id}>
                      {c.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-1">
              <Label htmlFor="p-sub">Subcategoria</Label>
              <Input
                id="p-sub"
                value={subcategory}
                onChange={(e) => setSubcategory(e.target.value)}
                placeholder="Ex: Argolas, Pinos..."
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="p-unit">Unidade de Venda</Label>
              <Select value={unit} onValueChange={(val: any) => setUnit(val)}>
                <SelectTrigger id="p-unit" className="h-9 text-xs">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="un">unidade (un)</SelectItem>
                  <SelectItem value="par">par</SelectItem>
                  <SelectItem value="cento">cento</SelectItem>
                  <SelectItem value="m">metro (m)</SelectItem>
                  <SelectItem value="g">grama (g)</SelectItem>
                  <SelectItem value="kg">quilo (kg)</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Precificação Completa (Custo/Venda/Atacado/Promo) */}
          <div className="p-4 rounded-xl border border-primary/20 bg-accent/20 space-y-3">
            <h4 className="font-bold text-xs uppercase tracking-wider text-primary flex items-center justify-between">
              <span>Formação de Preço (Gestão Comercial)</span>
              <span className="text-[10px] text-muted-foreground font-normal italic">
                * Preço de custo visível apenas aqui no admin
              </span>
            </h4>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="space-y-1">
                <Label htmlFor="p-cost">Preço de Custo (R$)</Label>
                <Input
                  id="p-cost"
                  type="number"
                  step="0.01"
                  value={priceCost}
                  onChange={(e) => setPriceCost(e.target.value)}
                  placeholder="2.10"
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="p-sale">Preço Varejo (R$) *</Label>
                <Input
                  id="p-sale"
                  type="number"
                  step="0.01"
                  required
                  value={priceSale}
                  onChange={(e) => setPriceSale(e.target.value)}
                  placeholder="6.90"
                  className="text-xs h-9 font-bold"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="p-wholesale">Preço Atacado (R$)</Label>
                <Input
                  id="p-wholesale"
                  type="number"
                  step="0.01"
                  value={priceWholesale}
                  onChange={(e) => setPriceWholesale(e.target.value)}
                  placeholder="4.80"
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1">
                <Label htmlFor="p-promo">Preço Promocional (R$)</Label>
                <Input
                  id="p-promo"
                  type="number"
                  step="0.01"
                  value={pricePromo}
                  onChange={(e) => setPricePromo(e.target.value)}
                  placeholder="5.50"
                  className="text-xs h-9"
                />
              </div>
            </div>

            <div className="space-y-1">
              <Label htmlFor="p-supplier">Fornecedor / Fundição Parceira</Label>
              <Input
                id="p-supplier"
                value={supplier}
                onChange={(e) => setSupplier(e.target.value)}
                placeholder="Ex: Metais Limeira Indústria Ltda"
                className="text-xs h-9"
              />
            </div>
          </div>

          {/* Faixas Progressivas de Desconto no Volume */}
          <div className="p-4 rounded-xl border border-border bg-card space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <h4 className="font-bold text-xs uppercase tracking-wider text-foreground">
                  Faixas Progressivas por Quantidade
                </h4>
                <p className="text-[11px] text-muted-foreground">
                  O cliente ganha descontos automáticos ao aumentar a quantidade de insumos
                </p>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={handleAddTier}
                className="text-xs gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Adicionar Faixa
              </Button>
            </div>

            <div className="space-y-2">
              {tiers.map((tier, idx) => (
                <div key={idx} className="flex items-center gap-2">
                  <div className="flex items-center gap-1.5 flex-1">
                    <span className="text-[10px] text-muted-foreground font-semibold">De</span>
                    <Input
                      type="number"
                      value={tier.min}
                      onChange={(e) => handleUpdateTier(idx, 'min', parseInt(e.target.value) || 1)}
                      className="text-xs h-8 w-20"
                    />
                    <span className="text-[10px] text-muted-foreground font-semibold">até</span>
                    <Input
                      type="number"
                      placeholder="Sem limite"
                      value={tier.max === null ? '' : tier.max}
                      onChange={(e) =>
                        handleUpdateTier(
                          idx,
                          'max',
                          e.target.value === '' ? null : parseInt(e.target.value),
                        )
                      }
                      className="text-xs h-8 w-24"
                    />
                    <span className="text-[10px] text-muted-foreground font-semibold">{unit}:</span>
                    <Input
                      type="number"
                      step="0.01"
                      placeholder="Preço R$"
                      value={tier.price}
                      onChange={(e) =>
                        handleUpdateTier(idx, 'price', parseFloat(e.target.value) || 0)
                      }
                      className="text-xs h-8 flex-1 font-bold"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={() => handleRemoveTier(idx)}
                    className="h-8 w-8 text-muted-foreground hover:text-destructive"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              ))}
            </div>
          </div>

          {/* Estoque e Especificações */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
            <div className="space-y-1">
              <Label htmlFor="p-stock">Estoque Atual *</Label>
              <Input
                id="p-stock"
                type="number"
                required
                value={stock}
                onChange={(e) => setStock(e.target.value)}
                className="text-xs h-9 font-bold"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="p-minstock">Estoque Mínimo</Label>
              <Input
                id="p-minstock"
                type="number"
                value={minStock}
                onChange={(e) => setMinStock(e.target.value)}
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="p-weight">Peso (gramas)</Label>
              <Input
                id="p-weight"
                type="number"
                step="0.1"
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                placeholder="2.5"
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="p-dim">Dimensões</Label>
              <Input
                id="p-dim"
                value={dimensions}
                onChange={(e) => setDimensions(e.target.value)}
                placeholder="15mm x 2mm"
                className="text-xs h-9"
              />
            </div>
          </div>

          {/* URL da Foto e Descrição */}
          <div className="space-y-3">
            <div className="space-y-1">
              <Label htmlFor="p-img">URL da Imagem Neutra (Placeholder)</Label>
              <Input
                id="p-img"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://img.usecurling.com/p/600/600?q=jewelry%20findings&color=gray"
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-1">
              <Label htmlFor="p-desc">Descrição Técnica</Label>
              <Textarea
                id="p-desc"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Descreva a liga metálica, recomendações de polimento e banho..."
                className="text-xs min-h-[70px]"
              />
            </div>
          </div>

          {/* Flags e Ativação */}
          <div className="flex flex-wrap items-center gap-4 pt-1 border-t">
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
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isNew}
                onChange={(e) => setIsNew(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary w-4 h-4"
              />
              <span>Lançamento</span>
            </label>
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={isFeatured}
                onChange={(e) => setIsFeatured(e.target.checked)}
                className="rounded border-border text-primary focus:ring-primary w-4 h-4"
              />
              <span>Destaque Home</span>
            </label>
          </div>

          <div className="flex justify-end gap-2 pt-4 border-t">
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
              {isEditing ? 'Salvar Alterações' : 'Criar Produto'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  )
}
