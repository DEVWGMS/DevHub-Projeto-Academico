# DevHub — Portal de Projetos (Trabalho Prático 2)

## Sobre o projeto
O DevHub é um portal para apresentar projetos de desenvolvimento. Nesta etapa a aplicação usa **JSON Server** como back end (API REST), com login e cadastro de usuários, pesquisa, favoritos e área administrativa (CRUD).

## Autor
- **Nome:** Wallace Gabriel Moreira da Silva
- **Curso:** Bacharelado em Sistemas de Informação (PUC Minas)

## Tecnologias
HTML5, CSS3, JavaScript, Bootstrap 5.3, Chart.js 4 e JSON Server 0.17.

## Funcionalidades
- Carrossel de destaques e cards de projetos carregados da API (`/projetos`).
- **Pesquisa** por título ou descrição (limpar o campo volta a exibir todos).
- **Login e cadastro** de usuários (`/usuarios`), com sessão em `sessionStorage`; o menu muda conforme o usuário (Login/Logout, Favoritos, Cadastro).
- **Favoritos** (coração vazado/preenchido) nos cards e na página de detalhes, persistidos em `/favoritos`, e página **Meus favoritos**.
- **CRUD de projetos** (inserir, alterar, excluir, listar), visível apenas para usuários com `"admin": true`.
- **Visualização avançada**: gráficos de tecnologias e categorias (Chart.js).
- Página de detalhes dinâmica (`detalhes.html?id=1`) e layout responsivo.

## Como executar
```bash
npm install
npm start
```
Acesse **http://localhost:3000** (o JSON Server serve a pasta `public`).

## Usuários de teste
| login | senha | perfil |
|-------|-------|--------|
| admin | 123   | administrador |
| user  | 123   | comum |

Para tornar outro usuário administrador, edite `db/db.json` e defina `"admin": true`.

## Estrutura
```text
db/db.json          dados (usuarios, projetos, favoritos)
public/             front end (index, detalhes, login, cadastro_usuario, favoritos, cadastro_itens)
public/js/          comum.js (sessão, menu, favoritos), app.js, detalhes.js, login.js, favoritos.js, admin.js
public/css/style.css
package.json
.gitignore
```

## Dependências externas (CDN)
Bootstrap e Chart.js são carregados via jsDelivr; é necessário internet durante a execução.
