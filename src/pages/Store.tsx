import React, { useEffect, useState, useMemo } from 'react'
import { useSearchParams } from 'react-router-dom'
import { getProducts, getCategories, getKits } from '@/services/storeService'
import { Product, Category, Kit } from '@/types/store'
import { ProductCard } from '@/components/ProductCard'
import { KitCard } from '@/components/KitCard'
import {
  Filter,
  Search,
  SlidersHorizontal,
  X,
  Sparkles,
  ArrowUpDown,
  Layers,
  Check,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'

export default function Store() {
  const [searchParams, setSearchParams] = useSearchParams()
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [kits, setKits] = useState<Kit[]>([])
  const [loading, setLoading] = useState(true)

  // Filtros
  const [selectedCategory, setSelectedCategory] = useState<string>(
    searchParams.get('categoria') || '',
  )
  const [searchQuery, setSearchQuery] = useState<string>(searchParams.get('busca') || '')
  const [onlyPromo, setOnlyPromo] = useState<boolean>(searchParams.get('ofertas') === 'true')
  const [onlyNew, setOnlyNew] = useState<boolean>(searchParams.get('novidades') === 'true')
  const [inStockOnly, setInStockOnly] = useState<boolean>(false)
  const [sortBy, setSortBy] = useState<string>('relevance')
  const [selectedMaterial, setSelectedMaterial] = useState<string>('')

  useEffect(() => {
    document.title = 'Loja de Peças Brutas | SOS Brutos Limeira'

    async function load() {
      setLoading(true)
      try {
        const [pList, cList, kList] = await Promise.all([getProducts(), getCategories(), getKits()])
        setProducts(pList)
        setCategories(cList)
        setKits(kList)
      } catch (err) {
        console.error('Erro ao carregar loja:', err)
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  // Sincronizar parâmetros de URL quando mudam
  useEffect(() => {
    const cat = searchParams.get('categoria') || ''
    const busca = searchParams.get('busca') || ''
    const promo = searchParams.get('ofertas') === 'true'
    const novidades = searchParams.get('novidades') === 'true'

    setSelectedCategory(cat)
    setSearchQuery(busca)
    setOnlyPromo(promo)
    setOnlyNew(novidades)
  }, [searchParams])

  // Lista de materiais únicos existentes
  const materials = useMemo(() => {
    const set = new Set<string>()
    products.forEach((p) => {
      if (p.material) set.add(p.material)
    })
    return Array.from(set)
  }, [products])

  // Filtragem e Ordenação
  const filteredProducts = useMemo(() => {
    return products
      .filter((p) => {
        // Categoria
        if (selectedCategory && selectedCategory !== 'kits') {
          const catObj = categories.find((c) => c.slug === selectedCategory)
          if (catObj && p.category_id !== catObj.id) return false
        }

        // Busca por nome, SKU, descrição ou subcategoria
        if (searchQuery.trim()) {
          const query = searchQuery.toLowerCase().trim()
          const matchName = p.name.toLowerCase().includes(query)
          const matchSku = p.sku.toLowerCase().includes(query)
          const matchDesc = p.description?.toLowerCase().includes(query)
          const matchSub = p.subcategory?.toLowerCase().includes(query)
          if (!matchName && !matchSku && !matchDesc && !matchSub) return false
        }

        // Promoção
        if (onlyPromo && !p.is_promo) return false

        // Novidade
        if (onlyNew && !p.is_new) return false

        // Estoque
        if (inStockOnly && p.stock <= 0) return false

        // Material
        if (selectedMaterial && p.material !== selectedMaterial) return false

        return true
      })
      .sort((a, b) => {
        if (sortBy === 'price_asc') {
          const pA = a.is_promo && a.price_promo ? a.price_promo : a.price_sale
          const pB = b.is_promo && b.price_promo ? b.price_promo : b.price_sale
          return pA - pB
        }
        if (sortBy === 'price_desc') {
          const pA = a.is_promo && a.price_promo ? a.price_promo : a.price_sale
          const pB = b.is_promo && b.price_promo ? b.price_promo : b.price_sale
          return pB - pA
        }
        if (sortBy === 'name_asc') {
          return a.name.localeCompare(b.name)
        }
        return 0 // relevance / default
      })
  }, [
    products,
    selectedCategory,
    searchQuery,
    onlyPromo,
    onlyNew,
    inStockOnly,
    selectedMaterial,
    sortBy,
    categories,
  ])

  // Se a categoria selecionada for "kits", mostramos os kits
  const showKitsSection =
    selectedCategory === 'kits' || (!selectedCategory && !searchQuery && !onlyPromo && !onlyNew)

  const clearAllFilters = () => {
    setSelectedCategory('')
    setSearchQuery('')
    setOnlyPromo(false)
    setOnlyNew(false)
    setInStockOnly(false)
    setSelectedMaterial('')
    setSortBy('relevance')
    setSearchParams({})
  }

  const hasActiveFilters = Boolean(
    selectedCategory || searchQuery || onlyPromo || onlyNew || inStockOnly || selectedMaterial,
  )

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
      {/* Top Header da Loja */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 border-b border-border/80 pb-6 mb-6">
        <div>
          <h1 className="text-3xl font-extrabold text-foreground tracking-tight">
            {selectedCategory === 'kits'
              ? 'Kits de Montagem para Produção'
              : selectedCategory
                ? categories.find((c) => c.slug === selectedCategory)?.name ||
                  'Catálogo de Peças Brutas'
                : onlyPromo
                  ? 'Ofertas e Promoções'
                  : onlyNew
                    ? 'Lançamentos'
                    : 'Catálogo Completo de Peças Brutas'}
          </h1>
          <p className="text-sm text-muted-foreground mt-1">
            Preços progressivos automáticos por quantidade. Peças em latão de alta fusão de Limeira.
          </p>
        </div>

        {/* Barra de Ordenação e Filtros Mobile */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2">
            <span className="text-xs font-semibold text-muted-foreground hidden sm:inline">
              Ordenar:
            </span>
            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-[180px] h-9 text-xs" aria-label="Ordenar produtos">
                <SelectValue placeholder="Ordenar por" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="relevance">Mais Relevantes</SelectItem>
                <SelectItem value="price_asc">Menor Preço</SelectItem>
                <SelectItem value="price_desc">Maior Preço</SelectItem>
                <SelectItem value="name_asc">Nome (A - Z)</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Trigger de Filtros Mobile */}
          <div className="lg:hidden">
            <Sheet>
              <SheetTrigger asChild>
                <Button variant="outline" size="sm" className="h-9 gap-2 text-xs font-semibold">
                  <SlidersHorizontal className="w-4 h-4 text-primary" />
                  <span>Filtros</span>
                  {hasActiveFilters && (
                    <Badge variant="secondary" className="px-1.5 py-0 text-[10px]">
                      Ativos
                    </Badge>
                  )}
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="w-[300px] sm:w-[350px] p-6 overflow-y-auto">
                <SheetHeader className="text-left mb-6">
                  <SheetTitle className="text-lg font-bold">Filtros do Catálogo</SheetTitle>
                </SheetHeader>
                <div className="space-y-6">
                  {/* Busca */}
                  <div>
                    <label
                      htmlFor="mobile-search-input"
                      className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2"
                    >
                      Busca
                    </label>
                    <Input
                      id="mobile-search-input"
                      type="search"
                      placeholder="SKU, nome ou descrição..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="text-sm h-9"
                    />
                  </div>

                  {/* Departamentos */}
                  <div>
                    <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground block mb-2">
                      Departamentos
                    </span>
                    <div className="flex flex-col space-y-1">
                      <button
                        type="button"
                        onClick={() => setSelectedCategory('')}
                        className={`text-left text-xs px-2.5 py-2 rounded-md font-medium transition-colors ${
                          !selectedCategory
                            ? 'bg-primary text-primary-foreground font-bold'
                            : 'hover:bg-accent'
                        }`}
                      >
                        Todos os Departamentos
                      </button>
                      <button
                        type="button"
                        onClick={() => setSelectedCategory('kits')}
                        className={`text-left text-xs px-2.5 py-2 rounded-md font-medium transition-colors flex items-center justify-between ${
                          selectedCategory === 'kits'
                            ? 'bg-primary text-primary-foreground font-bold'
                            : 'hover:bg-accent text-primary'
                        }`}
                      >
                        <span>Kits de Montagem</span>
                        <Badge variant="outline" className="text-[10px]">
                          Kits
                        </Badge>
                      </button>
                      {categories.map((c) => (
                        <button
                          key={c.id}
                          type="button"
                          onClick={() => setSelectedCategory(c.slug)}
                          className={`text-left text-xs px-2.5 py-2 rounded-md font-medium transition-colors ${
                            selectedCategory === c.slug
                              ? 'bg-primary text-primary-foreground font-bold'
                              : 'hover:bg-accent'
                          }`}
                        >
                          {c.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Botões de Ação */}
                  {hasActiveFilters && (
                    <Button variant="outline" onClick={clearAllFilters} className="w-full text-xs">
                      Limpar Todos os Filtros
                    </Button>
                  )}
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>

      {/* Layout com Sidebar de Filtros Desktop e Grade de Produtos */}
      <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
        {/* Sidebar Desktop */}
        <aside className="hidden lg:block space-y-6">
          <div className="rounded-xl border border-border/80 bg-card p-5 space-y-6">
            <div className="flex items-center justify-between pb-3 border-b border-border/60">
              <h2 className="font-bold text-sm text-foreground flex items-center gap-2">
                <SlidersHorizontal className="w-4 h-4 text-primary" aria-hidden="true" />
                <span>Filtrar Produtos</span>
              </h2>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-xs text-primary hover:underline font-semibold"
                >
                  Limpar
                </button>
              )}
            </div>

            {/* Busca Rápida */}
            <div>
              <label
                htmlFor="desktop-search"
                className="text-xs font-semibold uppercase text-muted-foreground block mb-2"
              >
                Palavra-chave
              </label>
              <div className="relative">
                <Input
                  id="desktop-search"
                  type="search"
                  placeholder="Ex: argola, fecho, 15mm..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="h-9 text-xs pl-8"
                />
                <Search
                  className="w-3.5 h-3.5 text-muted-foreground absolute left-2.5 top-1/2 -translate-y-1/2"
                  aria-hidden="true"
                />
              </div>
            </div>

            {/* Departamentos */}
            <div>
              <span className="text-xs font-semibold uppercase text-muted-foreground block mb-2">
                Departamentos
              </span>
              <div className="space-y-1 text-xs">
                <button
                  type="button"
                  onClick={() => setSelectedCategory('')}
                  className={`w-full text-left px-2.5 py-1.5 rounded-md font-medium transition-colors ${
                    !selectedCategory
                      ? 'bg-primary/10 text-primary font-bold'
                      : 'hover:bg-accent text-foreground/80'
                  }`}
                >
                  Todos ({products.length})
                </button>
                <button
                  type="button"
                  onClick={() => setSelectedCategory('kits')}
                  className={`w-full text-left px-2.5 py-1.5 rounded-md font-medium transition-colors flex items-center justify-between ${
                    selectedCategory === 'kits'
                      ? 'bg-primary/10 text-primary font-bold'
                      : 'hover:bg-accent text-primary'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Layers className="w-3.5 h-3.5" />
                    Kits de Montagem
                  </span>
                  <Badge variant="outline" className="text-[10px]">
                    {kits.length}
                  </Badge>
                </button>
                {categories.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => setSelectedCategory(c.slug)}
                    className={`w-full text-left px-2.5 py-1.5 rounded-md font-medium transition-colors ${
                      selectedCategory === c.slug
                        ? 'bg-primary/10 text-primary font-bold'
                        : 'hover:bg-accent text-foreground/80'
                    }`}
                  >
                    {c.name}
                  </button>
                ))}
              </div>
            </div>

            {/* Filtros Rápidos (Ofertas, Lançamentos, Em estoque) */}
            <div className="border-t border-border/60 pt-4 space-y-2">
              <span className="text-xs font-semibold uppercase text-muted-foreground block mb-2">
                Condições Especiais
              </span>
              <label className="flex items-center gap-2 text-xs text-foreground/90 cursor-pointer hover:text-foreground">
                <input
                  type="checkbox"
                  checked={onlyPromo}
                  onChange={(e) => setOnlyPromo(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary w-4 h-4"
                />
                <span>Apenas Peças em Oferta</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-foreground/90 cursor-pointer hover:text-foreground">
                <input
                  type="checkbox"
                  checked={onlyNew}
                  onChange={(e) => setOnlyNew(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary w-4 h-4"
                />
                <span>Apenas Lançamentos</span>
              </label>
              <label className="flex items-center gap-2 text-xs text-foreground/90 cursor-pointer hover:text-foreground">
                <input
                  type="checkbox"
                  checked={inStockOnly}
                  onChange={(e) => setInStockOnly(e.target.checked)}
                  className="rounded border-border text-primary focus:ring-primary w-4 h-4"
                />
                <span>Apenas Disponíveis Imediato</span>
              </label>
            </div>

            {/* Materiais */}
            {materials.length > 0 && (
              <div className="border-t border-border/60 pt-4">
                <span className="text-xs font-semibold uppercase text-muted-foreground block mb-2">
                  Material da Peça
                </span>
                <div className="space-y-1 text-xs">
                  <button
                    type="button"
                    onClick={() => setSelectedMaterial('')}
                    className={`w-full text-left px-2 py-1 rounded ${!selectedMaterial ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'}`}
                  >
                    Qualquer material
                  </button>
                  {materials.map((m) => (
                    <button
                      key={m}
                      type="button"
                      onClick={() => setSelectedMaterial(m)}
                      className={`w-full text-left px-2 py-1 rounded truncate ${selectedMaterial === m ? 'text-primary font-bold' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      {m}
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        </aside>

        {/* Grade de Conteúdo */}
        <div className="lg:col-span-3 space-y-8">
          {/* Badges de filtros ativos */}
          {hasActiveFilters && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-muted-foreground font-semibold">Filtros ativos:</span>
              {selectedCategory && (
                <Badge variant="secondary" className="gap-1 text-xs">
                  <span>{selectedCategory === 'kits' ? 'Kits' : selectedCategory}</span>
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedCategory('')} />
                </Badge>
              )}
              {searchQuery && (
                <Badge variant="secondary" className="gap-1 text-xs">
                  <span>Busca: "{searchQuery}"</span>
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setSearchQuery('')} />
                </Badge>
              )}
              {onlyPromo && (
                <Badge variant="secondary" className="gap-1 text-xs">
                  <span>Ofertas</span>
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setOnlyPromo(false)} />
                </Badge>
              )}
              {onlyNew && (
                <Badge variant="secondary" className="gap-1 text-xs">
                  <span>Lançamentos</span>
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setOnlyNew(false)} />
                </Badge>
              )}
              {selectedMaterial && (
                <Badge variant="secondary" className="gap-1 text-xs">
                  <span>{selectedMaterial}</span>
                  <X className="w-3 h-3 cursor-pointer" onClick={() => setSelectedMaterial('')} />
                </Badge>
              )}
            </div>
          )}

          {/* Seção de Kits (quando categoria kits ou exibição geral) */}
          {showKitsSection && kits.length > 0 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <div className="p-1.5 rounded bg-primary/20 text-primary">
                    <Layers className="w-4 h-4" />
                  </div>
                  <h2 className="text-xl font-bold text-foreground">
                    Kits para Montagem (Baixa Automática)
                  </h2>
                </div>
                {selectedCategory !== 'kits' && (
                  <Button
                    variant="link"
                    size="sm"
                    onClick={() => setSelectedCategory('kits')}
                    className="text-xs text-primary p-0"
                  >
                    Ver todos os kits ({kits.length})
                  </Button>
                )}
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {kits.map((k) => (
                  <KitCard key={k.id} kit={k} />
                ))}
              </div>
            </div>
          )}

          {/* Seção de Produtos */}
          {selectedCategory !== 'kits' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h2 className="text-xl font-bold text-foreground">
                  Peças Individuais e Componentes ({filteredProducts.length})
                </h2>
              </div>

              {filteredProducts.length === 0 ? (
                <div className="rounded-xl border border-dashed border-border p-12 text-center space-y-3">
                  <p className="text-base font-semibold text-foreground">
                    Nenhuma peça encontrada com estes filtros.
                  </p>
                  <p className="text-xs text-muted-foreground">
                    Tente remover alguns filtros ou buscar por outro termo.
                  </p>
                  <Button variant="outline" size="sm" onClick={clearAllFilters} className="mt-2">
                    Limpar Filtros
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4">
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
