# PhotoVerse

PhotoVerse é um universo interativo de fotografias inspirado na navegação espacial do Stellarium. O frontend Vue 3 usa Three.js em um motor gráfico isolado; a API Fastify armazena metadados no PostgreSQL e todas as imagens no filesystem local.

## Arquitetura

- `frontend/`: Vue 3, TypeScript, Vite, Vuetify, Pinia, Vue Router e Three.js, compilado e servido pelo Nginx.
- `backend/`: Node.js, TypeScript, Fastify, Prisma e Sharp.
- `database`: PostgreSQL 17 com volume persistente.
- `data/photos/`: arquivos locais persistentes, montados em `/app/storage/photos` no backend.
- `data/uploads/`: área temporária persistente/montada para processamento de uploads.

No código, o frontend separa acesso HTTP (`frontend/src/api`), estado (`frontend/src/stores`), composição de tela (`frontend/src/views`) e subsistemas 3D (`frontend/src/engine`). O backend organiza Photos, Categories e Collections em módulos com rotas, controllers, services e repositories; Prisma fica nos repositories e o processamento de imagens na infraestrutura de storage.

A aplicação contém apenas três serviços Docker: frontend, backend e database. Não utiliza MinIO, S3 ou serviços de armazenamento externos. A API entrega as imagens por URLs relativas `/uploads/photos/...`.

## Requisitos

- Docker Engine e Docker Compose

## Iniciar

```bash
cp .env.example .env
docker compose up -d --build
```

- PhotoVerse: http://localhost:8080
- Administração: http://localhost:8080/admin
- API: http://localhost:3000

O comando padrão executa o frontend otimizado com Nginx. Para desenvolvimento com hot reload no Vue e no backend:

```bash
docker compose -f docker-compose.yml -f docker-compose.dev.yml up --build
```

Nesse modo, abra http://localhost:5173. Os dois modos usam os mesmos três serviços e os mesmos diretórios persistentes.

O primeiro início cria 30 imagens demonstrativas locais e registros de demonstração no PostgreSQL. Os uploads aceitam JPEG, PNG e WebP; originais são preservados e thumbnails e imagens intermediárias são convertidas para WebP. O limite por arquivo é configurável por `MAX_UPLOAD_SIZE_MB` (20 MB por padrão).

## Upload e administração

Abra `/admin`, informe título e metadados, escolha uma ou mais fotografias e envie. O backend valida extensão, MIME type e formato real do arquivo, grava nomes aleatórios e oferece as versões:

```text
data/photos/originals/
data/photos/thumbnails/
data/photos/medium/
data/uploads/
```

O endpoint multipart `POST /api/photos/upload` recebe os arquivos no campo `files` (repetível), além de `title`, `description`, `categoryId`, `collectionId`, `x`, `y` e `z`. A exclusão de fotografias remove também os arquivos processados.

## Docker Compose

```bash
# Iniciar a aplicação
docker compose up -d --build

# Visualizar os serviços
docker compose ps

# Acompanhar os logs
docker compose logs -f

# Acompanhar somente o backend
docker compose logs -f backend

# Parar os serviços sem remover dados
docker compose down
```

Fotografias permanecem nos diretórios `data/` do host e o banco no volume `postgres_data` após `docker compose down` e reinício dos containers. Não use `docker compose down -v` para interromper normalmente: essa opção remove o volume do PostgreSQL.

## Migrações e testes

```bash
docker compose run --rm backend npx prisma migrate deploy
docker compose run --rm backend npx prisma migrate dev --name nome_da_migracao
docker compose run --rm backend npm test
```

Os dados demonstrativos não são inseridos no startup da API. Para criá-los explicitamente, depois de aplicar as migrações:

```bash
docker compose run --rm backend npm run db:seed
```

Em desenvolvimento local, execute `npm --prefix backend run build` antes de `npm --prefix backend run db:seed`.

## Desenvolvimento local sem Docker

Requer Node.js 22 e npm. Instale as dependências, gere o cliente Prisma, construa e execute os testes:

```bash
npm ci --prefix frontend
npm ci --prefix backend
DATABASE_URL=postgresql://ci:ci@localhost:5432/phoverse npm --prefix backend run prisma:generate
npm run build
npm test
```

O build não requer conexão com o banco. Para executar a API localmente, configure `DATABASE_URL` para um PostgreSQL acessível e use `npm --prefix backend run dev`.

## Imagens Docker e GHCR

Os Dockerfiles multi-stage estão em `frontend/Dockerfile` e `backend/Dockerfile`. Para construir localmente, use uma tag rastreável, como o SHA do commit:

```bash
IMAGE_TAG="sha-$(git rev-parse HEAD)"
docker build -t "ghcr.io/gustavo-caetano/nosso-site/frontend:${IMAGE_TAG}" ./frontend
docker build -t "ghcr.io/gustavo-caetano/nosso-site/backend:${IMAGE_TAG}" ./backend
```

Para publicar manualmente, autentique-se no GHCR com um token que tenha `write:packages` (não o salve no repositório):

