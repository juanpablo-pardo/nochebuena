import {
  DojoWordCard,
  ImpostorWordEntry,
  SubastaCategory,
  TriviaQuestion,
  VerdadPrompt,
} from '../types/game';

/**
 * =====================================================================
 * ⚡ BANCO DE PALABRAS Y PREGUNTAS — NOCHEBUENA FORCE '26 ⚡
 * Puedes añadir, editar o quitar libremente las que quieras.
 * =====================================================================
 */

// ---------------------------------------------------------------------
// JUEGO 1: EL IMPOSTOR (CONCRETAS, NO COTIDIANAS, NIVEL 1º DE LA ESO+)
// Cosas concretas y poco cotidianas que conoce desde un niño de 12 años
// hasta los abuelos, siempre en parejas completamente distintas entre sí.
// ---------------------------------------------------------------------
export const IMPOSTOR_WORDS: ImpostorWordEntry[] = [
  // Naturaleza
  { id: 'w-1', category: 'Naturaleza', word: 'VOLCÁN', impostorWord: 'ICEBERG' },
  { id: 'w-2', category: 'Naturaleza', word: 'CASCADA', impostorWord: 'CACTUS' },
  { id: 'w-3', category: 'Naturaleza', word: 'TORNADO', impostorWord: 'ECLIPSE' },
  { id: 'w-4', category: 'Naturaleza', word: 'METEORITO', impostorWord: 'ARCOÍRIS' },
  { id: 'w-5', category: 'Naturaleza', word: 'GLACIAR', impostorWord: 'TERREMOTO' },
  { id: 'w-6', category: 'Naturaleza', word: 'ACANTILADO', impostorWord: 'OASIS' },
  { id: 'w-7', category: 'Naturaleza', word: 'PANTANO', impostorWord: 'CRÁTER' },
  { id: 'w-8', category: 'Naturaleza', word: 'FÓSIL', impostorWord: 'DIAMANTE' },
  { id: 'w-9', category: 'Naturaleza', word: 'ARRECIFE DE CORAL', impostorWord: 'DUNAS' },

  // Animales
  { id: 'w-10', category: 'Animales', word: 'CAMALEÓN', impostorWord: 'BALLENA' },
  { id: 'w-11', category: 'Animales', word: 'FLAMENCO', impostorWord: 'ESCORPIÓN' },
  { id: 'w-12', category: 'Animales', word: 'ORNITORRINCO', impostorWord: 'GORILA' },
  { id: 'w-13', category: 'Animales', word: 'MEDUSA', impostorWord: 'ÁGUILA' },
  { id: 'w-14', category: 'Animales', word: 'LUCIÉRNAGA', impostorWord: 'RINOCERONTE' },
  { id: 'w-15', category: 'Animales', word: 'PAVO REAL', impostorWord: 'MURCIÉLAGO' },
  { id: 'w-16', category: 'Animales', word: 'PULPO', impostorWord: 'CANGURO' },
  { id: 'w-17', category: 'Animales', word: 'TARÁNTULA', impostorWord: 'PINGÜINO' },
  { id: 'w-18', category: 'Animales', word: 'PUERCOESPÍN', impostorWord: 'TIBURÓN' },
  { id: 'w-19', category: 'Animales', word: 'CABALLITO DE MAR', impostorWord: 'TUCÁN' },

  // Objetos
  { id: 'w-20', category: 'Objetos', word: 'BRÚJULA', impostorWord: 'MICROSCOPIO' },
  { id: 'w-21', category: 'Objetos', word: 'TELESCOPIO', impostorWord: 'ANCLA' },
  { id: 'w-22', category: 'Objetos', word: 'CATAPULTA', impostorWord: 'EXTINTOR' },
  { id: 'w-23', category: 'Objetos', word: 'BALLESTA', impostorWord: 'PRISMÁTICOS' },
  { id: 'w-24', category: 'Objetos', word: 'PARARRAYOS', impostorWord: 'BÚMERAN' },
  { id: 'w-25', category: 'Objetos', word: 'PERGAMINO', impostorWord: 'ESPANTAPÁJAROS' },
  { id: 'w-26', category: 'Objetos', word: 'CAJA FUERTE', impostorWord: 'RELOJ DE ARENA' },
  { id: 'w-27', category: 'Objetos', word: 'ARPA', impostorWord: 'MOTOSIERRA' },
  { id: 'w-28', category: 'Objetos', word: 'YUNQUE', impostorWord: 'TRAMPOLÍN' },
  { id: 'w-29', category: 'Objetos', word: 'MEGÁFONO', impostorWord: 'ARMADURA' },
  { id: 'w-30', category: 'Objetos', word: 'DETECTOR DE METALES', impostorWord: 'PIÑATA' },
  { id: 'w-31', category: 'Objetos', word: 'BOLA DE DISCOTECA', impostorWord: 'CAÑA DE PESCAR' },
  { id: 'w-32', category: 'Objetos', word: 'HAMACA', impostorWord: 'GUILLOTINA' },

  // Lugares y Construcciones
  { id: 'w-33', category: 'Lugares', word: 'FARO', impostorWord: 'PIRÁMIDE' },
  { id: 'w-34', category: 'Lugares', word: 'CASTILLO', impostorWord: 'INVERNADERO' },
  { id: 'w-35', category: 'Lugares', word: 'LABERINTO', impostorWord: 'PLANETARIO' },
  { id: 'w-36', category: 'Lugares', word: 'ACUEDUCTO', impostorWord: 'BÚNKER' },
  { id: 'w-37', category: 'Lugares', word: 'CIRCO', impostorWord: 'CEMENTERIO' },
  { id: 'w-38', category: 'Lugares', word: 'MOLINO DE VIENTO', impostorWord: 'ACUARIO' },
  { id: 'w-39', category: 'Lugares', word: 'ISLA DESIERTA', impostorWord: 'MINA DE ORO' },
  { id: 'w-40', category: 'Lugares', word: 'IGLÚ', impostorWord: 'RASCACIELOS' },
  { id: 'w-41', category: 'Lugares', word: 'ESTACIÓN ESPACIAL', impostorWord: 'SELVA' },
  { id: 'w-42', category: 'Lugares', word: 'MONASTERIO', impostorWord: 'CENTRAL NUCLEAR' },

  // Máquinas y Vehículos
  { id: 'w-43', category: 'Máquinas', word: 'SUBMARINO', impostorWord: 'PARACAÍDAS' },
  { id: 'w-44', category: 'Máquinas', word: 'GLOBO AEROSTÁTICO', impostorWord: 'EXCAVADORA' },
  { id: 'w-45', category: 'Máquinas', word: 'TELEFÉRICO', impostorWord: 'TANQUE' },
  { id: 'w-46', category: 'Máquinas', word: 'COHETE', impostorWord: 'VELERO' },
  { id: 'w-47', category: 'Máquinas', word: 'HELICÓPTERO', impostorWord: 'TRINEO' },
  { id: 'w-48', category: 'Máquinas', word: 'GRÚA', impostorWord: 'DRON' },
  { id: 'w-49', category: 'Máquinas', word: 'TREN DE VAPOR', impostorWord: 'MOTO DE AGUA' },

  // Personajes y Oficios
  { id: 'w-50', category: 'Personajes', word: 'VIKINGO', impostorWord: 'ASTRONAUTA' },
  { id: 'w-51', category: 'Personajes', word: 'FARAÓN', impostorWord: 'BUZO' },
  { id: 'w-52', category: 'Personajes', word: 'GLADIADOR', impostorWord: 'MAGO' },
  { id: 'w-53', category: 'Personajes', word: 'SAMURÁI', impostorWord: 'PAYASO' },
  { id: 'w-54', category: 'Personajes', word: 'ARQUEÓLOGO', impostorWord: 'EQUILIBRISTA' },
  { id: 'w-55', category: 'Personajes', word: 'PIRATA', impostorWord: 'ESCALADOR' },
  { id: 'w-56', category: 'Personajes', word: 'HERRERO', impostorWord: 'NINJA' },

  // Fantasía y Ciencia
  { id: 'w-57', category: 'Fantasía', word: 'MOMIA', impostorWord: 'SIRENA' },
  { id: 'w-58', category: 'Fantasía', word: 'DRAGÓN', impostorWord: 'ROBOT' },
  { id: 'w-59', category: 'Ciencia', word: 'IMÁN', impostorWord: 'PÓLVORA' },
  { id: 'w-60', category: 'Ciencia', word: 'SATÉLITE', impostorWord: 'ESQUELETO' },
  { id: 'w-61', category: 'Ciencia', word: 'HOLOGRAMA', impostorWord: 'VACUNA' },
];

