# Oikawa Flores — React

React + Vite + Firebase Firestore. Controle de produção de flores por lote.

## Rodar localmente

```bash
npm install
npm run dev
```

## v1.3 — visual

Mesmo estilo do sistema original (azul, cartão claro, botões simples), com acabamento melhor: campos e botões maiores
para toque, hover/foco, animações suaves (respeitam "reduzir movimento"), tabela mais limpa e histórico com resumo.
Sem emojis na interface.

## O que mudou na v1.1

**Back end**
- Cache offline do Firestore: lotes salvos sem internet entram numa fila e sincronizam sozinhos.
- Removido o `_ping` que gravava no banco a cada abertura do app.
- Login anônimo do Firebase + `firestore.rules` (só cria lotes com formato válido; sem editar/apagar).
- Configuração via `.env` (`.env.example`), com fallback para o projeto atual.
- Aviso à planilha só depois que o Firestore confirma o lote (também funciona após voltar a internet).
- Novo campo `dia` (AAAA-MM-DD) nos lotes; histórico consulta por dia.

**Front end**
- Lote em andamento é salvo no aparelho (não se perde ao recarregar) e aparece como "Continuar lote".
- Botão "voltar" do celular funciona entre as telas (navegação por hash).
- Mesma variedade + tamanho soma na mesma linha; quantidade editável (+ / − / digitar).
- "Desfazer" ao remover um item; descartar lote com confirmação.
- Histórico por data, com resumo do dia por variedade/tamanho.
- Código reorganizado: hooks `useLote`, `useAlert`, `useHashScreen`; sem eventos globais.
- Acessibilidade (rótulos, Esc nos modais, foco) e fallback quando o logo não existe.

## Publicar as regras do Firestore (ordem importa)

1. Firebase Console → Authentication → Sign-in method → ative **Anônimo**.
2. Abra o app uma vez e confira que o histórico carrega.
3. Console → Firestore → Regras → cole o conteúdo de `firestore.rules` → Publicar.

> Se o Apps Script da planilha lê o Firestore sem autenticação (API pública), as regras novas vão bloqueá-lo.
> Teste a planilha depois de publicar; se quebrar, ajuste o script para usar uma conta de serviço.

## Logo

A logo está em `public/img/logo.2.png` (favicon em `public/favicon.png`).
