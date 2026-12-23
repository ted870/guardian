-- Mots à bloquer choisis par le parent dans l'espace parent web.
-- Ils sont envoyés aux téléphones de la famille à chaque synchronisation ;
-- un écran qui contient l'un d'eux est masqué. Ce sont les mots du parent,
-- jamais le texte vu par l'enfant.
CREATE TABLE blocked_words (
  family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  word TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  PRIMARY KEY (family_id, word)
);
