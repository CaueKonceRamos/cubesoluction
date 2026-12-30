# CubeSolver

Aplicação web para escanear, montar manualmente e resolver um cubo mágico 3x3.

## Executar localmente

```bash
npm install
npm run dev
```

Acesse `http://localhost:3000`.

## Build de produção

```bash
npm run build
npm start
```

O reconhecimento visual utiliza `getUserMedia` e Canvas API no navegador. O motor de resolução roda localmente com `cubejs`. Para usar a câmera em produção, hospede em HTTPS.
