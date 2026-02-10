// @refresh reset
import { useState, useEffect } from 'react';
import { ArrowLeft, Bike, Wrench, Bell, BellOff, Save, CalendarDays, FileText } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useManutencoes, type ManutencaoItem } from '@/hooks/useManutencoes';
import { useAuthContext } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';

const ConfigMoto = () => {
  const navigate = useNavigate();
  const { allManutencoes, kmAtual, updateManutencao, isLoading: manuLoading } = useManutencoes();
  const { user, updateProfile } = useAuthContext();

  const [modelo, setModelo] = useState(user?.modelo_moto || '');
  const [placa, setPlaca] = useState(user?.placa || '');
  const [ano, setAno] = useState(user?.ano?.toString() || '');
  const [dataLicenciamento, setDataLicenciamento] = useState(user?.data_licenciamento || '');
  const [kmLocal, setKmLocal] = useState(kmAtual.toString());

  useEffect(() => {
    setModelo(user?.modelo_moto || '');
    setPlaca(user?.placa || '');
    setAno(user?.ano?.toString() || '');
    setDataLicenciamento(user?.data_licenciamento || '');
  }, [user]);

  useEffect(() => {
    setKmLocal(kmAtual.toString());
  }, [kmAtual]);

  const handleSaveMoto = async () => {
    const km = parseInt(kmLocal, 10);
    const anoNum = parseInt(ano, 10);
    try {
      await updateProfile({
        modelo_moto: modelo,
        placa: placa,
        ano: anoNum > 0 ? anoNum : undefined,
        km_atual: km > 0 ? km : 0,
        data_licenciamento: dataLicenciamento || undefined,
      });
      toast({ title: '✅ Dados salvos com sucesso!', description: 'Informações da moto atualizadas no servidor.' });
    } catch {
      toast({ title: 'Erro ao salvar', description: 'Não foi possível salvar os dados.', variant: 'destructive' });
    }
  };

  return (
    <div className="min-h-screen bg-background safe-bottom">
      <header className="px-4 pt-6 pb-4">
        <div className="flex items-center gap-3">
          <button
            onClick={() => navigate('/perfil')}
            className="w-10 h-10 rounded-xl bg-secondary flex items-center justify-center"
          >
            <ArrowLeft className="h-5 w-5 text-foreground" />
          </button>
          <div>
            <h1 className="text-xl font-bold text-foreground">Minha Moto</h1>
            <p className="text-sm text-muted-foreground">Dados & Planos de Manutenção</p>
          </div>
        </div>
      </header>

      <main className="px-4 pb-4">
        <Tabs defaultValue="dados" className="w-full">
          <TabsList className="w-full grid grid-cols-2 bg-secondary/50 rounded-xl h-12 mb-4">
            <TabsTrigger
              value="dados"
              className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold"
            >
              <Bike className="h-4 w-4 mr-2" />
              Dados da Moto
            </TabsTrigger>
            <TabsTrigger
              value="planos"
              className="rounded-lg data-[state=active]:bg-primary data-[state=active]:text-primary-foreground font-semibold"
            >
              <Wrench className="h-4 w-4 mr-2" />
              Planos
            </TabsTrigger>
          </TabsList>

          <TabsContent value="dados" className="space-y-4 mt-0">
            <DadosMotoTab
              modelo={modelo}
              setModelo={setModelo}
              placa={placa}
              setPlaca={setPlaca}
              ano={ano}
              setAno={setAno}
              dataLicenciamento={dataLicenciamento}
              setDataLicenciamento={setDataLicenciamento}
              kmLocal={kmLocal}
              setKmLocal={setKmLocal}
              onSave={handleSaveMoto}
            />
          </TabsContent>

          <TabsContent value="planos" className="space-y-4 mt-0">
            <PlanosManutenacaoTab
              items={allManutencoes}
              isLoading={manuLoading}
              onUpdate={updateManutencao}
            />
          </TabsContent>
        </Tabs>
      </main>

      <BottomNav />
    </div>
  );
};

/* ======================== Dados da Moto Tab ======================== */

interface DadosMotoTabProps {
  modelo: string;
  setModelo: (v: string) => void;
  placa: string;
  setPlaca: (v: string) => void;
  ano: string;
  setAno: (v: string) => void;
  dataLicenciamento: string;
  setDataLicenciamento: (v: string) => void;
  kmLocal: string;
  setKmLocal: (v: string) => void;
  onSave: () => void;
}

