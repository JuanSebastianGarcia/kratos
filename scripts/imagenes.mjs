// Descarga las fotos de los ejercicios del catálogo base y las deja optimizadas en resources/ejercicios/.
//
// Uso:  npm run imagenes
//
// Fuente: free-exercise-db (https://github.com/yuhonas/free-exercise-db), dominio público (The Unlicense).
// Cada ejercicio trae 2 fotos: posición inicial (-0) y final (-1). Se pasan a WebP de 600 px de ancho.
// El archivo se llama como el ejercicio (slug del nombre en español): así lo encuentra la app (imgSlug en src/index.html).
// Para agregar o cambiar una foto: edita MAPA (nombre en español → carpeta del dataset) y vuelve a correr el script.
import { mkdirSync, writeFileSync, existsSync } from 'node:fs';
import sharp from 'sharp';

const BASE = 'https://raw.githubusercontent.com/yuhonas/free-exercise-db/main/exercises/';
export const MAPA = {
  'Press de banca': 'Barbell_Bench_Press_-_Medium_Grip',
  'Press inclinado con barra': 'Barbell_Incline_Bench_Press_-_Medium_Grip',
  'Press inclinado con mancuernas': 'Incline_Dumbbell_Press',
  'Aperturas con mancuernas': 'Dumbbell_Flyes',
  'Cruces en polea': 'Cable_Crossover',
  'Fondos en paralelas': 'Dips_-_Chest_Version',
  'Dominadas': 'Pullups',
  'Jalón al pecho': 'Wide-Grip_Lat_Pulldown',
  'Remo con barra': 'Bent_Over_Barbell_Row',
  'Remo con mancuerna': 'One-Arm_Dumbbell_Row',
  'Remo en polea baja': 'Seated_Cable_Rows',
  'Peso muerto': 'Barbell_Deadlift',
  'Face pull': 'Face_Pull',
  'Press militar': 'Standing_Military_Press',
  'Press con mancuernas sentado': 'Seated_Dumbbell_Press',
  'Elevaciones laterales': 'Side_Lateral_Raise',
  'Pájaros (deltoide posterior)': 'Reverse_Flyes',
  'Curl con barra': 'Barbell_Curl',
  'Curl con mancuernas': 'Dumbbell_Bicep_Curl',
  'Curl martillo': 'Hammer_Curls',
  'Press francés': 'EZ-Bar_Skullcrusher',
  'Extensión en polea': 'Triceps_Pushdown',
  'Fondos en banco': 'Bench_Dips',
  'Sentadilla': 'Barbell_Full_Squat',
  'Prensa': 'Leg_Press',
  'Zancadas': 'Dumbbell_Lunges',
  'Extensión de cuádriceps': 'Leg_Extensions',
  'Curl femoral': 'Lying_Leg_Curls',
  'Peso muerto rumano': 'Romanian_Deadlift',
  'Elevación de pantorrilla': 'Standing_Calf_Raises',
  'Hip thrust': 'Barbell_Hip_Thrust',
  'Plancha (segundos)': 'Plank',
  'Crunch en polea': 'Cable_Crunch',
  'Elevación de piernas': 'Hanging_Leg_Raise',
};
// Igual que imgSlug() en src/index.html: minúsculas, sin tildes ni paréntesis, palabras unidas con guiones.
export const slug = n => n.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\([^)]*\)/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const OUT = 'resources/ejercicios';
mkdirSync(OUT, { recursive: true });
const forzar = process.argv.includes('--forzar');
let n = 0;
for (const [nombre, carpeta] of Object.entries(MAPA)) {
  for (const i of [0, 1]) {
    const dest = `${OUT}/${slug(nombre)}-${i}.webp`;
    if (existsSync(dest) && !forzar) continue;
    const r = await fetch(`${BASE}${carpeta}/${i}.jpg`);
    if (!r.ok) throw new Error(`No pude bajar ${carpeta}/${i}.jpg (${r.status})`);
    const img = await sharp(Buffer.from(await r.arrayBuffer())).resize({ width: 600, withoutEnlargement: true }).webp({ quality: 72 }).toBuffer();
    writeFileSync(dest, img);
    n++;
  }
}
console.log(`${n} fotos nuevas en ${OUT}/ (${Object.keys(MAPA).length} ejercicios)`);
