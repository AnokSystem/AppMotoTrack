import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { migratePocketBaseCollections, repairConfigManutencao } from '@/lib/pocketbase-migrate';
import { CheckCircle, XCircle, Database, Loader2, ShieldCheck, Wrench } from 'lucide-react';

export default function SetupPocketBase() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isRunning, setIsRunning] = useState(false);
  const [isRepairing, setIsRepairing] = useState(false);
  const [result, setResult] = useState<{ created: string[]; existing: string[]; errors: string[] } | null>(null);
  const [repairResult, setRepairResult] = useState<{ success: boolean; message: string } | null>(null);

  const handleMigrate = async () => {
    if (!email || !password) return;
    setIsRunning(true);
    setResult(null);
    try {
      const res = await migratePocketBaseCollections(email, password);
      setResult(res);
    } catch (err) {
      setResult({ created: [], existing: [], errors: [String(err)] });
    } finally {
      setIsRunning(false);
    }
  };

  const handleRepair = async () => {
    if (!email || !password) return;
    setIsRepairing(true);
    setRepairResult(null);
    try {
      const res = await repairConfigManutencao(email, password);
      setRepairResult(res);
    } catch (err) {
      setRepairResult({ success: false, message: String(err) });
    } finally {
      setIsRepairing(false);
    }
  };

  return (
    <div className="min-h-screen bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <Database className="w-10 h-10 text-primary mx-auto mb-2" />
          <CardTitle>Setup PocketBase</CardTitle>
          <CardDescription>Criar coleções e configurar API Rules</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Input
            placeholder="Email do Admin"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
          <Input
            placeholder="Senha do Admin"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <Button onClick={handleMigrate} disabled={isRunning || !email || !password} className="w-full">
            {isRunning ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Criando...</> : 'Criar Coleções + API Rules'}
          </Button>

          <div className="border-t pt-4">
            <Button 
              onClick={handleRepair} 
              disabled={isRepairing || !email || !password} 
              variant="destructive"
              className="w-full"
            >
              {isRepairing ? (
                <><Loader2 className="w-4 h-4 mr-2 animate-spin" /> Reparando...</>
              ) : (
                <><Wrench className="w-4 h-4 mr-2" /> Reparar config_manutencao</>
              )}
            </Button>
            <p className="text-xs text-muted-foreground mt-2 text-center">
              Deleta e recria a coleção config_manutencao com as relações corretas
            </p>
          </div>

          {result && (
            <div className="space-y-2 pt-4 text-sm">
              {result.created.map((t) => (
                <div key={t} className="flex items-center gap-2 text-green-500">
                  <CheckCircle className="w-4 h-4" /> {t} — criada
                </div>
              ))}
              {result.existing.map((t) => (
                <div key={t} className="flex items-center gap-2 text-muted-foreground">
                  <ShieldCheck className="w-4 h-4" /> {t} — já existe
                </div>
              ))}
              {result.errors.map((e, i) => (
                <div key={i} className="flex items-center gap-2 text-destructive">
                  <XCircle className="w-4 h-4" /> {e}
                </div>
              ))}
            </div>
          )}

          {repairResult && (
            <div className={`pt-4 text-sm flex items-center gap-2 ${repairResult.success ? 'text-green-500' : 'text-destructive'}`}>
              {repairResult.success ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {repairResult.message}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
