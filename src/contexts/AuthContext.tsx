import React, { createContext, useContext, useState, useEffect } from 'react'
import pb from '@/lib/pocketbase/client'
import { UserProfile, UserAddress } from '@/types/store'

interface AuthContextType {
  user: UserProfile | null
  loading: boolean
  isAdmin: boolean
  login: (email: string, pass: string) => Promise<{ success: boolean; error?: string }>
  register: (data: {
    email: string
    password: string
    name: string
    user_type: 'pf' | 'pj'
    cpf_cnpj: string
    phone: string
  }) => Promise<{ success: boolean; error?: string }>
  logout: () => void
  updateProfile: (data: Partial<UserProfile>) => Promise<boolean>
  toggleFavorite: (productId: string) => Promise<void>
  isFavorite: (productId: string) => boolean
  saveAddress: (address: Omit<UserAddress, 'id'>) => Promise<void>
  removeAddress: (addressId: string) => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

function parseJson<T>(value: unknown, fallback: T): T {
  if (!value) return fallback
  if (typeof value === 'string') {
    try {
      return JSON.parse(value)
    } catch {
      return fallback
    }
  }
  return value as T
}

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<UserProfile | null>(null)
  const [loading, setLoading] = useState(true)

  const syncUser = () => {
    if (pb.authStore.isValid && pb.authStore.record) {
      const r = pb.authStore.record
      setUser({
        id: r.id,
        email: r.email,
        name: r.name || r.email.split('@')[0],
        avatar: r.avatar ? pb.files.getUrl(r, r.avatar) : undefined,
        user_type: r.user_type || 'pf',
        cpf_cnpj: r.cpf_cnpj || '',
        phone: r.phone || '',
        role: r.role || 'customer',
        addresses: parseJson(r.addresses, []),
        favorites: parseJson(r.favorites, []),
      })
    } else {
      setUser(null)
    }
    setLoading(false)
  }

  useEffect(() => {
    syncUser()
    const unsub = pb.authStore.onChange(() => {
      syncUser()
    })
    return () => {
      unsub()
    }
  }, [])

  const login = async (email: string, pass: string) => {
    try {
      await pb.collection('users').authWithPassword(email.trim(), pass)
      syncUser()
      return { success: true }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Falha ao autenticar'
      return { success: false, error: msg }
    }
  }

  const register = async (data: {
    email: string
    password: string
    name: string
    user_type: 'pf' | 'pj'
    cpf_cnpj: string
    phone: string
  }) => {
    try {
      await pb.collection('users').create({
        email: data.email.trim(),
        password: data.password,
        passwordConfirm: data.password,
        name: data.name,
        user_type: data.user_type,
        cpf_cnpj: data.cpf_cnpj,
        phone: data.phone,
        role: 'customer',
        addresses: JSON.stringify([]),
        favorites: JSON.stringify([]),
      })
      // Fazer login automático
      await pb.collection('users').authWithPassword(data.email.trim(), data.password)
      syncUser()
      return { success: true }
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Erro ao cadastrar'
      return { success: false, error: msg }
    }
  }

  const logout = () => {
    pb.authStore.clear()
    setUser(null)
  }

  const updateProfile = async (data: Partial<UserProfile>): Promise<boolean> => {
    if (!user) return false
    try {
      const updatePayload: Record<string, unknown> = {}
      if (data.name !== undefined) updatePayload.name = data.name
      if (data.phone !== undefined) updatePayload.phone = data.phone
      if (data.cpf_cnpj !== undefined) updatePayload.cpf_cnpj = data.cpf_cnpj
      if (data.user_type !== undefined) updatePayload.user_type = data.user_type
      if (data.addresses !== undefined) updatePayload.addresses = JSON.stringify(data.addresses)
      if (data.favorites !== undefined) updatePayload.favorites = JSON.stringify(data.favorites)

      const updated = await pb.collection('users').update(user.id, updatePayload)
      setUser((prev) =>
        prev
          ? {
              ...prev,
              name: updated.name,
              phone: updated.phone,
              cpf_cnpj: updated.cpf_cnpj,
              user_type: updated.user_type,
              addresses: parseJson(updated.addresses, []),
              favorites: parseJson(updated.favorites, []),
            }
          : null,
      )
      return true
    } catch (err) {
      console.error('Erro ao atualizar perfil:', err)
      return false
    }
  }

  const toggleFavorite = async (productId: string) => {
    if (!user) return
    const currentFavs = user.favorites || []
    const isFav = currentFavs.includes(productId)
    const newFavs = isFav
      ? currentFavs.filter((id) => id !== productId)
      : [...currentFavs, productId]
    await updateProfile({ favorites: newFavs })
  }

  const isFavorite = (productId: string): boolean => {
    return Boolean(user?.favorites?.includes(productId))
  }

  const saveAddress = async (addr: Omit<UserAddress, 'id'>) => {
    if (!user) return
    const newAddress: UserAddress = {
      ...addr,
      id: `addr_${Date.now()}`,
    }
    const addresses = [...(user.addresses || []), newAddress]
    await updateProfile({ addresses })
  }

  const removeAddress = async (addressId: string) => {
    if (!user) return
    const addresses = (user.addresses || []).filter((a) => a.id !== addressId)
    await updateProfile({ addresses })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        isAdmin: user?.role === 'admin',
        login,
        register,
        logout,
        updateProfile,
        toggleFavorite,
        isFavorite,
        saveAddress,
        removeAddress,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth deve ser usado dentro de AuthProvider')
  return ctx
}