// ---------------------------------------------------------------------
// JUEGO 2A: TORNEO DE LOS AVATARES — PREGUNTAS FAMILIARES
// (Incluye todas las preguntas familiares anteriores + las movidas del Impostor)
// ---------------------------------------------------------------------
export const TORNEO_PROMPTS: { id: string; prompt: string }[] = [
  { id: 'tor-1', prompt: '¿A quién te llevarías a una INVASIÓN ZOMBIE para sobrevivir?' },
  { id: 'tor-2', prompt: '¿Quién de la familia conduce PEOR?' },
  { id: 'tor-3', prompt: '¿Quién es el PRIMERO en sacar un tema polémico en la cena?' },
  { id: 'tor-4', prompt: '¿Quién va a repetir postre aunque diga "estoy llenísimo"?' },
  { id: 'tor-5', prompt: '¿Quién se queda DORMIDO primero en el sofá después de cenar?' },
  { id: 'tor-6', prompt: '¿Quién se hace el loco mejor a la hora de RECOGER LA MESA?' },
  { id: 'tor-7', prompt: '¿A quién le toca siempre hacer de "soporte técnico" del Wi-Fi y la tele?' },
  { id: 'tor-8', prompt: '¿Quién ganaría una pelea en el supermercado por el último roscón?' },
  { id: 'tor-9', prompt: '¿Quién se haría VIRAL antes en TikTok sin querer?' },
  { id: 'tor-10', prompt: '¿Quién tiene MÁS papeletas de perderse en un centro comercial?' },
  { id: 'tor-11', prompt: '¿Quién aguanta MENOS sin mirar el móvil ni Wi-Fi?' },
  { id: 'tor-12', prompt: '¿Quién canta MÁS alto (aunque desafine) en los villancicos?' },
  { id: 'tor-13', prompt: '¿Quién daría la MEJOR excusa para librarse de una multa?' },
  { id: 'tor-14', prompt: '¿Quién manda más audios de WhatsApp de 4 minutos?' },
  { id: 'tor-15', prompt: '¿Quién es el más PICADO jugando a juegos de mesa?' },
  { id: 'tor-16', prompt: '¿Quién se merece el premio Óscar al mejor DRAMA por un resfriado?' },
  { id: 'tor-17', prompt: '¿Quién diría "yo no quiero nada" y luego se comería medio plato tuyo?' },
  { id: 'tor-18', prompt: '¿Quién es el rey o reina indiscutible de la SIESTA?' },
  { id: 'tor-19', prompt: '¿Quién sería el MEJOR espía secreto de la familia?' },
  { id: 'tor-20', prompt: '¿Quién montaría un mueble de IKEA sin mirar las instrucciones?' },
  { id: 'tor-21', prompt: '¿Quién es el más probable que se olvide dónde aparcó el coche?' },
  { id: 'tor-22', prompt: '¿Quién sería el ÚLTIMO en rendirse en un debate de sobremesa?' },
  { id: 'tor-25', prompt: '¿Quién tarda MÁS en arreglarse antes de salir de casa?' },
  { id: 'tor-26', prompt: '¿Quién tiene MÁS peligro cuando se bebe dos copas de champán?' },
  { id: 'tor-27', prompt: '¿A quién llamarías si te quedas tirado en la carretera a las 3 de la mañana?' },
  { id: 'tor-28', prompt: '¿Quién NO coge nunca el teléfono aunque le llames diez veces?' },
  { id: 'tor-29', prompt: '¿Quién es el mayor COTILLA de toda la familia?' },
  { id: 'tor-30', prompt: '¿A quién le confiarías un secreto de Estado?' },
  { id: 'tor-31', prompt: '¿Quién cocina MEJOR de toda la familia?' },
  { id: 'tor-32', prompt: '¿A quién se le quemaría hasta el agua hirviendo?' },
  { id: 'tor-33', prompt: '¿Quién cuenta los chistes más MALOS pero se ríe el primero?' },
  { id: 'tor-34', prompt: '¿Quién acabaría millonario de golpe por pura suerte?' },
  { id: 'tor-35', prompt: '¿Quién se gastaría 1.000 euros en una tarde en tonterías?' },
  { id: 'tor-36', prompt: '¿Quién sería el primero en llorar viendo un anuncio de la Lotería?' },
];

