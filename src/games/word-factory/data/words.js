// Estaciones de la fábrica, ordenadas de menor a mayor dificultad silábica.
// Cada palabra se puede dibujar (sin palabras abstractas) y se separa en sílabas
// según la RAE: los diptongos quedan juntos (ZA-NA-HO-RIA) y los hiatos se separan (SAN-DÍ-A).
// La palabra completa es siempre la unión de sus sílabas (lo verifica `wordOf`).

const w = (emoji, ...syllables) => ({ emoji, syllables })

export const LEVELS = [
  {
    id: 'simples',
    title: 'Sílabas simples',
    subtitle: 'Palabras de 2 sílabas',
    example: 'CA · SA',
    icon: '🧸',
    color: 'from-amber-400 to-orange-500',
    distractors: 2,
    words: [
      w('🏠', 'CA', 'SA'), w('🐱', 'GA', 'TO'), w('🦆', 'PA', 'TO'), w('🌹', 'RO', 'SA'),
      w('👄', 'BO', 'CA'), w('👆', 'DE', 'DO'), w('🐸', 'RA', 'NA'), w('🦜', 'LO', 'RO'),
      w('☁️', 'NU', 'BE'), w('🥔', 'PA', 'PA'), w('🕯️', 'VE', 'LA'), w('🐵', 'MO', 'NO'),
      w('🐂', 'TO', 'RO'), w('🍲', 'SO', 'PA'), w('🍐', 'PE', 'RA'), w('🌙', 'LU', 'NA'),
      w('✋', 'MA', 'NO'), w('🧉', 'MA', 'TE'), w('👢', 'BO', 'TA'), w('🐄', 'VA', 'CA'),
      w('🐻', 'O', 'SO'), w('🍇', 'U', 'VA'), w('🎲', 'DA', 'DO'), w('🦭', 'FO', 'CA'),
      w('🏍️', 'MO', 'TO'), w('🛏️', 'CA', 'MA'), w('🗺️', 'MA', 'PA'), w('📷', 'FO', 'TO'),
      w('🐺', 'LO', 'BO'), w('🏆', 'CO', 'PA'), w('🧚', 'HA', 'DA'), w('🥥', 'CO', 'CO'),
      w('👶', 'NE', 'NE'), w('🦙', 'LLA', 'MA'), w('🐶', 'PE', 'RRO'),
    ],
  },
  {
    id: 'tres',
    title: 'Tres sílabas',
    subtitle: 'Palabras más largas',
    example: 'PE · LO · TA',
    icon: '⚽',
    color: 'from-lime-500 to-green-600',
    distractors: 3,
    words: [
      w('⚽', 'PE', 'LO', 'TA'), w('👞', 'ZA', 'PA', 'TO'), w('🕊️', 'PA', 'LO', 'MA'),
      w('🍅', 'TO', 'MA', 'TE'), w('🐰', 'CO', 'NE', 'JO'), w('👕', 'CA', 'MI', 'SA'),
      w('🍌', 'BA', 'NA', 'NA'), w('🐴', 'CA', 'BA', 'LLO'), w('🐛', 'GU', 'SA', 'NO'),
      w('🦒', 'JI', 'RA', 'FA'), w('🧅', 'CE', 'BO', 'LLA'), w('🍒', 'CE', 'RE', 'ZA'),
      w('🎒', 'MO', 'CHI', 'LA'), w('🐔', 'GA', 'LLI', 'NA'), w('🍪', 'GA', 'LLE', 'TA'),
      w('👑', 'CO', 'RO', 'NA'), w('🐫', 'CA', 'ME', 'LLO'), w('🥒', 'PE', 'PI', 'NO'),
      w('🐣', 'PO', 'LLI', 'TO'), w('🐋', 'BA', 'LLE', 'NA'), w('🍦', 'HE', 'LA', 'DO'),
      w('🥄', 'CU', 'CHA', 'RA'), w('🐝', 'A', 'BE', 'JA'), w('🧳', 'VA', 'LI', 'JA'),
      w('🦍', 'GO', 'RI', 'LA'), w('🤡', 'PA', 'YA', 'SO'), w('🎸', 'GUI', 'TA', 'RRA'),
      w('🥬', 'LE', 'CHU', 'GA'),
    ],
  },
  {
    id: 'cerradas',
    title: 'Sílabas con cola',
    subtitle: 'Sílabas que terminan en consonante',
    example: 'MAN · ZA · NA',
    icon: '🍎',
    color: 'from-rose-500 to-red-600',
    distractors: 3,
    words: [
      w('🌳', 'ÁR', 'BOL'), w('✏️', 'LÁ', 'PIZ'), w('🍎', 'MAN', 'ZA', 'NA'),
      w('🐢', 'TOR', 'TU', 'GA'), w('🍉', 'SAN', 'DÍ', 'A'), w('🎪', 'CIR', 'CO'),
      w('🐙', 'PUL', 'PO'), w('🔔', 'CAM', 'PA', 'NA'), w('🔨', 'MAR', 'TI', 'LLO'),
      w('🐘', 'E', 'LE', 'FAN', 'TE'), w('👖', 'PAN', 'TA', 'LÓN'), w('✉️', 'CAR', 'TA'),
      w('🚚', 'CA', 'MIÓN'), w('🐭', 'RA', 'TÓN'), w('🍋', 'LI', 'MÓN'),
      w('✈️', 'A', 'VIÓN'), w('🦘', 'CAN', 'GU', 'RO'), w('🐧', 'PIN', 'GÜI', 'NO'),
      w('🍊', 'NA', 'RAN', 'JA'), w('❤️', 'CO', 'RA', 'ZÓN'), w('🥁', 'TAM', 'BOR'),
      w('🏰', 'CAS', 'TI', 'LLO'), w('🦌', 'CIER', 'VO'), w('🐟', 'PES', 'CA', 'DO'),
      w('🐍', 'SER', 'PIEN', 'TE'), w('🌋', 'VOL', 'CÁN'), w('🐌', 'CA', 'RA', 'COL'),
      w('🦈', 'TI', 'BU', 'RÓN'),
    ],
  },
  {
    id: 'trabadas',
    title: 'Sílabas trabadas',
    subtitle: 'BL, BR, CL, CR, DR, FL, FR, GL, GR, PL, PR, TR',
    example: 'PLA · TO',
    icon: '🎈',
    color: 'from-sky-500 to-blue-600',
    distractors: 4,
    words: [
      w('🍽️', 'PLA', 'TO'), w('🎈', 'GLO', 'BO'), w('📖', 'LI', 'BRO'), w('🐯', 'TI', 'GRE'),
      w('🐐', 'CA', 'BRA'), w('🍓', 'FRU', 'TI', 'LLA'), w('🚲', 'BI', 'CI', 'CLE', 'TA'),
      w('🐉', 'DRA', 'GÓN'), w('⭐', 'ES', 'TRE', 'LLA'), w('👸', 'PRIN', 'CE', 'SA'),
      w('🚜', 'TRAC', 'TOR'), w('🪶', 'PLU', 'MA'), w('🏹', 'FLE', 'CHA'),
      w('🦗', 'GRI', 'LLO'), w('💪', 'BRA', 'ZO'), w('🐊', 'CO', 'CO', 'DRI', 'LO'),
      w('🎺', 'TROM', 'PE', 'TA'), w('🪐', 'PLA', 'NE', 'TA'), w('🌾', 'TRI', 'GO'),
      w('🖍️', 'CRA', 'YÓN'), w('4️⃣', 'CUA', 'TRO'), w('👚', 'BLU', 'SA'),
      w('🧱', 'LA', 'DRI', 'LLO'), w('🍿', 'PO', 'CHO', 'CLO'), w('⛈️', 'TRUE', 'NO'),
    ],
  },
  {
    id: 'largas',
    title: 'Palabras largas',
    subtitle: '¡De 4 y 5 sílabas!',
    example: 'MA · RI · PO · SA',
    icon: '🦋',
    color: 'from-violet-500 to-purple-700',
    distractors: 4,
    words: [
      w('🦋', 'MA', 'RI', 'PO', 'SA'), w('🥕', 'ZA', 'NA', 'HO', 'RIA'),
      w('🦕', 'DI', 'NO', 'SAU', 'RIO'), w('🚁', 'HE', 'LI', 'CÓP', 'TE', 'RO'),
      w('🍫', 'CHO', 'CO', 'LA', 'TE'), w('📞', 'TE', 'LÉ', 'FO', 'NO'),
      w('💻', 'COM', 'PU', 'TA', 'DO', 'RA'), w('🦇', 'MUR', 'CIÉ', 'LA', 'GO'),
      w('🦛', 'HI', 'PO', 'PÓ', 'TA', 'MO'), w('🎃', 'CA', 'LA', 'BA', 'ZA'),
      w('🚑', 'AM', 'BU', 'LAN', 'CIA'), w('🦏', 'RI', 'NO', 'CE', 'RON', 'TE'),
      w('🛴', 'MO', 'NO', 'PA', 'TÍN'), w('🌈', 'AR', 'CO', 'Í', 'RIS'),
      w('🍬', 'CA', 'RA', 'ME', 'LO'), w('🥐', 'ME', 'DIA', 'LU', 'NA'),
      w('🪜', 'ES', 'CA', 'LE', 'RA'), w('🍔', 'HAM', 'BUR', 'GUE', 'SA'),
      w('🎠', 'CA', 'LE', 'SI', 'TA'), w('🚦', 'SE', 'MÁ', 'FO', 'RO'),
    ],
  },
]

export const wordOf = (item) => item.syllables.join('')

export const findLevel = (levelId) => LEVELS.find((l) => l.id === levelId)

// Ronda: 8 palabras por partida.
export const WORDS_PER_ROUND = 8

export const ACTIVITIES = {
  build: {
    id: 'build',
    icon: '🔧',
    title: 'Armar palabras',
    description: 'Escuchá la palabra y armala con las sílabas.',
  },
  count: {
    id: 'count',
    icon: '👏',
    title: '¿Cuántas sílabas?',
    description: 'Decí la palabra aplaudiendo y contá los aplausos.',
  },
}
