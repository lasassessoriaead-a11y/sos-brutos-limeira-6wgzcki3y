import React from 'react'
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import Layout from '@/components/Layout'
import Index from '@/pages/Index'
import Store from '@/pages/Store'
import ProductDetail from '@/pages/ProductDetail'
import Cart from '@/pages/Cart'
import Checkout from '@/pages/Checkout'
import Login from '@/pages/Login'
import Account from '@/pages/Account'
import AdminDashboard from '@/pages/admin/AdminDashboard'
import { About, HowToBuy, FAQ, Contact } from '@/pages/StaticPages'
import NotFound from '@/pages/NotFound'
import { AuthProvider } from '@/contexts/AuthContext'
import { CartProvider } from '@/contexts/CartContext'
import { Toaster } from '@/components/ui/sonner'

export default function App() {
  return (
    <AuthProvider>
      <CartProvider>
        <BrowserRouter>
          <Routes>
            <Route element={<Layout />}>
              <Route path="/" element={<Index />} />
              <Route path="/loja" element={<Store />} />
              <Route path="/produto/:id" element={<ProductDetail />} />
              <Route path="/carrinho" element={<Cart />} />
              <Route path="/checkout" element={<Checkout />} />
              <Route path="/login" element={<Login />} />
              <Route path="/minha-conta" element={<Account />} />

              {/* Institucionais */}
              <Route path="/sobre" element={<About />} />
              <Route path="/como-comprar" element={<HowToBuy />} />
              <Route path="/faq" element={<FAQ />} />
              <Route path="/contato" element={<Contact />} />
              <Route path="/trocas-e-devolucoes" element={<FAQ />} />
              <Route path="/privacidade" element={<About />} />
              <Route path="/termos" element={<HowToBuy />} />

              <Route path="*" element={<NotFound />} />
            </Route>

            {/* Admin (sem o Layout padrão com header do cliente) */}
            <Route path="/admin" element={<AdminDashboard />} />
          </Routes>
        </BrowserRouter>
        <Toaster richColors position="top-right" />
      </CartProvider>
    </AuthProvider>
  )
}