// ---------------------------------------------------------------------
// JUEGO 2B: TORNEO DE LOS AVATARES — CULTURA GENERAL (NIVEL INTERESANTE / MEDIO-ALTO)
// ---------------------------------------------------------------------
export const TRIVIA_QUESTIONS: TriviaQuestion[] = [
  {
    id: 'triv-1',
    category: 'Ciencia',
    question: '¿Cuál es el único planeta del sistema solar que gira sobre su eje en sentido horario (al revés que la Tierra)?',
    options: ['Venus', 'Mercurio', 'Marte', 'Saturno'],
    correctIndex: 0,
    funFact: 'En Venus el Sol sale por el Oeste y un día venusiano dura más que todo su año.',
  },
  {
    id: 'triv-2',
    category: 'Geografía',
    question: '¿Qué país tiene la mayor cantidad de husos horarios distintos si contamos sus territorios de ultramar?',
    options: ['Rusia', 'Estados Unidos', 'Francia', 'Reino Unido'],
    correctIndex: 2,
    funFact: 'Francia abarca 12 husos horarios gracias a sus territorios repartidos por el Pacífico, Índico y Caribe.',
  },
  {
    id: 'triv-3',
    category: 'Historia',
    question: '¿Cuánto duró la guerra más corta registrada en la historia (Anglo-Zanzibariana de 1896)?',
    options: ['Menos de 45 minutos', 'Unas 6 horas', 'Dos días', 'Una semana'],
    correctIndex: 0,
    funFact: 'Duró entre 38 y 45 minutos: la flota británica bombardeó el palacio del sultán hasta su rendición.',
  },
  {
    id: 'triv-4',
    category: 'Cuerpo Humano',
    question: '¿Dónde se encuentran aproximadamente la mitad de los huesos de todo el cuerpo humano?',
    options: ['En la columna vertebral', 'En el cráneo y la cara', 'En las manos y los pies', 'En la caja torácica'],
    correctIndex: 2,
    funFact: 'De los 206 huesos del adulto, 106 están repartidos solo entre manos (54) y pies (52).',
  },
  {
    id: 'triv-5',
    category: 'Cine',
    question: '¿Cuál fue la primera película de habla no inglesa en ganar el Óscar a Mejor Película?',
    options: ['La vida es bella', 'Roma', 'Parásitos', 'El laberinto del fauno'],
    correctIndex: 2,
    funFact: 'La surcoreana "Parásitos" de Bong Joon-ho hizo historia en los Óscar de 2020.',
  },
  {
    id: 'triv-6',
    category: 'Naturaleza',
    question: '¿Cuántos corazones tiene un pulpo?',
    options: ['Uno muy grande', 'Dos', 'Tres', 'Cuatro'],
    correctIndex: 2,
    funFact: 'Dos bombean sangre hacia las branquias y el tercero al resto del cuerpo (¡y su sangre es azul!).',
  },
  {
    id: 'triv-7',
    category: 'Geografía',
    question: '¿Cuál es la capital de Australia?',
    options: ['Sídney', 'Melbourne', 'Canberra', 'Brisbane'],
    correctIndex: 2,
    funFact: 'Canberra se diseñó desde cero en 1913 como punto intermedio para acabar la rivalidad entre Sídney y Melbourne.',
  },
  {
    id: 'triv-8',
    category: 'Inventos',
    question: '¿De qué país procede el inventor del submarino eléctrico moderno (Isaac Peral) y del autogiro?',
    options: ['España', 'Francia', 'Italia', 'Alemania'],
    correctIndex: 0,
    funFact: 'Isaac Peral botó su submarino eléctrico en Cádiz en 1888 y Juan de la Cierva creó el autogiro en 1923.',
  },
  {
    id: 'triv-9',
    category: 'Arte',
    question: '¿En qué museo se encuentra realmente el famoso cuadro "La noche estrellada" de Van Gogh?',
    options: ['Museo Van Gogh (Ámsterdam)', 'Louvre (París)', 'MoMA (Nueva York)', 'Museo del Prado (Madrid)'],
    correctIndex: 2,
    funFact: 'Pertenece a la colección permanente del Museo de Arte Moderno (MoMA) de Nueva York desde 1941.',
  },
  {
    id: 'triv-10',
    category: 'Ciencia',
    question: '¿Qué elemento químico tiene el símbolo "W" en la tabla periódica?',
    options: ['Wolframio (Tungsteno)', 'Bismuto', 'Platino', 'Vanadio'],
    correctIndex: 0,
    funFact: 'El wolframio fue aislado por primera vez en 1783 por los hermanos españoles Juan José y Fausto Elhuyar.',
  },
  {
    id: 'triv-11',
    category: 'Historia',
    question: '¿Cuál de estas construcciones es MÁS antigua?',
    options: ['La Universidad de Oxford', 'Machu Picchu', 'La Capilla Sixtina', 'El Taj Mahal'],
    correctIndex: 0,
    funFact: 'Oxford ya impartía clases en 1096, más de 350 años antes de que se levantara Machu Picchu.',
  },
  {
    id: 'triv-12',
    category: 'Gastronomía',
    question: '¿Cuál es la especia más cara del mundo por gramo?',
    options: ['Vainilla de Madagascar', 'Cardamomo negro', 'Azafrán', 'Trufa blanca'],
    correctIndex: 2,
    funFact: 'Se necesitan alrededor de 150.000 flores de Crocus sativus recogidas a mano para obtener 1 kilo de azafrán.',
  },
  {
    id: 'triv-13',
    category: 'Espacio',
    question: '¿Aproximadamente cuánto tarda la luz del Sol en llegar hasta la Tierra?',
    options: ['8 segundos', '8 minutos y 20 segundos', '42 minutos', '2 horas'],
    correctIndex: 1,
    funFact: 'Si el Sol se apagara ahora mismo, tardaríamos más de 8 minutos en enterarnos.',
  },
  {
    id: 'triv-14',
    category: 'Geografía',
    question: '¿Qué río pasa por más países diferentes en todo el mundo?',
    options: ['Nilo', 'Amazonas', 'Danubio', 'Mekong'],
    correctIndex: 2,
    funFact: 'El Danubio atraviesa o bordea 10 países europeos, desde Alemania hasta el mar Negro.',
  },
  {
    id: 'triv-15',
    category: 'Mitología',
    question: 'En la mitología griega, ¿quién abrió la caja (en realidad una tinaja) que liberó todos los males del mundo?',
    options: ['Atenea', 'Pandora', 'Medusa', 'Perséfone'],
    correctIndex: 1,
    funFact: 'Al cerrarla deprisa, lo único que quedó atrapado en el fondo de la tinaja fue la Esperanza.',
  },
  {
    id: 'triv-16',
    category: 'Música',
    question: '¿Qué compositor escribió la Novena Sinfonía estando ya prácticamente sordo por completo?',
    options: ['Mozart', 'Chopin', 'Beethoven', 'Vivaldi'],
    correctIndex: 2,
    funFact: 'En el estreno en Viena en 1824 tuvieron que girar a Beethoven hacia el público para que viera la ovación.',
  },
  {
    id: 'triv-17',
    category: 'Curiosidades',
    question: '¿Qué animal es el causante de más muertes humanas al año en el planeta?',
    options: ['El tiburón blanco', 'La serpiente cobra', 'El mosquito', 'El hipopótamo'],
    correctIndex: 2,
    funFact: 'Por las enfermedades que transmite (como la malaria o el dengue), supera los 700.000 casos anuales.',
  },
  {
    id: 'triv-18',
    category: 'Historia',
    question: '¿Quién fue la primera persona en la historia en ganar DOS Premios Nobel en disciplinas científicas distintas?',
    options: ['Albert Einstein', 'Marie Curie', 'Nikola Tesla', 'Alexander Fleming'],
    correctIndex: 1,
    funFact: 'Marie Curie ganó el Nobel de Física en 1903 y el de Química en 1911.',
  },
  {
    id: 'triv-19',
    category: 'Idiomas',
    question: '¿Cuál es el idioma con MÁS hablantes nativos del mundo?',
    options: ['Inglés', 'Español', 'Chino mandarín', 'Hindi'],
    correctIndex: 2,
    funFact: 'El mandarín supera los 900 millones de nativos; el español ocupa el 2º puesto mundial en hablantes nativos.',
  },
  {
    id: 'triv-20',
    category: 'Tecnología',
    question: '¿Qué significan originalmente las siglas "HTTP" en las direcciones web?',
    options: [
      'HyperText Transfer Protocol',
      'High Tech Transmission Path',
      'Host Terminal Text Process',
      'Hybrid Traffic Transfer Point',
    ],
    correctIndex: 0,
    funFact: 'Fue diseñado por Tim Berners-Lee en el CERN en 1989 junto con la propia World Wide Web.',
  },
  {
    id: 'triv-21',
    category: 'Naturaleza',
    question: '¿Cuál es el único mamífero capaz de realizar un vuelo sostenido (no solo planear)?',
    options: ['La ardilla voladora', 'El murciélago', 'El lémur volador', 'El ornitorrinco'],
    correctIndex: 1,
    funFact: 'Existen más de 1.400 especies de murciélagos, casi una quinta parte de todos los mamíferos.',
  },
  {
    id: 'triv-22',
    category: 'Navidad Histórica',
    question: '¿En qué país nació la tradición moderna del árbol de Navidad decorado en el siglo XVI?',
    options: ['Estados Unidos', 'Alemania', 'Noruega', 'Inglaterra'],
    correctIndex: 1,
    funFact: 'Se popularizó en Alemania y luego la reina Victoria y el príncipe Alberto lo extendieron al mundo en el siglo XIX.',
  },
  {
    id: 'triv-23',
    category: 'Deporte',
    question: '¿Cada cuántos años se celebran oficialmente los Juegos Olímpicos de Verano desde la era moderna?',
    options: ['Cada 2 años', 'Cada 4 años', 'Cada 5 años', 'Cada 6 años'],
    correctIndex: 1,
    funFact: 'Solo se suspendieron tres veces por las guerras mundiales (1916, 1940 y 1944) y se aplazaron en 2020.',
  },
  {
    id: 'triv-24',
    category: 'Literatura',
    question: '¿Cuál es el nombre real del protagonista de "Don Quijote de la Mancha" según el propio libro?',
    options: ['Rodrigo Díaz', 'Alonso Quijano', 'Sancho Quijada', 'Fernando de la Mancha'],
    correctIndex: 1,
    funFact: 'Cervantes juega con varios apellidos posibles al inicio, pero al final revela que era "Alonso Quijano el Bueno".',
  },
  {
    id: 'triv-25',
    category: 'Ciencia',
    question: '¿A qué temperatura coinciden exactamente las escalas Celsius (°C) y Fahrenheit (°F)?',
    options: ['0 grados', '-40 grados', '-100 grados', '32 grados'],
    correctIndex: 1,
    funFact: '-40 °C es exactamente igual a -40 °F.',
  },
  {
    id: 'triv-26',
    category: 'Geografía',
    question: '¿Qué ciudad está situada a la vez en DOS continentes distintos (Europa y Asia)?',
    options: ['Atenas', 'Estambul', 'El Cairo', 'Dubái'],
    correctIndex: 1,
    funFact: 'El estrecho del Bósforo divide Estambul entre su lado europeo y su lado asiático.',
  },
  {
    id: 'triv-27',
    category: 'Historia',
    question: '¿Qué civilización antigua inventó el papel alrededor del año 105 d. C.?',
    options: ['Egipcia', 'Romana', 'China', 'Fenicia'],
    correctIndex: 2,
    funFact: 'Se atribuye a Cai Lun, funcionario de la dinastía Han, usando fibras de morera, cáñamo y trapos.',
  },
  {
    id: 'triv-28',
    category: 'Curiosidades',
    question: '¿Cuál es el alimento que prácticamente NUNCA caduca si se conserva sellado, incluso tras miles de años?',
    options: ['El aceite de oliva', 'La miel pura', 'El café en grano', 'El chocolate negro'],
    correctIndex: 1,
    funFact: 'Se han encontrado tarros de miel de más de 3.000 años en tumbas egipcias aún comestibles.',
  },
];

