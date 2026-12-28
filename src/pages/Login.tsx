import React, { useState } from 'react'
import { useNavigate, useLocation, Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { applyMask, CPF_MASK, CNPJ_MASK, formatPhoneBR } from '@/lib/masks'
import {
  Sparkles,
  Lock,
  Mail,
  User,
  Building2,
  Phone,
  Eye,
  EyeOff,
  ArrowRight,
  Loader2,
} from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs'
import { toast } from 'sonner'

export default function Login() {
  const { login, register, user } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  // Se já estiver logado, redireciona
  React.useEffect(() => {
    document.title = 'Entrar ou Cadastrar | SOS Brutos Limeira'
    if (user) {
      navigate('/minha-conta')
    }
  }, [user, navigate])

  // Login
  const [loginEmail, setLoginEmail] = useState('')
  const [loginPassword, setLoginPassword] = useState('')
  const [showLoginPass, setShowLoginPass] = useState(false)
  const [isLoggingIn, setIsLoggingIn] = useState(false)

  // Registro PF/PJ
  const [regType, setRegType] = useState<'pf' | 'pj'>('pf')
  const [regName, setRegName] = useState('')
  const [regEmail, setRegEmail] = useState('')
  const [regDoc, setRegDoc] = useState('')
  const [regPhone, setRegPhone] = useState('')
  const [regPassword, setRegPassword] = useState('')
  const [showRegPass, setShowRegPass] = useState(false)
  const [isRegistering, setIsRegistering] = useState(false)

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!loginEmail.trim() || !loginPassword) {
      toast.error('Preencha seu e-mail e senha')
      return
    }
    setIsLoggingIn(true)
    const res = await login(loginEmail, loginPassword)
    setIsLoggingIn(false)

    if (res.success) {
      toast.success('Bem-vindo à SOS Brutos Limeira!')
      navigate('/minha-conta')
    } else {
      toast.error(res.error || 'E-mail ou senha incorretos.')
    }
  }

  const handleRegisterSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!regName.trim() || !regEmail.trim() || !regPassword) {
      toast.error('Preencha todos os campos obrigatórios')
      return
    }
    if (regPassword.length < 8) {
      toast.error('A senha deve conter no mínimo 8 caracteres')
      return
    }

    setIsRegistering(true)
    const res = await register({
      name: regName,
      email: regEmail,
      user_type: regType,
      cpf_cnpj: regDoc,
      phone: regPhone,
      password: regPassword,
    })
    setIsRegistering(false)

    if (res.success) {
      toast.success('Cadastro realizado com sucesso!')
      navigate('/minha-conta')
    } else {
      toast.error(res.error || 'Erro ao realizar cadastro.')
    }
  }

  return (
    <div className="max-w-md mx-auto px-4 py-12 sm:py-16 space-y-6">
      <div className="text-center space-y-2">
        <div className="inline-flex items-center gap-1.5 text-primary text-xs font-bold uppercase tracking-wider">
          <Sparkles className="w-4 h-4" />
          <span>Sua criatividade começa aqui</span>
        </div>
        <h1 className="text-2xl sm:text-3xl font-extrabold text-foreground tracking-tight">
          Acesse sua Conta
        </h1>
        <p className="text-xs text-muted-foreground">
          Acompanhe seus pedidos, repita compras e salve peças favoritas
        </p>
      </div>

      <div className="rounded-2xl border border-border/80 bg-card p-6 shadow-sm">
        <Tabs defaultValue="login" className="space-y-6">
          <TabsList className="grid grid-cols-2 w-full">
            <TabsTrigger value="login" className="text-xs font-bold">
              Já sou Cliente
            </TabsTrigger>
            <TabsTrigger value="register" className="text-xs font-bold">
              Criar Conta
            </TabsTrigger>
          </TabsList>

          {/* Aba Login */}
          <TabsContent value="login">
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div className="space-y-1.5">
                <Label htmlFor="login-email" className="text-xs font-semibold">
                  E-mail
                </Label>
                <div className="relative">
                  <Input
                    id="login-email"
                    type="email"
                    autoComplete="username"
                    placeholder="seuemail@exemplo.com"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    required
                    className="text-xs h-10 pl-9"
                  />
                  <Mail className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                </div>
              </div>

              <div className="space-y-1.5">
                <div className="flex justify-between items-center">
                  <Label htmlFor="login-password" className="text-xs font-semibold">
                    Senha
                  </Label>
                  <a
                    href="https://wa.me/5519998765432?text=Olá,%20esqueci%20minha%20senha%20de%20acesso%20na%20SOS%20Brutos."
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[11px] text-primary hover:underline"
                  >
                    Esqueceu a senha?
                  </a>
                </div>
                <div className="relative">
                  <Input
                    id="login-password"
                    type={showLoginPass ? 'text' : 'password'}
                    autoComplete="current-password"
                    placeholder="••••••••"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    required
                    className="text-xs h-10 pl-9 pr-9"
                  />
                  <Lock className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2" />
                  <button
                    type="button"
                    onClick={() => setShowLoginPass((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showLoginPass ? 'Ocultar senha' : 'Ver senha'}
                  >
                    {showLoginPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isLoggingIn}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground font-bold h-10 text-xs shadow-sm gap-2 mt-2"
              >
                {isLoggingIn ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Entrando...</span>
                  </>
                ) : (
                  <>
                    <span>Entrar na Minha Conta</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </Button>
            </form>
          </TabsContent>

          {/* Aba Cadastro */}
          <TabsContent value="register">
            <form onSubmit={handleRegisterSubmit} className="space-y-4">
              <div className="flex justify-center gap-4 py-1 border-b pb-3">
                <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="radio"
                    name="regType"
                    checked={regType === 'pf'}
                    onChange={() => setRegType('pf')}
                    className="text-primary focus:ring-primary"
                  />
                  <span>Pessoa Física (CPF)</span>
                </label>
                <label className="flex items-center gap-1.5 text-xs font-semibold cursor-pointer">
                  <input
                    type="radio"
                    name="regType"
                    checked={regType === 'pj'}
                    onChange={() => setRegType('pj')}
                    className="text-primary focus:ring-primary"
                  />
                  <span>Pessoa Jurídica (CNPJ)</span>
                </label>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-name" className="text-xs font-semibold">
                  {regType === 'pf' ? 'Nome Completo *' : 'Razão Social / Nome Fantasia *'}
                </Label>
                <Input
                  id="reg-name"
                  type="text"
                  required
                  placeholder={regType === 'pf' ? 'Ex: Maria Oliveira' : 'Ex: Ateliê Joias Ltda'}
                  value={regName}
                  onChange={(e) => setRegName(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-email" className="text-xs font-semibold">
                  E-mail *
                </Label>
                <Input
                  id="reg-email"
                  type="email"
                  required
                  placeholder="seuemail@exemplo.com"
                  value={regEmail}
                  onChange={(e) => setRegEmail(e.target.value)}
                  className="text-xs h-9"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="reg-doc" className="text-xs font-semibold">
                    {regType === 'pf' ? 'CPF' : 'CNPJ'}
                  </Label>
                  <Input
                    id="reg-doc"
                    type="text"
                    inputMode="numeric"
                    placeholder={regType === 'pf' ? '000.000.000-00' : '00.000.000/0000-00'}
                    value={regDoc}
                    onChange={(e) =>
                      setRegDoc(applyMask(e.target.value, regType === 'pf' ? CPF_MASK : CNPJ_MASK))
                    }
                    className="text-xs h-9"
                  />
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="reg-phone" className="text-xs font-semibold">
                    WhatsApp
                  </Label>
                  <Input
                    id="reg-phone"
                    type="tel"
                    placeholder="(19) 99999-9999"
                    value={regPhone}
                    onChange={(e) => setRegPhone(formatPhoneBR(e.target.value))}
                    className="text-xs h-9"
                  />
                </div>
              </div>

              <div className="space-y-1.5">
                <Label htmlFor="reg-password" className="text-xs font-semibold">
                  Criar Senha (mín. 8 dígitos) *
                </Label>
                <div className="relative">
                  <Input
                    id="reg-password"
                    type={showRegPass ? 'text' : 'password'}
                    autoComplete="new-password"
                    placeholder="••••••••"
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    required
                    className="text-xs h-9 pr-9"
                  />
                  <button
                    type="button"
                    onClick={() => setShowRegPass((s) => !s)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                    aria-label={showRegPass ? 'Ocultar senha' : 'Ver senha'}
                  >
                    {showRegPass ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <Button
                type="submit"
                disabled={isRegistering}
                className="w-full bg-secondary hover:bg-secondary/90 text-secondary-foreground font-bold h-10 text-xs shadow-sm gap-2 mt-2"
              >
                {isRegistering ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Cadastrando...</span>
                  </>
                ) : (
                  <span>Criar Cadastro e Acessar</span>
                )}
              </Button>
            </form>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  )
}
