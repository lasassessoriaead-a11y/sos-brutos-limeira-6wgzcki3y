import React from 'react'
import { Link } from 'react-router-dom'
import { Sparkles, MapPin, Phone, Mail, Award, CheckCircle2, ShieldCheck } from 'lucide-react'
import { Button } from '@/components/ui/button'

export const About: React.FC = () => {
  React.useEffect(() => {
    document.title = 'Sobre a SOS Brutos Limeira | Peças Brutas e Componentes'
  }, [])

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-10">
      <div className="text-center space-y-3">
        <span className="text-xs font-bold uppercase tracking-wider text-primary">
          Nossa História
        </span>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-foreground">SOS Brutos Limeira</h1>
        <p className="text-base font-medium text-primary">"Sua criatividade começa aqui"</p>
      </div>

      <div className="prose prose-neutral dark:prose-invert max-w-none text-sm text-muted-foreground leading-relaxed space-y-4">
        <p>
          Localizada no coração de <strong>Limeira - São Paulo</strong>, reconhecida nacionalmente
          como a Capital da Joia Folheada e Semijoia, a <strong>SOS Brutos Limeira</strong> nasceu
          com uma missão clara: descomplicar e acelerar o fornecimento de peças brutas, insumos
          estruturais e componentes metálicos para ourives, ateliês, montadores e marcas de
          semijoias de todo o Brasil.
        </p>

        <p>
          Sabemos que o sucesso de uma semijoia de alto padrão começa na liga do metal bruto. Por
          isso, todos os nossos produtos são fabricados em <strong>latão de alta fusão</strong> de
          primeira fundição, sem impurezas, livres de contaminações e perfeitamente adequados para
          banhos galvânicos nobres em ouro 18k, prata 925, ródio ou aplicação de vernizes
          cataforéticos.
        </p>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 my-8 not-prose">
          <div className="p-5 rounded-xl border border-border bg-card text-center space-y-2">
            <Award className="w-8 h-8 text-primary mx-auto" />
            <h3 className="font-bold text-sm text-foreground">Polo de Limeira</h3>
            <p className="text-xs text-muted-foreground">
              Preços direto da fonte, sem intermediários desnecessários.
            </p>
          </div>

          <div className="p-5 rounded-xl border border-border bg-card text-center space-y-2">
            <Sparkles className="w-8 h-8 text-primary mx-auto" />
            <h3 className="font-bold text-sm text-foreground">Preços Progressivos</h3>
            <p className="text-xs text-muted-foreground">
              Descontos automáticos proporcionais ao seu lote de produção.
            </p>
          </div>

          <div className="p-5 rounded-xl border border-border bg-card text-center space-y-2">
            <ShieldCheck className="w-8 h-8 text-primary mx-auto" />
            <h3 className="font-bold text-sm text-foreground">Atendimento PF e PJ</h3>
            <p className="text-xs text-muted-foreground">
              Atendemos montadores autônomos e grandes indústrias.
            </p>
          </div>
        </div>

        <p>
          Além de peças individuais como argolas, tarraxas, fechos e pinos, desenvolvemos{' '}
          <strong>kits de montagem inteligentes</strong> com componentes casados e estoque
          sincronizado em tempo real. Assim você foca na criação e nós cuidamos da padronização dos
          seus insumos.
        </p>
      </div>

      <div className="text-center pt-4">
        <Button
          asChild
          size="lg"
          className="bg-primary hover:bg-primary/90 text-primary-foreground font-bold"
        >
          <Link to="/loja">Conhecer Nosso Catálogo</Link>
        </Button>
      </div>
    </div>
  )
}

export const HowToBuy: React.FC = () => {
  React.useEffect(() => {
    document.title = 'Como Comprar no Atacado | SOS Brutos Limeira'
  }, [])

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="text-center space-y-2">
        <span className="text-xs font-bold uppercase tracking-wider text-primary">
          Passo a Passo
        </span>
        <h1 className="text-3xl font-extrabold text-foreground">Como Comprar na SOS Brutos</h1>
        <p className="text-sm text-muted-foreground">
          Descubra como adquirir insumos brutos com facilidade e preços progressivos
        </p>
      </div>

      <div className="space-y-6 pt-4">
        <div className="flex gap-4 p-5 rounded-xl border border-border bg-card">
          <div className="w-10 h-10 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center shrink-0">
            1
          </div>
          <div className="space-y-1 text-xs">
            <h3 className="font-bold text-sm text-foreground">Escolha os Produtos e Quantidades</h3>
            <p className="text-muted-foreground leading-relaxed">
              Navegue pelos departamentos ou use a barra de busca por SKU. Observe a{' '}
              <strong>tabela de preços progressivos</strong> em cada produto: ao aumentar a
              quantidade no carrinho, o preço unitário diminui automaticamente.
            </p>
          </div>
        </div>

        <div className="flex gap-4 p-5 rounded-xl border border-border bg-card">
          <div className="w-10 h-10 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center shrink-0">
            2
          </div>
          <div className="space-y-1 text-xs">
            <h3 className="font-bold text-sm text-foreground">
              Calcule o Frete ou Opte por Retirada
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              No carrinho de compras, digite seu CEP para calcular Sedex ou PAC. Se estiver em
              Limeira ou região, selecione a opção <strong>Retirada Presencial Gratuita</strong> em
              nosso ponto de distribuição.
            </p>
          </div>
        </div>

        <div className="flex gap-4 p-5 rounded-xl border border-border bg-card">
          <div className="w-10 h-10 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center shrink-0">
            3
          </div>
          <div className="space-y-1 text-xs">
            <h3 className="font-bold text-sm text-foreground">
              Feche o Pedido (Pagamento a Combinar)
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Preencha seus dados de faturamento (aceitamos CPF ou CNPJ). Conforme a dinâmica do
              atacado de Limeira, seu pedido é registrado como{' '}
              <strong>"Pagamento a Combinar"</strong> sem cobrança no cartão pelo site.
            </p>
          </div>
        </div>

        <div className="flex gap-4 p-5 rounded-xl border border-border bg-card">
          <div className="w-10 h-10 rounded-full bg-primary/20 text-primary font-bold flex items-center justify-center shrink-0">
            4
          </div>
          <div className="space-y-1 text-xs">
            <h3 className="font-bold text-sm text-foreground">
              Atendimento Personalizado e Despacho
            </h3>
            <p className="text-muted-foreground leading-relaxed">
              Nossa equipe de atendimento entra em contato pelo WhatsApp com você para enviar a
              chave Pix ou detalhes bancários, validar notas fiscais e fornecer o código de
              rastreamento dos Correios/transportadora.
            </p>
          </div>
        </div>
      </div>
    </div>
  )
}

