import React, { useEffect, useState } from 'react'
import { useSearchParams, useNavigate, Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { getUserOrders, getProducts } from '@/services/storeService'
import { Order, Product, UserAddress } from '@/types/store'
import { formatCurrency } from '@/lib/formatters'
import { applyMask, CEP_MASK, CPF_MASK, CNPJ_MASK, formatPhoneBR } from '@/lib/masks'
import { ProductCard } from '@/components/ProductCard'
import {
  Package,
  Heart,
  MapPin,
  User as UserIcon,
  LogOut,
  RefreshCw,
  ExternalLink,
  Plus,
  Trash2,
  Clock,
  ShieldCheck,
  Truck,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Badge } from '@/components/ui/badge'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { toast } from 'sonner'

export default function Account() {
  const { user, logout, updateProfile, saveAddress, removeAddress } = useAuth()
  const { addItem } = useCart()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()

  const activeTab = searchParams.get('aba') || 'pedidos'

  const [orders, setOrders] = useState<Order[]>([])
  const [favoriteProducts, setFavoriteProducts] = useState<Product[]>([])
  const [loadingOrders, setLoadingOrders] = useState(true)
  const [loadingFavs, setLoadingFavs] = useState(true)

  // Edição de perfil
  const [name, setName] = useState('')
  const [phone, setPhone] = useState('')
  const [cpfCnpj, setCpfCnpj] = useState('')
  const [userType, setUserType] = useState<'pf' | 'pj'>('pf')
  const [isUpdatingProfile, setIsUpdatingProfile] = useState(false)

  // Novo endereço
  const [newAddrName, setNewAddrName] = useState('')
  const [newCep, setNewCep] = useState('')
  const [newStreet, setNewStreet] = useState('')
  const [newNumber, setNewNumber] = useState('')
  const [newComplement, setNewComplement] = useState('')
  const [newNeighborhood, setNewNeighborhood] = useState('')
  const [newCity, setNewCity] = useState('')
  const [newState, setNewState] = useState('')
  const [showAddAddr, setShowAddAddr] = useState(false)

  useEffect(() => {
    document.title = 'Minha Conta | SOS Brutos Limeira'
    if (!user) {
      navigate('/login')
      return
    }

    setName(user.name || '')
    setPhone(user.phone || '')
    setCpfCnpj(user.cpf_cnpj || '')
    setUserType(user.user_type || 'pf')

    // Carregar pedidos do usuário
    getUserOrders(user.id).then((ordList) => {
      setOrders(ordList)
      setLoadingOrders(false)
    })

    // Carregar produtos favoritos
    if (user.favorites && user.favorites.length > 0) {
      getProducts().then((allProds) => {
        const favs = allProds.filter((p) => user.favorites?.includes(p.id))
        setFavoriteProducts(favs)
        setLoadingFavs(false)
      })
    } else {
      setFavoriteProducts([])
      setLoadingFavs(false)
    }
  }, [user, navigate])

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsUpdatingProfile(true)
    const success = await updateProfile({
      name,
      phone,
      cpf_cnpj: cpfCnpj,
      user_type: userType,
    })
    setIsUpdatingProfile(false)
    if (success) {
      toast.success('Dados atualizados com sucesso!')
    } else {
      toast.error('Erro ao atualizar dados.')
    }
  }

  const handleCepLookup = async (val: string) => {
    const clean = val.replace(/\D/g, '')
    if (clean.length === 8) {
      try {
        const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`)
        const data = await res.json()
        if (!data.erro) {
          setNewStreet(data.logradouro || '')
          setNewNeighborhood(data.bairro || '')
          setNewCity(data.localidade || '')
          setNewState(data.uf || '')
        }
      } catch (e) {
        console.error(e)
      }
    }
  }

  const handleAddAddress = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!newAddrName || !newStreet || !newNumber || !newCity || !newState) {
      toast.error('Preencha os campos obrigatórios do endereço')
      return
    }

    await saveAddress({
      name: newAddrName,
      cep: newCep,
      street: newStreet,
      number: newNumber,
      complement: newComplement,
      neighborhood: newNeighborhood,
      city: newCity,
      state: newState,
    })

    toast.success('Endereço adicionado!')
    setShowAddAddr(false)
    setNewAddrName('')
    setNewCep('')
    setNewStreet('')
    setNewNumber('')
    setNewComplement('')
    setNewNeighborhood('')
    setNewCity('')
    setNewState('')
  }

  const handleRepeatOrder = (order: Order) => {
    order.items.forEach((item) => {
      // Re-adicionar os itens ao carrinho
      addItem({
        product: !item.is_kit
          ? {
              id: item.id,
              name: item.name,
              sku: item.sku,
              price_sale: item.unit_price,
              active: true,
              stock: 999,
              unit: 'un',
            }
          : undefined,
        kit: item.is_kit
          ? {
              id: item.id,
              name: item.name,
              sku: item.sku,
              description: '',
              price_sale: item.unit_price,
              active: true,
              components: [],
            }
          : undefined,
        quantity: item.quantity,
      })
    })
    toast.success('Itens do pedido adicionados ao carrinho!')
    navigate('/carrinho')
  }

  if (!user) return null

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      {/* Header da Conta */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b pb-6">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-full bg-primary/20 text-primary font-bold text-lg flex items-center justify-center">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="text-2xl font-extrabold text-foreground">{user.name}</h1>
            <p className="text-xs text-muted-foreground flex items-center gap-2">
              <span>{user.email}</span>
              <span>•</span>
              <Badge variant="outline" className="text-[10px] capitalize">
                {user.user_type === 'pj' ? 'Pessoa Jurídica' : 'Pessoa Física'}
              </Badge>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {user.role === 'admin' && (
            <Button
              asChild
              variant="outline"
              size="sm"
              className="text-xs font-semibold text-primary border-primary/30"
            >
              <Link to="/admin">Painel Administrativo</Link>
            </Button>
          )}
          <Button
            variant="ghost"
            size="sm"
            onClick={logout}
            className="text-xs text-destructive hover:bg-destructive/10"
          >
            <LogOut className="w-4 h-4 mr-1.5" />
            Sair
          </Button>
        </div>
      </div>

      {/* Tabs Principais */}
      <Tabs
        value={activeTab}
        onValueChange={(val) => setSearchParams({ aba: val })}
        className="space-y-6"
      >
        <TabsList className="grid grid-cols-4 max-w-xl w-full">
          <TabsTrigger value="pedidos" className="text-xs font-bold gap-1.5">
            <Package className="w-3.5 h-3.5" />
            <span>Pedidos ({orders.length})</span>
          </TabsTrigger>
          <TabsTrigger value="favoritos" className="text-xs font-bold gap-1.5">
            <Heart className="w-3.5 h-3.5" />
            <span>Favoritos ({favoriteProducts.length})</span>
          </TabsTrigger>
          <TabsTrigger value="enderecos" className="text-xs font-bold gap-1.5">
            <MapPin className="w-3.5 h-3.5" />
            <span>Endereços</span>
          </TabsTrigger>
          <TabsTrigger value="perfil" className="text-xs font-bold gap-1.5">
            <UserIcon className="w-3.5 h-3.5" />
            <span>Meus Dados</span>
          </TabsTrigger>
        </TabsList>

        {/* 1. ABA PEDIDOS */}
        <TabsContent value="pedidos" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">Histórico de Compras</h2>
          </div>

          {loadingOrders ? (
            <p className="text-xs text-muted-foreground animate-pulse py-8 text-center">
              Carregando pedidos...
            </p>
          ) : orders.length === 0 ? (
            <div className="rounded-xl border border-dashed p-10 text-center space-y-3">
              <Package className="w-8 h-8 text-muted-foreground mx-auto" />
              <p className="text-sm font-semibold text-foreground">
                Você ainda não realizou nenhum pedido.
              </p>
              <p className="text-xs text-muted-foreground">
                Explore o catálogo e comece sua produção com peças brutas de Limeira.
              </p>
              <Button asChild size="sm" className="mt-2">
                <Link to="/loja">Ir às Compras</Link>
              </Button>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((ord) => (
                <div key={ord.id} className="rounded-xl border border-border bg-card p-5 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b pb-3">
                    <div className="flex items-center gap-3">
                      <span className="font-mono font-bold text-sm text-foreground">
                        {ord.code}
                      </span>
                      <Badge
                        className={`text-[10px] ${
                          ord.payment_status === 'pago' ? 'bg-emerald-600' : 'bg-amber-600'
                        }`}
                      >
                        {ord.payment_status === 'pago' ? 'Pago' : 'Aguardando Pagamento'}
                      </Badge>
                      <Badge variant="outline" className="text-[10px] capitalize">
                        {ord.status.replace('_', ' ')}
                      </Badge>
                    </div>

                    <div className="text-xs text-muted-foreground">
                      Realizado em:{' '}
                      {new Date(ord.created || Date.now()).toLocaleDateString('pt-BR')}
                    </div>
                  </div>

                  {/* Itens do Pedido */}
                  <div className="divide-y divide-border/60 text-xs">
                    {ord.items.map((item, i) => (
                      <div key={i} className="py-2 flex justify-between items-center">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-foreground">{item.name}</span>
                          <span className="text-muted-foreground font-mono">({item.sku})</span>
                          <span className="text-muted-foreground">x{item.quantity}</span>
                        </div>
                        <span className="font-bold text-foreground">
                          {formatCurrency(item.total_price)}
                        </span>
                      </div>
                    ))}
                  </div>

                  {/* Rastreamento e Totais */}
                  <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t text-xs">
                    <div className="space-y-1">
                      {ord.tracking_code ? (
                        <div className="flex items-center gap-2 text-emerald-600 font-semibold">
                          <Truck className="w-4 h-4" />
                          <span>
                            Código de Rastreio: <strong>{ord.tracking_code}</strong>
                          </span>
                        </div>
                      ) : (
                        <span className="text-muted-foreground flex items-center gap-1.5">
                          <Clock className="w-3.5 h-3.5" />
                          Código de rastreio será disponibilizado após o despacho
                        </span>
                      )}
                    </div>

                    <div className="flex items-center gap-4">
                      <div className="text-right">
                        <span className="text-[11px] text-muted-foreground block">
                          Total do Pedido:
                        </span>
                        <span className="text-base font-extrabold text-foreground">
                          {formatCurrency(ord.total)}
                        </span>
                      </div>

                      <Button
                        size="sm"
                        variant="secondary"
                        onClick={() => handleRepeatOrder(ord)}
                        className="gap-1.5 text-xs font-semibold"
                      >
                        <RefreshCw className="w-3.5 h-3.5" />
                        <span>Repetir Pedido</span>
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* 2. ABA FAVORITOS */}
        <TabsContent value="favoritos" className="space-y-4">
          <h2 className="text-lg font-bold text-foreground">Peças Favoritas</h2>
          {loadingFavs ? (
            <p className="text-xs text-muted-foreground animate-pulse py-8 text-center">
              Carregando favoritos...
            </p>
          ) : favoriteProducts.length === 0 ? (
            <div className="rounded-xl border border-dashed p-10 text-center space-y-3">
              <Heart className="w-8 h-8 text-muted-foreground mx-auto" />
              <p className="text-sm font-semibold text-foreground">
                Sua lista de favoritos está vazia.
              </p>
              <p className="text-xs text-muted-foreground">
                Clique no ícone de coração em qualquer peça para salvar aqui.
              </p>
              <Button asChild size="sm" className="mt-2">
                <Link to="/loja">Ver Peças</Link>
              </Button>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {favoriteProducts.map((p) => (
                <ProductCard key={p.id} product={p} />
              ))}
            </div>
          )}
        </TabsContent>

        {/* 3. ABA ENDEREÇOS */}
        <TabsContent value="enderecos" className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold text-foreground">Endereços Cadastrados</h2>
            <Button size="sm" onClick={() => setShowAddAddr((s) => !s)} className="text-xs gap-1.5">
              <Plus className="w-3.5 h-3.5" />
              <span>Novo Endereço</span>
            </Button>
          </div>

          {showAddAddr && (
            <form
              onSubmit={handleAddAddress}
              className="rounded-xl border border-primary/30 bg-card p-5 space-y-4 text-xs"
            >
              <h3 className="font-bold text-sm text-foreground">Adicionar Novo Endereço</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div className="space-y-1">
                  <Label htmlFor="new-addr-name">Identificação *</Label>
                  <Input
                    id="new-addr-name"
                    placeholder="Ex: Ateliê Principal"
                    value={newAddrName}
                    onChange={(e) => setNewAddrName(e.target.value)}
                    className="text-xs h-9"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="new-addr-cep">CEP *</Label>
                  <Input
                    id="new-addr-cep"
                    placeholder="00000-000"
                    value={newCep}
                    onChange={(e) => {
                      const m = applyMask(e.target.value, CEP_MASK)
                      setNewCep(m)
                      handleCepLookup(m)
                    }}
                    className="text-xs h-9"
                    required
                  />
                </div>
                <div className="space-y-1 sm:col-span-2">
                  <Label htmlFor="new-addr-street">Rua *</Label>
                  <Input
                    id="new-addr-street"
                    value={newStreet}
                    onChange={(e) => setNewStreet(e.target.value)}
                    className="text-xs h-9"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="new-addr-num">Número *</Label>
                  <Input
                    id="new-addr-num"
                    value={newNumber}
                    onChange={(e) => setNewNumber(e.target.value)}
                    className="text-xs h-9"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="new-addr-comp">Complemento</Label>
                  <Input
                    id="new-addr-comp"
                    value={newComplement}
                    onChange={(e) => setNewComplement(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="new-addr-neigh">Bairro</Label>
                  <Input
                    id="new-addr-neigh"
                    value={newNeighborhood}
                    onChange={(e) => setNewNeighborhood(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="new-addr-city">Cidade *</Label>
                  <Input
                    id="new-addr-city"
                    value={newCity}
                    onChange={(e) => setNewCity(e.target.value)}
                    className="text-xs h-9"
                    required
                  />
                </div>
                <div className="space-y-1">
                  <Label htmlFor="new-addr-uf">UF *</Label>
                  <Input
                    id="new-addr-uf"
                    maxLength={2}
                    value={newState}
                    onChange={(e) => setNewState(e.target.value.toUpperCase())}
                    className="text-xs h-9 uppercase"
                    required
                  />
                </div>
              </div>
              <div className="flex gap-2 justify-end">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setShowAddAddr(false)}
                >
                  Cancelar
                </Button>
                <Button type="submit" size="sm">
                  Salvar Endereço
                </Button>
              </div>
            </form>
          )}

          {!user.addresses || user.addresses.length === 0 ? (
            <p className="text-xs text-muted-foreground">Nenhum endereço salvo ainda.</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {user.addresses.map((addr) => (
                <div
                  key={addr.id}
                  className="p-4 rounded-xl border border-border bg-card space-y-2 text-xs relative"
                >
                  <div className="flex justify-between items-center">
                    <strong className="text-foreground text-sm font-bold">{addr.name}</strong>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => removeAddress(addr.id)}
                      className="w-7 h-7 text-muted-foreground hover:text-destructive"
                      aria-label="Excluir endereço"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                  <p className="text-muted-foreground">
                    {addr.street}, {addr.number} {addr.complement ? `- ${addr.complement}` : ''}
                  </p>
                  <p className="text-muted-foreground">
                    {addr.neighborhood} — {addr.city} / {addr.state}
                  </p>
                  <p className="text-muted-foreground font-mono">CEP: {addr.cep}</p>
                </div>
              ))}
            </div>
          )}
        </TabsContent>

        {/* 4. ABA MEUS DADOS */}
        <TabsContent value="perfil" className="space-y-4">
          <h2 className="text-lg font-bold text-foreground">Informações Cadastrais</h2>

          <form
            onSubmit={handleUpdateProfile}
            className="max-w-xl rounded-xl border border-border bg-card p-6 space-y-4 text-xs"
          >
            <div className="space-y-1.5">
              <Label htmlFor="profile-name">Nome Completo / Razão Social</Label>
              <Input
                id="profile-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="text-xs h-9"
                required
              />
            </div>

            <div className="space-y-1.5">
              <Label htmlFor="profile-email">E-mail</Label>
              <Input
                id="profile-email"
                value={user.email}
                disabled
                className="text-xs h-9 bg-muted cursor-not-allowed"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="space-y-1.5">
                <Label htmlFor="profile-doc">CPF ou CNPJ</Label>
                <Input
                  id="profile-doc"
                  value={cpfCnpj}
                  onChange={(e) =>
                    setCpfCnpj(applyMask(e.target.value, userType === 'pf' ? CPF_MASK : CNPJ_MASK))
                  }
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="profile-phone">WhatsApp</Label>
                <Input
                  id="profile-phone"
                  value={phone}
                  onChange={(e) => setPhone(formatPhoneBR(e.target.value))}
                  className="text-xs h-9"
                />
              </div>
            </div>

            <Button type="submit" disabled={isUpdatingProfile} className="text-xs font-semibold">
              {isUpdatingProfile ? 'Salvando...' : 'Salvar Alterações'}
            </Button>
          </form>
        </TabsContent>
      </Tabs>
    </div>
  )
}
