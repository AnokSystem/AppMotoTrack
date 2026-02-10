import { Dialog, DialogContent } from '@/components/ui/dialog';
import { getFileUrl } from '@/lib/pocketbase';

interface FotoNotaModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  fotoUrl: string;
  recordId?: string;
}

export function FotoNotaModal({ open, onOpenChange, fotoUrl, recordId }: FotoNotaModalProps) {
  const src = recordId
    ? getFileUrl('gastos_ganhos', recordId, fotoUrl)
    : fotoUrl;

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md p-2 bg-card border-border">
        <img
          src={src}
          alt="Foto da nota"
          className="w-full rounded-lg object-contain max-h-[70vh]"
        />
      </DialogContent>
    </Dialog>
  );
}
