<h1 align="center">Notas</h1>

<p align="center">Bloco de notas da ZinidTech: simples, rápido e sem internet. App Android e de desktop para Linux e Windows.</p>

## O que faz

- Escreve notas com título e texto, com salvamento automático (não tem botão Salvar).
- Fixa as notas importantes no topo.
- Busca em todas as notas, destacando o termo encontrado.
- Apagar mostra um aviso com **Desfazer**.
- Exporta e importa uma cópia das notas (arquivo `.json`) para levar a outro aparelho. No Android, a cópia vai para a área de transferência.
- Tudo fica no aparelho, sem conta e sem internet.
- Atalhos no desktop: `Ctrl+N` nova nota, `Esc` volta para a lista.

## Estrutura

```
notas/
├── index.html, app.js, style.css    o app
├── icone.svg                        ícone usado dentro do app (gerado)
├── design/padrao/                   padrão visual dos apps da ZinidTech (cópia): cores, fonte Inter, componentes
├── design/icones/                   ícones no estilo do pacote (gerar-icones.py)
├── capacitor.config.json            app Android com.rayandiniz.notas
├── scripts/copiar-web.mjs           copia o app e o padrão para www/
├── android/                         projeto Android gerado pelo Capacitor
├── electron/main.cjs                janela do app de desktop (Linux e Windows)
├── build/                           ícones do desktop (icon.png e icon.ico)
├── .github/workflows/               gera o APK e os apps de desktop no GitHub Actions
└── versao-antiga/                   o projeto React + Express de 2021, guardado como estava
```

## Baixar o APK de teste

No celular, abra https://github.com/RayanDiniz/notas/releases/download/teste/notas-teste.apk e instale (o Android pede para permitir apps desta fonte).
O link é sempre o mesmo e traz a versão mais nova da `main`. Cada versão nova instala por cima da anterior, sem perder os dados.
É uma versão de teste, não a da loja.

## Gerar os apps

**Pelo GitHub:** cada push na branch `main` (ou na `apps-zinidtech`) roda dois workflows. Os arquivos ficam em Actions → execução → Artifacts:
- "APK Android (debug)": `notas-debug-apk`
- "Apps de desktop (Linux e Windows)": `notas-linux` (AppImage e .deb) e `notas-windows` (instalador e portátil)

**No seu PC** (Node 24; para o Android também JDK 21 e Android SDK):

```bash
npm install
npm run desktop            # abre o app no PC
npm run android:apk        # APK em android/app/build/outputs/apk/debug/app-debug.apk
npm run desktop:linux      # instaláveis em dist/
npm run desktop:windows
```

**Ícones:** veja `design/icones/ESTILO.md`. Depois de mudar um glifo, rode `npm run icones`.

**Padrão visual:** veja `design/padrao/PADRAO-VISUAL.md`. É uma cópia do padrão comum dos apps simples da ZinidTech; mude o padrão em todos os apps juntos.