function DadosMotoTab({
  modelo, setModelo, placa, setPlaca, ano, setAno,
  dataLicenciamento, setDataLicenciamento, kmLocal, setKmLocal, onSave,
}: DadosMotoTabProps) {
  const licenciamentoStatus = (() => {
    if (!dataLicenciamento) return null;
    const hoje = new Date();
    const vencimento = new Date(dataLicenciamento);
    const diffDias = Math.ceil((vencimento.getTime() - hoje.getTime()) / (1000 * 60 * 60 * 24));
    if (diffDias < 0) return 'vencido';
    if (diffDias <= 30) return 'proximo';
    return 'ok';
  })();

  return (
    <>
      <section className="glass-card rounded-2xl p-4 space-y-3">
        <div className="flex items-center gap-3 mb-1">
          <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
            <Bike className="h-5 w-5 text-primary-foreground" />
          </div>
          <h2 className="text-lg font-bold text-foreground">Informações</h2>
        </div>

        <div className="space-y-1">
          <Label className="text-muted-foreground text-xs">Modelo da Moto</Label>
          <Input
            placeholder="Ex: Honda CG 160 Titan"
            value={modelo}
            onChange={(e) => setModelo(e.target.value)}
            className="bg-secondary border-border text-foreground h-12"
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-muted-foreground text-xs">Placa (opcional)</Label>
            <Input
              placeholder="ABC-1D23"
              value={placa}
              onChange={(e) => setPlaca(e.target.value)}
              className="bg-secondary border-border text-foreground h-12"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-muted-foreground text-xs">Ano</Label>
            <Input
              type="number"
              inputMode="numeric"
              placeholder="2024"
              value={ano}
              onChange={(e) => setAno(e.target.value)}
              className="bg-secondary border-border text-foreground h-12"
            />
          </div>
        </div>

        <div className={cn(
          "rounded-xl p-3 space-y-1 border",
          licenciamentoStatus === 'vencido' ? "bg-destructive/10 border-destructive/30" :
          licenciamentoStatus === 'proximo' ? "bg-warning/10 border-warning/30" :
          "bg-secondary/50 border-border"
        )}>
          <Label className={cn(
            "text-xs font-semibold flex items-center gap-1.5",
            licenciamentoStatus === 'vencido' ? "text-destructive" :
            licenciamentoStatus === 'proximo' ? "text-warning" :
            "text-muted-foreground"
          )}>
            <CalendarDays className="h-3.5 w-3.5" />
            Vencimento do Licenciamento
            {licenciamentoStatus === 'vencido' && <span className="text-[10px] bg-destructive/20 px-1.5 py-0.5 rounded-full">VENCIDO</span>}
            {licenciamentoStatus === 'proximo' && <span className="text-[10px] bg-warning/20 px-1.5 py-0.5 rounded-full">PRÓXIMO</span>}
          </Label>
          <Input
            type="date"
            value={dataLicenciamento}
            onChange={(e) => setDataLicenciamento(e.target.value)}
            className="bg-secondary border-border text-foreground h-10"
          />
        </div>
      </section>

      <section className="glass-card rounded-2xl p-4 space-y-2">
        <div className="bg-primary/10 border border-primary/20 rounded-xl p-4 space-y-1">
          <Label className="text-primary text-xs font-semibold">🏍️ KM Total Atual (Odômetro)</Label>
          <Input
            type="number"
            inputMode="numeric"
            placeholder="Ex: 45230"
            value={kmLocal}
            onChange={(e) => setKmLocal(e.target.value)}
            className="bg-secondary border-primary/30 text-foreground text-2xl font-bold h-14 text-center"
          />
          <p className="text-xs text-muted-foreground text-center">
            Usado para calcular as barras de manutenção
          </p>
        </div>
      </section>

      <section className="glass-card rounded-2xl overflow-hidden">
        <button className="w-full flex items-center justify-between p-4 hover:bg-secondary/50 transition-colors">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-lg bg-accent/20 flex items-center justify-center">
              <FileText className="h-4 w-4 text-accent" />
            </div>
            <div className="text-left">
              <span className="text-foreground font-medium text-sm">Histórico de Documentos</span>
              <p className="text-xs text-muted-foreground">Notas fiscais e comprovantes</p>
            </div>
          </div>
          <span className="text-xs text-muted-foreground">Em breve</span>
        </button>
      </section>

      <Button
        onClick={onSave}
        className="w-full h-12 text-base font-semibold gradient-primary text-primary-foreground"
      >
        <Save className="h-5 w-5 mr-2" />
        Salvar Dados da Moto
      </Button>
    </>
  );
}

/* ======================== Planos de Manutenção Tab ======================== */

