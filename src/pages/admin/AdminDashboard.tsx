import React, { useEffect, useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import pb from '@/lib/pocketbase/client'
import {
  getAllProductsAdmin,
  getAllCategoriesAdmin,
  getAllKitsAdmin,
  getAllOrdersAdmin,
  getStockMovesAdmin,
  confirmOrderAndDecrementStock,
  getBanners,
  getStoreSettings,
} from '@/services/storeService'
import { Product, Category, Kit, Order, StockMove, Banner } from '@/types/store'
import { formatCurrency } from '@/lib/formatters'
import { ProductModal } from './ProductModal'
import { KitModal } from './KitModal'
import {
  LayoutDashboard,
  Package,
  Layers,
  FolderTree,
  ShoppingBag,
  TicketPercent,
  Image as ImageIcon,
  Boxes,
  Truck,
  Settings,
  Plus,
  Edit,
  Trash2,
  CheckCircle,
  AlertTriangle,
  RefreshCw,
  Search,
  ExternalLink,
  ShieldCheck,
  Building2,
  Sparkles,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { toast } from 'sonner'

export default function AdminDashboard() {
  const { user, isAdmin } = useAuth()
  const navigate = useNavigate()

  const [activeTab, setActiveTab] = useState('dashboard')
  const [loading, setLoading] = useState(true)

  // Estados de dados
  const [products, setProducts] = useState<Product[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [kits, setKits] = useState<Kit[]>([])
  const [orders, setOrders] = useState<Order[]>([])
  const [stockMoves, setStockMoves] = useState<StockMove[]>([])
  const [banners, setBanners] = useState<Banner[]>([])

  // Modais de Criação/Edição
  const [productModalOpen, setProductModalOpen] = useState(false)
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)

  const [kitModalOpen, setKitModalOpen] = useState(false)
  const [selectedKit, setSelectedKit] = useState<Kit | null>(null)

  // Filtros rápidos
  const [prodSearch, setProdSearch] = useState('')
  const [orderSearch, setOrderSearch] = useState('')

  // Verificação de Acesso Admin
  useEffect(() => {
    document.title = 'Painel Administrativo | SOS Brutos Limeira'
    if (!user || user.role !== 'admin') {
      toast.error('Acesso restrito a administradores')
      navigate('/')
      return
    }
    loadAllData()
  }, [user, navigate])

  const loadAllData = async () => {
    setLoading(true)
    try {
      const [pList, cList, kList, oList, sList, bList] = await Promise.all([
        getAllProductsAdmin(),
        getAllCategoriesAdmin(),
        getAllKitsAdmin(),
        getAllOrdersAdmin(),
        getStockMovesAdmin(),
        getBanners(),
      ])
      setProducts(pList)
      setCategories(cList)
      setKits(kList)
      setOrders(oList)
      setStockMoves(sList)
      setBanners(bList)
    } catch (err) {
      console.error('Erro ao carregar dados do admin:', err)
    } finally {
      setLoading(false)
    }
  }

  // 1. Confirmação de Venda e Baixa de Estoque
  const handleConfirmOrder = async (orderId: string) => {
    const confirm = window.confirm(
      'Confirmar venda deste pedido? Isso dará baixa automática no estoque dos produtos e de todos os componentes vinculados aos kits.',
    )
    if (!confirm) return

    const res = await confirmOrderAndDecrementStock(orderId)
    if (res.success) {
      toast.success(res.message)
      loadAllData()
    } else {
      toast.error(res.message)
    }
  }

  // 2. Exclusão de Produto
  const handleDeleteProduct = async (id: string) => {
    if (!window.confirm('Deseja realmente desativar este produto do catálogo?')) return
    try {
      await pb.collection('products').update(id, { active: false })
      toast.success('Produto desativado!')
      loadAllData()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao desativar produto'
      toast.error(msg)
    }
  }

  // 3. Exclusão de Kit
  const handleDeleteKit = async (id: string) => {
    if (!window.confirm('Deseja desativar este kit?')) return
    try {
      await pb.collection('kits').update(id, { active: false })
      toast.success('Kit desativado!')
      loadAllData()
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao desativar kit'
      toast.error(msg)
    }
  }

  // Métricas do Dashboard
  const totalRevenue = orders
    .filter((o) => o.payment_status === 'pago')
    .reduce((acc, o) => acc + o.total, 0)

  const pendingOrdersCount = orders.filter((o) => o.payment_status !== 'pago').length
  const lowStockProducts = products.filter((p) => p.stock <= (p.min_stock || 10))

  // Produtos Filtrados
  const filteredProducts = products.filter((p) => {
    if (!prodSearch.trim()) return true
    const q = prodSearch.toLowerCase()
    return (
      p.name.toLowerCase().includes(q) ||
      p.sku.toLowerCase().includes(q) ||
      p.supplier?.toLowerCase().includes(q)
    )
  })

  // Pedidos Filtrados
  const filteredOrders = orders.filter((o) => {
    if (!orderSearch.trim()) return true
    const q = orderSearch.toLowerCase()
    return (
      o.code.toLowerCase().includes(q) ||
      o.customer_name.toLowerCase().includes(q) ||
      o.customer_phone.includes(q)
    )
  })

  return (
    <div className="min-h-screen bg-muted/20 pb-16">
      {/* Top Header Admin */}
      <div className="bg-secondary text-secondary-foreground border-b border-border/80 px-4 sm:px-8 py-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <span className="font-extrabold text-xl tracking-tight text-white">
              SOS <span className="text-primary">ADMIN</span>
            </span>
            <Badge className="bg-primary/20 text-primary border border-primary/30 text-xs font-mono">
              Limeira Control
            </Badge>
          </div>

          <div className="flex items-center gap-3">
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-xs text-secondary-foreground/80 hover:text-white"
            >
              <Link to="/">
                <ExternalLink className="w-3.5 h-3.5 mr-1.5" />
                Ver Loja Virtual
              </Link>
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={loadAllData}
              className="text-xs border-secondary-foreground/20 text-secondary-foreground"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" />
              Sincronizar
            </Button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-8 py-8 space-y-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <div className="overflow-x-auto pb-1">
            <TabsList className="bg-card border border-border/80 p-1 flex w-max sm:w-full justify-start space-x-1">
              <TabsTrigger value="dashboard" className="text-xs font-bold gap-1.5">
                <LayoutDashboard className="w-3.5 h-3.5" />
                <span>Dashboard</span>
              </TabsTrigger>
              <TabsTrigger value="produtos" className="text-xs font-bold gap-1.5">
                <Package className="w-3.5 h-3.5" />
                <span>Produtos ({products.length})</span>
              </TabsTrigger>
              <TabsTrigger value="kits" className="text-xs font-bold gap-1.5">
                <Layers className="w-3.5 h-3.5" />
                <span>Kits & Montagem ({kits.length})</span>
              </TabsTrigger>
              <TabsTrigger value="pedidos" className="text-xs font-bold gap-1.5">
                <ShoppingBag className="w-3.5 h-3.5" />
                <span>Pedidos ({orders.length})</span>
                {pendingOrdersCount > 0 && (
                  <Badge variant="destructive" className="ml-1 px-1 py-0 text-[10px]">
                    {pendingOrdersCount}
                  </Badge>
                )}
              </TabsTrigger>
              <TabsTrigger value="estoque" className="text-xs font-bold gap-1.5">
                <Boxes className="w-3.5 h-3.5" />
                <span>Movimentações de Estoque</span>
              </TabsTrigger>
              <TabsTrigger value="categorias" className="text-xs font-bold gap-1.5">
                <FolderTree className="w-3.5 h-3.5" />
                <span>Categorias</span>
              </TabsTrigger>
              <TabsTrigger value="cupons_banners" className="text-xs font-bold gap-1.5">
                <TicketPercent className="w-3.5 h-3.5" />
                <span>Marketing & Banners</span>
              </TabsTrigger>
            </TabsList>
          </div>

          {/* ======================================================== */}
          {/* 1. ABA DASHBOARD */}
          {/* ======================================================== */}
          <TabsContent value="dashboard" className="space-y-6">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="rounded-xl border border-border bg-card p-5 space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Faturamento Confirmado
                </span>
                <p className="text-2xl font-extrabold text-foreground">
                  {formatCurrency(totalRevenue)}
                </p>
                <span className="text-[11px] text-emerald-600 block">
                  Vendas baixadas no estoque
                </span>
              </div>

              <div className="rounded-xl border border-border bg-card p-5 space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Pedidos a Combinar
                </span>
                <p className="text-2xl font-extrabold text-amber-600">{pendingOrdersCount}</p>
                <span className="text-[11px] text-muted-foreground">
                  Aguardando confirmação comercial
                </span>
              </div>

              <div className="rounded-xl border border-border bg-card p-5 space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Peças em Alerta de Estoque
                </span>
                <p className="text-2xl font-extrabold text-rose-600">{lowStockProducts.length}</p>
                <span className="text-[11px] text-muted-foreground">Abaixo do estoque mínimo</span>
              </div>

              <div className="rounded-xl border border-border bg-card p-5 space-y-1">
                <span className="text-xs font-bold uppercase tracking-wider text-muted-foreground">
                  Total de SKUs Ativos
                </span>
                <p className="text-2xl font-extrabold text-primary">
                  {products.filter((p) => p.active).length}
                </p>
                <span className="text-[11px] text-muted-foreground">
                  Mais {kits.length} kits com baixa sincronizada
                </span>
              </div>
            </div>

            {/* Pedidos Recentes Pendentes de Confirmação */}
            <div className="rounded-xl border border-border bg-card p-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <h3 className="font-bold text-base text-foreground">Pedidos Recentes</h3>
                  <p className="text-xs text-muted-foreground">
                    Gerencie o fechamento comercial e baixe o estoque dos kits
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setActiveTab('pedidos')}
                  className="text-xs"
                >
                  Ver Todos
                </Button>
              </div>

              <div className="divide-y divide-border/60 text-xs">
                {orders.slice(0, 5).map((ord) => (
                  <div
                    key={ord.id}
                    className="py-3 flex flex-wrap items-center justify-between gap-3"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-bold text-foreground">{ord.code}</span>
                        <Badge
                          className={`text-[10px] ${ord.payment_status === 'pago' ? 'bg-emerald-600' : 'bg-amber-600'}`}
                        >
                          {ord.payment_status === 'pago' ? 'Pago' : 'A Combinar'}
                        </Badge>
                        {ord.stock_decremented && (
                          <Badge
                            variant="outline"
                            className="text-emerald-600 border-emerald-400 text-[10px]"
                          >
                            Estoque Baixado
                          </Badge>
                        )}
                      </div>
                      <p className="text-muted-foreground mt-0.5">
                        {ord.customer_name} • {ord.customer_phone} • {ord.items.length} itens
                      </p>
                    </div>

                    <div className="flex items-center gap-3">
                      <span className="font-bold text-sm text-foreground">
                        {formatCurrency(ord.total)}
                      </span>
                      {!ord.stock_decremented && (
                        <Button
                          size="sm"
                          onClick={() => handleConfirmOrder(ord.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs h-8"
                        >
                          Confirmar Venda & Baixar Insumos
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>

          {/* ======================================================== */}
          {/* 2. ABA PRODUTOS (COM CUSTO/VENDA/FAIXAS PROGRESSIVAS) */}
          {/* ======================================================== */}
          <TabsContent value="produtos" className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-2 flex-1 max-w-md">
                <Input
                  placeholder="Buscar por SKU, nome ou fornecedor..."
                  value={prodSearch}
                  onChange={(e) => setProdSearch(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <Button
                onClick={() => {
                  setSelectedProduct(null)
                  setProductModalOpen(true)
                }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs gap-1.5 h-9"
              >
                <Plus className="w-4 h-4" />
                <span>Nova Peça Bruta</span>
              </Button>
            </div>

            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/40 text-muted-foreground border-b border-border font-semibold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Peça / SKU</th>
                      <th className="p-3">Fornecedor</th>
                      <th className="p-3">Custo (Admin)</th>
                      <th className="p-3">Preço Venda</th>
                      <th className="p-3">Faixas Progressivas</th>
                      <th className="p-3">Estoque</th>
                      <th className="p-3 text-right">Ações</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {filteredProducts.map((p) => {
                      const isLow = p.stock <= (p.min_stock || 10)
                      return (
                        <tr key={p.id} className="hover:bg-muted/20">
                          <td className="p-3">
                            <div className="font-bold text-foreground">{p.name}</div>
                            <span className="font-mono text-[11px] text-muted-foreground">
                              {p.sku}
                            </span>
                          </td>
                          <td className="p-3 text-muted-foreground font-medium">
                            {p.supplier || '-'}
                          </td>
                          <td className="p-3 font-semibold text-muted-foreground">
                            {formatCurrency(p.price_cost)}
                          </td>
                          <td className="p-3 font-extrabold text-foreground">
                            {formatCurrency(p.price_sale)}
                            {p.is_promo && p.price_promo && (
                              <span className="text-[10px] text-rose-600 block">
                                Promo: {formatCurrency(p.price_promo)}
                              </span>
                            )}
                          </td>
                          <td className="p-3">
                            {p.tiered_pricing && p.tiered_pricing.length > 0 ? (
                              <Badge variant="outline" className="text-primary text-[10px]">
                                {p.tiered_pricing.length} faixas cadastradas
                              </Badge>
                            ) : (
                              <span className="text-muted-foreground">-</span>
                            )}
                          </td>
                          <td className="p-3">
                            <span
                              className={`font-bold ${isLow ? 'text-destructive' : 'text-emerald-600'}`}
                            >
                              {p.stock} {p.unit || 'un'}
                            </span>
                            {isLow && (
                              <span className="text-[10px] text-destructive block font-semibold">
                                Baixo!
                              </span>
                            )}
                          </td>
                          <td className="p-3 text-right">
                            <div className="flex items-center justify-end gap-1">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  setSelectedProduct(p)
                                  setProductModalOpen(true)
                                }}
                                className="h-8 w-8 text-muted-foreground hover:text-foreground"
                                aria-label={`Editar ${p.name}`}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDeleteProduct(p.id)}
                                className="h-8 w-8 text-muted-foreground hover:text-destructive"
                                aria-label={`Excluir ${p.name}`}
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      )
                    })}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* ======================================================== */}
          {/* 3. ABA KITS (COM BAIXA AUTOMÁTICA DE COMPONENTES) */}
          {/* ======================================================== */}
          <TabsContent value="kits" className="space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-bold text-base text-foreground">Kits para Montagem</h3>
                <p className="text-xs text-muted-foreground">
                  Kits com múltiplos insumos e baixa automática sincronizada
                </p>
              </div>

              <Button
                onClick={() => {
                  setSelectedKit(null)
                  setKitModalOpen(true)
                }}
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold text-xs gap-1.5 h-9"
              >
                <Plus className="w-4 h-4" />
                <span>Criar Novo Kit</span>
              </Button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {kits.map((kit) => (
                <div
                  key={kit.id}
                  className="rounded-xl border border-primary/30 bg-card p-5 space-y-3"
                >
                  <div className="flex justify-between items-start">
                    <div>
                      <span className="font-mono text-xs font-bold text-muted-foreground block">
                        {kit.sku}
                      </span>
                      <h4 className="font-bold text-sm text-foreground">{kit.name}</h4>
                    </div>
                    <span className="text-base font-extrabold text-foreground">
                      {formatCurrency(kit.price_sale)}
                    </span>
                  </div>

                  <p className="text-xs text-muted-foreground line-clamp-2">{kit.description}</p>

                  <div className="p-3 rounded-lg bg-accent/20 border text-xs space-y-1.5">
                    <span className="font-bold uppercase tracking-wider text-[10px] text-primary block">
                      Componentes Deduzidos Automaticamente na Venda:
                    </span>
                    {kit.components.map((c, i) => (
                      <div
                        key={i}
                        className="flex justify-between items-center text-muted-foreground"
                      >
                        <span className="truncate max-w-[240px]">{c.product_name}</span>
                        <Badge variant="outline" className="font-mono text-[10px]">
                          x{c.quantity} insumos
                        </Badge>
                      </div>
                    ))}
                  </div>

                  <div className="flex justify-end gap-2 pt-2 border-t">
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setSelectedKit(kit)
                        setKitModalOpen(true)
                      }}
                      className="text-xs"
                    >
                      Editar Kit
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => handleDeleteKit(kit.id)}
                      className="text-xs text-destructive hover:bg-destructive/10"
                    >
                      Desativar
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* ======================================================== */}
          {/* 4. ABA PEDIDOS */}
          {/* ======================================================== */}
          <TabsContent value="pedidos" className="space-y-4">
            <div className="flex items-center gap-2 max-w-md">
              <Input
                placeholder="Buscar por código (SOS-...), cliente ou WhatsApp..."
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                className="text-xs h-9"
              />
            </div>

            <div className="space-y-4">
              {filteredOrders.map((ord) => (
                <div
                  key={ord.id}
                  className="rounded-xl border border-border bg-card p-5 space-y-4 text-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-bold text-sm text-foreground">
                        {ord.code}
                      </span>
                      <Badge
                        className={
                          ord.payment_status === 'pago' ? 'bg-emerald-600' : 'bg-amber-600'
                        }
                      >
                        {ord.payment_status === 'pago' ? 'Pago' : 'A Combinar'}
                      </Badge>
                      <Badge variant="outline" className="capitalize">
                        Envio: {ord.shipping_type}
                      </Badge>
                      {ord.stock_decremented ? (
                        <Badge variant="outline" className="text-emerald-600 border-emerald-400">
                          Estoque Baixado
                        </Badge>
                      ) : (
                        <Badge variant="outline" className="text-rose-600 border-rose-400">
                          Pendente de Baixa
                        </Badge>
                      )}
                    </div>

                    <div className="text-muted-foreground">
                      {new Date(ord.created || Date.now()).toLocaleString('pt-BR')}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <strong className="text-foreground block mb-1">Dados do Cliente:</strong>
                      <p className="text-muted-foreground">
                        Nome: <strong className="text-foreground">{ord.customer_name}</strong>
                      </p>
                      <p className="text-muted-foreground">
                        WhatsApp: <strong className="text-foreground">{ord.customer_phone}</strong>
                      </p>
                      <p className="text-muted-foreground">E-mail: {ord.customer_email}</p>
                      {ord.customer_doc && (
                        <p className="text-muted-foreground">Doc: {ord.customer_doc}</p>
                      )}
                    </div>

                    <div>
                      <strong className="text-foreground block mb-1">Itens do Pedido:</strong>
                      <div className="space-y-1">
                        {ord.items.map((it, i) => (
                          <div key={i} className="flex justify-between">
                            <span className="truncate max-w-[250px]">
                              {it.quantity}x {it.name} {it.is_kit ? '(Kit)' : ''}
                            </span>
                            <span className="font-bold">{formatCurrency(it.total_price)}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-3 pt-3 border-t">
                    <div className="text-muted-foreground">
                      Subtotal: {formatCurrency(ord.subtotal)} | Frete:{' '}
                      {formatCurrency(ord.shipping_price)} | Total:{' '}
                      <strong className="text-foreground text-sm">
                        {formatCurrency(ord.total)}
                      </strong>
                    </div>

                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        variant="outline"
                        asChild
                        className="text-emerald-600 border-emerald-400 text-xs"
                      >
                        <a
                          href={`https://wa.me/${ord.customer_phone.replace(/\D/g, '')}?text=Olá%20${ord.customer_name},%20falamos%20da%20SOS%20Brutos%20referente%20ao%20pedido%20${ord.code}.`}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Chamar no WhatsApp
                        </a>
                      </Button>

                      {!ord.stock_decremented && (
                        <Button
                          size="sm"
                          onClick={() => handleConfirmOrder(ord.id)}
                          className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                        >
                          Confirmar Pagamento e Baixar Estoque
                        </Button>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* ======================================================== */}
          {/* 5. ABA ESTOQUE (HISTÓRICO E MOVIMENTAÇÕES) */}
          {/* ======================================================== */}
          <TabsContent value="estoque" className="space-y-4">
            <div>
              <h3 className="font-bold text-base text-foreground">
                Histórico de Movimentações de Estoque
              </h3>
              <p className="text-xs text-muted-foreground">
                Auditoria completa de entradas, saídas manuais e baixa automática de componentes de
                kit
              </p>
            </div>

            <div className="rounded-xl border border-border bg-card overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-muted/40 text-muted-foreground border-b border-border font-semibold uppercase text-[10px]">
                    <tr>
                      <th className="p-3">Data/Hora</th>
                      <th className="p-3">Produto</th>
                      <th className="p-3">Tipo</th>
                      <th className="p-3">Qtd</th>
                      <th className="p-3">Estoque Anterior / Novo</th>
                      <th className="p-3">Motivo / Pedido</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border/60">
                    {stockMoves.map((m) => (
                      <tr key={m.id} className="hover:bg-muted/20">
                        <td className="p-3 text-muted-foreground">
                          {new Date(m.created || Date.now()).toLocaleString('pt-BR')}
                        </td>
                        <td className="p-3 font-semibold text-foreground">{m.product_name}</td>
                        <td className="p-3">
                          <Badge
                            variant="outline"
                            className={`text-[10px] ${
                              m.type === 'kit_sale' ? 'border-primary text-primary font-bold' : ''
                            }`}
                          >
                            {m.type === 'kit_sale'
                              ? 'Baixa de Kit'
                              : m.type === 'out'
                                ? 'Venda Direta'
                                : 'Entrada'}
                          </Badge>
                        </td>
                        <td className="p-3 font-bold text-foreground">-{m.quantity}</td>
                        <td className="p-3 text-muted-foreground">
                          {m.previous_stock} ➔{' '}
                          <strong className="text-foreground">{m.new_stock}</strong>
                        </td>
                        <td className="p-3 text-muted-foreground">
                          {m.reason} {m.order_code && `(${m.order_code})`}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </TabsContent>

          {/* ======================================================== */}
          {/* 6. ABA CATEGORIAS */}
          {/* ======================================================== */}
          <TabsContent value="categorias" className="space-y-4">
            <h3 className="font-bold text-base text-foreground">Categorias do Catálogo</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {categories.map((c) => (
                <div
                  key={c.id}
                  className="p-4 rounded-xl border border-border bg-card space-y-1 text-xs"
                >
                  <div className="flex justify-between items-center">
                    <strong className="text-sm font-bold text-foreground">{c.name}</strong>
                    <Badge variant="outline" className="text-[10px]">
                      Ordem {c.order}
                    </Badge>
                  </div>
                  <p className="text-muted-foreground font-mono">Slug: {c.slug}</p>
                  <p className="text-muted-foreground">{c.description}</p>
                </div>
              ))}
            </div>
          </TabsContent>

          {/* ======================================================== */}
          {/* 7. ABA MARKETING & BANNERS */}
          {/* ======================================================== */}
          <TabsContent value="cupons_banners" className="space-y-6">
            <div className="space-y-3">
              <h3 className="font-bold text-base text-foreground">Banners da Página Inicial</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {banners.map((b) => (
                  <div
                    key={b.id}
                    className="rounded-xl border border-border bg-card overflow-hidden text-xs"
                  >
                    <div className="aspect-[16/7] bg-muted/40 overflow-hidden">
                      <img src={b.image} alt={b.title} className="w-full h-full object-cover" />
                    </div>
                    <div className="p-3 space-y-1">
                      <strong className="block text-foreground font-bold">{b.title}</strong>
                      <p className="text-muted-foreground line-clamp-2">{b.subtitle}</p>
                      <span className="text-[10px] text-primary font-semibold block">
                        Link: {b.link}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>

      {/* Modais */}
      <ProductModal
        open={productModalOpen}
        onOpenChange={setProductModalOpen}
        product={selectedProduct}
        categories={categories}
        onSaved={loadAllData}
      />

      <KitModal
        open={kitModalOpen}
        onOpenChange={setKitModalOpen}
        kit={selectedKit}
        products={products}
        onSaved={loadAllData}
      />
    </div>
  )
}
