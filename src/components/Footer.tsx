import React from 'react'
import { Link } from 'react-router-dom'
import {
  Sparkles,
  Phone,
  Mail,
  MapPin,
  Clock,
  ShieldCheck,
  Truck,
  CreditCard,
  Lock,
  ArrowRight,
} from 'lucide-react'

export const Footer: React.FC = () => {
  return (
    <footer className="bg-secondary text-secondary-foreground border-t border-border mt-auto">
      {/* Vantagens Atacado Banner */}
      <div className="border-b border-secondary-foreground/10 bg-secondary/80 py-8 px-4">
        <div className="max-w-7xl mx-auto grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-primary/20 text-primary shrink-0">
              <Truck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-foreground/90">Envio para Todo o Brasil</h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Sedex, PAC e transportadoras com despacho diário de Limeira - SP.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-primary/20 text-primary shrink-0">
              <Sparkles className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-foreground/90">Preços Progressivos</h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Descontos crescentes por volume. Margens superiores para fabricantes.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-primary/20 text-primary shrink-0">
              <ShieldCheck className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-foreground/90">Latão de Alta Fusão</h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Peças sem impurezas, lixadas e preparadas para banho nobre e verniz.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-3.5">
            <div className="p-2.5 rounded-lg bg-primary/20 text-primary shrink-0">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <div>
              <h4 className="font-bold text-sm text-foreground/90">Atendimento Especializado</h4>
              <p className="text-xs text-muted-foreground mt-0.5">
                Suporte direto via WhatsApp para cotações personalizadas e dúvidas.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Main Footer Links */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
        {/* Coluna 1: Sobre a Loja */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center gap-1.5">
            <span className="font-extrabold text-2xl tracking-tighter text-white">
              SOS <span className="text-primary">BRUTOS</span>
            </span>
            <span className="text-[10px] uppercase font-bold tracking-widest bg-primary/20 text-primary border border-primary/30 px-1.5 py-0.5 rounded">
              Limeira
            </span>
          </div>
          <p className="text-sm font-medium text-primary">Sua criatividade começa aqui</p>
          <p className="text-xs text-muted-foreground leading-relaxed max-w-sm">
            Especialistas no fornecimento de peças brutas, componentes, correntes, argolas e kits
            para montadores, ateliês e indústrias de semijoias. Direto da Capital da Joia Folheada.
          </p>
          <div className="pt-2 text-xs text-muted-foreground space-y-1.5">
            <p className="flex items-center gap-2">
              <MapPin className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>Rua das Semijoias, 1000 - Centro, Limeira - SP</span>
            </p>
            <p className="flex items-center gap-2">
              <Phone className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>(19) 99876-5432</span>
            </p>
            <p className="flex items-center gap-2">
              <Mail className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>contato@sosbrutoslimeira.com.br</span>
            </p>
            <p className="flex items-center gap-2">
              <Clock className="w-4 h-4 text-primary shrink-0" aria-hidden="true" />
              <span>Segunda a Sexta: 08h às 18h</span>
            </p>
          </div>
        </div>

        {/* Coluna 2: Departamentos */}
        <div className="space-y-3">
          <h4 className="font-bold text-sm tracking-wide text-foreground/90 uppercase text-xs">
            Departamentos
          </h4>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>
              <Link
                to="/loja?categoria=brincos-e-bases"
                className="hover:text-primary transition-colors"
              >
                Brincos e Bases
              </Link>
            </li>
            <li>
              <Link
                to="/loja?categoria=pingentes-e-medalhas"
                className="hover:text-primary transition-colors"
              >
                Pingentes & Medalhas
              </Link>
            </li>
            <li>
              <Link
                to="/loja?categoria=correntes-e-fios"
                className="hover:text-primary transition-colors"
              >
                Correntes & Fios
              </Link>
            </li>
            <li>
              <Link
                to="/loja?categoria=fechos-e-terminais"
                className="hover:text-primary transition-colors"
              >
                Fechos & Argolas
              </Link>
            </li>
            <li>
              <Link
                to="/loja?categoria=aneis-e-aro-brutos"
                className="hover:text-primary transition-colors"
              >
                Aros & Caixas de Anel
              </Link>
            </li>
            <li>
              <Link
                to="/loja?categoria=pulseiras-e-braceletes"
                className="hover:text-primary transition-colors"
              >
                Pulseiras & Braceletes
              </Link>
            </li>
            <li>
              <Link
                to="/loja?categoria=kits"
                className="hover:text-primary font-semibold text-primary transition-colors"
              >
                Kits de Montagem
              </Link>
            </li>
          </ul>
        </div>

        {/* Coluna 3: Institucional */}
        <div className="space-y-3">
          <h4 className="font-bold text-sm tracking-wide text-foreground/90 uppercase text-xs">
            Institucional
          </h4>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>
              <Link to="/sobre" className="hover:text-primary transition-colors">
                Sobre Nós
              </Link>
            </li>
            <li>
              <Link to="/como-comprar" className="hover:text-primary transition-colors">
                Como Comprar no Atacado
              </Link>
            </li>
            <li>
              <Link to="/faq" className="hover:text-primary transition-colors">
                Dúvidas Frequentes (FAQ)
              </Link>
            </li>
            <li>
              <Link to="/trocas-e-devolucoes" className="hover:text-primary transition-colors">
                Política de Trocas
              </Link>
            </li>
            <li>
              <Link to="/privacidade" className="hover:text-primary transition-colors">
                Política de Privacidade
              </Link>
            </li>
            <li>
              <Link to="/termos" className="hover:text-primary transition-colors">
                Termos de Uso
              </Link>
            </li>
            <li>
              <Link to="/contato" className="hover:text-primary transition-colors">
                Atendimento & Contato
              </Link>
            </li>
          </ul>
        </div>

        {/* Coluna 4: Área do Cliente & Pagamento */}
        <div className="space-y-3">
          <h4 className="font-bold text-sm tracking-wide text-foreground/90 uppercase text-xs">
            Área do Cliente
          </h4>
          <ul className="space-y-2 text-xs text-muted-foreground">
            <li>
              <Link to="/minha-conta" className="hover:text-primary transition-colors">
                Minha Conta
              </Link>
            </li>
            <li>
              <Link to="/minha-conta?aba=pedidos" className="hover:text-primary transition-colors">
                Meus Pedidos & Rastreio
              </Link>
            </li>
            <li>
              <Link
                to="/minha-conta?aba=favoritos"
                className="hover:text-primary transition-colors"
              >
                Lista de Desejos
              </Link>
            </li>
            <li>
              <Link to="/carrinho" className="hover:text-primary transition-colors">
                Ver Carrinho
              </Link>
            </li>
          </ul>

          <div className="pt-3">
            <h5 className="font-bold text-[11px] uppercase text-foreground/80 mb-2">
              Formas de Pagamento
            </h5>
            <p className="text-xs text-muted-foreground leading-relaxed">
              Atendimento personalizado com pagamento combinado via Pix, boleto e transferência.
            </p>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-secondary-foreground/10 py-6 px-4 bg-secondary/90 text-xs text-muted-foreground">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-center sm:text-left">
          <p>
            © {new Date().getFullYear()} SOS Brutos Limeira — CNPJ: 12.345.678/0001-90. Todos os
            direitos reservados.
          </p>
          <p className="text-[11px]">Desenvolvido com padrão Skip para semijoias em atacado.</p>
        </div>
      </div>
    </footer>
  )
}
