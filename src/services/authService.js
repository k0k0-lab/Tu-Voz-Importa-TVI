// Pure JavaScript Authentication & Session Engine for TVI (Tu Voz Importa)
// Runs 100% client-side in JS with salted hashing, session tokens, and localStorage persistence.

const USERS_DB_KEY = 'tvi_js_auth_users_v1';
const SESSION_KEY = 'tvi_js_auth_session_v1';
const LEGACY_USERS_KEY = 'tvi_registered_students';
const LEGACY_SESSION_KEY = 'tvi_student_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 7; // 7 days

/**
 * Pure JS deterministic salted hash (FNV-1a + DJB2 64-bit mix)
 * Guarantees synchronous zero-dependency password hashing in any browser context.
 */
function hashPasswordJS(password, salt) {
  const input = `${salt}::tvi-salt-2026::${password}`;
  let h1 = 0x811c9dc5;
  let h2 = 5381;

  for (let i = 0; i < input.length; i++) {
    const ch = input.charCodeAt(i);
    h1 ^= ch;
    h1 = Math.imul(h1, 0x01000193);
    h2 = Math.imul(h2, 33) ^ ch;
  }

  const part1 = (h1 >>> 0).toString(16).padStart(8, '0');
  const part2 = (h2 >>> 0).toString(16).padStart(8, '0');
  return `tvi_js$${salt}$${part1}${part2}`;
}

function generateSalt(length = 8) {
  const chars = 'abcdefghijklmnopqrstuvwxyz0123456789';
  let out = '';
  for (let i = 0; i < length; i++) {
    out += chars[Math.floor(Math.random() * chars.length)];
  }
  return out;
}

function generateSessionToken() {
  return `tvi_tok_${Date.now().toString(36)}_${generateSalt(12)}`;
}

// Default JS seed accounts so returning/demo logins work out of the box
function buildSeedUsers() {
  const salt1 = 'seed2026';
  return [
    {
      id: 'stu_demo_01',
      alias: 'EstudianteTVI',
      nivel: 'secundaria',
      onboardingCompleted: true,
      avatar: '🎓',
      avatarImage: '',
      salt: salt1,
      passwordHash: hashPasswordJS('1234', salt1),
      fechaRegistro: '2026-11-26',
    },
  ];
}

function loadUsersDB() {
  try {
    const raw = localStorage.getItem(USERS_DB_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) {
        return parsed;
      }
    }

    // Migrate any legacy plain-text accounts cleanly into hashed JS records
    const legacyRaw = localStorage.getItem(LEGACY_USERS_KEY);
    const seed = buildSeedUsers();
    if (legacyRaw) {
      const legacyUsers = JSON.parse(legacyRaw);
      if (Array.isArray(legacyUsers)) {
        legacyUsers.forEach((lu, idx) => {
          if (lu?.alias && !seed.some((s) => s.alias.toLowerCase() === lu.alias.toLowerCase())) {
            const salt = generateSalt();
            seed.push({
              id: `stu_mig_${idx}_${Date.now().toString(36)}`,
              alias: lu.alias,
              nivel: lu.nivel || 'secundaria',
              avatar: lu.avatar || '🎓',
              avatarImage: lu.avatarImage || '',
              salt,
              passwordHash: hashPasswordJS(lu.password || '1234', salt),
              fechaRegistro: lu.fechaRegistro || new Date().toLocaleDateString('es-ES'),
            });
          }
        });
      }
    }

    localStorage.setItem(USERS_DB_KEY, JSON.stringify(seed));
    return seed;
  } catch {
    return buildSeedUsers();
  }
}

function saveUsersDB(users) {
  localStorage.setItem(USERS_DB_KEY, JSON.stringify(users));
}

function toPublicStudent(userRecord) {
  return {
    id: userRecord.id,
    alias: userRecord.alias,
    nivel: userRecord.nivel || '',
    onboardingCompleted: userRecord.onboardingCompleted !== false,
    avatar: userRecord.avatar || '🎓',
    avatarImage: userRecord.avatarImage || '',
    fechaRegistro: userRecord.fechaRegistro,
  };
}

function persistSession(userRecord) {
  const publicUser = toPublicStudent(userRecord);
  const sessionPayload = {
    token: generateSessionToken(),
    issuedAt: Date.now(),
    expiresAt: Date.now() + SESSION_TTL_MS,
    user: publicUser,
  };
  localStorage.setItem(SESSION_KEY, JSON.stringify(sessionPayload));
  return publicUser;
}

/**
 * Restore active JS session if token exists and is valid/unexpired.
 */
export function getActiveStudentSession() {
  try {
    const raw = localStorage.getItem(SESSION_KEY);
    if (raw) {
      const session = JSON.parse(raw);
      if (session?.token && session?.user?.alias && Date.now() < (session.expiresAt || 0)) {
        const users = loadUsersDB();
        const found = users.find(
          (u) => u.id === session.user.id || u.alias.toLowerCase() === session.user.alias.toLowerCase()
        );
        if (found) {
          return toPublicStudent(found);
        }
      }
      localStorage.removeItem(SESSION_KEY);
    }

    // Check legacy session fallback once
    const legacySessionRaw = localStorage.getItem(LEGACY_SESSION_KEY);
    if (legacySessionRaw) {
      const legacyUser = JSON.parse(legacySessionRaw);
      if (legacyUser?.alias) {
        const users = loadUsersDB();
        const found = users.find((u) => u.alias.toLowerCase() === legacyUser.alias.toLowerCase());
        if (found) {
          localStorage.removeItem(LEGACY_SESSION_KEY);
          return persistSession(found);
        }
      }
    }
    return null;
  } catch {
    localStorage.removeItem(SESSION_KEY);
    return null;
  }
}

