# ⚡ NOCHEBUENA FORCE '26 — Edición Anime & Cómic 3D

Juego multijugador familiar inspirado en **Jump Force, Anime y Cómic 3D**, con entradas épicas de nuevos aspirantes, transiciones con onomatopeyas y screen-shake, audio cinemático, pantalla **TV/Anfitrión** + mandos en los **móviles sin registro**, listo para **Supabase** y **GitHub Pages**.

---

## 🕹️ Los 3 Juegos Incluidos (+ Show Completo)

1. **🕵️ El Impostor (Palabra Infiltrada)**
   - Todos reciben la misma **Categoría** y una **Palabra** en su móvil (sin pistas ni aviso de quién es el impostor): los inocentes tienen la palabra principal y el/los impostores tienen **otra palabra distinta de la misma categoría**.
   - La tele lleva los turnos en voz alta y permite al anfitrión **escribir las palabras que va diciendo cada jugador** para que queden visibles en pantalla durante la ronda y la votación final.
2. **🗳️ El Torneo de los Avatares (3 versiones)**
   - **👨‍👩‍👧‍👦 Familiar:** 36 preguntas divertidas sobre la familia; todos votan a cualquier familiar y gana quien más votos acumule (+100 pts por voto).
   - **🧠 Cultura General:** 28 preguntas interesantes y con nivel medio-alto (4 opciones A/B/C/D + dato curioso al revelar + bonus por rapidez).
   - **🎲 Mix:** alterna rondas de Votación Familiar y Cultura General en la misma partida.
3. **🎭 ¿Verdad o Trola?** *(Fibbage Familiar)*
   - Se elige a un **Protagonista** de la ronda. Él/ella escribe su respuesta verdadera y los demás inventan una trola creíble o graciosa (incluye botón de **🎲 Ideas rápidas** para abuelos o niños).
   - Todos votan cuál es la verdad real y pueden dar un premio **😂 JAJA** a la más graciosa.
4. **⚔️ Guerra de Dojos (Equipos — Kimono Rojo 🔥 vs Kimono Azul ⚡)**
   - Divide a la familia en **Dojo Fuego** y **Dojo Rayo** (puedes remezclar o clicar cualquier personaje para moverlo de equipo) vistiendo automáticamente a cada equipo con su color de kimono.
   - Alterna turnos de **Tabú**, **Solo Mímica** y **Solo 3 Palabras** (40 tarjetas): el representante ve la palabra en su móvil y **el equipo rival vigila las palabras prohibidas desde sus teléfonos** con un botón gigante **🚨 ¡BZZZ! FALTA**.
5. **🎯 Subasta de Retos ("¿Quién da más?" por Equipos)**
   - Sale una categoría (20 categorías), los dos Dojos pujan desde sus móviles o la tele cuántos elementos pueden decir en 30 segundos, ¡y el ganador de la puja debe cumplirlo en directo o el rival se roba el bote!
6. **🌟 Show Completo de Nochebuena**
   - Encadena los 3 juegos con puntuación acumulada y termina con un **Podio Retro** y **Premios Especiales automáticos** (*Sherlock de la Familia*, *Mejor Mentiroso/a*, *Alma de la Fiesta*, *Oráculo Navideño*, *Protagonista de la Noche*).

---

## 🚀 1. Probarlo ahora mismo en tu ordenador (sin configurar nada)

```bash
npm install
npm run dev
```

Abre el enlace que aparece en terminal (normalmente `http://localhost:5173`):
- Pulsa **📺 HOSTEAR NUEVA PARTIDA EN TV**.
- Como aún no hay claves de Supabase, arranca en **Modo Prueba Local**:
  - Puedes pulsar **🤖 +BOT PRUEBA** varias veces para simular a tu familia al instante.
  - Y puedes abrir la misma URL en **otra pestaña** para probar la vista de móvil en vivo.

---

## 🗄️ 2. Configurar Supabase (para jugar desde los móviles de la familia)

1. Entra en tu proyecto de **Supabase** → menú **SQL Editor** → **New Query**.
2. Copia y pega todo el contenido de [`supabase/schema.sql`](./supabase/schema.sql) y pulsa **Run**.
   *(Crea las tablas `rooms`, `players` y `submissions`, activa RLS abierto para jugar sin login y activa Supabase Realtime).*
3. Ve a **Project Settings → API** y copia:
   - `Project URL`
   - `anon` / `public` key
4. Crea un archivo `.env` en la raíz del proyecto (puedes copiar `.env.example`):
   ```env
   VITE_SUPABASE_URL=https://tu-proyecto.supabase.co
   VITE_SUPABASE_ANON_KEY=tu-clave-anon-publica
   ```
   *(También puedes introducirlas desde el botón `⚙️ SUPABASE / DEMO` en la pantalla principal para pruebas locales).*

---

## 🎨 3. Poner tus Avatares hechos con IA y Personalizar Preguntas

- **Avatares de IA:**
  1. Guarda las imágenes (`.png`, `.jpg` o `.webp`, preferiblemente cuadradas) dentro de `public/avatars/`.
  2. Edita [`src/config/family.ts`](./src/config/family.ts) con los nombres reales de tu familia, sus apodos graciosos y el archivo de su avatar (`avatarFile: 'avatars/mama.png'`).
  3. Si falta alguna imagen, el juego muestra automáticamente un retrato pixel-art navideño integrado.
- **Preguntas personalizadas:**
  - Edita [`src/config/questions.ts`](./src/config/questions.ts) para añadir chistes internos o anécdotas de tu familia.

---

## 🌐 4. Subirlo a GitHub Pages (un único enlace para todos)

Este proyecto ya trae el workflow automático en [`.github/workflows/deploy.yml`](./.github/workflows/deploy.yml):

1. Sube esta carpeta a un repositorio nuevo en tu GitHub (rama `main`).
2. En tu repo de GitHub, ve a **Settings → Secrets and variables → Actions → New repository secret** y añade los 2 secretos de Supabase:
   - `VITE_SUPABASE_URL`
   - `VITE_SUPABASE_ANON_KEY`
3. Ve a **Settings → Pages** y en **Source** selecciona **GitHub Actions**.
4. Haz un push (o ejecuta el workflow en la pestaña **Actions**).
5. ¡Listo! Tendrás un enlace tipo `https://tu-usuario.github.io/nochebuena-arcade/`:
   - **En la tele/portátil:** abre ese enlace y pulsa **📺 HOSTEAR NUEVA PARTIDA EN TV**. Saldrá un **QR gigante**.
   - **En los móviles de la familia:** escanean el QR (o entran al mismo enlace y pulsan **🎮 UNIRSE A LA PARTIDA**), eligen su avatar de IA y ¡a jugar!
