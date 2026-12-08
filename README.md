# Entrelaços Atelier

Landing page do ateliê de roupas de mesa. Site estático (Vite, sem framework), com pedidos pelo WhatsApp.

## Rodar

```
npm install
npm run dev      # desenvolvimento
npm run build    # gera a pasta dist/, pronta para publicar em qualquer hospedagem
```

## Onde mexer

| Para mudar | Arquivo |
|---|---|
| Telefone, preços, mesas e opções do pedido | `src/dados.js` |
| Textos das seções | `index.html` |
| Cores, fontes e layout | `src/estilo.css` |
| Fitas da abertura (WebGL) | `src/fitas.js` |
| Desenho da mesa e mensagem do pedido | `src/pedido.js` |

Para trocar uma foto, use 4:5 (por exemplo 1200 x 1500) em `public/fotos/` e atualize largura e altura em `src/dados.js`.

Os tecidos em `public/tecidos/` são gerados por `scripts/tecidos.py`; os recortes das fotos, por `scripts/fotos.py` (os dois pedem Python com pillow e numpy). A identidade visual está em `identidade/`.