/**
 * Pure JS Registration with alias uniqueness and salted password hash.
 */
export function registerStudentJS({ alias, password, avatar }) {
  const trimmedAlias = (alias || '').trim();
  const trimmedPass = (password || '').trim();

  if (trimmedAlias.length < 3) {
    return { ok: false, error: 'Ingresa un alias o apodo seguro de al menos 3 caracteres.' };
  }
  if (trimmedPass.length < 4) {
    return { ok: false, error: 'Ingresa una clave de al menos 4 caracteres para tu cuenta.' };
  }

  const users = loadUsersDB();
  if (users.some((u) => u.alias.toLowerCase() === trimmedAlias.toLowerCase())) {
    return { ok: false, error: 'Este alias ya está registrado. Por favor elige otro o inicia sesión.' };
  }

  const salt = generateSalt();
  const newUser = {
    id: `stu_${Date.now().toString(36)}_${generateSalt(4)}`,
    alias: trimmedAlias,
    nivel: '',
    onboardingCompleted: false,
    avatar: avatar || '🎓',
    avatarImage: '',
    salt,
    passwordHash: hashPasswordJS(trimmedPass, salt),
    fechaRegistro: new Date().toLocaleDateString('es-ES'),
  };

  users.push(newUser);
  saveUsersDB(users);
  const publicUser = persistSession(newUser);
  return { ok: true, user: publicUser };
}

/**
 * Marks the one-time post-registration student validation questionnaire as completed.
 */
export function completeStudentOnboardingJS({ currentStudent, nivel }) {
  if (!currentStudent) {
    return { ok: false, error: 'No se encontró una sesión activa para completar el cuestionario.' };
  }

  const users = loadUsersDB();
  const userIdx = users.findIndex(
    (u) => u.id === currentStudent.id || u.alias.toLowerCase() === currentStudent.alias.toLowerCase()
  );

  if (userIdx < 0) {
    return { ok: false, error: 'No se encontró tu cuenta registrada.' };
  }

  const updatedRecord = {
    ...users[userIdx],
    nivel: nivel || users[userIdx].nivel || 'secundaria',
    onboardingCompleted: true,
  };

  users[userIdx] = updatedRecord;
  saveUsersDB(users);
  const publicUser = persistSession(updatedRecord);
  return { ok: true, user: publicUser };
}

/**
 * Pure JS Login verifying salted password hash against JS user store.
 */
export function loginStudentJS({ alias, password }) {
  const trimmedAlias = (alias || '').trim();
  const trimmedPass = (password || '').trim();

  if (!trimmedAlias || !trimmedPass) {
    return { ok: false, error: 'Ingresa tu alias y contraseña.' };
  }

  const users = loadUsersDB();
  const found = users.find((u) => u.alias.toLowerCase() === trimmedAlias.toLowerCase());

  if (!found) {
    return {
      ok: false,
      error: 'Usuario no encontrado. Verifica tu alias o crea tu cuenta en la pestaña de registro.',
    };
  }

  const candidateHash = hashPasswordJS(trimmedPass, found.salt);
  if (candidateHash !== found.passwordHash) {
    return { ok: false, error: 'Contraseña incorrecta. Inténtalo nuevamente.' };
  }

  const publicUser = persistSession(found);
  return { ok: true, user: publicUser };
}

/**
 * Pure JS Profile Update (alias, avatar/photo, and optional password rotation).
 */
export function updateStudentProfileJS({
  currentStudent,
  newAlias,
  newAvatar,
  newAvatarImage,
  currentPassword,
  newPassword,
}) {
  const trimmedAlias = (newAlias || '').trim();
  if (trimmedAlias.length < 3) {
    return { ok: false, error: 'El nombre o alias debe tener al menos 3 caracteres.' };
  }

  const users = loadUsersDB();
  const userIdx = users.findIndex(
    (u) => u.id === currentStudent.id || u.alias.toLowerCase() === currentStudent.alias.toLowerCase()
  );

  if (userIdx < 0) {
    return { ok: false, error: 'No se encontró tu registro en la sesión actual.' };
  }

  const targetUser = users[userIdx];

  // Check alias collision against other users
  const duplicate = users.some(
    (u, idx) => idx !== userIdx && u.alias.toLowerCase() === trimmedAlias.toLowerCase()
  );
  if (duplicate) {
    return { ok: false, error: 'Ese nombre o alias ya está siendo utilizado por otra cuenta.' };
  }

  let updatedSalt = targetUser.salt;
  let updatedHash = targetUser.passwordHash;

  if (newPassword && newPassword.trim().length > 0) {
    if (!currentPassword || hashPasswordJS(currentPassword.trim(), targetUser.salt) !== targetUser.passwordHash) {
      return { ok: false, error: 'La contraseña actual ingresada es incorrecta.' };
    }
    if (newPassword.trim().length < 4) {
      return { ok: false, error: 'La nueva contraseña debe tener al menos 4 caracteres.' };
    }
    updatedSalt = generateSalt();
    updatedHash = hashPasswordJS(newPassword.trim(), updatedSalt);
  }

  const updatedRecord = {
    ...targetUser,
    alias: trimmedAlias,
    avatar: newAvatar || targetUser.avatar || '🎓',
    avatarImage: newAvatarImage !== undefined ? newAvatarImage : (targetUser.avatarImage || ''),
    salt: updatedSalt,
    passwordHash: updatedHash,
  };

  users[userIdx] = updatedRecord;
  saveUsersDB(users);
  const publicUser = persistSession(updatedRecord);
  return { ok: true, user: publicUser };
}

/**
 * Clear active JS session token.
 */
export function logoutStudentJS() {
  localStorage.removeItem(SESSION_KEY);
  localStorage.removeItem(LEGACY_SESSION_KEY);
}

