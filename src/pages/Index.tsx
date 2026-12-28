import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getBanners, getCategories, getProducts, getKits } from '@/services/storeService'
import { Banner, Category, Product, Kit } from '@/types/store'
import { ProductCard } from '@/components/ProductCard'
import { KitCard } from '@/components/KitCard'
import {
  Sparkles,
  ArrowRight,
  Truck,
  ShieldCheck,
  Flame,
  Award,
  Layers,
  ChevronRight,
  Percent,
  CheckCircle2,
  PackageOpen,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'

export default function Index() {
  const [banners, setBanners] = useState<Banner[]>([])
  const [categories, setCategories] = useState<Category[]>([])
  const [newProducts, setNewProducts] = useState<Product[]>([])
  const [promoProducts, setPromoProducts] = useState<Product[]>([])
  const [kits, setKits] = useState<Kit[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    document.title = 'SOS Brutos Limeira | Peças Brutas e Componentes para Semijoias'

    async function loadData() {
      try {
        const [bList, cList, pNew, pPromo, kList] = await Promise.all([
          getBanners(),
          getCategories(),
          getProducts({ isNew: true, limit: 4 }),
          getProducts({ isPromo: true, limit: 4 }),
          getKits(),
        ])
        setBanners(bList)
        setCategories(cList)
        setNewProducts(pNew)
        setPromoProducts(pPromo)
        setKits(kList)
      } catch (err) {
        console.error('Erro ao carregar dados da Home:', err)
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const activeBanner = banners[0] || {
    title: 'Peças Brutas Direto do Polo de Limeira',
    subtitle:
      'Componentes de alta precisão em latão selecionado para montadores e fabricantes de semijoias.',
    tag: 'O MAIOR POLO DO BRASIL',
    button_text: 'Explorar Catálogo',
    link: '/loja',
    image: 'https://img.usecurling.com/p/1200/500?q=jewelry%20workshop&color=gray',
  }

  return (
    <div className="space-y-12 pb-16">
      {/* 1. Hero Banner Principal */}
      <section className="relative overflow-hidden bg-secondary text-secondary-foreground py-16 md:py-24">
        <div className="absolute inset-0 z-0 opacity-20">
          <img src={activeBanner.image} alt="" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-r from-secondary via-secondary/95 to-secondary/60" />
        </div>

        <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6">
          <div className="max-w-2xl space-y-5">
            <div className="inline-flex items-center gap-2 bg-primary/20 text-primary border border-primary/30 px-3 py-1 rounded-full text-xs font-bold tracking-wider uppercase">
              <Sparkles className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{activeBanner.tag || 'O Maior Polo do Brasil'}</span>
            </div>

            <h1 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight text-white leading-tight">
              {activeBanner.title}
            </h1>

            <p className="text-base sm:text-lg text-muted-foreground leading-relaxed">
              {activeBanner.subtitle}
            </p>

            <div className="pt-2 flex flex-wrap gap-3">
              <Button
                size="lg"
                asChild
                className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-lg"
              >
                <Link to={activeBanner.link || '/loja'}>
                  <span>{activeBanner.button_text || 'Comprar no Atacado'}</span>
                  <ArrowRight className="w-4 h-4 ml-2" aria-hidden="true" />
                </Link>
              </Button>
              <Button
                size="lg"
                variant="outline"
                asChild
                className="border-secondary-foreground/20 text-secondary-foreground hover:bg-secondary-foreground/10"
              >
                <Link to="/loja?categoria=kits">
                  <Layers className="w-4 h-4 mr-2 text-primary" aria-hidden="true" />
                  <span>Ver Kits de Produção</span>
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Grid de Categorias em Destaque */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-foreground">
              Departamentos em Alta
            </h2>
            <p className="text-xs sm:text-sm text-muted-foreground">
              Insumos brutos padronizados para fabricação de semijoias
            </p>
          </div>
          <Button
            variant="ghost"
            size="sm"
            asChild
            className="text-primary font-semibold text-xs sm:text-sm"
          >
            <Link to="/loja">
              <span>Ver todos</span>
              <ChevronRight className="w-4 h-4 ml-1" />
            </Link>
          </Button>
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-3 sm:gap-4">
          {categories.map((c) => (
            <Link
              key={c.id}
              to={`/loja?categoria=${c.slug}`}
              className="group flex flex-col items-center text-center p-4 rounded-xl border border-border/80 bg-card hover:bg-accent/40 hover:border-primary/50 transition-all shadow-xs hover:shadow-sm"
            >
              <div className="w-12 h-12 rounded-full bg-primary/10 text-primary flex items-center justify-center mb-3 group-hover:scale-110 group-hover:bg-primary group-hover:text-primary-foreground transition-all">
                <Sparkles className="w-6 h-6" aria-hidden="true" />
              </div>
              <h3 className="font-semibold text-xs sm:text-sm text-foreground line-clamp-1 group-hover:text-primary transition-colors">
                {c.name}
              </h3>
            </Link>
          ))}
        </div>
      </section>

      {/* 3. Destaque: Kits de Montagem com Baixa Automática de Estoque */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl bg-gradient-to-r from-secondary via-secondary/95 to-slate-900 text-secondary-foreground p-6 sm:p-8 relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
            <div className="space-y-1 max-w-xl">
              <div className="inline-flex items-center gap-1.5 text-primary text-xs font-bold uppercase tracking-wider">
                <Layers className="w-4 h-4" />
                <span>Soluções Prontas para Produção</span>
              </div>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-white">
                Kits de Montagem em Escala
              </h2>
              <p className="text-xs sm:text-sm text-muted-foreground">
                Pacotes inteligentes com bases, fechos, pinos e correntes combinados. Economize
                tempo e garanta estoque sincronizado.
              </p>
            </div>
            <Button
              asChild
              className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold shrink-0"
            >
              <Link to="/loja?categoria=kits">
                <span>Ver Todos os Kits</span>
                <ArrowRight className="w-4 h-4 ml-2" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {kits.slice(0, 2).map((kit) => (
              <KitCard key={kit.id} kit={kit} />
            ))}
          </div>
        </div>
      </section>

      {/* 4. Ofertas da Semana com Preços Promocionais */}
      {promoProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-rose-500/10 text-rose-500">
                <Flame className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  Ofertas Especiais de Limeira
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Descontos imediatos nas peças mais procuradas
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-primary font-semibold text-xs sm:text-sm"
            >
              <Link to="/loja?ofertas=true">
                <span>Ver todas as ofertas</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {promoProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}

      {/* 5. Banner de Benefícios do Atacado e Preços Progressivos */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6">
        <div className="rounded-2xl border border-primary/20 bg-accent/30 p-6 sm:p-10">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-center">
            <div className="space-y-3 lg:col-span-2">
              <Badge className="bg-primary text-primary-foreground font-bold text-xs uppercase tracking-wider">
                PROGRAMA DE ATACADO DIRETO
              </Badge>
              <h2 className="text-2xl sm:text-3xl font-extrabold text-foreground">
                Quanto mais você compra, menos você paga por unidade
              </h2>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Nossas peças contam com <strong>faixas progressivas automatizadas</strong>. Seja
                você autônomo, pequeno ateliê ou grande distribuidor, o carrinho calcula o desconto
                progressivo de acordo com o volume de cada componente.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs font-medium text-foreground">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span>Sem burocracia de CNPJ</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span>Latão puro sem impurezas</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-primary shrink-0" />
                  <span>Envio rápido com rastreamento</span>
                </div>
              </div>
            </div>

            <div className="flex flex-col gap-3 justify-center items-center lg:items-end">
              <div className="bg-card p-4 rounded-xl border border-border shadow-xs text-center w-full max-w-xs">
                <span className="text-xs text-muted-foreground uppercase tracking-wider block font-semibold">
                  Desconto Médio
                </span>
                <span className="text-4xl font-extrabold text-primary block my-1">Até 40%</span>
                <span className="text-xs text-muted-foreground">
                  Nas compras a partir de 50 peças
                </span>
              </div>
              <Button
                asChild
                size="lg"
                className="w-full max-w-xs bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold"
              >
                <Link to="/loja">Ver Catálogo Completo</Link>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* 6. Lançamentos e Novidades */}
      {newProducts.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center gap-2">
              <div className="p-2 rounded-lg bg-primary/10 text-primary">
                <Sparkles className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-2xl font-bold tracking-tight text-foreground">
                  Novidades da Semana
                </h2>
                <p className="text-xs sm:text-sm text-muted-foreground">
                  Recém-chegados das fundições e estamparias parceiras
                </p>
              </div>
            </div>
            <Button
              variant="ghost"
              size="sm"
              asChild
              className="text-primary font-semibold text-xs sm:text-sm"
            >
              <Link to="/loja?novidades=true">
                <span>Ver todos os lançamentos</span>
                <ChevronRight className="w-4 h-4 ml-1" />
              </Link>
            </Button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {newProducts.map((p) => (
              <ProductCard key={p.id} product={p} />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