// ---------------------------------------------------------------------
// JUEGO 3: ¿VERDAD O TROLA? (Fibbage Familiar)
// {NAME} se sustituye automáticamente por el protagonista de la ronda.
// ---------------------------------------------------------------------
export const VERDAD_PROMPTS: VerdadPrompt[] = [
  {
    id: 'ver-1',
    template: 'Si a {NAME} le tocaran 10 millones mañana, ¿qué sería lo PRIMERO absurdo que compraría?',
    quickIdeas: ['Un castillo hinchable', 'Una isla con Wi-Fi', 'Un jamón de oro', 'Un barco gigante'],
  },
  {
    id: 'ver-2',
    template: '¿Cuál es la manía más rara que tiene {NAME} en casa?',
    quickIdeas: ['Hablar con la tele', 'Dejar luces encendidas', 'Comer a medianoche', 'Ordenar por colores'],
  },
  {
    id: 'ver-3',
    template: '¿Qué excusa pondría {NAME} para librarse de una multa de tráfico?',
    quickIdeas: ['Es una emergencia navideña', 'No vi la señal', 'Me duele la tripa', 'El GPS me engañó'],
  },
  {
    id: 'ver-4',
    template: 'Si {NAME} fuera un superhéroe, ¿cuál sería su superpoder inútil?',
    quickIdeas: ['Dormirse en 3 segundos', 'Encontrar ofertas', 'Perder siempre las llaves', 'Abrir botes duros'],
  },
  {
    id: 'ver-6',
    template: '¿Qué estaría haciendo {NAME} en secreto si nadie le mirase durante 24 horas?',
    quickIdeas: ['Bailar frente al espejo', 'Comer helado del bote', 'Maratón de telenovelas', 'Dormir sin parar'],
  },
  {
    id: 'ver-7',
    template: '¿Cuál sería el título de la película sobre la vida de {NAME}?',
    quickIdeas: ['A todo gas al sofá', 'Llegando tarde otra vez', 'El rey del drama', 'Misión Imposible: Madrugar'],
  },
  {
    id: 'ver-8',
    template: '¿Qué cosa le saca de quicio a {NAME} en menos de 5 segundos?',
    quickIdeas: ['Que no cargue el Wi-Fi', 'El ruido al masticar', 'Los atascos', 'Que cambien de canal'],
  },
  {
    id: 'ver-9',
    template: 'Si {NAME} abriera un restaurante, ¿cuál sería su plato estrella?',
    quickIdeas: ['Macarrones con todo', 'Tortilla sospechosa', 'Croquetas infinitas', 'Tostadas quemadas'],
  },
  {
    id: 'ver-10',
    template: '¿Cuál es el talento oculto más raro que tiene (o cree tener) {NAME}?',
    quickIdeas: ['Imitar voces', 'Adivinar pelis en 2 seg', 'Hacer malabares', 'Acertar el tiempo'],
  },
  {
    id: 'ver-11',
    template: '¿Qué frase dice {NAME} absolutamente TODOS los días?',
    quickIdeas: ['En cinco minutos estoy', '¿Dónde está mi móvil?', 'Qué frío hace', 'Ahora mismo voy'],
  },
  {
    id: 'ver-12',
    template: 'Si {NAME} viajara en el tiempo, ¿a qué época o momento iría?',
    quickIdeas: ['A los años 80', 'A ver dinosaurios', 'Al futuro lejano', 'Al desayuno de hoy'],
  },
  {
    id: 'ver-13',
    template: '¿Cuál es el mayor capricho de comida al que {NAME} nunca puede decir que no?',
    quickIdeas: ['Chocolate a escondidas', 'Croquetas recién hechas', 'Pizza fría', 'Patatas fritas'],
  },
  {
    id: 'ver-14',
    template: '¿Por qué motivo absurdo podría acabar {NAME} saliendo en las noticias?',
    quickIdeas: ['Rescatando un gato', 'Ganando un sorteo loco', 'Discutiendo con un robot', 'Perdido en el monte'],
  },
  {
    id: 'ver-15',
    template: '¿Cuál es el miedo más tonto que tiene {NAME}?',
    quickIdeas: ['Las palomas', 'Quedarse sin batería', 'Las arañas diminutas', 'Hablar por teléfono'],
  },
];


