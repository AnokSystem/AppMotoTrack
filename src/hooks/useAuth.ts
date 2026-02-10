import { useState, useEffect, useCallback } from 'react';
import pb from '@/lib/pocketbase';
import type { RecordModel } from 'pocketbase';

export interface UserData {
  id: string;
  email: string;
  nome: string;
  modelo_moto?: string;
  placa?: string;
  ano?: number;
  km_atual?: number;
  data_licenciamento?: string;
  foto?: string; // filename in PocketBase file field
}

function recordToUser(record: RecordModel): UserData {
  return {
    id: record.id,
    email: record.email || '',
    nome: record.nome || '',
    modelo_moto: record.modelo_moto || undefined,
    placa: record.placa || undefined,
    ano: record.ano != null ? Number(record.ano) : undefined,
    km_atual: record.km_atual != null ? Number(record.km_atual) : undefined,
    data_licenciamento: record.data_licenciamento || undefined,
    foto: record.foto || undefined,
  };
}

export function useAuth() {
  const [user, setUser] = useState<UserData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Restore session from PocketBase authStore
  useEffect(() => {
    if (pb.authStore.isValid && pb.authStore.record) {
      setUser(recordToUser(pb.authStore.record));
    }
    setIsLoading(false);

    // Listen for auth changes
    const unsub = pb.authStore.onChange((_token, record) => {
      if (record) {
        setUser(recordToUser(record));
      } else {
        setUser(null);
      }
    });

    return () => unsub();
  }, []);

  const login = useCallback(async (email: string, senha: string): Promise<boolean> => {
    setError(null);
    setIsLoading(true);
    try {
      const authData = await pb.collection('usuarios').authWithPassword(email, senha);
      setUser(recordToUser(authData.record));
      setIsLoading(false);
      return true;
    } catch (err: any) {
      const msg = err?.message || 'Email ou senha incorretos.';
      setError(msg);
      setIsLoading(false);
      return false;
    }
  }, []);

  const register = useCallback(async (nome: string, email: string, senha: string): Promise<boolean> => {
    setError(null);
    setIsLoading(true);
    try {
      console.log('🔍 Tentando criar usuário:', { email, nome });
      
      const newUser = await pb.collection('usuarios').create({
        email,
        password: senha,
        passwordConfirm: senha,
        nome,
        km_atual: 0,
      });
      
      console.log('✅ Usuário criado com sucesso:', newUser.id);
      
      // Auto-login after registration
      console.log('🔐 Tentando fazer login automático...');
      const authData = await pb.collection('usuarios').authWithPassword(email, senha);
      setUser(recordToUser(authData.record));
      setIsLoading(false);
      return true;
    } catch (err: any) {
      console.error('❌ Erro completo ao cadastrar:', err);
      console.error('📋 Erro data:', err?.data);
      console.error('📡 Erro response:', err?.response);
      console.error('🔍 Erro status:', err?.status);
      
      // Tentar extrair mensagem mais específica
      let msg = 'Erro ao cadastrar.';
      
      if (err?.data) {
        // Erro de validação de campo
        if (err.data.email) {
          msg = `Email: ${err.data.email.message}`;
        } else if (err.data.password) {
          msg = `Senha: ${err.data.password.message}`;
        } else if (err.data.nome) {
          msg = `Nome: ${err.data.nome.message}`;
        } else if (err.data.data) {
          // Alguns erros vêm dentro de err.data.data
          msg = JSON.stringify(err.data.data);
        } else {
          msg = JSON.stringify(err.data);
        }
      } else if (err?.message) {
        msg = err.message;
      }
      
      setError(msg);
      setIsLoading(false);
      return false;
    }
  }, []);

  const logout = useCallback(() => {
    pb.authStore.clear();
    setUser(null);
  }, []);

  const updateProfile = useCallback(async (data: Partial<UserData>) => {
    if (!user) return;
    try {
      const record = await pb.collection('usuarios').update(user.id, data);
      setUser(recordToUser(record));
    } catch (err) {
      console.error('Erro ao atualizar perfil:', err);
    }
  }, [user]);

  return {
    user,
    isLoading,
    error,
    isAuthenticated: !!user,
    login,
    register,
    logout,
    updateProfile,
    setError,
  };
}
