import React, { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { useCart } from '@/contexts/CartContext'
import { useAuth } from '@/contexts/AuthContext'
import { createOrder } from '@/services/storeService'
import { formatCurrency } from '@/lib/formatters'
import { applyMask, CPF_MASK, CNPJ_MASK, CEP_MASK, formatPhoneBR } from '@/lib/masks'
import {
  ShieldCheck,
  CheckCircle2,
  Truck,
  CreditCard,
  MessageCircle,
  Lock,
  ArrowLeft,
  Loader2,
  AlertCircle,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Textarea } from '@/components/ui/textarea'
import { Badge } from '@/components/ui/badge'
import { toast } from 'sonner'

export default function Checkout() {
  const {
    items,
    subtotal,
    discount,
    total,
    coupon,
    shippingType,
    shippingPrice,
    shippingAddress: cartAddress,
    clearCart,
  } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  // Dados do formulário de checkout
  const [name, setName] = useState(user?.name || '')
  const [email, setEmail] = useState(user?.email || '')
  const [phone, setPhone] = useState(user?.phone || '')
  const [docType, setDocType] = useState<'cpf' | 'cnpj'>(user?.user_type === 'pj' ? 'cnpj' : 'cpf')
  const [docNumber, setDocNumber] = useState(user?.cpf_cnpj || '')

  // Endereço de entrega
  const [cep, setCep] = useState(cartAddress?.cep || '')
  const [street, setStreet] = useState(cartAddress?.street || '')
  const [number, setNumber] = useState(cartAddress?.number || '')
  const [complement, setComplement] = useState(cartAddress?.complement || '')
  const [neighborhood, setNeighborhood] = useState(cartAddress?.neighborhood || '')
  const [city, setCity] = useState(cartAddress?.city || '')
  const [state, setState] = useState(cartAddress?.state || '')

  const [notes, setNotes] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [completedOrderCode, setCompletedOrderCode] = useState<string | null>(null)

  React.useEffect(() => {
    document.title = 'Finalizar Pedido | SOS Brutos Limeira'
  }, [])

  const handleCepLookup = async (cepVal: string) => {
    const clean = cepVal.replace(/\D/g, '')
    if (clean.length === 8) {
      try {
        const res = await fetch(`https://viacep.com.br/ws/${clean}/json/`)
        const data = await res.json()
        if (!data.erro) {
          setStreet(data.logradouro || '')
          setNeighborhood(data.bairro || '')
          setCity(data.localidade || '')
          setState(data.uf || '')
        }
      } catch (e) {
        console.error(e)
      }
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!name.trim()) {
      toast.error('Informe seu nome ou razão social')
      return
    }
    if (!email.trim()) {
      toast.error('Informe seu e-mail')
      return
    }
    if (!phone.trim()) {
      toast.error('Informe seu WhatsApp para combinarmos o pagamento')
      return
    }
    if (
      shippingType !== 'retirada' &&
      (!street.trim() || !number.trim() || !city.trim() || !state.trim())
    ) {
      toast.error('Informe o endereço completo de entrega')
      return
    }

    setIsSubmitting(true)
    try {
      const order = await createOrder({
        userId: user?.id,
        customerName: name,
        customerEmail: email,
        customerPhone: phone,
        customerDoc: docNumber,
        shippingType,
        shippingPrice,
        shippingAddress: {
          cep,
          street,
          number,
          complement,
          neighborhood,
          city,
          state,
        },
        items,
        subtotal,
        discount,
        couponCode: coupon?.code,
        total,
        notes,
      })

      setCompletedOrderCode(order.code)
      clearCart()
      toast.success('Pedido registrado com sucesso! Forma: Pagamento a Combinar')
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao finalizar pedido'
      toast.error(msg)
    } finally {
      setIsSubmitting(false)
    }
  }

  // Se pedido finalizado com sucesso
  if (completedOrderCode) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-16 text-center space-y-6">
        <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 dark:bg-emerald-950 dark:text-emerald-400 mx-auto flex items-center justify-center">
          <CheckCircle2 className="w-10 h-10" />
        </div>

        <div className="space-y-2">
          <Badge className="bg-primary text-primary-foreground font-mono text-xs px-3 py-1">
            PEDIDO: {completedOrderCode}
          </Badge>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">
            Pedido Registrado com Sucesso!
          </h1>
          <p className="text-sm text-muted-foreground max-w-md mx-auto">
            O seu pedido foi marcado como <strong>"Pagamento a Combinar"</strong>. Nossa equipe
            entrará em contato via WhatsApp no número <strong>{phone}</strong> para envio da chave
            Pix ou dados bancários e combinar o despacho.
          </p>
        </div>

        <div className="p-4 rounded-xl border border-border bg-card text-left text-xs space-y-2 max-w-md mx-auto">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Total do Pedido:</span>
            <span className="font-bold text-foreground text-sm">{formatCurrency(total)}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Forma de Envio:</span>
            <span className="font-semibold text-foreground uppercase">{shippingType}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">Status do Pagamento:</span>
            <span className="font-semibold text-amber-600 dark:text-amber-400">
              Aguardando Combinação
            </span>
          </div>
        </div>

        <div className="pt-4 flex flex-col sm:flex-row gap-3 justify-center">
          <Button
            asChild
            size="lg"
            className="bg-emerald-600 hover:bg-emerald-700 text-white font-bold gap-2"
          >
            <a
              href={`https://wa.me/5519998765432?text=Olá!%20Acabei%20de%20fazer%20o%20pedido%20${completedOrderCode}%20na%20SOS%20Brutos%20e%20gostaria%20de%20combinar%20o%20pagamento.`}
              target="_blank"
              rel="noopener noreferrer"
            >
              <MessageCircle className="w-5 h-5" />
              <span>Chamar no WhatsApp Agora</span>
            </a>
          </Button>

          {user && (
            <Button asChild variant="outline" size="lg">
              <Link to="/minha-conta?aba=pedidos">Acompanhar Meus Pedidos</Link>
            </Button>
          )}
        </div>
      </div>
    )
  }

  if (items.length === 0) {
    navigate('/carrinho')
    return null
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 py-8 space-y-8">
      <div className="flex items-center gap-2">
        <Button variant="ghost" size="sm" asChild className="text-xs">
          <Link to="/carrinho">
            <ArrowLeft className="w-4 h-4 mr-1" />
            Voltar ao Carrinho
          </Link>
        </Button>
      </div>

      <div className="border-b pb-4">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground">Finalizar Pedido</h1>
        <p className="text-xs text-muted-foreground mt-0.5">
          Preencha seus dados para faturamento e despacho de Limeira - SP.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="grid grid-cols-1 lg:grid-cols-3 gap-8 items-start">
        {/* Formulário de Dados e Endereço */}
        <div className="lg:col-span-2 space-y-6">
          {/* Dados do Cliente */}
          <div className="rounded-xl border border-border/80 bg-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-foreground flex items-center gap-2">
              <span>1. Dados Pessoais ou da Empresa (PF/PJ)</span>
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5 sm:col-span-2">
                <Label htmlFor="checkout-name">Nome Completo ou Razão Social *</Label>
                <Input
                  id="checkout-name"
                  type="text"
                  required
                  placeholder="Ex: Joias Finas Ateliê Ltda ou Maria Silva"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-email">E-mail de Contato *</Label>
                <Input
                  id="checkout-email"
                  type="email"
                  required
                  placeholder="seuemail@exemplo.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="checkout-phone">WhatsApp para Contato *</Label>
                <Input
                  id="checkout-phone"
                  type="tel"
                  required
                  placeholder="(19) 99999-9999"
                  value={phone}
                  onChange={(e) => setPhone(formatPhoneBR(e.target.value))}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <div className="flex items-center justify-between">
                  <Label htmlFor="checkout-doc">Documento ({docType.toUpperCase()})</Label>
                  <div className="flex gap-2 text-[10px]">
                    <button
                      type="button"
                      onClick={() => setDocType('cpf')}
                      className={`font-semibold ${docType === 'cpf' ? 'text-primary underline' : 'text-muted-foreground'}`}
                    >
                      CPF
                    </button>
                    <span>|</span>
                    <button
                      type="button"
                      onClick={() => setDocType('cnpj')}
                      className={`font-semibold ${docType === 'cnpj' ? 'text-primary underline' : 'text-muted-foreground'}`}
                    >
                      CNPJ
                    </button>
                  </div>
                </div>
                <Input
                  id="checkout-doc"
                  type="text"
                  placeholder={docType === 'cpf' ? '000.000.000-00' : '00.000.000/0000-00'}
                  value={docNumber}
                  onChange={(e) =>
                    setDocNumber(
                      applyMask(e.target.value, docType === 'cpf' ? CPF_MASK : CNPJ_MASK),
                    )
                  }
                  className="text-xs h-9"
                />
              </div>
            </div>
          </div>

          {/* Endereço de Entrega */}
          <div className="rounded-xl border border-border/80 bg-card p-5 sm:p-6 space-y-4">
            <h2 className="text-base font-bold text-foreground flex items-center justify-between">
              <span>2. Endereço de Despacho</span>
              {shippingType === 'retirada' && (
                <Badge variant="outline" className="text-emerald-600 border-emerald-400 text-xs">
                  Retirada no Polo
                </Badge>
              )}
            </h2>

            {shippingType === 'retirada' ? (
              <div className="p-4 rounded-lg bg-accent/40 border border-primary/20 text-xs space-y-1">
                <strong className="text-foreground block font-semibold">
                  Local de Retirada Presencial:
                </strong>
                <p className="text-muted-foreground">
                  Rua das Semijoias, 1000 - Centro, Limeira - SP
                </p>
                <p className="text-muted-foreground">
                  Horário: Segunda a Sexta, das 08h30 às 17h30.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="space-y-1.5">
                  <Label htmlFor="checkout-cep">CEP *</Label>
                  <Input
                    id="checkout-cep"
                    type="text"
                    inputMode="numeric"
                    required
                    placeholder="00000-000"
                    value={cep}
                    onChange={(e) => {
                      const masked = applyMask(e.target.value, CEP_MASK)
                      setCep(masked)
                      handleCepLookup(masked)
                    }}
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="checkout-street">Logradouro / Rua *</Label>
                  <Input
                    id="checkout-street"
                    type="text"
                    required
                    placeholder="Rua, Avenida..."
                    value={street}
                    onChange={(e) => setStreet(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-number">Número *</Label>
                  <Input
                    id="checkout-number"
                    type="text"
                    required
                    placeholder="123"
                    value={number}
                    onChange={(e) => setNumber(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1.5 sm:col-span-2">
                  <Label htmlFor="checkout-complement">Complemento (opcional)</Label>
                  <Input
                    id="checkout-complement"
                    type="text"
                    placeholder="Sala, Apto, Galpão..."
                    value={complement}
                    onChange={(e) => setComplement(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-neighborhood">Bairro *</Label>
                  <Input
                    id="checkout-neighborhood"
                    type="text"
                    required
                    value={neighborhood}
                    onChange={(e) => setNeighborhood(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-city">Cidade *</Label>
                  <Input
                    id="checkout-city"
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="checkout-state">Estado (UF) *</Label>
                  <Input
                    id="checkout-state"
                    type="text"
                    required
                    maxLength={2}
                    placeholder="SP"
                    value={state}
                    onChange={(e) => setState(e.target.value.toUpperCase())}
                    className="text-xs h-9 uppercase"
                  />
                </div>
              </div>
            )}
          </div>

          {/* Observações do Pedido */}
          <div className="rounded-xl border border-border/80 bg-card p-5 sm:p-6 space-y-2">
            <Label htmlFor="checkout-notes" className="text-xs font-bold text-foreground">
              Observações Adicionais (opcional)
            </Label>
            <Textarea
              id="checkout-notes"
              placeholder="Instruções de embalagem, horário de recebimento ou detalhes do pedido..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="text-xs min-h-[80px]"
            />
          </div>

          {/* Alerta de Pagamento Configurado / A Combinar */}
          <div className="rounded-xl border border-amber-300 bg-amber-50 dark:bg-amber-950/40 dark:border-amber-900/60 p-4 text-xs text-amber-900 dark:text-amber-200 flex items-start gap-3">
            <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400 shrink-0 mt-0.5" />
            <div>
              <strong className="block font-semibold">
                Forma de Pagamento: Pagamento a Combinar
              </strong>
              <span>
                Conforme as regras do atacado da SOS Brutos, nenhum valor é debitado no site neste
                momento. Nosso setor comercial entrará em contato para passar a chave Pix ou dados
                de faturamento diretamente com você.
              </span>
            </div>
          </div>
        </div>

        {/* Resumo Lateral */}
        <div className="space-y-5">
          <div className="rounded-xl border border-border/80 bg-card p-5 space-y-4">
            <h2 className="text-base font-bold text-foreground">Resumo da Compra</h2>

            <div className="divide-y divide-border/60 text-xs space-y-2">
              <div className="max-h-52 overflow-y-auto space-y-2 pt-1 pr-1">
                {items.map((i) => (
                  <div
                    key={`${i.id}_${i.is_kit}`}
                    className="flex justify-between items-start gap-2"
                  >
                    <div className="truncate max-w-[170px]">
                      <span className="font-semibold block truncate text-foreground">{i.name}</span>
                      <span className="text-[10px] text-muted-foreground">
                        {i.quantity}x {formatCurrency(i.unit_price)}
                      </span>
                    </div>
                    <span className="font-bold text-foreground shrink-0">
                      {formatCurrency(i.total_price)}
                    </span>
                  </div>
                ))}
              </div>

              <div className="pt-2 space-y-1.5 text-muted-foreground">
                <div className="flex justify-between">
                  <span>Subtotal:</span>
                  <span className="font-semibold text-foreground">{formatCurrency(subtotal)}</span>
                </div>
                {discount > 0 && (
                  <div className="flex justify-between text-emerald-600">
                    <span>Desconto ({coupon?.code}):</span>
                    <span className="font-bold">- {formatCurrency(discount)}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Frete ({shippingType.toUpperCase()}):</span>
                  <span className="font-semibold text-foreground">
                    {shippingPrice === 0 ? 'Grátis' : formatCurrency(shippingPrice)}
                  </span>
                </div>
              </div>

              <div className="pt-3 flex justify-between text-base font-extrabold text-foreground">
                <span>Total:</span>
                <span className="text-xl text-primary">{formatCurrency(total)}</span>
              </div>
            </div>

            <Button
              type="submit"
              size="lg"
              disabled={isSubmitting}
              className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold shadow-md h-12 text-sm"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  <span>Registrando Pedido...</span>
                </>
              ) : (
                <span>Confirmar Pedido (A Combinar)</span>
              )}
            </Button>

            <div className="text-[11px] text-muted-foreground flex items-center justify-center gap-1.5 pt-1">
              <Lock className="w-3.5 h-3.5 text-primary" />
              <span>Ambiente seguro • Limeira Semijoias</span>
            </div>
          </div>
        </div>
      </form>
    </div>
  )
}
