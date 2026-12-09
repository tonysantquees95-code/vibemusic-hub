// Catálogo de serviços do VibeMusic Hub.
// Cada serviço abre o player OFICIAL na web; o app nunca vê a senha do usuário.
module.exports = [
  { id: 'deezer',  name: 'Deezer',        m: 'D',  c: '#9b3dff', url: 'https://www.deezer.com/br/', d: 'Músicas, podcasts e o Flow.' },
  { id: 'spotify', name: 'Spotify',       m: 'S',  c: '#1a9f4b', url: 'https://open.spotify.com/', d: 'Playlists, podcasts e Connect.' },
  { id: 'ytm',     name: 'YouTube Music', m: 'Y',  c: '#e0243a', url: 'https://music.youtube.com/', d: 'Clipes, álbuns e mixes.' },
  { id: 'tidal',   name: 'Tidal',         m: 'T',  c: '#0f9fb0', url: 'https://listen.tidal.com/', d: 'Áudio em alta qualidade.' },
  { id: 'amz',     name: 'Amazon Music',  m: 'A',  c: '#2b86d9', url: 'https://music.amazon.com.br/', d: 'Para quem já usa Prime.' },
  { id: 'apple',   name: 'Apple Music',   m: 'A',  c: '#e84868', url: 'https://music.apple.com/br/', d: 'Biblioteca e rádios ao vivo.' },
  { id: 'sc',      name: 'SoundCloud',    m: 'SC', c: '#e8620c', url: 'https://soundcloud.com/', d: 'Independentes e remixes.' },
  { id: 'qobuz',   name: 'Qobuz',         m: 'Q',  c: '#3b6cf0', url: 'https://play.qobuz.com/', d: 'Hi-res e álbuns completos.' }
];
