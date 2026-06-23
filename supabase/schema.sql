-- Tião Filmes — Database Schema
-- Execute no SQL Editor do Supabase: https://supabase.com/dashboard

CREATE TABLE IF NOT EXISTS providers (
  id SERIAL PRIMARY KEY,
  slug TEXT UNIQUE NOT NULL,
  name TEXT NOT NULL,
  color TEXT NOT NULL DEFAULT '#7c3aed',
  watchmode_source_id INTEGER
);

CREATE TABLE IF NOT EXISTS titles (
  id SERIAL PRIMARY KEY,
  watchmode_id INTEGER UNIQUE,
  title TEXT NOT NULL,
  overview TEXT DEFAULT '',
  poster_url TEXT,
  backdrop_url TEXT,
  vote_average REAL DEFAULT 0,
  release_date TEXT DEFAULT '',
  media_type TEXT NOT NULL CHECK (media_type IN ('movie', 'tv')),
  genres TEXT[] DEFAULT '{}',
  runtime INTEGER,
  seasons INTEGER,
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS title_providers (
  title_id INTEGER NOT NULL REFERENCES titles(id) ON DELETE CASCADE,
  provider_id INTEGER NOT NULL REFERENCES providers(id) ON DELETE CASCADE,
  PRIMARY KEY (title_id, provider_id)
);

CREATE INDEX IF NOT EXISTS idx_titles_media_type ON titles(media_type);
CREATE INDEX IF NOT EXISTS idx_titles_vote ON titles(vote_average DESC);
CREATE INDEX IF NOT EXISTS idx_title_providers_provider ON title_providers(provider_id);

-- Providers (streamings Brasil)
INSERT INTO providers (id, slug, name, color) VALUES
  (1, 'netflix', 'Netflix', '#E50914'),
  (2, 'prime', 'Prime Video', '#00A8E1'),
  (3, 'max', 'Max', '#002BE7'),
  (4, 'disney', 'Disney+', '#113CCF'),
  (5, 'apple', 'Apple TV+', '#000000'),
  (6, 'paramount', 'Paramount+', '#0064FF'),
  (7, 'globoplay', 'Globoplay', '#E30613'),
  (8, 'star', 'Star+', '#E30613')
ON CONFLICT (slug) DO NOTHING;

SELECT setval('providers_id_seq', (SELECT MAX(id) FROM providers));

-- Catálogo inicial (atualizado automaticamente pelo sync)
INSERT INTO titles (title, overview, poster_url, vote_average, release_date, media_type, genres, seasons) VALUES
  ('Breaking Bad', 'Um professor de química vira fabricante de metanfetamina.', NULL, 9.5, '2008', 'tv', ARRAY['Drama','Crime'], 5),
  ('Stranger Things', 'Crianças enfrentam forças sobrenaturais.', NULL, 8.7, '2016', 'tv', ARRAY['Ficção','Terror'], 4),
  ('O Poderoso Chefão', 'A saga da família Corleone.', NULL, 8.7, '1972', 'movie', ARRAY['Drama','Crime'], NULL),
  ('Interestelar', 'Exploradores viajam pelo espaço para salvar a humanidade.', NULL, 8.6, '2014', 'movie', ARRAY['Ficção','Drama'], NULL),
  ('Game of Thrones', 'Nobres disputam o Trono de Ferro.', NULL, 8.5, '2011', 'tv', ARRAY['Fantasia','Drama'], 8),
  ('Vingadores: Ultimato', 'Os heróis tentam reverter o estalo de Thanos.', NULL, 8.4, '2019', 'movie', ARRAY['Ação','Ficção'], NULL),
  ('La Casa de Papel', 'Assaltos elaborados à mando do Professor.', NULL, 8.2, '2017', 'tv', ARRAY['Ação','Crime'], 5),
  ('Cidade de Deus', 'Violência no Rio vista por Buscapé.', NULL, 8.6, '2002', 'movie', ARRAY['Drama','Crime'], NULL),
  ('Round 6', 'Jogos mortais por dinheiro.', NULL, 8.0, '2021', 'tv', ARRAY['Thriller','Drama'], 2),
  ('Tropa de Elite', 'BOPE no Rio de Janeiro.', NULL, 8.0, '2007', 'movie', ARRAY['Ação','Crime'], NULL),
  ('The Last of Us', 'Pós-apocalipse com Joel e Ellie.', NULL, 8.8, '2023', 'tv', ARRAY['Drama','Ficção'], 1),
  ('Oppenheimer', 'A criação da bomba atômica.', NULL, 8.3, '2023', 'movie', ARRAY['Drama','História'], NULL),
  ('Wednesday', 'Wednesday Addams na Academia Nevermore.', NULL, 8.1, '2022', 'tv', ARRAY['Comédia','Terror'], 1),
  ('Duna: Parte Dois', 'Paul Atreides une-se aos Fremen.', NULL, 8.5, '2024', 'movie', ARRAY['Ficção','Aventura'], NULL),
  ('The Boys', 'Heróis corruptos vs vigilantes.', NULL, 8.4, '2019', 'tv', ARRAY['Ação','Ficção'], 4),
  ('Arcane', 'Irmãs em Piltover e Zaun.', NULL, 9.0, '2021', 'tv', ARRAY['Animação','Ação'], 2),
  ('Central do Brasil', 'Dora ajuda menino a achar o pai.', NULL, 8.0, '1998', 'movie', ARRAY['Drama'], NULL),
  ('O Auto da Compadecida', 'João Grilo e Chicó no sertão.', NULL, 8.4, '2000', 'movie', ARRAY['Comédia'], NULL),
  ('Black Mirror', 'Lado sombrio da tecnologia.', NULL, 8.5, '2011', 'tv', ARRAY['Ficção','Thriller'], 6),
  ('Parasita', 'Família pobre infiltra família rica.', NULL, 8.5, '2019', 'movie', ARRAY['Drama','Thriller'], NULL)
ON CONFLICT DO NOTHING;

-- Relacionar títulos com streamings (exemplos)
INSERT INTO title_providers (title_id, provider_id)
SELECT t.id, p.id FROM titles t, providers p
WHERE t.title = 'Breaking Bad' AND p.slug IN ('netflix', 'prime')
ON CONFLICT DO NOTHING;

INSERT INTO title_providers (title_id, provider_id)
SELECT t.id, p.id FROM titles t, providers p
WHERE t.title = 'Stranger Things' AND p.slug = 'netflix'
ON CONFLICT DO NOTHING;

INSERT INTO title_providers (title_id, provider_id)
SELECT t.id, p.id FROM titles t, providers p
WHERE t.title IN ('O Poderoso Chefão', 'Interestelar', 'Cidade de Deus', 'Parasita') AND p.slug IN ('netflix', 'prime')
ON CONFLICT DO NOTHING;

INSERT INTO title_providers (title_id, provider_id)
SELECT t.id, p.id FROM titles t, providers p
WHERE t.title = 'Game of Thrones' AND p.slug IN ('max', 'prime')
ON CONFLICT DO NOTHING;

INSERT INTO title_providers (title_id, provider_id)
SELECT t.id, p.id FROM titles t, providers p
WHERE t.title = 'Vingadores: Ultimato' AND p.slug = 'disney'
ON CONFLICT DO NOTHING;

INSERT INTO title_providers (title_id, provider_id)
SELECT t.id, p.id FROM titles t, providers p
WHERE t.title IN ('La Casa de Papel', 'Round 6', 'Wednesday', 'Arcane', 'Black Mirror') AND p.slug = 'netflix'
ON CONFLICT DO NOTHING;

INSERT INTO title_providers (title_id, provider_id)
SELECT t.id, p.id FROM titles t, providers p
WHERE t.title IN ('Tropa de Elite', 'Central do Brasil', 'O Auto da Compadecida') AND p.slug IN ('globoplay', 'netflix', 'prime')
ON CONFLICT DO NOTHING;

INSERT INTO title_providers (title_id, provider_id)
SELECT t.id, p.id FROM titles t, providers p
WHERE t.title IN ('The Last of Us', 'The Boys', 'Duna: Parte Dois') AND p.slug IN ('max', 'prime')
ON CONFLICT DO NOTHING;

INSERT INTO title_providers (title_id, provider_id)
SELECT t.id, p.id FROM titles t, providers p
WHERE t.title = 'Oppenheimer' AND p.slug IN ('prime', 'netflix')
ON CONFLICT DO NOTHING;

-- Tabela de controle de sync
CREATE TABLE IF NOT EXISTS sync_log (
  id SERIAL PRIMARY KEY,
  started_at TIMESTAMPTZ DEFAULT NOW(),
  finished_at TIMESTAMPTZ,
  titles_added INTEGER DEFAULT 0,
  titles_updated INTEGER DEFAULT 0,
  status TEXT DEFAULT 'running',
  message TEXT
);

-- Permissões de leitura pública (app no celular)
ALTER TABLE providers ENABLE ROW LEVEL SECURITY;
ALTER TABLE titles ENABLE ROW LEVEL SECURITY;
ALTER TABLE title_providers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Leitura pública providers" ON providers FOR SELECT USING (true);
CREATE POLICY "Leitura pública titles" ON titles FOR SELECT USING (true);
CREATE POLICY "Leitura pública title_providers" ON title_providers FOR SELECT USING (true);
