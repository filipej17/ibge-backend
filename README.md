# IBGE Perto — backend

API REST em Node.js, Express, TypeScript e SQLite para persistir e consultar a associação entre uma coordenada do dispositivo e um município selecionado na API de Localidades do IBGE.

## Requisitos

- Node.js 22.13 ou superior (usa `node:sqlite`, incluído no Node)
- npm

## Executar

```sh
npm install
npm test
npm start
```

`npm start` executa o código compilado em `dist/`; `npm test` compila e valida as rotas com SQLite em memória. Por padrão, o servidor escuta em `0.0.0.0:3333` e cria o banco em `data/ibge.sqlite`. `data/` não é versionada.

Para mudar a porta ou o caminho do banco, defina `PORT` e/ou `DB_PATH` no ambiente. `.env.example` documenta os valores, mas o servidor não carrega arquivos `.env` automaticamente.

## Rotas

### `POST /api/locations`

Persiste a coordenada e os dados da localidade selecionada. Campos obrigatórios:

```json
{
  "latitude": -23.5505,
  "longitude": -46.6333,
  "municipalityId": 3550308,
  "municipalityName": "São Paulo",
  "stateUf": "SP"
}
```

Retorna HTTP `201` com `{ "location": { ... } }`. Campos e limites são validados antes da gravação.

### `GET /api/locations`

Retorna os registros mais recentes primeiro:

```json
{
  "items": [
    {
      "id": 1,
      "latitude": -23.5505,
      "longitude": -46.6333,
      "municipalityId": 3550308,
      "municipalityName": "São Paulo",
      "stateUf": "SP",
      "createdAt": "2026-12-16T13:25:10.000Z"
    }
  ],
  "total": 1
}
```

### `GET /health`

Retorna `{ "status": "ok" }`.

## Integração com o app

O app Expo chama `POST /api/locations` ao salvar a localização e `GET /api/locations` para montar a tela de histórico. Configure `EXPO_PUBLIC_API_URL` no projeto mobile para o endereço acessível pelo dispositivo. No celular, use o IP local do computador em vez de `localhost`.

## Estrutura

```text
src/
  app.ts             # Rotas REST e validação
  app.test.ts        # Testes de integração das rotas
  database.ts        # Esquema SQLite e mapeamento de registros
  server.ts          # Inicialização do servidor e do banco
```

Os registros contêm coordenadas de localização precisas. O exemplo não implementa autenticação: use apenas localmente ou acrescente autenticação e controles de acesso antes de publicar o serviço na internet.
