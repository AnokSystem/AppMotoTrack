import { useState } from 'react';
import { Bike, Mail, Lock, User, Loader2, AlertTriangle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useAuthContext } from '@/contexts/AuthContext';

const Login = () => {
  const { login, register, error, isLoading, setError } = useAuthContext();
  const [isRegister, setIsRegister] = useState(false);
  const [nome, setNome] = useState('');
  const [email, setEmail] = useState('');
  const [senha, setSenha] = useState('');
  const [senhaConfirm, setSenhaConfirm] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !senha.trim()) {
      setError('Preencha todos os campos.');
      return;
    }

    if (isRegister) {
      if (!nome.trim()) {
        setError('Informe seu nome.');
        return;
      }
      if (senha !== senhaConfirm) {
        setError('As senhas não conferem.');
        return;
      }
      if (senha.length < 4) {
        setError('A senha deve ter pelo menos 4 caracteres.');
        return;
      }
      await register(nome.trim(), email.trim().toLowerCase(), senha);
    } else {
      await login(email.trim().toLowerCase(), senha);
    }
  };

  const toggleMode = () => {
    setIsRegister(!isRegister);
    setError(null);
    setNome('');
    setEmail('');
    setSenha('');
    setSenhaConfirm('');
  };

  return (
    <div className="min-h-screen bg-background flex flex-col items-center justify-center px-6">
      {/* Logo */}
      <div className="flex flex-col items-center mb-10">
        <div className="w-20 h-20 rounded-3xl gradient-primary flex items-center justify-center mb-4 shadow-lg shadow-primary/30">
          <Bike className="h-10 w-10 text-primary-foreground" />
        </div>
        <h1 className="text-3xl font-bold text-foreground">MotoTrack</h1>
        <p className="text-muted-foreground mt-1">Gerencie suas corridas</p>
      </div>

      

      {/* Form */}
      <form onSubmit={handleSubmit} className="w-full max-w-sm space-y-4">
        <div className="glass-card rounded-2xl p-6 space-y-4">
          <h2 className="text-xl font-semibold text-foreground text-center">
            {isRegister ? 'Criar Conta' : 'Entrar'}
          </h2>

          {isRegister && (
            <div className="space-y-2">
              <Label htmlFor="nome" className="text-muted-foreground text-sm">Nome</Label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="nome"
                  placeholder="Seu nome"
                  value={nome}
                  onChange={(e) => setNome(e.target.value)}
                  className="pl-10 h-12 bg-secondary border-border"
                />
              </div>
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="email" className="text-muted-foreground text-sm">Email</Label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="email"
                type="email"
                placeholder="seu@email.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="pl-10 h-12 bg-secondary border-border"
              />
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="senha" className="text-muted-foreground text-sm">Senha</Label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
              <Input
                id="senha"
                type="password"
                placeholder="••••••"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                className="pl-10 h-12 bg-secondary border-border"
              />
            </div>
          </div>

          {isRegister && (
            <div className="space-y-2">
              <Label htmlFor="senhaConfirm" className="text-muted-foreground text-sm">Confirmar Senha</Label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="senhaConfirm"
                  type="password"
                  placeholder="••••••"
                  value={senhaConfirm}
                  onChange={(e) => setSenhaConfirm(e.target.value)}
                  className="pl-10 h-12 bg-secondary border-border"
                />
              </div>
            </div>
          )}

          {/* Error */}
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-xl bg-destructive/10 border border-destructive/30">
              <AlertTriangle className="h-4 w-4 text-destructive shrink-0" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          <Button
            type="submit"
            disabled={isLoading}
            className="w-full h-12 gradient-primary text-primary-foreground font-semibold text-base"
          >
            {isLoading ? (
              <Loader2 className="h-5 w-5 animate-spin" />
            ) : isRegister ? (
              'Cadastrar'
            ) : (
              'Entrar'
            )}
          </Button>
        </div>

        <button
          type="button"
          onClick={toggleMode}
          className="w-full text-center text-sm text-muted-foreground hover:text-primary transition-colors"
        >
          {isRegister ? 'Já tem conta? Faça login' : 'Não tem conta? Cadastre-se'}
        </button>
      </form>
    </div>
  );
};

export default Login;
