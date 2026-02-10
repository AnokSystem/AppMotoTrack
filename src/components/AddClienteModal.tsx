import { useState, useEffect } from 'react';
import { Users, MapPin, Clock, Phone, Plus, Trash2, ArrowRight } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import type { Cliente, Trecho } from '@/types';
import { DIAS_SEMANA_LABELS } from '@/hooks/useClientes';

interface AddClienteModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: Omit<Cliente, 'id'>) => void;
  clienteParaEditar?: Cliente | null;
}

const emptyTrecho = (): Trecho => ({
  id: Date.now().toString() + Math.random().toString(36).slice(2, 6),
  horario: '',
  origem: '',
  destino: '',
  trajeto: '',
});

export function AddClienteModal({ open, onOpenChange, onSubmit, clienteParaEditar }: AddClienteModalProps) {
  const [nome, setNome] = useState(clienteParaEditar?.nome || '');
  const [celular, setCelular] = useState(clienteParaEditar?.celular || '');
  const [valorCorrida, setValorCorrida] = useState(clienteParaEditar?.valor_corrida?.toString() || '');
  const [tipo, setTipo] = useState<'avulso' | 'mensalista'>(clienteParaEditar?.tipo || 'avulso');
  const [enderecoOrigem, setEnderecoOrigem] = useState(clienteParaEditar?.endereco_origem || '');
  const [enderecoDestino, setEnderecoDestino] = useState(clienteParaEditar?.endereco_destino || '');
  const [diasSemana, setDiasSemana] = useState<string[]>(clienteParaEditar?.dias_semana || []);
  const [valorMensal, setValorMensal] = useState(clienteParaEditar?.valor_mensal?.toString() || '');
  const [diaVencimento, setDiaVencimento] = useState(clienteParaEditar?.dia_vencimento?.toString() || '');
  const [trechos, setTrechos] = useState<Trecho[]>(clienteParaEditar?.trechos || []);

  // Update form when editing client changes
  useEffect(() => {
    if (clienteParaEditar) {
      setNome(clienteParaEditar.nome);
      setCelular(clienteParaEditar.celular);
      setValorCorrida(clienteParaEditar.valor_corrida?.toString() || '');
      setTipo(clienteParaEditar.tipo);
      setEnderecoOrigem(clienteParaEditar.endereco_origem || '');
      setEnderecoDestino(clienteParaEditar.endereco_destino || '');
      setDiasSemana(clienteParaEditar.dias_semana || []);
      setValorMensal(clienteParaEditar.valor_mensal?.toString() || '');
      setDiaVencimento(clienteParaEditar.dia_vencimento?.toString() || '');
      setTrechos(clienteParaEditar.trechos || []);
    } else {
      resetForm();
    }
  }, [clienteParaEditar, open]);

  const resetForm = () => {
    setNome('');
    setCelular('');
    setValorCorrida('');
    setTipo('avulso');
    setEnderecoOrigem('');
    setEnderecoDestino('');
    setDiasSemana([]);
    setValorMensal('');
    setDiaVencimento('');
    setTrechos([]);
  };

  const handleOpenChange = (value: boolean) => {
    if (!value) resetForm();
    onOpenChange(value);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedNome = nome.trim();
    const trimmedCelular = celular.trim().replace(/\D/g, '');
    if (!trimmedNome || !trimmedCelular) return;

    onSubmit({
      nome: trimmedNome,
      celular: trimmedCelular,
      valor_corrida: parseFloat(valorCorrida) || 0,
      ativo: true,
      tipo,
      endereco_origem: enderecoOrigem.trim(),
      endereco_destino: enderecoDestino.trim(),
      ...(tipo === 'mensalista' && {
        dias_semana: diasSemana,
        valor_mensal: parseFloat(valorMensal) || 0,
        dia_vencimento: parseInt(diaVencimento) || undefined,
        trechos: trechos.filter(t => t.horario && t.trajeto),
      }),
    });
    resetForm();
    onOpenChange(false);
  };

  const toggleDia = (dia: string) => {
    setDiasSemana(prev =>
      prev.includes(dia) ? prev.filter(d => d !== dia) : [...prev, dia]
    );
  };

  const addTrecho = () => {
    setTrechos(prev => [...prev, emptyTrecho()]);
  };

  const removeTrecho = (id: string) => {
    setTrechos(prev => prev.filter(t => t.id !== id));
  };

  const updateTrecho = (id: string, field: keyof Trecho, value: string) => {
    setTrechos(prev => prev.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="glass-card border-border max-w-sm mx-4 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <Users className="h-5 w-5 text-primary" />
            {clienteParaEditar ? 'Editar Cliente' : 'Novo Cliente'}
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Tipo */}
          <div className="flex gap-2">
            <Button
              type="button"
              variant={tipo === 'avulso' ? 'default' : 'outline'}
              className={tipo === 'avulso' ? 'flex-1 gradient-primary' : 'flex-1 border-border'}
              onClick={() => setTipo('avulso')}
            >
              Avulso
            </Button>
            <Button
              type="button"
              variant={tipo === 'mensalista' ? 'default' : 'outline'}
              className={tipo === 'mensalista' ? 'flex-1 gradient-primary' : 'flex-1 border-border'}
              onClick={() => setTipo('mensalista')}
            >
              Mensalista
            </Button>
          </div>

          {/* Nome */}
          <div className="space-y-2">
            <Label htmlFor="cliente-nome" className="text-foreground">Nome</Label>
            <Input
              id="cliente-nome"
              type="text"
              placeholder="Nome do cliente"
              value={nome}
              onChange={(e) => setNome(e.target.value)}
              className="bg-secondary border-border text-foreground h-12"
              maxLength={100}
              required
            />
          </div>

          {/* WhatsApp */}
          <div className="space-y-2">
            <Label htmlFor="cliente-cel" className="text-foreground flex items-center gap-1">
              <Phone className="h-3.5 w-3.5" /> WhatsApp
            </Label>
            <Input
              id="cliente-cel"
              type="tel"
              inputMode="tel"
              placeholder="11999998888"
              value={celular}
              onChange={(e) => setCelular(e.target.value)}
              className="bg-secondary border-border text-foreground h-12"
              maxLength={15}
              required
            />
          </div>

          {/* Endereços (Disponível para todos) */}
          <div className="space-y-2">
            <Label className="text-foreground flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> Endereço de Origem / Principal
            </Label>
            <Input
              type="text"
              placeholder="Rua, número - Bairro"
              value={enderecoOrigem}
              onChange={(e) => setEnderecoOrigem(e.target.value)}
              className="bg-secondary border-border text-foreground h-12"
              maxLength={200}
            />
          </div>

          <div className="space-y-2">
            <Label className="text-foreground flex items-center gap-1">
              <MapPin className="h-3.5 w-3.5" /> Endereço de Destino (Opcional)
            </Label>
            <Input
              type="text"
              placeholder="Rua, número - Bairro"
              value={enderecoDestino}
              onChange={(e) => setEnderecoDestino(e.target.value)}
              className="bg-secondary border-border text-foreground h-12"
              maxLength={200}
            />
          </div>

          {tipo === 'avulso' && (
            <div className="space-y-2">
              <Label htmlFor="cliente-valor" className="text-foreground">Valor da Corrida (R$)</Label>
              <Input
                id="cliente-valor"
                type="number"
                inputMode="decimal"
                step="0.01"
                placeholder="15,00"
                value={valorCorrida}
                onChange={(e) => setValorCorrida(e.target.value)}
                className="bg-secondary border-border text-foreground h-12"
              />
            </div>
          )}

          {/* Campos Mensalista */}
          {tipo === 'mensalista' && (
            <>
              {/* Dias da Semana */}
              <div className="space-y-2">
                <Label className="text-foreground">Dias da Semana</Label>
                <div className="flex flex-wrap gap-2">
                  {DIAS_SEMANA_LABELS.map((dia) => (
                    <label
                      key={dia}
                      className={`flex items-center gap-1.5 px-3 py-2 rounded-lg border cursor-pointer transition-all text-sm ${diasSemana.includes(dia)
                        ? 'bg-primary/20 border-primary text-primary'
                        : 'bg-secondary border-border text-muted-foreground'
                        }`}
                    >
                      <Checkbox
                        checked={diasSemana.includes(dia)}
                        onCheckedChange={() => toggleDia(dia)}
                        className="h-3.5 w-3.5"
                      />
                      {dia}
                    </label>
                  ))}
                </div>
              </div>

              {/* Trechos/Horários */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <Label className="text-foreground flex items-center gap-1">
                    <Clock className="h-3.5 w-3.5" /> Trechos / Horários
                  </Label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="h-7 text-xs border-primary text-primary hover:bg-primary/10"
                    onClick={addTrecho}
                  >
                    <Plus className="h-3 w-3 mr-1" />
                    Trecho
                  </Button>
                </div>

                {trechos.length === 0 && (
                  <p className="text-xs text-muted-foreground py-2">
                    Nenhum trecho adicionado. Clique em "+ Trecho" para adicionar horários.
                  </p>
                )}

                <div className="space-y-3">
                  {trechos.map((trecho, idx) => (
                    <div key={trecho.id} className="bg-secondary/50 rounded-xl p-3 space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-primary">Trecho {idx + 1}</span>
                        <Button
                          type="button"
                          variant="ghost"
                          size="sm"
                          className="h-6 w-6 p-0 text-destructive hover:bg-destructive/10"
                          onClick={() => removeTrecho(trecho.id)}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </Button>
                      </div>

                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Label className="text-xs text-muted-foreground">Horário</Label>
                          <Input
                            type="time"
                            value={trecho.horario}
                            onChange={(e) => updateTrecho(trecho.id, 'horario', e.target.value)}
                            className="bg-secondary border-border text-foreground h-10 text-sm"
                            required
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-muted-foreground">Trajeto</Label>
                          <Input
                            type="text"
                            placeholder="Casa → Trab"
                            value={trecho.trajeto}
                            onChange={(e) => updateTrecho(trecho.id, 'trajeto', e.target.value)}
                            className="bg-secondary border-border text-foreground h-10 text-sm"
                            maxLength={50}
                            required
                          />
                        </div>
                      </div>

                      <div>
                        <Label className="text-xs text-muted-foreground">Origem</Label>
                        <Input
                          type="text"
                          placeholder="Endereço de origem"
                          value={trecho.origem}
                          onChange={(e) => updateTrecho(trecho.id, 'origem', e.target.value)}
                          className="bg-secondary border-border text-foreground h-10 text-sm"
                          maxLength={200}
                        />
                      </div>

                      <div>
                        <Label className="text-xs text-muted-foreground">Destino</Label>
                        <Input
                          type="text"
                          placeholder="Endereço de destino"
                          value={trecho.destino}
                          onChange={(e) => updateTrecho(trecho.id, 'destino', e.target.value)}
                          className="bg-secondary border-border text-foreground h-10 text-sm"
                          maxLength={200}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Financeiro */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label className="text-foreground">Valor Mensal (R$)</Label>
                  <Input
                    type="number"
                    inputMode="decimal"
                    step="0.01"
                    placeholder="450,00"
                    value={valorMensal}
                    onChange={(e) => setValorMensal(e.target.value)}
                    className="bg-secondary border-border text-foreground h-12"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label className="text-foreground">Dia Vencimento</Label>
                  <Input
                    type="number"
                    inputMode="numeric"
                    min="1"
                    max="31"
                    placeholder="10"
                    value={diaVencimento}
                    onChange={(e) => setDiaVencimento(e.target.value)}
                    className="bg-secondary border-border text-foreground h-12"
                  />
                </div>
              </div>
            </>
          )}

          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold gradient-primary hover:opacity-90"
          >
            {clienteParaEditar ? 'Salvar Alterações' : 'Cadastrar Cliente'}
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