export const FAQ: React.FC = () => {
  React.useEffect(() => {
    document.title = 'Perguntas Frequentes | SOS Brutos Limeira'
  }, [])

  const faqs = [
    {
      q: 'O que são peças no bruto?',
      a: 'São peças e componentes fundidos ou estampados em latão de alta pureza que ainda não receberam a camada de galvanoplastia (banho de ouro, prata ou ródio). Estão lixadas e preparadas para você enviar ao seu galvano de preferência.',
    },
    {
      q: 'Vocês vendem para Pessoa Física (sem CNPJ)?',
      a: 'Sim! Atendemos tanto montadores artesanais, designers autônomos (PF com CPF) quanto indústrias e distribuidoras com CNPJ ativo.',
    },
    {
      q: 'Como funcionam os preços progressivos?',
      a: 'Cada produto possui faixas de quantidade. Por exemplo, de 1 a 9 unidades custa R$ 6,90; de 10 a 49 unidades cai para R$ 5,20; e acima de 50 peças cai para R$ 4,40. O desconto é calculado automaticamente no carrinho.',
    },
    {
      q: 'Como funciona o pagamento?',
      a: 'Nosso checkout registra o pedido com pagamento a combinar. Nossa equipe envia a chave Pix oficial ou dados de transferência bancária via WhatsApp, permitindo conferência e emissão correta da nota fiscal.',
    },
    {
      q: 'Qual é o prazo de envio?',
      a: 'Pedidos com peças em estoque têm separação em até 24 a 48 horas úteis após a confirmação do pagamento, com despacho diário a partir de Limeira - SP.',
    },
  ]

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-foreground">Dúvidas Frequentes (FAQ)</h1>
        <p className="text-sm text-muted-foreground">
          Tudo o que você precisa saber sobre nossas peças brutas e pedidos
        </p>
      </div>

      <div className="space-y-4 pt-4">
        {faqs.map((f, i) => (
          <div key={i} className="p-5 rounded-xl border border-border bg-card space-y-2">
            <h3 className="font-bold text-sm text-foreground">{f.q}</h3>
            <p className="text-xs text-muted-foreground leading-relaxed">{f.a}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

export const Contact: React.FC = () => {
  React.useEffect(() => {
    document.title = 'Fale Conosco | SOS Brutos Limeira'
  }, [])

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 py-12 space-y-8">
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-extrabold text-foreground">Atendimento & Contato</h1>
        <p className="text-sm text-muted-foreground">
          Estamos à disposição para tirar dúvidas e fechar pedidos de atacado
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8 pt-4">
        <div className="p-6 rounded-2xl border border-border bg-card space-y-6">
          <h2 className="text-lg font-bold text-foreground">Canais Diretos</h2>

          <div className="space-y-4 text-xs text-muted-foreground">
            <div className="flex items-start gap-3">
              <Phone className="w-5 h-5 text-primary shrink-0" />
              <div>
                <strong className="block text-foreground text-sm font-semibold">
                  WhatsApp Comercial
                </strong>
                <span>(19) 99876-5432</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Mail className="w-5 h-5 text-primary shrink-0" />
              <div>
                <strong className="block text-foreground text-sm font-semibold">E-mail</strong>
                <span>contato@sosbrutoslimeira.com.br</span>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <MapPin className="w-5 h-5 text-primary shrink-0" />
              <div>
                <strong className="block text-foreground text-sm font-semibold">Endereço</strong>
                <span>Rua das Semijoias, 1000 - Centro, Limeira - SP</span>
              </div>
            </div>
          </div>

          <Button
            asChild
            className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2"
          >
            <a href="https://wa.me/5519998765432" target="_blank" rel="noopener noreferrer">
              <span>Iniciar Conversa no WhatsApp</span>
            </a>
          </Button>
        </div>

        <div className="p-6 rounded-2xl border border-border bg-card space-y-4">
          <h2 className="text-lg font-bold text-foreground">Horários de Atendimento</h2>
          <p className="text-xs text-muted-foreground leading-relaxed">
            Nosso polo em Limeira opera de{' '}
            <strong>segunda a sexta-feira, das 08h00 às 18h00</strong>. Atendimentos fora desse
            horário serão respondidos no primeiro horário comercial do dia útil seguinte.
          </p>
          <div className="p-4 rounded-xl bg-accent/40 border border-primary/20 text-xs text-foreground/90">
            <strong>Cotações para Grandes Volumes:</strong> Se você precisa de encomendas
            personalizadas com fundição exclusiva ou grandes remessas para banho, nossa equipe de
            engenharia de produto está pronta para auxiliar.
          </div>
        </div>
      </div>
    </div>
  )
}
