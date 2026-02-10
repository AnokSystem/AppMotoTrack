import { useState, useRef } from 'react';
import { ClipboardCheck, Camera, X, CheckSquare, Square } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { ScrollArea } from '@/components/ui/scroll-area';
import { cn } from '@/lib/utils';

interface ManutencaoItem {
  id: string;
  nome: string;
  tipo: string;
  icone: string;
}

interface AddRevisaoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  kmAtual: number;
  manutencoes?: ManutencaoItem[];
  onSubmit: (data: {
    titulo: string;
    kmAtual: number;
    valorTotal: number;
    servicos: string;
    fotoUrl: string | null;
    fotoFile?: File;
    manutencoesSelecionadas: string[];
  }) => void;
}

export function AddRevisaoModal({ open, onOpenChange, kmAtual, manutencoes = [], onSubmit }: AddRevisaoModalProps) {
  const [titulo, setTitulo] = useState('');
  const [km, setKm] = useState('');
  const [valor, setValor] = useState('');
  const [servicos, setServicos] = useState('');
  const [fotoPreview, setFotoPreview] = useState<string | null>(null);
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [selectedManutencoes, setSelectedManutencoes] = useState<string[]>([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const resetForm = () => {
    setTitulo('');
    setKm('');
    setValor('');
    setServicos('');
    setFotoPreview(null);
    setFotoFile(null);
    setSelectedManutencoes([]);
  };

  const handleOpenChange = (isOpen: boolean) => {
    if (isOpen) {
      setKm(kmAtual.toString());
    } else {
      resetForm();
    }
    onOpenChange(isOpen);
  };

  const toggleManutencao = (id: string) => {
    setSelectedManutencoes(prev =>
      prev.includes(id)
        ? prev.filter(item => item !== id)
        : [...prev, id]
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setFotoFile(file);

    const reader = new FileReader();
    reader.onloadend = () => {
      setFotoPreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveFoto = () => {
    setFotoPreview(null);
    setFotoFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const valorNum = parseFloat(valor);
    const kmNum = parseInt(km, 10);
    if (!titulo.trim() || isNaN(valorNum) || isNaN(kmNum)) return;

    onSubmit({
      titulo: titulo.trim(),
      kmAtual: kmNum,
      valorTotal: valorNum,
      servicos: servicos.trim(),
      fotoUrl: fotoPreview,
      fotoFile: fotoFile || undefined,
      manutencoesSelecionadas: selectedManutencoes,
    });

    resetForm();
    onOpenChange(false);
  };

  const getIcone = (tipo: string) => {
    switch (tipo) {
      case 'oleo': return '🛢️';
      case 'pneu': return '🔘';
      case 'relacao': return '⚙️';
      case 'pastilha': return '🔧';
      case 'corrente': return '🔗';
      case 'filtro_ar': return '💨';
      case 'vela': return '⚡';
      case 'revisao_geral': return '📋';
      default: return '🔧';
    }
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="glass-card border-border max-w-sm mx-4 max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2 text-foreground">
            <ClipboardCheck className="h-5 w-5 text-accent" />
            Manutenção Geral / Revisão
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 mt-2">
          {/* Título */}
          <div className="space-y-2">
            <Label htmlFor="titulo-revisao" className="text-foreground">
              Título / Descrição
            </Label>
            <Input
              id="titulo-revisao"
              placeholder="Ex: Revisão de 40.000km"
              value={titulo}
              onChange={(e) => setTitulo(e.target.value)}
              className="bg-secondary border-border text-foreground h-12"
              required
              autoFocus
            />
          </div>

          {/* Manutenções Realizadas (Checklist) */}
          {manutencoes.length > 0 && (
            <div className="space-y-2">
              <Label className="text-foreground">
                Quais itens foram revisados/trocados?
              </Label>
              <ScrollArea className="h-40 rounded-md border border-border bg-secondary/30 p-2">
                <div className="grid grid-cols-1 gap-2">
                  {manutencoes
                    .filter(m => m.tipo !== 'revisao_geral') // Don't show General Revision itself
                    .map((item) => (
                      <div
                        key={item.id}
                        onClick={() => toggleManutencao(item.id)}
                        className={cn(
                          "flex items-center gap-3 p-2 rounded-lg cursor-pointer transition-colors border",
                          selectedManutencoes.includes(item.id)
                            ? "bg-accent/20 border-accent"
                            : "bg-secondary/50 border-transparent hover:bg-secondary"
                        )}
                      >
                        {selectedManutencoes.includes(item.id) ? (
                          <CheckSquare className="h-5 w-5 text-accent shrink-0" />
                        ) : (
                          <Square className="h-5 w-5 text-muted-foreground shrink-0" />
                        )}
                        <span className="text-lg">{getIcone(item.tipo)}</span>
                        <span className="text-sm font-medium text-foreground">{item.nome}</span>
                      </div>
                    ))}
                </div>
              </ScrollArea>
              <p className="text-xs text-muted-foreground">
                Os itens selecionados terão seu KM atualizado automaticamente.
              </p>
            </div>
          )}

          {/* KM Atual */}
          <div className="space-y-2">
            <Label htmlFor="km-revisao" className="text-foreground">
              KM Atual da Moto
            </Label>
            <Input
              id="km-revisao"
              type="number"
              inputMode="numeric"
              placeholder="Ex: 45000"
              value={km}
              onChange={(e) => setKm(e.target.value)}
              className="bg-secondary border-border text-foreground h-12"
              required
            />
          </div>

          {/* Valor Total */}
          <div className="space-y-2">
            <Label htmlFor="valor-revisao" className="text-foreground">
              Valor Total (R$)
            </Label>
            <Input
              id="valor-revisao"
              type="number"
              inputMode="decimal"
              step="0.01"
              placeholder="0,00"
              value={valor}
              onChange={(e) => setValor(e.target.value)}
              className="bg-secondary border-border text-foreground text-2xl font-bold h-16 text-center"
              required
            />
          </div>

          {/* Serviços (Texto livre) */}
          <div className="space-y-2">
            <Label htmlFor="servicos-revisao" className="text-foreground">
              Observações / Outros Serviços <span className="text-muted-foreground">(opcional)</span>
            </Label>
            <Textarea
              id="servicos-revisao"
              placeholder="Ex: Troca de óleo, regulagem de válvulas..."
              value={servicos}
              onChange={(e) => setServicos(e.target.value)}
              className="bg-secondary border-border text-foreground min-h-[60px]"
            />
          </div>

          {/* Upload de Foto */}
          <div className="space-y-2">
            <Label className="text-foreground">
              Anexar Foto da Nota Fiscal <span className="text-muted-foreground">(opcional)</span>
            </Label>

            {fotoPreview ? (
              <div className="relative rounded-xl overflow-hidden border border-border">
                <img
                  src={fotoPreview}
                  alt="Nota fiscal"
                  className="w-full h-40 object-cover"
                />
                <button
                  type="button"
                  onClick={handleRemoveFoto}
                  className="absolute top-2 right-2 w-8 h-8 rounded-full bg-destructive flex items-center justify-center shadow-lg"
                >
                  <X className="h-4 w-4 text-destructive-foreground" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="w-full h-28 rounded-xl border-2 border-dashed border-border hover:border-accent/50 bg-secondary/50 flex flex-col items-center justify-center gap-2 transition-colors"
              >
                <Camera className="h-8 w-8 text-muted-foreground" />
                <span className="text-sm text-muted-foreground">
                  Toque para anexar foto
                </span>
              </button>
            )}

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              capture="environment"
              onChange={handleFileChange}
              className="hidden"
            />
          </div>

          {/* Submit */}
          <Button
            type="submit"
            className="w-full h-12 text-base font-semibold bg-accent hover:bg-accent/90 text-accent-foreground"
          >
            Salvar Revisão
          </Button>
        </form>
      </DialogContent>
    </Dialog>
  );
}
