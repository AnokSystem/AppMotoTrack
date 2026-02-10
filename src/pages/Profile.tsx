import { useState, useEffect } from 'react';
import { User, Bike, Settings, ChevronRight, LogOut, TrendingUp, Calendar, Receipt } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { ProfilePhotoUpload } from '@/components/ProfilePhotoUpload';
import { useAuthContext } from '@/contexts/AuthContext';
import pb from '@/lib/pocketbase';

const Profile = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuthContext();

  const userName = user?.nome || 'Motorista';
  const motoLabel = user?.modelo_moto || 'Minha Moto';
  const motoPlaca = user?.placa || '';
  const kmAtual = user?.km_atual || 0;

  const [profileStats, setProfileStats] = useState({
    diasTrabalhados: 0,
    lucroTotal: 0,
  });

  useEffect(() => {
    if (!user) return;

    const fetchStats = async () => {
      try {
        const [turnosResult, gastosResult] = await Promise.all([
          pb.collection('turnos').getList(1, 1000, {
            filter: `user = "${user.id}" && status = "encerrado"`,
          }),
          pb.collection('gastos_ganhos').getList(1, 1000, {
            filter: `user = "${user.id}" && tipo = "gasto"`,
          }),
        ]);

        const diasUnicos = new Set(turnosResult.items.map(t => (t.data as string).split('T')[0]));
        const totalGanhos = turnosResult.items.reduce(
          (sum, t) => sum + (Number(t.ganho_total) || 0), 0
        );
        const totalGastos = gastosResult.items.reduce(
          (sum, g) => sum + (Number(g.valor) || 0), 0
        );

        setProfileStats({
          diasTrabalhados: diasUnicos.size,
          lucroTotal: totalGanhos - totalGastos,
        });
      } catch (error) {
        console.error('Erro ao carregar estatísticas:', error);
      }
    };

    fetchStats();
  }, [user]);

  const stats = [
    { label: 'KM Total', value: `${kmAtual.toLocaleString('pt-BR')} km`, icon: Bike },
    { label: 'Dias Trabalhados', value: `${profileStats.diasTrabalhados} dias`, icon: Calendar },
    { label: 'Lucro Total', value: `R$ ${profileStats.lucroTotal.toFixed(2).replace('.', ',')}`, icon: TrendingUp },
  ];

  const menuItems = [
    { label: 'Extrato Financeiro', desc: 'Histórico detalhado de ganhos e gastos', icon: Receipt, action: () => navigate('/financas') },
    { label: 'Minha Moto', desc: 'Dados, KM e planos de manutenção', icon: Bike, action: () => navigate('/config-moto') },
    { label: 'Configurações', desc: 'Aparência e preferências do app', icon: Settings, action: () => navigate('/configuracoes') },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="min-h-screen bg-background safe-bottom">
      <header className="px-4 pt-6 pb-4">
        <div className="flex items-center gap-4">
          <ProfilePhotoUpload />
          <div>
            <h1 className="text-xl font-bold text-foreground">{userName}</h1>
            <p className="text-sm text-muted-foreground">{motoLabel}</p>
            {motoPlaca && (
              <p className="text-xs text-primary mt-1">{motoPlaca}</p>
            )}
          </div>
        </div>
      </header>

      <section className="px-4 mb-6">
        <div className="glass-card rounded-2xl p-4 space-y-4">
          {stats.map((stat, index) => (
            <div
              key={stat.label}
              className={`flex items-center justify-between ${index !== stats.length - 1 ? 'pb-4 border-b border-border' : ''}`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/20 flex items-center justify-center">
                  <stat.icon className="h-5 w-5 text-primary" />
                </div>
                <span className="text-muted-foreground">{stat.label}</span>
              </div>
              <span className="font-semibold text-foreground">{stat.value}</span>
            </div>
          ))}
        </div>
      </section>

      <section className="px-4 mb-6">
        <div className="glass-card rounded-2xl overflow-hidden">
          {menuItems.map((item, index) => (
            <button
              key={item.label}
              onClick={item.action}
              className={`w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors ${index !== menuItems.length - 1 ? 'border-b border-border' : ''}`}
            >
              <div className="flex items-center gap-3">
                <item.icon className="h-5 w-5 text-muted-foreground" />
                <div className="text-left">
                  <span className="text-foreground block">{item.label}</span>
                  {item.desc && <span className="text-xs text-muted-foreground">{item.desc}</span>}
                </div>
              </div>
              <ChevronRight className="h-5 w-5 text-muted-foreground" />
            </button>
          ))}
        </div>
      </section>

      <section className="px-4">
        <Button
          variant="outline"
          className="w-full h-12 border-destructive text-destructive hover:bg-destructive/10"
          onClick={handleLogout}
        >
          <LogOut className="h-5 w-5 mr-2" />
          Sair da Conta
        </Button>
      </section>

      <BottomNav />
    </div>
  );
};

export default Profile;
