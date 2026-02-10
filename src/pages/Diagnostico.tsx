import { useState } from 'react';
import pb, { POCKETBASE_URL } from '@/lib/pocketbase';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { RefreshCw, CheckCircle, XCircle, AlertCircle } from 'lucide-react';

const Diagnostico = () => {
    const [result, setResult] = useState<string>('');
    const [loading, setLoading] = useState(false);
    const [status, setStatus] = useState<'idle' | 'success' | 'error'>('idle');

    const testConnection = async () => {
        setLoading(true);
        setStatus('idle');
        setResult('Testando conexão com PocketBase...\n\n');

        try {
            // Teste 1: Health check
            setResult(prev => prev + `📡 URL configurada: ${POCKETBASE_URL}\n`);

            // Teste 2: Listar coleções
            try {
                const collectionsData = await pb.collections.getList();
                const collections = collectionsData.items || [];
                setResult(prev => prev + `✅ Conexão estabelecida!\n`);
                setResult(prev => prev + `📦 ${collections.length} coleções encontradas\n\n`);

                // Teste 3: Verificar coleção usuarios
                const usuariosCollection = collections.find(c => c.name === 'usuarios');
                if (usuariosCollection) {
                    setResult(prev => prev + `✅ Coleção 'usuarios' encontrada\n`);
                    setResult(prev => prev + `   📋 ID: ${usuariosCollection.id}\n`);
                    setResult(prev => prev + `   🏷️  Tipo: ${usuariosCollection.type}\n`);
                    setResult(prev => prev + `   📅 Criada: ${usuariosCollection.created}\n\n`);

                    // Verificar o tipo de coleção
                    if (usuariosCollection.type === 'auth') {
                        setResult(prev => prev + `✅ Tipo correto: Auth Collection\n\n`);
                    } else {
                        setResult(prev => prev + `⚠️  AVISO: Coleção é tipo '${usuariosCollection.type}', deveria ser 'auth'!\n`);
                        setResult(prev => prev + `   Para criar usuários, a coleção precisa ser do tipo 'auth'.\n\n`);
                    }

                    // Listar campos (schema)
                    setResult(prev => prev + `📋 Campos da coleção:\n`);
                    if (usuariosCollection.schema && Array.isArray(usuariosCollection.schema)) {
                        usuariosCollection.schema.forEach((field: any) => {
                            setResult(prev => prev + `   - ${field.name} (${field.type})${field.required ? ' *obrigatório' : ''}\n`);
                        });

                        // Verificar se tem o campo 'nome'
                        const hasNome = usuariosCollection.schema.some((f: any) => f.name === 'nome');
                        const hasKmAtual = usuariosCollection.schema.some((f: any) => f.name === 'km_atual');

                        setResult(prev => prev + `\n`);
                        if (hasNome) {
                            setResult(prev => prev + `✅ Campo 'nome' existe\n`);
                        } else {
                            setResult(prev => prev + `❌ Campo 'nome' NÃO encontrado! Precisa ser criado.\n`);
                        }

                        if (hasKmAtual) {
                            setResult(prev => prev + `✅ Campo 'km_atual' existe\n\n`);
                        } else {
                            setResult(prev => prev + `❌ Campo 'km_atual' NÃO encontrado! Precisa ser criado.\n\n`);
                        }
                    }
                } else {
                    setResult(prev => prev + `❌ Coleção 'usuarios' NÃO encontrada!\n`);
                    setResult(prev => prev + `   Você precisa criar uma coleção de Auth chamada 'usuarios'.\n\n`);
                    setStatus('error');
                    setLoading(false);
                    return;
                }

                // Teste 4: Tentar criar usuário de teste
                setResult(prev => prev + `\n🧪 Testando criação de usuário...\n`);
                const testEmail = `teste${Date.now()}@example.com`;

                try {
                    const newUser = await pb.collection('usuarios').create({
                        email: testEmail,
                        password: 'teste1234',
                        passwordConfirm: 'teste1234',
                        nome: 'Usuario Teste Diagnostico',
                        km_atual: 0,
                    });
                    setResult(prev => prev + `✅ Usuário de teste criado com sucesso!\n`);
                    setResult(prev => prev + `   ID: ${newUser.id}\n`);
                    setResult(prev => prev + `   Email: ${testEmail}\n\n`);

                    // Deletar usuário de teste
                    try {
                        await pb.collection('usuarios').delete(newUser.id);
                        setResult(prev => prev + `🗑️  Usuário de teste removido com sucesso\n\n`);
                    } catch (delErr) {
                        setResult(prev => prev + `⚠️  Não foi possível remover usuário de teste\n\n`);
                    }

                    setResult(prev => prev + `\n✅ DIAGNÓSTICO CONCLUÍDO: Tudo funcionando corretamente!\n`);
                    setResult(prev => prev + `   O sistema está pronto para criar usuários.\n`);
                    setStatus('success');

                } catch (err: any) {
                    setResult(prev => prev + `❌ ERRO ao criar usuário de teste:\n`);
                    setResult(prev => prev + `   Mensagem: ${err?.message || 'Erro desconhecido'}\n`);
                    setResult(prev => prev + `   Status: ${err?.status || 'N/A'}\n`);

                    if (err?.data) {
                        setResult(prev => prev + `\n📋 Detalhes do erro:\n`);
                        setResult(prev => prev + JSON.stringify(err.data, null, 2) + '\n');
                    }

                    setResult(prev => prev + `\n❌ DIAGNÓSTICO: Problema identificado!\n`);
                    setResult(prev => prev + `   Verifique as configurações da coleção 'usuarios' no admin do PocketBase.\n`);
                    setResult(prev => prev + `   URL Admin: ${POCKETBASE_URL}/_/\n`);
                    setStatus('error');
                }

            } catch (err: any) {
                setResult(prev => prev + `❌ Erro ao listar coleções: ${err?.message}\n`);
                setStatus('error');
            }

        } catch (error: any) {
            setResult(prev => prev + `❌ Erro de conexão: ${error?.message || 'Erro desconhecido'}\n`);
            setStatus('error');
        }

        setLoading(false);
    };

    return (
        <div className="min-h-screen bg-background p-6">
            <Card className="max-w-3xl mx-auto p-6">
                <div className="flex items-center gap-3 mb-6">
                    {status === 'success' && <CheckCircle className="h-8 w-8 text-success" />}
                    {status === 'error' && <XCircle className="h-8 w-8 text-destructive" />}
                    {status === 'idle' && <AlertCircle className="h-8 w-8 text-primary" />}
                    <div>
                        <h1 className="text-2xl font-bold text-foreground">Diagnóstico PocketBase</h1>
                        <p className="text-sm text-muted-foreground">Verificação de conexão e configuração</p>
                    </div>
                </div>

                <Button
                    onClick={testConnection}
                    disabled={loading}
                    className="w-full mb-4 h-12"
                >
                    {loading ? (
                        <>
                            <RefreshCw className="h-5 w-5 animate-spin mr-2" />
                            Executando diagnóstico...
                        </>
                    ) : (
                        <>
                            <RefreshCw className="h-5 w-5 mr-2" />
                            Executar Diagnóstico Completo
                        </>
                    )}
                </Button>

                {result && (
                    <div className="mt-4">
                        <div className="flex items-center justify-between mb-2">
                            <h2 className="text-sm font-semibold text-foreground">Resultado:</h2>
                            {status === 'success' && (
                                <span className="text-xs text-success">✓ Tudo OK</span>
                            )}
                            {status === 'error' && (
                                <span className="text-xs text-destructive">✗ Problemas encontrados</span>
                            )}
                        </div>
                        <pre className="bg-secondary/50 p-4 rounded-lg text-sm overflow-auto max-h-[500px] font-mono border border-border">
                            {result}
                        </pre>
                    </div>
                )}

                {!result && (
                    <div className="text-center py-12 text-muted-foreground">
                        <AlertCircle className="h-12 w-12 mx-auto mb-3 opacity-50" />
                        <p className="text-sm">Clique no botão acima para executar o diagnóstico</p>
                    </div>
                )}
            </Card>
        </div>
    );
};

export default Diagnostico;
