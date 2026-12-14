-- GUARDIAN : approbation à distance.
-- Le serveur ne garde que ce qu'il faut pour relier l'enfant au parent :
-- jamais le contenu vu par l'enfant, jamais son nom de famille ni son adresse.

-- Un espace parent. Le parent est reconnu par un jeton secret gardé dans son
-- navigateur ; le serveur n'en stocke que l'empreinte SHA-256.
CREATE TABLE families (
  id TEXT PRIMARY KEY,
  token_hash TEXT NOT NULL UNIQUE,
  created_at INTEGER NOT NULL,
  -- Empreinte digitale (passkey WebAuthn) qui confirme chaque accord, si le parent l'active.
  passkey_id TEXT,
  passkey_public_key TEXT,
  passkey_alg INTEGER,
  -- Défi WebAuthn en cours (usage unique, valable 2 minutes).
  challenge TEXT,
  challenge_expires INTEGER
);

-- Code à 6 chiffres affiché au parent, tapé sur le téléphone de l'enfant.
CREATE TABLE pairing_codes (
  code TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  expires_at INTEGER NOT NULL
);

-- Téléphone d'enfant relié à un espace parent.
CREATE TABLE devices (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  created_at INTEGER NOT NULL,
  last_seen INTEGER,
  app_version TEXT,
  vpn_on INTEGER,
  screen_on INTEGER,
  last_cut_at INTEGER
);
CREATE INDEX devices_family ON devices(family_id);

-- Demande de l'enfant : ouvrir le mode Parent, ou débloquer un site.
CREATE TABLE requests (
  id TEXT PRIMARY KEY,
  family_id TEXT NOT NULL REFERENCES families(id) ON DELETE CASCADE,
  device_id TEXT NOT NULL REFERENCES devices(id) ON DELETE CASCADE,
  kind TEXT NOT NULL CHECK (kind IN ('parent_mode', 'site')),
  site TEXT,
  message TEXT,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'refused')),
  minutes INTEGER,
  verified INTEGER NOT NULL DEFAULT 0,
  created_at INTEGER NOT NULL,
  decided_at INTEGER,
  applied_at INTEGER
);
CREATE INDEX requests_family ON requests(family_id, created_at);
CREATE INDEX requests_device ON requests(device_id, created_at);

-- Limites anti-abus (création d'espaces, essais de code de liaison).
CREATE TABLE throttle (
  key TEXT PRIMARY KEY,
  window_start INTEGER NOT NULL,
  count INTEGER NOT NULL
);
