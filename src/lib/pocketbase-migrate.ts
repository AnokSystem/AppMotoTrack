import PocketBase from 'pocketbase';
import { POCKETBASE_URL } from './pocketbase';

/**
 * Creates/verifies all PocketBase collections for MotoTrack.
 * Must be run once with admin credentials.
 */
export async function migratePocketBaseCollections(
  adminEmail: string,
  adminPassword: string
): Promise<{ created: string[]; existing: string[]; errors: string[] }> {
  const admin = new PocketBase(POCKETBASE_URL);
  const result = { created: [] as string[], existing: [] as string[], errors: [] as string[] };

  try {
    await admin.collection('_superusers').authWithPassword(adminEmail, adminPassword);
  } catch (err) {
    result.errors.push(`Falha na autenticação admin: ${err instanceof Error ? err.message : String(err)}`);
    return result;
  }

  // 1. usuarios (auth collection)
  await upsertCollection(admin, result, {
    name: 'usuarios',
    type: 'auth',
    fields: [
      { name: 'nome', type: 'text', required: true },
      { name: 'foto', type: 'file', options: { maxSelect: 1, maxSize: 5242880, mimeTypes: ['image/jpeg', 'image/png', 'image/webp'] } },
      { name: 'modelo_moto', type: 'text' },
      { name: 'placa', type: 'text' },
      { name: 'km_atual', type: 'number', options: { min: 0 } },
    ],
  });

  // 2. turnos
  await upsertCollection(admin, result, {
    name: 'turnos',
    type: 'base',
    fields: [
      { name: 'user', type: 'relation', required: true, options: { collectionId: '_USUARIOS_', maxSelect: 1 } },
      { name: 'data', type: 'date', required: true },
      { name: 'hora_inicio', type: 'date' },
      { name: 'hora_fim', type: 'date' },
      { name: 'km_inicial', type: 'number', options: { min: 0 } },
      { name: 'km_final', type: 'number', options: { min: 0 } },
      { name: 'ganho_total', type: 'number', options: { min: 0 } },
      { name: 'status', type: 'select', required: true, options: { maxSelect: 1, values: ['ativo', 'finalizado'] } },
    ],
  });

  // 3. gastos_ganhos
  await upsertCollection(admin, result, {
    name: 'gastos_ganhos',
    type: 'base',
    fields: [
      { name: 'user', type: 'relation', required: true, options: { collectionId: '_USUARIOS_', maxSelect: 1 } },
      { name: 'turno', type: 'relation', options: { collectionId: '_TURNOS_', maxSelect: 1 } },
      { name: 'tipo', type: 'select', required: true, options: { maxSelect: 1, values: ['ganho', 'gasto'] } },
      { name: 'categoria', type: 'text' },
      { name: 'valor', type: 'number', required: true },
      { name: 'descricao', type: 'text' },
      { name: 'data', type: 'date' },
    ],
  });

  // 4. clientes
  await upsertCollection(admin, result, {
    name: 'clientes',
    type: 'base',
    fields: [
      { name: 'user', type: 'relation', required: true, options: { collectionId: '_USUARIOS_', maxSelect: 1 } },
      { name: 'nome', type: 'text', required: true },
      { name: 'whatsapp', type: 'text' },
      { name: 'tipo', type: 'select', required: true, options: { maxSelect: 1, values: ['avulso', 'mensalista'] } },
      { name: 'valor_mensal', type: 'number', options: { min: 0 } },
      { name: 'agenda_horarios', type: 'json' },
    ],
  });

  // 5. config_manutencao
  await upsertCollection(admin, result, {
    name: 'config_manutencao',
    type: 'base',
    fields: [
      { name: 'user', type: 'relation', required: true, options: { collectionId: '_USUARIOS_', maxSelect: 1 } },
      { name: 'item_nome', type: 'text', required: true },
      { name: 'item_tipo', type: 'text' },
      { name: 'intervalo_km', type: 'number', options: { min: 0 } },
      { name: 'alerta_km', type: 'number', options: { min: 0 } },
      { name: 'ultima_troca_km', type: 'number', options: { min: 0 } },
      { name: 'ativo', type: 'bool' },
    ],
  });

  // 6. Set API Rules on all base collections
  await setApiRules(admin, result, ['turnos', 'gastos_ganhos', 'clientes', 'config_manutencao']);

  return result;
}