```bash
printf '%s' "$GHCR_TOKEN" | docker login ghcr.io -u "$GITHUB_USER" --password-stdin
docker push "ghcr.io/gustavo-caetano/nosso-site/frontend:${IMAGE_TAG}"
docker push "ghcr.io/gustavo-caetano/nosso-site/backend:${IMAGE_TAG}"
```

O workflow publica as duas imagens com `GITHUB_TOKEN` e a permissão mínima `packages: write`; usa tags `sha-<commit>`, além de tags de branch ou versão quando aplicável. Não usa `latest`.

## Kubernetes com Helm

O Chart em `charts/minha-aplicacao` instala frontend e backend. O PostgreSQL é externo ao Chart: crie previamente um Secret no namespace de destino com a chave `DATABASE_URL`, apontando para um banco PostgreSQL com as migrações Prisma disponíveis. Os uploads do backend são persistidos em PVC por padrão. O usuário do banco não é armazenado no Chart.

Exemplo de instalação com imagens já publicadas:

```bash
kubectl create namespace phoverse
kubectl create secret generic phoverse-database \
  --namespace phoverse \
  --from-literal=DATABASE_URL="$DATABASE_URL"

helm upgrade --install phoverse charts/minha-aplicacao \
  --namespace phoverse \
  --set-string frontend.image.tag="sha-<commit-completo>" \
  --set-string backend.image.tag="sha-<commit-completo>" \
  --set-string backend.database.existingSecret=phoverse-database
```

Configure o HTTPRoute, requests/limits, variáveis não sensíveis, labels (`commonLabels`), probes, autoscaling e persistência em um arquivo local de valores e passe-o com `-f meu-values.yaml`. O HTTPRoute padrão referencia o Gateway `main-gateway` no namespace `traefik`, seção `websecure`. Não versione credenciais nesse arquivo. Se as imagens do GHCR forem privadas, crie também um `imagePullSecret` no namespace e configure `imagePullSecrets[0].name` no Chart. HPA e PDB são opcionais e vêm desabilitados.

O PVC padrão requer uma StorageClass padrão ou uma `storageClassName` configurada. O backend usa filesystem local para uploads e inicia com uma réplica; para escalar, configure armazenamento compartilhado compatível (por exemplo, uma PVC RWX) e considere o comportamento das migrações Prisma. O Secret criado opcionalmente pelo Chart (`secret.create`) não é recomendado para credenciais de produção porque os valores também ficam no histórico do Helm; prefira um Secret gerenciado fora do release.

### CI/CD e deploy pelo GitHub Actions

O workflow `.github/workflows/ci-cd.yml` usa o runner self-hosted `runner-personal`. O runner precisa ter Docker disponível para Buildx; os checks de pull request executam testes, build, validação Helm e build das imagens sem publicá-las. Para segurança, PRs originados de forks não executam código no runner self-hosted.

Configure no repositório:

- Secret `KUBECONFIG_B64`: conteúdo do kubeconfig codificado em Base64, com acesso apenas ao namespace de deploy. Gere localmente com `base64 -w0 ~/.kube/config`; nunca imprima ou versione o valor.
- Variable `DATABASE_SECRET_NAME`: nome do Secret de banco já criado no cluster, com a chave `DATABASE_URL`.
- Variable `K8S_NAMESPACE` (opcional; padrão `phoverse`).
- Variable `GHCR_IMAGE_PULL_SECRET` (opcional): nome de um `imagePullSecret` existente, necessário se as imagens não forem públicas.
- Variable `K8S_DEPLOY_ENABLED=true` (opcional): habilita deploy automático após push em `main`. Sem ela, o deploy automático fica desligado.

O evento manual `workflow_dispatch` também oferece a opção `deploy`, desligada por padrão. Para usá-la, configure `KUBECONFIG_B64` e `DATABASE_SECRET_NAME`. Sem essas configurações, o deploy não é iniciado automaticamente; se for explicitamente solicitado, a validação informa qual configuração está faltando.

Valide ou instale localmente:

```bash
helm lint charts/minha-aplicacao
helm template phoverse charts/minha-aplicacao --namespace phoverse
helm upgrade --install phoverse charts/minha-aplicacao \
  --namespace phoverse --create-namespace \
  --set-string frontend.image.tag="sha-<commit-completo>" \
  --set-string backend.image.tag="sha-<commit-completo>" \
  --set-string backend.database.existingSecret=phoverse-database
```

## API REST

- `GET /api/photos` (paginação, pesquisa, categoria e limites espaciais `cx`, `cy`, `width`, `height`)
- `GET /api/photos/:id`
- `POST /api/photos/upload` (upload individual ou múltiplo)
- `POST /api/photos`, `PUT /api/photos/:id`, `DELETE /api/photos/:id`
- `GET /api/photos/search?q=termo`
- `GET /api/categories`, `POST /api/categories`
- `GET /api/collections`, `POST /api/collections`
- `GET /api/health`
- `GET /api/ready` (verifica a conexão com o banco)