interface PlanosManutenacaoTabProps {
  items: ManutencaoItem[];
  isLoading: boolean;
  onUpdate: (id: string, updates: { intervalo_km?: number; alerta_km?: number; ativo?: boolean }) => Promise<void>;
}

function PlanosManutenacaoTab({ items, isLoading, onUpdate }: PlanosManutenacaoTabProps) {
  if (isLoading) {
    return (
      <div className="glass-card rounded-2xl p-8 text-center">
        <p className="text-muted-foreground animate-pulse">Carregando planos...</p>
      </div>
    );
  }

  return (
    <div className="glass-card rounded-2xl p-4">
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-xl bg-accent/20 flex items-center justify-center">
          <Wrench className="h-5 w-5 text-accent" />
        </div>
        <div>
          <h2 className="text-lg font-bold text-foreground">Planos de Manutenção</h2>
          <p className="text-xs text-muted-foreground">Defina intervalos e alertas antecipados</p>
        </div>
      </div>

      <div className="space-y-3">
        {items.map((item) => (
          <CicloItem key={item.id} item={item} onUpdate={onUpdate} />
        ))}
      </div>
    </div>
  );
}

/* ======================== Ciclo Item ======================== */

const emojiMap: Record<string, string> = {
  oleo: '🛢️',
  relacao: '⚙️',
  pneu: '🔘',
  pastilha: '🔧',
  corrente: '🔗',
  filtro_ar: '💨',
  vela: '⚡',
};

interface CicloItemProps {
  item: ManutencaoItem;
  onUpdate: (id: string, updates: { intervalo_km?: number; alerta_km?: number; ativo?: boolean }) => Promise<void>;
}

function CicloItem({ item, onUpdate }: CicloItemProps) {
  const [intervalo, setIntervalo] = useState(item.intervaloRecomendado.toString());
  const [aviso, setAviso] = useState(item.alertaKm.toString());

  useEffect(() => {
    setIntervalo(item.intervaloRecomendado.toString());
    setAviso(item.alertaKm.toString());
  }, [item.intervaloRecomendado, item.alertaKm]);

  const handleBlurIntervalo = () => {
    const val = parseInt(intervalo, 10);
    if (val > 0 && val !== item.intervaloRecomendado) {
      onUpdate(item.id, { intervalo_km: val });
      toast({ title: '✅ Intervalo atualizado', description: `${item.nome}: ${val.toLocaleString('pt-BR')} km` });
    }
  };

  const handleBlurAviso = () => {
    const val = parseInt(aviso, 10);
    if (val >= 0 && val !== item.alertaKm) {
      onUpdate(item.id, { alerta_km: val });
      toast({ title: '✅ Alerta atualizado', description: `${item.nome}: ${val.toLocaleString('pt-BR')} km antes` });
    }
  };

  const handleToggle = () => {
    onUpdate(item.id, { ativo: !item.ativo });
  };

  const emoji = emojiMap[item.tipo] || '🔧';

  return (
    <div className={cn(
      "rounded-xl p-4 transition-all border",
      item.ativo
        ? "bg-secondary/50 border-border"
        : "bg-secondary/20 border-border/50 opacity-60"
    )}>
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-3">
          <span className="text-xl">{emoji}</span>
          <span className="font-semibold text-foreground text-sm">{item.nome}</span>
        </div>
        <div className="flex items-center gap-2">
          {item.ativo ? (
            <Bell className="h-3.5 w-3.5 text-primary" />
          ) : (
            <BellOff className="h-3.5 w-3.5 text-muted-foreground" />
          )}
          <Switch
            checked={item.ativo}
            onCheckedChange={handleToggle}
          />
        </div>
      </div>

      {item.ativo && (
        <div className="grid grid-cols-2 gap-3">
          <div className="space-y-1">
            <Label className="text-muted-foreground text-[10px] uppercase tracking-wider">
              Trocar a cada (KM)
            </Label>
            <Input
              type="number"
              inputMode="numeric"
              value={intervalo}
              onChange={(e) => setIntervalo(e.target.value)}
              onBlur={handleBlurIntervalo}
              className="bg-background border-border text-foreground h-10 text-sm"
            />
          </div>
          <div className="space-y-1">
            <Label className="text-muted-foreground text-[10px] uppercase tracking-wider">
              Lembrar-me (KM antes)
            </Label>
            <Input
              type="number"
              inputMode="numeric"
              value={aviso}
              onChange={(e) => setAviso(e.target.value)}
              onBlur={handleBlurAviso}
              className="bg-background border-border text-foreground h-10 text-sm"
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default ConfigMoto;
