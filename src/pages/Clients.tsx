import { useState } from 'react';
import { Plus, Users, Search, FileText, UserCheck, CalendarClock } from 'lucide-react';
import { BottomNav } from '@/components/BottomNav';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AddClienteModal } from '@/components/AddClienteModal';
import { ClienteCard } from '@/components/ClienteCard';
import { AgendaDia } from '@/components/AgendaDia';
import { PagamentoModal } from '@/components/PagamentoModal';
import { useClientes } from '@/hooks/useClientes';
import type { Cliente } from '@/types';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';

const Clients = () => {
  const {
    clientes,
    mensalistas,
    avulsos,
    agendaHoje,
    adicionarCliente,
    toggleRealizado,
    verificarVencimento,
    atualizarCliente,
    removerCliente,
  } = useClientes();

  const [search, setSearch] = useState('');
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [pagamentoModalOpen, setPagamentoModalOpen] = useState(false);
  const [clientePagamento, setClientePagamento] = useState<Cliente | null>(null);
  const [deleteConfirmation, setDeleteConfirmation] = useState<{ id: string; nome: string } | null>(null);

  // ... (filtro functions)

  const handleEditCliente = (cliente: Cliente) => {
    setClientePagamento(cliente); // Using the same state for simplicity, or create a new one
    setAddModalOpen(true);
  };

  const handleDeleteClick = (cliente: Cliente) => {
    console.log('handleDeleteClick triggered for:', cliente.id);
    setDeleteConfirmation({ id: cliente.id, nome: cliente.nome });
  };

  const confirmDelete = async () => {
    if (deleteConfirmation) {
      await removerCliente(deleteConfirmation.id);
      setDeleteConfirmation(null);
    }
  };

  const filteredMensalistas = mensalistas.filter(c =>
    c.nome.toLowerCase().includes(search.toLowerCase()) ||
    c.celular.includes(search)
  );

  const filteredAvulsos = avulsos.filter(c =>
    c.nome.toLowerCase().includes(search.toLowerCase()) ||
    c.celular.includes(search)
  );

  const handleWhatsApp = (celular: string, mensagem: string) => {
    const cleanNumber = celular.replace(/\D/g, '');
    const encodedMsg = encodeURIComponent(mensagem);
    window.open(
      `https://api.whatsapp.com/send?phone=55${cleanNumber}&text=${encodedMsg}`,
      '_blank'
    );
  };

  const handleOpenMaps = (endereco: string) => {
    const encoded = encodeURIComponent(endereco);
    window.open(`https://www.google.com/maps/search/?api=1&query=${encoded}`, '_blank');
  };

  const handleRegistrarPagamento = (cliente: Cliente) => {
    setClientePagamento(cliente);
    setPagamentoModalOpen(true);
  };

  const handlePagamentoSubmit = (clienteId: string, valor: number, referencia: string) => {
    registrarPagamento(clienteId, valor, referencia);
  };

  const handleToggleRealizado = (clienteId: string, trechoId: string) => {
    toggleRealizado(`${clienteId}_${trechoId}`);
  };

  return (
    <div className="min-h-screen bg-background safe-bottom">
      {/* Header */}
      <header className="px-4 pt-6 pb-4">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl gradient-primary flex items-center justify-center">
              <Users className="h-5 w-5 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-foreground">Clientes</h1>
              <p className="text-sm text-muted-foreground">
                {clientes.filter(c => c.ativo).length} ativos • {mensalistas.length} mensalistas
              </p>
            </div>
          </div>
          <Button
            size="icon"
            className="gradient-primary"
            onClick={() => setAddModalOpen(true)}
          >
            <Plus className="h-5 w-5" />
          </Button>
        </div>

        {/* Search */}
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input
            type="text"
            placeholder="Buscar cliente..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-10 bg-secondary border-border h-12"
          />
        </div>
      </header>

      {/* Tabs */}
      <main className="px-4 pb-4">
        <Tabs defaultValue="agenda" className="w-full">
          <TabsList className="w-full bg-secondary mb-4 h-auto p-1">
            <TabsTrigger value="agenda" className="flex-1 gap-1 text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary py-2">
              <CalendarClock className="h-3.5 w-3.5" />
              Agenda ({agendaHoje.length})
            </TabsTrigger>
            <TabsTrigger value="mensalistas" className="flex-1 gap-1 text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary py-2">
              <FileText className="h-3.5 w-3.5" />
              Contratos ({filteredMensalistas.length})
            </TabsTrigger>
            <TabsTrigger value="clientes" className="flex-1 gap-1 text-xs data-[state=active]:bg-primary/20 data-[state=active]:text-primary py-2">
              <UserCheck className="h-3.5 w-3.5" />
              Avulsos ({filteredAvulsos.length})
            </TabsTrigger>
          </TabsList>

          {/* Agenda Tab */}
          <TabsContent value="agenda">
            <AgendaDia
              agenda={agendaHoje}
              onWhatsApp={handleWhatsApp}
              onOpenMaps={handleOpenMaps}
              onToggleRealizado={handleToggleRealizado}
            />
          </TabsContent>

          {/* Contratos Tab */}
          <TabsContent value="mensalistas" className="space-y-3">
            {filteredMensalistas.length === 0 ? (
              <div className="text-center py-12">
                <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum mensalista encontrado</p>
                <Button
                  variant="outline"
                  className="mt-4 border-primary text-primary"
                  onClick={() => setAddModalOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Cadastrar Mensalista
                </Button>
              </div>
            ) : (
              filteredMensalistas.map((client, index) => (
                <ClienteCard
                  key={client.id}
                  client={client}
                  index={index}
                  vencimentoStatus={verificarVencimento(client)}
                  onWhatsApp={handleWhatsApp}
                  onRegistrarPagamento={handleRegistrarPagamento}
                  onOpenMaps={handleOpenMaps}
                  onEdit={handleEditCliente}
                  onDelete={handleDeleteClick}
                />
              ))
            )}
          </TabsContent>

          {/* Avulsos Tab */}
          <TabsContent value="clientes" className="space-y-3">
            {filteredAvulsos.length === 0 ? (
              <div className="text-center py-12">
                <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                <p className="text-muted-foreground">Nenhum cliente avulso encontrado</p>
                <Button
                  variant="outline"
                  className="mt-4 border-primary text-primary"
                  onClick={() => setAddModalOpen(true)}
                >
                  <Plus className="h-4 w-4 mr-2" />
                  Cadastrar Cliente
                </Button>
              </div>
            ) : (
              filteredAvulsos.map((client, index) => (
                <ClienteCard
                  key={client.id}
                  client={client}
                  index={index}
                  onWhatsApp={handleWhatsApp}
                  onRegistrarPagamento={handleRegistrarPagamento}
                  onOpenMaps={handleOpenMaps}
                  onEdit={handleEditCliente}
                  onDelete={handleDeleteClick}
                />
              ))
            )}
          </TabsContent>
        </Tabs>
      </main>

      {/* Modals */}
      <AddClienteModal
        open={addModalOpen}
        onOpenChange={(open) => {
          setAddModalOpen(open);
          if (!open) setClientePagamento(null); // Reset edit client when closing
        }}
        onSubmit={async (data) => {
          if (clientePagamento && clientePagamento.id) {
            await atualizarCliente(clientePagamento.id, data);
          } else {
            await adicionarCliente(data);
          }
          setClientePagamento(null);
        }}
        clienteParaEditar={clientePagamento}
      />

      <PagamentoModal
        open={pagamentoModalOpen}
        onOpenChange={setPagamentoModalOpen}
        cliente={clientePagamento}
        onSubmit={handlePagamentoSubmit}
      />

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={!!deleteConfirmation} onOpenChange={(open) => !open && setDeleteConfirmation(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar exclusão</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja excluir o cliente <strong>{deleteConfirmation?.nome}</strong>?
              Esta ação não pode ser desfeita.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive hover:bg-destructive/90">
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default Clients;
