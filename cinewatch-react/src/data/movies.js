// Dados simulados (iguais ao protótipo HTML). Quando a API estiver conectada,
// estes dados deixam de ser usados.
export const grad = (a, b) => `linear-gradient(160deg,${a},${b})`

export const initialMovies = [
  { id: 'tt0145487', t: 'Homem-Aranha', y: 2002, m: 121, n: 7.4, c: grad('#c0392b', '#1b2a6b'), d: 'Sam Raimi', e: 'Tobey Maguire, Kirsten Dunst, Willem Dafoe', s: 'Um estudante tímido é picado por uma aranha geneticamente modificada e passa a ter poderes extraordinários.', v: 0 },
  { id: 'tt10872600', t: 'Homem-Aranha: Sem Volta Para Casa', y: 2021, m: 148, n: 8.2, c: grad('#e67e22', '#2c1a5a'), d: 'Jon Watts', e: 'Tom Holland, Zendaya, Benedict Cumberbatch', s: 'Peter Parker pede ajuda ao Doutor Estranho e abre o multiverso.', v: 1 },
  { id: 'tt5433140', t: 'Velozes e Furiosos 10', y: 2023, m: 141, n: 5.8, c: grad('#555', '#111'), d: 'Louis Leterrier', e: 'Vin Diesel, Jason Momoa, Michelle Rodriguez', s: 'Dom Toretto enfrenta um inimigo que quer vingança contra toda a sua família.', v: 0 },
  { id: 'tt6263850', t: 'Deadpool & Wolverine', y: 2024, m: 128, n: 7.6, c: grad('#d62828', '#f4c430'), d: 'Shawn Levy', e: 'Ryan Reynolds, Hugh Jackman', s: 'Wade Wilson é recrutado pela AVT e forma uma dupla improvável com Wolverine.', v: 0 },
  { id: 'tt6857112', t: 'Nós', y: 2019, m: 116, n: 6.8, c: grad('#7a0f1a', '#050505'), d: 'Jordan Peele', e: 'Lupita Nyong’o, Winston Duke', s: 'Uma família é atacada por sombras sinistras que são cópias deles mesmos.', v: 1 },
  { id: 'tt6208148', t: 'Branca de Neve', y: 2025, m: 109, n: 1.6, c: grad('#2e7d32', '#f9a825'), d: 'Marc Webb', e: 'Rachel Zegler, Gal Gadot', s: 'Uma jovem princesa foge da rainha má e encontra abrigo com sete anões.', v: 0 },
  { id: 'tt22022452', t: 'Flow', y: 2024, m: 84, n: 7.9, c: grad('#0b1d3a', '#2d6cdf'), d: 'Gints Zilbalodis', e: 'Animação sem diálogos', s: 'Um gato precisa sobreviver a uma enchente em um barco com outros animais.', v: 1 },
  { id: 'tt0000001', t: 'Um Dia…', y: 2025, m: 110, n: 6.5, c: grad('#f08a24', '#2a6a3a'), d: 'A definir', e: 'A definir', s: 'Substitua pelos dados reais vindos da API.', v: 0 },
  { id: 'tt0000002', t: 'Farejando Vingança 2', y: 2025, m: 118, n: 6.1, c: grad('#1f6f8b', '#e07a2f'), d: 'A definir', e: 'A definir', s: 'Substitua pelos dados reais vindos da API.', v: 0 },
  { id: 'tt11304740', t: 'Mufasa: O Rei Leão', y: 2024, m: 118, n: 6.5, c: grad('#c9a24a', '#3b6ea8'), d: 'Barry Jenkins', e: 'Aaron Pierre, Kelvin Harrison Jr.', s: 'A história de origem de Mufasa, de órfão a rei das Terras do Reino.', v: 0 },
]

// Busca simulada (no futuro: OMDb via BFF/API)
export const searchDb = [
  ['tt0468569', 'Batman: O Cavaleiro das Trevas', 2008, '#1c1c2e', '#4a4a6a'],
  ['tt1375666', 'A Origem', 2010, '#1d3557', '#a8dadc'],
  ['tt0111161', 'Um Sonho de Liberdade', 1994, '#6b4f2a', '#d9c9a3'],
  ['tt0816692', 'Interestelar', 2014, '#0b132b', '#e07a2f'],
]
