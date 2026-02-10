// Script para criar coleções via API do PocketBase
// Execute: node criar_colecoes_api.js

const POCKETBASE_URL = 'https://api-base.anok.com.br';

// 🔐 IMPORTANTE: Cole aqui o token de admin do PocketBase
// Para obter: faça login no admin e pegue o token do localStorage
const ADMIN_TOKEN = 'SEU_TOKEN_AQUI'; // ← SUBSTITUA ISSO!

const collections = [
    {
        name: "turnos",
        type: "base",
        schema: [
            { name: "user", type: "relation", required: true, options: { collectionId: "_pb_users_auth_", cascadeDelete: false, maxSelect: 1 } },
            { name: "data", type: "text", required: true, options: { min: null, max: null, pattern: "" } },
            { name: "hora_inicio", type: "text", required: false, options: { min: null, max: null, pattern: "" } },
            { name: "hora_fim", type: "text", required: false, options: { min: null, max: null, pattern: "" } },
            { name: "km_inicial", type: "number", required: false, options: { min: null, max: null } },
            { name: "km_final", type: "number", required: false, options: { min: null, max: null } },
            { name: "ganho_bruto", type: "number", required: false, options: { min: null, max: null } },
            { name: "status", type: "select", required: false, options: { maxSelect: 1, values: ["ativo", "finalizado"] } }
        ],
        listRule: null,
        viewRule: null,
        createRule: null,
        updateRule: null,
        deleteRule: null
    },
    {
        name: "gastos_ganhos",
        type: "base",
        schema: [
            { name: "user", type: "relation", required: true, options: { collectionId: "_pb_users_auth_", cascadeDelete: false, maxSelect: 1 } },
            { name: "tipo", type: "select", required: true, options: { maxSelect: 1, values: ["ganho", "gasto"] } },
            { name: "categoria", type: "text", required: false, options: { min: null, max: null, pattern: "" } },
            { name: "valor", type: "number", required: true, options: { min: null, max: null } },
            { name: "descricao", type: "text", required: false, options: { min: null, max: null, pattern: "" } },
            { name: "data", type: "text", required: false, options: { min: null, max: null, pattern: "" } }
        ],
        listRule: null,
        viewRule: null,
        createRule: null,
        updateRule: null,
        deleteRule: null
    },
    {
        name: "config_manutencao",
        type: "base",
        schema: [
            { name: "user", type: "relation", required: true, options: { collectionId: "_pb_users_auth_", cascadeDelete: false, maxSelect: 1 } },
            { name: "nome", type: "text", required: false, options: { min: null, max: null, pattern: "" } },
            { name: "tipo", type: "text", required: false, options: { min: null, max: null, pattern: "" } },
            { name: "intervaloKm", type: "number", required: false, options: { min: null, max: null } },
            { name: "kmUltimaTroca", type: "number", required: false, options: { min: null, max: null } }
        ],
        listRule: null,
        viewRule: null,
        createRule: null,
        updateRule: null,
        deleteRule: null
    },
    {
        name: "clientes",
        type: "base",
        schema: [
            { name: "user", type: "relation", required: true, options: { collectionId: "_pb_users_auth_", cascadeDelete: false, maxSelect: 1 } },
            { name: "nome", type: "text", required: true, options: { min: null, max: null, pattern: "" } },
            { name: "telefone", type: "text", required: false, options: { min: null, max: null, pattern: "" } },
            { name: "endereco", type: "text", required: false, options: { min: null, max: null, pattern: "" } }
        ],
        listRule: null,
        viewRule: null,
        createRule: null,
        updateRule: null,
        deleteRule: null
    }
];

async function criarColecoes() {
    console.log('🚀 Iniciando criação de coleções via API...\n');

    if (ADMIN_TOKEN === 'SEU_TOKEN_AQUI') {
        console.error('❌ ERRO: Você precisa configurar o ADMIN_TOKEN!');
        console.log('\n📋 Como obter o token:');
        console.log('1. Abra https://api-base.anok.com.br/_/');
        console.log('2. Faça login como admin');
        console.log('3. Abra DevTools (F12) → Console');
        console.log('4. Digite: localStorage.getItem("pocketbase_auth")');
        console.log('5. Copie o valor do "token" e cole no script\n');
        return;
    }

    for (const collection of collections) {
        try {
            console.log(`📦 Criando coleção: ${collection.name}...`);

            const response = await fetch(`${POCKETBASE_URL}/api/collections`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': ADMIN_TOKEN
                },
                body: JSON.stringify(collection)
            });

            if (response.ok) {
                const result = await response.json();
                console.log(`✅ ${collection.name} criada com sucesso! ID: ${result.id}\n`);

                // Agora configurar API Rules
                await configurarAPIRules(result.id, collection.name);
            } else {
                const error = await response.text();
                console.error(`❌ Erro ao criar ${collection.name}:`, error, '\n');
            }
        } catch (err) {
            console.error(`❌ Erro de rede ao criar ${collection.name}:`, err.message, '\n');
        }
    }

    console.log('✅ Processo concluído!');
    console.log('\n📋 Próximos passos:');
    console.log('1. Acesse http://localhost:8080/diagnostico');
    console.log('2. Execute o diagnóstico');
    console.log('3. Teste criar um usuário!\n');
}

async function configurarAPIRules(collectionId, collectionName) {
    console.log(`🔒 Configurando API Rules para ${collectionName}...`);

    const rules = {
        listRule: '@request.auth.id != "" && user = @request.auth.id',
        viewRule: '@request.auth.id != "" && user = @request.auth.id',
        createRule: '@request.auth.id != ""',
        updateRule: '@request.auth.id != "" && user = @request.auth.id',
        deleteRule: '@request.auth.id != "" && user = @request.auth.id'
    };

    try {
        const response = await fetch(`${POCKETBASE_URL}/api/collections/${collectionId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': ADMIN_TOKEN
            },
            body: JSON.stringify(rules)
        });

        if (response.ok) {
            console.log(`✅ API Rules configuradas!\n`);
        } else {
            const error = await response.text();
            console.error(`⚠️  Aviso: Não foi possível configurar API Rules:`, error, '\n');
        }
    } catch (err) {
        console.error(`⚠️  Erro ao configurar API Rules:`, err.message, '\n');
    }
}

// Executar
criarColecoes();