// ---------------------------------------------------------------------
// JUEGO 4: GUERRA DE DOJOS (TARJETAS DE TABÚ & MÍMICA — 5 PALABRAS PROHIBIDAS)
// ---------------------------------------------------------------------
export const DOJO_WORD_CARDS: DojoWordCard[] = [
  { id: 'dj-1', word: 'PAPÁ NOEL', forbidden: ['REGALOS', 'BARBA', 'ROJO', 'TRINEO', 'NAVIDAD'] },
  { id: 'dj-2', word: 'POLVORÓN', forbidden: ['NAVIDAD', 'HARINA', 'DULCE', 'BOCA', 'TURRÓN'] },
  { id: 'dj-3', word: 'ROSCÓN DE REYES', forbidden: ['HABA', 'NATA', 'ENERO', 'CORONA', 'FIGURA'] },
  { id: 'dj-4', word: 'JAMÓN SERRANO', forbidden: ['CERDO', 'PATA', 'CORTAR', 'LONCHA', 'IBÉRICO'] },
  { id: 'dj-5', word: 'CROQUETAS', forbidden: ['BECHAMEL', 'FREÍR', 'ABUELA', 'JAMÓN', 'PAN RALLADO'] },
  { id: 'dj-6', word: 'TORTILLA DE PATATAS', forbidden: ['HUEVO', 'CEBOLLA', 'SARTÉN', 'ESPAÑOLA', 'PINCHO'] },
  { id: 'dj-7', word: 'MICROONDAS', forbidden: ['CALENTAR', 'COCINA', 'COMIDA', 'PLATO', 'HORNO'] },
  { id: 'dj-8', word: 'MANDO A DISTANCIA', forbidden: ['TELE', 'CANAL', 'BOTONES', 'PILAS', 'VOLUMEN'] },
  { id: 'dj-9', word: 'AEROPUERTO', forbidden: ['AVIÓN', 'MALETA', 'VOLAR', 'VIAJE', 'EMBARQUE'] },
  { id: 'dj-10', word: 'DENTISTA', forbidden: ['DIENTES', 'BOCA', 'MUELA', 'CARIES', 'CLÍNICA'] },
  { id: 'dj-11', word: 'BOMBERO', forbidden: ['FUEGO', 'AGUA', 'CAMIÓN', 'INCENDIO', 'MANGUERA'] },
  { id: 'dj-12', word: 'ASTRONAUTA', forbidden: ['ESPACIO', 'LUNA', 'COHETE', 'NASA', 'GRAVEDAD'] },
  { id: 'dj-13', word: 'TITANIC', forbidden: ['BARCO', 'ICEBERG', 'HUNDIR', 'DICAPRIO', 'PELÍCULA'] },
  { id: 'dj-14', word: 'HARRY POTTER', forbidden: ['MAGO', 'VARITA', 'GAFAS', 'HOGWARTS', 'CICATRIZ'] },
  { id: 'dj-15', word: 'PINGÜINO', forbidden: ['HIELO', 'PÁJARO', 'FRÍO', 'ANTÁRTIDA', 'NEGRO'] },
  { id: 'dj-16', word: 'ELEFANTE', forbidden: ['TROMPA', 'GRANDE', 'OREJAS', 'ÁFRICA', 'COLMILLOS'] },
  { id: 'dj-17', word: 'CANGURO', forbidden: ['SALTAR', 'AUSTRALIA', 'BOLSA', 'CRÍA', 'ANIMAL'] },
  { id: 'dj-18', word: 'PARAGUAS', forbidden: ['LLUVIA', 'AGUA', 'MOJAR', 'ABRIR', 'TORMENTA'] },
  { id: 'dj-19', word: 'DESPERTADOR', forbidden: ['MAÑANA', 'HORA', 'SONAR', 'RELOJ', 'DORMIR'] },
  { id: 'dj-20', word: 'SIESTA', forbidden: ['DORMIR', 'SOFÁ', 'TARDE', 'COMER', 'DESCANSAR'] },
  { id: 'dj-21', word: 'VILLANCICO', forbidden: ['CANTAR', 'NAVIDAD', 'MÚSICA', 'CANCIÓN', 'PANDERETA'] },
  { id: 'dj-22', word: 'LOTERÍA', forbidden: ['DINERO', 'NÚMERO', 'PREMIO', 'GORDO', 'DÉCIMO'] },
  { id: 'dj-23', word: 'ESQUÍ', forbidden: ['NIEVE', 'MONTAÑA', 'FRÍO', 'PISTA', 'INVIERNO'] },
  { id: 'dj-24', word: 'PÁDEL', forbidden: ['PALA', 'PELOTA', 'PISTA', 'TENIS', 'CRISTAL'] },
  { id: 'dj-25', word: 'FÚTBOL', forbidden: ['BALÓN', 'GOL', 'PORTERÍA', 'CAMPO', 'EQUIPO'] },
  { id: 'dj-26', word: 'KARAOKE', forbidden: ['CANTAR', 'MICRÓFONO', 'LETRA', 'MÚSICA', 'PANTALLA'] },
  { id: 'dj-27', word: 'PLAYA', forbidden: ['ARENA', 'MAR', 'SOL', 'VERANO', 'TOALLA'] },
  { id: 'dj-28', word: 'IKEA', forbidden: ['MUEBLES', 'MONTAR', 'SUECIA', 'TIENDA', 'INSTRUCCIONES'] },
  { id: 'dj-29', word: 'WHATSAPP', forbidden: ['MÓVIL', 'MENSAJE', 'AUDIO', 'GRUPO', 'VERDE'] },
  { id: 'dj-30', word: 'SELFIE', forbidden: ['FOTO', 'CÁMARA', 'MÓVIL', 'CARA', 'BRAZO'] },
  { id: 'dj-31', word: 'CHAMPAÑA / CAVA', forbidden: ['BRINDAR', 'COPA', 'BURBUJAS', 'CORCHO', 'BOTELLA'] },
  { id: 'dj-32', word: 'UVAS DE FIN DE AÑO', forbidden: ['DOCE', 'CAMPANADAS', 'NOCHEVIEJA', 'RELOJ', 'COMER'] },
  { id: 'dj-33', word: 'PIZZA', forbidden: ['QUESO', 'ITALIA', 'TOMATE', 'HORNO', 'MASA'] },
  { id: 'dj-34', word: 'SUSHI', forbidden: ['ARROZ', 'PESCADO', 'JAPÓN', 'PALILLOS', 'CRUDO'] },
  { id: 'dj-35', word: 'DRÁCULA', forbidden: ['VAMPIRO', 'SANGRE', 'DIENTES', 'NOCHE', 'MURCIÉLAGO'] },
  { id: 'dj-36', word: 'SUPERMAN', forbidden: ['VOLAR', 'CAPA', 'HÉROE', 'KRIPTONITA', 'GAFAS'] },
  { id: 'dj-37', word: 'MARIO BROS', forbidden: ['BIGOTE', 'FONTANERO', 'SETA', 'NINTENDO', 'GORRA'] },
  { id: 'dj-38', word: 'GIMNASIO', forbidden: ['PESAS', 'EJERCICIO', 'SUDAR', 'MÚSCULO', 'ENTRENAR'] },
  { id: 'dj-39', word: 'PELUQUERÍA', forbidden: ['PELO', 'CORTAR', 'TIJERAS', 'TINTE', 'PEINAR'] },
  { id: 'dj-40', word: 'ASCENSOR', forbidden: ['SUBIR', 'BAJAR', 'BOTÓN', 'PISO', 'ESCALERAS'] },
];