/**
 * Repair config_manutencao: delete the broken collection & recreate it with correct relations.
 */
export async function repairConfigManutencao(
  adminEmail: string,
  adminPassword: string
): Promise<{ success: boolean; message: string }> {
  const admin = new PocketBase(POCKETBASE_URL);

  try {
    await admin.collection('_superusers').authWithPassword(adminEmail, adminPassword);
  } catch (err) {
    return { success: false, message: `Auth falhou: ${err instanceof Error ? err.message : String(err)}` };
  }

  // Get usuarios collection ID
  const usuariosId = await getCollectionId(admin, 'usuarios');
  if (!usuariosId) {
    return { success: false, message: 'Coleção "usuarios" não encontrada.' };
  }

  // Delete existing config_manutencao
  try {
    const existing = await admin.collections.getOne('config_manutencao');
    await admin.collections.delete(existing.id);
  } catch {
    // doesn't exist, that's fine
  }

  // Recreate with correct relation
  try {
    await admin.collections.create({
      name: 'config_manutencao',
      type: 'base',
      fields: [
        { name: 'user', type: 'relation', required: true, options: { collectionId: usuariosId, maxSelect: 1 } },
        { name: 'item_nome', type: 'text', required: true },
        { name: 'item_tipo', type: 'text' },
        { name: 'intervalo_km', type: 'number', options: { min: 0 } },
        { name: 'alerta_km', type: 'number', options: { min: 0 } },
        { name: 'ultima_troca_km', type: 'number', options: { min: 0 } },
        { name: 'ativo', type: 'bool' },
      ],
    });

    // Set API rules
    const rule = '@request.auth.id != ""';
    const col = await admin.collections.getOne('config_manutencao');
    await admin.collections.update(col.id, {
      listRule: rule, viewRule: rule, createRule: rule, updateRule: rule, deleteRule: rule,
    });

    return { success: true, message: 'Coleção config_manutencao recriada com sucesso! Recarregue o app para gerar os planos padrão.' };
  } catch (err) {
    return { success: false, message: `Erro ao recriar: ${err instanceof Error ? err.message : String(err)}` };
  }
}

interface CollectionDef {
  name: string;
  type: 'auth' | 'base';
  fields: any[];
}

async function resolveRelations(admin: PocketBase, fields: any[]): Promise<any[]> {
  const idCache: Record<string, string> = {};

  for (const field of fields) {
    if (field.type === 'relation' && field.options?.collectionId) {
      const placeholder = field.options.collectionId as string;
      if (placeholder === '_USUARIOS_') {
        if (!idCache['usuarios']) idCache['usuarios'] = await getCollectionId(admin, 'usuarios') || '';
        field.options.collectionId = idCache['usuarios'];
      } else if (placeholder === '_TURNOS_') {
        if (!idCache['turnos']) idCache['turnos'] = await getCollectionId(admin, 'turnos') || '';
        field.options.collectionId = idCache['turnos'];
      }
    }
  }
  return fields;
}

async function upsertCollection(
  admin: PocketBase,
  result: { created: string[]; existing: string[]; errors: string[] },
  def: CollectionDef
) {
  try {
    try {
      await admin.collections.getOne(def.name);
      result.existing.push(def.name);
      return;
    } catch {
      // doesn't exist, will create
    }

    const resolvedFields = await resolveRelations(admin, def.fields);

    await admin.collections.create({
      name: def.name,
      type: def.type,
      schema: resolvedFields,
    });

    result.created.push(def.name);
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    result.errors.push(`${def.name}: ${msg}`);
  }
}

async function setApiRules(
  admin: PocketBase,
  result: { created: string[]; existing: string[]; errors: string[] },
  collectionNames: string[]
) {
  const rule = '@request.auth.id != ""';
  for (const name of collectionNames) {
    try {
      const col = await admin.collections.getOne(name);
      await admin.collections.update(col.id, {
        listRule: rule,
        viewRule: rule,
        createRule: rule,
        updateRule: rule,
        deleteRule: rule,
      });
    } catch (err) {
      const msg = err instanceof Error ? err.message : String(err);
      result.errors.push(`API Rules ${name}: ${msg}`);
    }
  }
}

async function getCollectionId(admin: PocketBase, name: string): Promise<string | null> {
  try {
    const col = await admin.collections.getOne(name);
    return col.id;
  } catch {
    return null;
  }
}
