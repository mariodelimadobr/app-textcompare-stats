# TextCompare & Stats

Uma ferramenta minimalista, rápida e **100% livre de anúncios** para contar caracteres, analisar estatísticas de texto em tempo real e comparar diferenças lado a lado (diff) diretamente no navegador.

Criado para quem quer produtividade sem pop-ups, banners ou rastreadores.

---

## ✨ Recursos

- **Estatísticas em tempo real** logo abaixo de cada campo:
  - Caracteres
  - Palavras
  - Letras (com suporte a acentuação e caracteres Unicode)
  - Números
  - Caracteres especiais
  - Linhas
  - Espaços em branco duplicados (com destaque visual de alerta)
- **Comparador de textos (Diff) lado a lado**:
  - Algoritmo próprio baseado em LCS (Longest Common Subsequence)
  - Destaque de linhas adicionadas, removidas e alteradas
  - Destaque inline das palavras modificadas dentro de cada linha
  - Rolagem sincronizada entre os dois painéis
- **Edição rápida em um clique**:
  - Remover espaços duplicados
  - Remover linhas vazias
  - Remover espaços nas extremidades (*Trim*)
  - Inverter textos (*Switch texts*) e limpar tudo (*Clear all*)
- **Importação de arquivos**: botão *Open file...* e suporte a *drag-and-drop* (`.txt`, `.md`, `.csv`, `.json`, `.js`, `.html`, `.css`, `.xml`, `.log`, `.py`, `.sql`, `.ini`, etc.).
- **Tema Dark e Light**: preferência salva automaticamente no `localStorage`.
- **Responsivo**: adaptado para desktop, tablet e mobile.

---

## 📦 Versões disponíveis

Este repositório contém duas versões independentes em arquivo único (HTML + CSS + Vanilla JS):

1. **Versão com Ícones (Verde)**
   - Visual inspirado em ferramentas clássicas de comparação.
   - Utiliza **Font Awesome 5.15.4** via CDN para os ícones.
2. **Versão 100% Local / Offline (Slate & Indigo)**
   - **Zero dependências externas** (nenhum CDN, fonte ou biblioteca).
   - Processamento totalmente local: seus textos **nunca** são enviados para nenhum servidor.

---

## 🚀 Como usar

Você não precisa instalar nada nem rodar um servidor:

1. Faça o download ou clone este repositório:
   ```bash
   git clone https://github.com/mariodelimadobr/app-textcompare-stats.git
   ```
2. Abra o arquivo `index.html` da versão desejada diretamente no seu navegador.
3. Cole os textos, arraste arquivos ou clique em **Compare!** para visualizar as diferenças.

### Publicar online (opcional)
Como cada versão é um único arquivo `.html` estático, você pode hospedar facilmente no **GitHub Pages**, **Netlify**, **Vercel** ou em qualquer rota do seu próprio servidor.

---

## 🔒 Privacidade

Todo o processamento — contagem de caracteres, leitura de arquivos e comparação de textos — acontece exclusivamente no navegador do usuário (*client-side*).

---

## 📄 Licença

Uso livre! Sinta-se à vontade para usar, modificar, embutir em seus projetos e compartilhar com amigos.