// ---------------------------------------------------------------------
// JUEGO 5: SUBASTA DE RETOS ("¿QUIÉN DA MÁS?" POR EQUIPOS)
// ---------------------------------------------------------------------
export const SUBASTA_CATEGORIES: SubastaCategory[] = [
  { id: 'sub-1', title: 'Países de Europa', example: 'España, Francia, Italia...', minBid: 4 },
  { id: 'sub-2', title: 'Películas de Disney o Pixar', example: 'El Rey León, Toy Story...', minBid: 4 },
  { id: 'sub-3', title: 'Platos típicos de España', example: 'Paella, gazpacho, fabada...', minBid: 4 },
  { id: 'sub-4', title: 'Cosas que hay en una cocina', example: 'Sartén, tenedor, nevera...', minBid: 5 },
  { id: 'sub-5', title: 'Marcas de coches', example: 'Seat, Toyota, Ferrari...', minBid: 4 },
  { id: 'sub-6', title: 'Animales que ponen huevos', example: 'Gallina, tortuga, pingüino...', minBid: 3 },
  { id: 'sub-7', title: 'Ciudades de España', example: 'Madrid, Sevilla, Valencia...', minBid: 5 },
  { id: 'sub-8', title: 'Cosas típicas de la Navidad', example: 'Belén, turrón, zambomba...', minBid: 5 },
  { id: 'sub-9', title: 'Deportes olímpicos', example: 'Natación, judo, esgrima...', minBid: 4 },
  { id: 'sub-10', title: 'Frutas y verduras', example: 'Manzana, brócoli, sandía...', minBid: 5 },
  { id: 'sub-11', title: 'Superhéroes o villanos famosos', example: 'Spider-Man, Joker, Thor...', minBid: 3 },
  { id: 'sub-12', title: 'Cosas que metes en una maleta de vacaciones', example: 'Bañador, cepillo, cargador...', minBid: 5 },
  { id: 'sub-13', title: 'Instrumentos musicales', example: 'Guitarra, piano, trompeta...', minBid: 4 },
  { id: 'sub-14', title: 'Profesiones que llevan uniforme', example: 'Policía, médico, cocinero...', minBid: 4 },
  { id: 'sub-15', title: 'Cantantes o grupos que canten en español', example: 'Rosalía, Mecano, Shakira...', minBid: 4 },
  { id: 'sub-16', title: 'Cosas que son de color ROJO', example: 'Tomate, fresa, semáforo...', minBid: 5 },
  { id: 'sub-17', title: 'Series de televisión famosas', example: 'Friends, La Casa de Papel...', minBid: 4 },
  { id: 'sub-18', title: 'Capitales de países del mundo', example: 'París, Tokio, Buenos Aires...', minBid: 4 },
  { id: 'sub-19', title: 'Excusas típicas para llegar tarde', example: 'Había atasco, no sonó el despertador...', minBid: 3 },
  { id: 'sub-20', title: 'Cosas que encuentras en un supermercado', example: 'Leche, detergente, yogur...', minBid: 5 },
];
