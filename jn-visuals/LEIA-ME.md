# JN VISUALS: guia passo a passo

Não precisas de saber programar. Segue os passos pela ordem.

## 1. Criar a base de dados (Supabase)
1. Vai a https://supabase.com, cria conta e carrega em **New project**. Escolhe um nome e uma palavra-passe e espera 1-2 minutos.
2. No menu da esquerda abre **SQL Editor** → **New query**.
3. Abre o ficheiro `supabase.sql`, copia tudo, cola no editor e carrega em **Run**. Deve aparecer "Success".
4. Abre **Authentication** → **Users** → **Add user** → **Create new user**. Escreve o teu email e uma palavra-passe forte. Marca "Auto Confirm User". Este é o teu login de administrador.
5. Ainda em **Authentication**, abre **Sign In / Providers** (ou **Settings**) e **desliga a opção "Allow new users to sign up"**. Passo importante: assim ninguém além de ti consegue criar conta.
6. Abre **Project Settings** → **API** (ou **Data API**). Copia o **Project URL** e a chave **anon public**.

## 2. Preencher os teus dados
Abre `js/config.js` num editor de texto (o Bloco de Notas serve) e substitui os 4 valores:
- `SUPABASE_URL`: o Project URL
- `SUPABASE_ANON_KEY`: a chave anon public (é segura de ficar no site, a proteção está nas regras do SQL)
- `WHATSAPP`: o teu número com indicativo e só números (ex.: 351912345678)
- `INSTAGRAM`: o teu username ou o link do perfil

Põe a tua logo em `assets/logo.png`. Enquanto não existir, o site mostra o texto JN VISUALS.

## 3. Publicar (GitHub + Vercel)
1. Cria conta em https://github.com → **New repository** → nome `jn-visuals`.
2. Carrega em **uploading an existing file** e arrasta todos os ficheiros e pastas deste projeto. Carrega em **Commit changes**.
3. Cria conta em https://vercel.com (podes entrar com o GitHub) → **Add New… → Project** → escolhe o repositório `jn-visuals` → **Deploy**. Não mudes nenhuma definição.
4. Passado um minuto tens o link do teu site.

## 4. Usar a administração
- Vai a `o-teu-site.vercel.app/admin.html` e entra com o email e palavra-passe do passo 1.4.
- **Portfólio**: preenche título, descrição, escolhe a imagem (máx. 5 MB) e guarda. Podes editar e eliminar.
- **Feedbacks**: elimina spam ou conteúdo inadequado.
- Para atualizar o site depois de mudares um ficheiro, volta a enviá-lo no GitHub. A Vercel republica sozinha.

## Como funciona a proteção
- Feedbacks: 2-60 caracteres no nome, 10-500 no texto, sem datas futuras, sem textos repetidos do mesmo nome, máximo de 5 envios por minuto e campo-armadilha para robôs. Estas regras estão na base de dados, por isso não se contornam.
- Só o utilizador autenticado (tu) consegue eliminar feedbacks e gerir o portfólio.
- O contador lê o total real da tabela, sem números inventados.

## Trava de "Inspecionar"
O ficheiro `js/protect.js` bloqueia o botão direito, F12, Ctrl+Shift+I/J/C e Ctrl+U. É só dissuasão: quem souber consegue sempre abrir as ferramentas do navegador, porque o código de um site é enviado ao visitante. A segurança real está nas regras do Supabase (só tu podes eliminar e editar). Para a desativares, apaga a linha `protect.js` do `index.html` e do `admin.html`.
