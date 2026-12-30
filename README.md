# ingredient
repository for ingredient project

## Deploy na Cloudflare Workers

Workflow reutilizável ([`.github/workflows/cloudflare-deploy.yml`](.github/workflows/cloudflare-deploy.yml)) para build e deploy de um ingredient (remote Module Federation, Vite) em Workers static assets.

| Evento no ingredient | O que roda | Environment |
| --- | --- | --- |
| Pull request | checks, build, `wrangler versions upload` e comentário com a URL de preview do `remoteEntry.js` | `preview` |
| Push na branch padrão | checks, build, `wrangler deploy` | `production` |
| Outro evento ou branch | checks e build, sem publicar | `preview` |

PRs de fork e do dependabot não recebem secrets: rodam os checks e pulam o upload.

### Adotar em um ingredient (novo ou existente)

1. Copie de [`templates/cloudflare/`](templates/cloudflare):

   | Arquivo | Destino no ingredient |
   | --- | --- |
   | `deploy.yml` | `.github/workflows/deploy.yml` (substitui o anterior) |
   | `wrangler.jsonc` | `wrangler.jsonc` (troque o `name`) |
   | `_headers` | `public/_headers` |

2. Adicione `.wrangler` ao `.gitignore` e aos `ignores` do `eslint.config.js` (e ao `.prettierignore`, se o Prettier reclamar).
3. O ingredient precisa de `package-lock.json`, `.nvmrc` e dos scripts `build`, `lint`, `format:check`, `typecheck` e `test`. Para pular um check, passe o input correspondente como `''`.
4. Crie os secrets e as variables abaixo e faça o primeiro deploy.

O `deploy.yml` precisa declarar `permissions` (`contents: read` e `pull-requests: write`): o workflow reutilizável não declara nenhuma e usa as que o chamador conceder.

`working-directory` precisa ter o próprio `package-lock.json` e `.nvmrc`. Monorepo com npm workspaces e lockfile só na raiz não funciona com um `working-directory` diferente de `.`.

Se a branch protection exige o check `build-deploy`, o nome passa a ser `deploy / build-deploy`.

### Inputs

| Input | Default | Uso |
| --- | --- | --- |
| `node-version-file` | `.nvmrc` | relativo a `working-directory` |
| `working-directory` | `.` | pasta com `package.json`, `package-lock.json` e `wrangler.jsonc` |
| `build-command` | `npm run build` | |
| `lint-command` | `npm run lint` | `''` pula |
| `format-command` | `npm run format:check` | `''` pula |
| `typecheck-command` | `npm run typecheck` | `''` pula |
| `test-command` | `npm test` | `''` pula |
| `e2e-command` | `''` | roda depois do build; ex.: `npx playwright install --with-deps chromium && npm run test:e2e` |
| `worker-name` | nome do repositório | título e marcador do comentário de preview |

O nome do Worker publicado e a pasta de saída vêm do `wrangler.jsonc` (`name` e `assets.directory`), não de inputs.

### Secrets, variables e environments

| Nome | Tipo | Conteúdo |
| --- | --- | --- |
| `INGREDIENT_TOKEN` | secret | API token da Cloudflare com permissão de editar Workers |
| `CLOUDFLARE_ACCOUNT_ID` | secret | ID da conta Cloudflare |
| `VITE_*` | variable | configuração do build do ingredient |

- **Secrets:** podem ficar na organização, no repositório ou nos environments; havendo o mesmo nome, o do environment vence. Mesmo o secret de environment precisa ser passado pelo chamador (`secrets: inherit` ou pelo nome); sem isso chega vazio, sem erro. No plano Free, secrets da organização só valem para repositórios **públicos**: um repositório privado precisa deles no próprio repo.
- **`secrets: inherit`:** só funciona quando o chamador está na mesma organização ou enterprise. De fora da `0xHackerSpace`, passe os dois secrets pelo nome em `secrets:`.
- **Variables:** o contexto `vars` dentro do workflow reutilizável é o do repositório **chamador**. Toda variable cujo nome começa com `VITE_` é exportada para o build, sem precisar declarar nada no `deploy.yml`. Use os environments `preview` e `production` quando o valor mudar entre eles. Não passe `vars` de environment por `with:`: o job chamador não aceita `environment` e não enxerga esses valores.
- **Environments:** `preview` e `production` são criados pelo GitHub na primeira execução; crie antes, em Settings > Environments, se for guardar variables ou secrets neles.
- Valores `VITE_*` vão para o bundle público. Nunca coloque segredo neles.

Referências: [reusar workflows](https://docs.github.com/en/actions/how-tos/reuse-automations/reuse-workflows) e [variables](https://docs.github.com/en/actions/reference/workflows-and-actions/variables).

### Primeiro deploy

O `wrangler versions upload` da PR falha se o Worker ainda não existe (`You cannot upload a new version of a Worker that does not yet exist`). Crie-o uma vez, na raiz do ingredient:

```bash
npm ci
npm run build # com as VITE_* de produção no ambiente
npx wrangler@4.176.0 login
npx wrangler@4.176.0 deploy
```

### Registrar no wrapper

No repositório `IanOliv/wrapper`, ajuste o `entry` do remote em `remotes-manifest/remotes.manifest.json`:

```json
"entry": "https://<nome-do-worker>.0xhackerspace.workers.dev/remoteEntry.js"
```

Confira que a URL responde 200 com `Access-Control-Allow-Origin: *`.

### Versões

O ingredient fixa a versão em `uses: ...@v1`, então mudanças na `main` deste repositório não chegam até a tag andar.

- `v1.x` (ex.: `v1.1`): tag fixa de cada release.
- `v1`: tag móvel, aponta para o último `v1.x` compatível.
- Mudança incompatível (input removido ou renomeado, secret novo obrigatório): criar `v2`; o ingredient troca a referência quando quiser.

```bash
git tag v1.1 && git push origin v1.1
git tag -f v1 v1.1 && git push -f origin v1
```

Não há entrada em `0xHackerSpace/.github/workflow-templates` por enquanto: exigiria manter um segundo repositório para um chamador de poucas linhas. Reavaliar se os ingredients passarem a ser criados pela aba "Actions > New workflow".
