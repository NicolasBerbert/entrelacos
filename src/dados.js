// Tudo o que muda no dia a dia do ateliê fica aqui: contato, preços e mesas.
export const TELEFONE = '5544988674344';
export const zap = (msg) => `https://wa.me/${TELEFONE}?text=${encodeURIComponent(msg)}`;

export const PRECOS = { jogo: 24.9, guardanapo: 19.9, porta: 10, trilho: 44.9 };

// fotos: [arquivo, largura, altura]. Todas em 4:5.
export const MESAS = [
  { id: 'xadrez-rosa', nome: 'Xadrez rosa', tecido: 'xadrez-rosa', cor: '#EFD9C8', escala: 620, fotos: [['xadrez-rosa', 720, 900], ['xadrez-rosa-2', 643, 803]], pecas: 'Jogo americano xadrez, guardanapo cru e porta-guardanapo de flor.' },
  { id: 'folhagem-marinho', nome: 'Folhagem marinho', tecido: 'folhagem-marinho', cor: '#1B2031', escala: 620, fotos: [['folhagem-marinho', 556, 695], ['folhagem-marinho-2', 600, 750]], pecas: 'Jogo americano marinho com pesponto claro, guardanapo azul e porta-guardanapo de corda.' },
  { id: 'listras', nome: 'Listras', tecido: 'listras', cor: '#A8A398', escala: 700, fotos: [['listras', 800, 1000], ['listras-2', 640, 800]], pecas: 'Redondo fendi, trilho, guardanapo listrado e porta-guardanapo de madeira.' },
  { id: 'salvia', nome: 'Sálvia', tecido: 'poa-salvia', cor: '#B5BDA2', escala: 620, fotos: [['salvia', 530, 662]], pecas: 'Jogo americano liso com pesponto, guardanapo de poá e porta-guardanapo de flor.' },
  { id: 'folhagem-fendi', nome: 'Folhagem fendi', tecido: 'folhagem-fendi', cor: '#8D8577', escala: 620, fotos: [['folhagem-fendi', 640, 800]], pecas: 'Jogo americano dupla face, guardanapo fendi e porta-guardanapo de madeira.' },
  { id: 'vichy', nome: 'Vichy azul', tecido: 'vichy-azul', cor: '#B9C7DC', escala: 768, fotos: [['vichy', 640, 800]], pecas: 'Jogo americano cru, guardanapo vichy e porta-guardanapo trançado.' },
  { id: 'poa', nome: 'Poá com laço', tecido: 'poa-fendi', cor: '#857C6D', escala: 768, fotos: [['poa', 640, 800], ['poa-2', 700, 875]], pecas: 'Redondo de poá, trilho e guardanapo cru dobrado em laço.' },
  { id: 'trancado', nome: 'Trançado e preto', tecido: 'trancado', cor: '#8E9484', escala: 768, fotos: [['trancado', 576, 720]], pecas: 'Jogo americano de estampa trançada, guardanapo preto e porta-guardanapo de corda.' },
  { id: 'cru-preto', nome: 'Cru e preto', tecido: 'cru', cor: '#DED5C6', escala: 620, fotos: [['cru-preto', 640, 800]], pecas: 'Jogo americano cru com pesponto, guardanapo preto e porta-guardanapo de corda.' },
];

// Opções do "Ponha a mesa"
export const JOGOS = [['folhagem-marinho', 'Folhagem marinho'], ['xadrez-rosa', 'Xadrez rosa'], ['salvia', 'Sálvia'], ['trancado', 'Trançado'], ['folhagem-fendi', 'Folhagem fendi'], ['cru', 'Cru']];
export const GUARDANAPOS = [['azul', 'Azul-claro'], ['algodao', 'Cru'], ['listras', 'Listrado'], ['vichy-azul', 'Vichy azul'], ['poa-salvia', 'Poá sálvia'], ['fendi', 'Fendi'], ['preto', 'Preto']];
export const PORTAS = [['corda', 'Corda'], ['flor', 'Flor'], ['madeira', 'Madeira'], ['trancado', 'Trançado'], ['sem', 'Sem']];
