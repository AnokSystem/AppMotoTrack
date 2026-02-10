import { useRef, useState } from 'react';
import { Camera, User, Loader2 } from 'lucide-react';
import { Avatar, AvatarImage, AvatarFallback } from '@/components/ui/avatar';
import pb, { getFileUrl } from '@/lib/pocketbase';
import { useAuthContext } from '@/contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

export function ProfilePhotoUpload() {
  const { user, updateProfile } = useAuthContext();
  const inputRef = useRef<HTMLInputElement>(null);
  const [uploading, setUploading] = useState(false);

  const fotoUrl = user?.id && user?.foto
    ? getFileUrl('usuarios', user.id, user.foto)
    : null;

  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !user) return;

    if (!file.type.startsWith('image/')) {
      toast({ title: 'Arquivo inválido', description: 'Selecione uma imagem.', variant: 'destructive' });
      return;
    }
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'Arquivo muito grande', description: 'Máximo 5MB.', variant: 'destructive' });
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('foto', file);

      const record = await pb.collection('usuarios').update(user.id, formData);
      // Update local auth state
      await updateProfile({ foto: record.foto });

      toast({ title: 'Foto atualizada!', description: 'Sua foto de perfil foi salva.' });
    } catch (err) {
      console.error('Erro no upload:', err);
      toast({ title: 'Erro no upload', description: 'Não foi possível enviar a foto.', variant: 'destructive' });
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="relative inline-block">
      <Avatar className="w-20 h-20 border-2 border-primary/30">
        {fotoUrl ? (
          <AvatarImage src={fotoUrl} alt="Foto de perfil" className="object-cover" />
        ) : null}
        <AvatarFallback className="bg-primary/20">
          <User className="h-10 w-10 text-primary" />
        </AvatarFallback>
      </Avatar>

      <button
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-primary flex items-center justify-center shadow-lg border-2 border-background transition-transform hover:scale-110 disabled:opacity-50"
      >
        {uploading ? (
          <Loader2 className="h-4 w-4 text-primary-foreground animate-spin" />
        ) : (
          <Camera className="h-4 w-4 text-primary-foreground" />
        )}
      </button>

      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFileSelect}
      />
    </div>
  );
}
