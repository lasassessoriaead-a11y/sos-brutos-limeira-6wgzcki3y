import React, { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { useCart } from '@/contexts/CartContext'
import { getCategories } from '@/services/storeService'
import { Category } from '@/types/store'
import {
  Search,
  ShoppingCart,
  User,
  Heart,
  Menu,
  Shield,
  Phone,
  MessageCircle,
  Truck,
  Sparkles,
  LogOut,
  ChevronDown,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Badge } from '@/components/ui/badge'
import { Sheet, SheetContent, SheetHeader, SheetTitle, SheetTrigger } from '@/components/ui/sheet'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'

export const Header: React.FC = () => {
  const { user, isAdmin, logout } = useAuth()
  const { itemsCount } = useCart()
  const navigate = useNavigate()
  const [categories, setCategories] = useState<Category[]>([])
  const [searchTerm, setSearchTerm] = useState('')
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  useEffect(() => {
    getCategories().then((cats) => setCategories(cats.slice(0, 6)))
  }, [])

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault()
    if (searchTerm.trim()) {
      navigate(`/loja?busca=${encodeURIComponent(searchTerm.trim())}`)
    } else {
      navigate('/loja')
    }
  }

  return (
    <header className="sticky top-0 z-40 w-full border-b bg-card/95 backdrop-blur shadow-sm">
      {/* Top Banner de Vantagens */}
      <div className="bg-secondary text-secondary-foreground text-xs font-medium py-2 px-4 transition-colors">
        <div className="max-w-7xl mx-auto flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-4">
            <span className="flex items-center gap-1.5 text-primary">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span className="text-secondary-foreground font-semibold">
                Sua criatividade começa aqui
              </span>
            </span>
            <span className="hidden md:inline-block text-muted-foreground">•</span>
            <span className="hidden md:flex items-center gap-1.5 text-muted-foreground">
              <Truck className="w-3.5 h-3.5 text-primary" aria-hidden="true" />
              Envios para todo o Brasil direto do Polo de Limeira
            </span>
          </div>
          <div className="flex items-center gap-4 ml-auto">
            <a
              href="https://wa.me/5519998765432?text=Olá!%20Gostaria%20de%20tirar%20dúvidas%20sobre%20as%20peças%20brutas"
              target="_blank"
              rel="noopener noreferrer"
              className="flex items-center gap-1.5 text-emerald-400 hover:text-emerald-300 font-medium transition-colors"
              aria-label="Atendimento via WhatsApp (abre em nova aba)"
            >
              <MessageCircle className="w-3.5 h-3.5" aria-hidden="true" />
              <span>(19) 99876-5432</span>
            </a>
            {isAdmin && (
              <Link
                to="/admin"
                className="flex items-center gap-1 bg-primary/20 hover:bg-primary/30 text-primary font-semibold px-2 py-0.5 rounded text-xs transition-colors"
              >
                <Shield className="w-3 h-3" aria-hidden="true" />
                <span>Painel Admin</span>
              </Link>
            )}
          </div>
        </div>
      </div>

      {/* Main Nav Bar */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-3.5 flex items-center justify-between gap-4">
        {/* Mobile menu trigger */}
        <div className="flex items-center lg:hidden">
          <Sheet open={mobileMenuOpen} onOpenChange={setMobileMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Abrir menu de navegação">
                <Menu className="w-6 h-6" aria-hidden="true" />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-[300px] sm:w-[350px] p-6">
              <SheetHeader className="text-left mb-6">
                <SheetTitle className="text-xl font-bold flex items-center gap-2">
                  <span className="text-primary tracking-tight">SOS BRUTOS</span>
                  <span className="text-xs bg-primary/10 text-primary px-2 py-0.5 rounded font-mono font-medium">
                    LIMEIRA
                  </span>
                </SheetTitle>
              </SheetHeader>
              <div className="space-y-6">
                <div>
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Departamentos
                  </h4>
                  <nav className="flex flex-col space-y-2">
                    <Link
                      to="/loja"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-accent font-medium text-sm flex items-center justify-between"
                    >
                      <span>Ver Todos os Produtos</span>
                    </Link>
                    <Link
                      to="/loja?categoria=kits"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-2 rounded-md hover:bg-accent font-medium text-sm text-primary flex items-center justify-between"
                    >
                      <span>Kits de Montagem</span>
                      <Badge variant="secondary" className="text-xs">
                        Econômico
                      </Badge>
                    </Link>
                    {categories.map((cat) => (
                      <Link
                        key={cat.id}
                        to={`/loja?categoria=${cat.slug}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="px-3 py-2 rounded-md hover:bg-accent text-sm text-foreground/80 hover:text-foreground"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </nav>
                </div>

                <div className="border-t pt-4">
                  <h4 className="text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
                    Institucional
                  </h4>
                  <nav className="flex flex-col space-y-2 text-sm text-muted-foreground">
                    <Link
                      to="/sobre"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-1.5 hover:text-foreground"
                    >
                      Sobre a SOS Brutos
                    </Link>
                    <Link
                      to="/como-comprar"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-1.5 hover:text-foreground"
                    >
                      Como Comprar no Atacado
                    </Link>
                    <Link
                      to="/faq"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-1.5 hover:text-foreground"
                    >
                      Perguntas Frequentes
                    </Link>
                    <Link
                      to="/contato"
                      onClick={() => setMobileMenuOpen(false)}
                      className="px-3 py-1.5 hover:text-foreground"
                    >
                      Fale Conosco
                    </Link>
                  </nav>
                </div>

                {isAdmin && (
                  <div className="border-t pt-4">
                    <Link
                      to="/admin"
                      onClick={() => setMobileMenuOpen(false)}
                      className="w-full flex items-center justify-center gap-2 bg-secondary text-secondary-foreground py-2.5 rounded-md font-semibold text-sm"
                    >
                      <Shield className="w-4 h-4 text-primary" />
                      <span>Acessar Painel Admin</span>
                    </Link>
                  </div>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </div>

        {/* Logo */}
        <Link
          to="/"
          className="flex flex-col items-start focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring rounded-md"
        >
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-2xl tracking-tighter text-secondary">
              SOS <span className="text-primary">BRUTOS</span>
            </span>
            <span className="text-[10px] uppercase font-bold tracking-widest bg-primary/10 text-primary border border-primary/20 px-1.5 py-0.5 rounded">
              Limeira
            </span>
          </div>
          <span className="text-[11px] font-medium text-muted-foreground -mt-1 hidden sm:inline">
            Sua criatividade começa aqui
          </span>
        </Link>

        {/* Campo de Busca */}
        <form onSubmit={handleSearch} role="search" className="hidden sm:flex flex-1 max-w-lg mx-4">
          <div className="relative w-full">
            <Input
              type="search"
              enterKeyHint="search"
              placeholder="Buscar por nome, SKU, fecho, argola, corrente..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 h-10 bg-background border-border focus-visible:ring-primary rounded-full text-sm"
              aria-label="Buscar produtos e peças brutas"
            />
            <Search
              className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground"
              aria-hidden="true"
            />
          </div>
        </form>

        {/* Ações (WhatsApp, Conta, Favoritos, Carrinho) */}
        <div className="flex items-center gap-2 sm:gap-3">
          {/* Conta do Cliente */}
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="flex items-center gap-2 text-sm font-medium px-2.5"
                >
                  <div className="w-8 h-8 rounded-full bg-primary/15 text-primary flex items-center justify-center font-bold text-xs">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="hidden md:flex flex-col text-left">
                    <span className="text-xs text-muted-foreground">Olá,</span>
                    <span className="text-xs font-semibold leading-none truncate max-w-[100px]">
                      {user.name.split(' ')[0]}
                    </span>
                  </div>
                  <ChevronDown
                    className="w-3.5 h-3.5 text-muted-foreground hidden md:inline"
                    aria-hidden="true"
                  />
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                    <Badge variant="outline" className="w-fit text-[10px] mt-1 capitalize">
                      {user.user_type === 'pj' ? 'Pessoa Jurídica' : 'Pessoa Física'}
                    </Badge>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem asChild>
                  <Link to="/minha-conta" className="cursor-pointer">
                    Minha Conta
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/minha-conta?aba=pedidos" className="cursor-pointer">
                    Meus Pedidos
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/minha-conta?aba=favoritos" className="cursor-pointer">
                    Favoritos
                  </Link>
                </DropdownMenuItem>
                <DropdownMenuItem asChild>
                  <Link to="/minha-conta?aba=enderecos" className="cursor-pointer">
                    Endereços Salvos
                  </Link>
                </DropdownMenuItem>
                {isAdmin && (
                  <>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem asChild>
                      <Link to="/admin" className="cursor-pointer font-semibold text-primary">
                        <Shield className="w-4 h-4 mr-2" /> Painel Admin
                      </Link>
                    </DropdownMenuItem>
                  </>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={logout} className="text-destructive cursor-pointer">
                  <LogOut className="w-4 h-4 mr-2" /> Sair da conta
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Link to="/login">
              <Button variant="ghost" size="sm" className="gap-2 font-medium">
                <User className="w-4 h-4 text-primary" aria-hidden="true" />
                <span className="hidden md:inline">Entrar / Cadastrar</span>
              </Button>
            </Link>
          )}

          {/* Favoritos */}
          <Link to={user ? '/minha-conta?aba=favoritos' : '/login'}>
            <Button
              variant="ghost"
              size="icon"
              aria-label="Produtos favoritos"
              className="relative"
            >
              <Heart
                className="w-5 h-5 text-muted-foreground hover:text-primary transition-colors"
                aria-hidden="true"
              />
              {user?.favorites && user.favorites.length > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 bg-primary text-primary-foreground text-[10px] font-bold rounded-full flex items-center justify-center">
                  {user.favorites.length}
                </span>
              )}
            </Button>
          </Link>

          {/* Carrinho */}
          <Link to="/carrinho">
            <Button
              className="relative gap-2 bg-secondary hover:bg-secondary/90 text-secondary-foreground font-semibold shadow-sm px-3.5"
              aria-label={`Carrinho com ${itemsCount} itens`}
            >
              <ShoppingCart className="w-4 h-4 text-primary" aria-hidden="true" />
              <span className="hidden sm:inline text-xs font-semibold">Carrinho</span>
              {itemsCount > 0 && (
                <Badge className="bg-primary hover:bg-primary text-primary-foreground text-xs px-1.5 py-0 h-5 font-bold">
                  {itemsCount}
                </Badge>
              )}
            </Button>
          </Link>
        </div>
      </div>

      {/* Barra de Categorias e Destaques Horizontal */}
      <nav
        aria-label="Departamentos"
        className="hidden lg:block border-t border-border/60 bg-muted/30"
      >
        <div className="max-w-7xl mx-auto px-4 flex items-center gap-6 overflow-x-auto py-2 text-sm">
          <Link
            to="/loja"
            className="font-semibold text-secondary hover:text-primary transition-colors whitespace-nowrap flex items-center gap-1.5"
          >
            <span>Todos os Produtos</span>
          </Link>

          <Link
            to="/loja?categoria=kits"
            className="font-bold text-primary hover:opacity-90 transition-opacity whitespace-nowrap flex items-center gap-1"
          >
            <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Kits de Montagem</span>
            <span className="text-[10px] bg-primary/20 text-primary-foreground font-extrabold px-1.5 py-0.2 rounded ml-1">
              PRODUÇÃO
            </span>
          </Link>

          <Link
            to="/loja?ofertas=true"
            className="font-semibold text-rose-600 dark:text-rose-400 hover:underline whitespace-nowrap"
          >
            Ofertas & Descontos
          </Link>

          <div className="h-4 w-px bg-border" aria-hidden="true" />

          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/loja?categoria=${c.slug}`}
              className="text-muted-foreground hover:text-foreground font-medium transition-colors whitespace-nowrap"
            >
              {c.name}
            </Link>
          ))}

          <div className="ml-auto flex items-center gap-4 text-xs font-medium text-muted-foreground">
            <Link to="/como-comprar" className="hover:text-foreground transition-colors">
              Como Comprar Atacado
            </Link>
            <Link to="/sobre" className="hover:text-foreground transition-colors">
              A SOS Brutos
            </Link>
          </div>
        </div>
      </nav>
    </header>
  )
}
