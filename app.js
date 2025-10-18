/* ===========================
   Datos base (0–7 por cuerda)
   s4=Sol (4ª) · s3=Re (3ª) · s2=La (2ª) · s1=Mi (1ª)
=========================== */
const DATA = [
  { pos:0, s4:['Sol','G'],  s3:['Re','D'],  s2:['La','A'],  s1:['Mi','E'] },
  { pos:1, s4:['Sol♯/La♭','G#/Ab'], s3:['Re♯/Mi♭','D#/Eb'], s2:['La♯/Si♭','A#/Bb'], s1:['Fa','F'] },
  { pos:2, s4:['La','A'],  s3:['Mi','E'],  s2:['Si','B'],  s1:['Fa♯/Sol♭','F#/Gb'] },
  { pos:3, s4:['La♯/Si♭','A#/Bb'], s3:['Fa','F'], s2:['Do','C'], s1:['Sol','G'] },
  { pos:4, s4:['Si','B'],  s3:['Fa♯/Sol♭','F#/Gb'], s2:['Do♯/Re♭','C#/Db'], s1:['Sol♯/La♭','G#/Ab'] },
  { pos:5, s4:['Do','C'],  s3:['Sol','G'], s2:['Re','D'], s1:['La','A'] },
  { pos:6, s4:['Do♯/Re♭','C#/Db'], s3:['Sol♯/La♭','G#/Ab'], s2:['Re♯/Mi♭','D#/Eb'], s1:['La♯/Si♭','A#/Bb'] },
  { pos:7, s4:['Re','D'],  s3:['La','A'], s2:['Mi','E'], s1:['Si','B'] },
];

/* ===========================
   Utilidades
=========================== */
const $ = (sel, ctx=document) => ctx.querySelector(sel);
const $$ = (sel, ctx=document) => Array.from(ctx.querySelectorAll(sel));

function normalizeNote(str){
  return (str||'').trim().toLowerCase()
    .replace(/\s+/g,'')
    .replace(/#/g,'♯')                // unifica # → ♯
    .replace(/(^|[^a-z])b($|[^a-z])/g,'$1♭$2') // b suelta → ♭
    // ayudas comunes en español:
    .replace(/sib/,'si♭').replace(/lab/,'la♭')
    .replace(/reb/,'re♭').replace(/mib/,'mi♭')
    .replace(/dob/,'do♭').replace(/solb/,'sol♭')
    .replace(/fa#/,'fa♯').replace(/do#/,'do♯')
    .replace(/re#/,'re♯').replace(/mi#/,'mi♯')
    .replace(/sol#/,'sol♯').replace(/la#/,'la♯')
    .replace(/si#/,'si♯');
}

/* ===========================
   Tabla cromática
=========================== */
const tableBody = $('#chromatable tbody');
const namingSel = $('#naming');
const q = $('#query');
const clearBtn = $('#clear');

function renderTable(){
  tableBody.innerHTML = '';
  const useLatin = namingSel.value === 'latin';
  DATA.forEach(row=>{
    const tr = document.createElement('tr');

    const tdPos = document.createElement('td');
    tdPos.textContent = row.pos;
    tr.appendChild(tdPos);

    ['s4','s3','s2','s1'].forEach(k=>{
      const td = document.createElement('td');
      td.dataset.pos = row.pos;
      td.dataset.string = k==='s4'?4:k==='s3'?3:k==='s2'?2:1;
      const [lat, ang] = row[k];
      td.textContent = useLatin ? lat : ang;
      tr.appendChild(td);
    });

    tableBody.appendChild(tr);
  });
}

function searchAndHighlight(){
  $$('.hit').forEach(el=>el.classList.remove('hit'));
  const termRaw = q.value;
  if(!termRaw) return;
  const term = normalizeNote(termRaw);

  DATA.forEach(row=>{
    ['s4','s3','s2','s1'].forEach(k=>{
      const [lat, ang] = row[k];
      if (normalizeNote(lat).includes(term) || normalizeNote(ang).includes(term)){
        const td = tableBody.querySelector(
          `td[data-pos="${row.pos}"][data-string="${k==='s4'?4:k==='s3'?3:k==='s2'?2:1}"]`
        );
        td && td.classList.add('hit');
      }
    });
  });
}

namingSel.addEventListener('change', ()=>{ renderTable(); searchAndHighlight(); });
q.addEventListener('input', searchAndHighlight);
clearBtn.addEventListener('click', ()=>{ q.value=''; renderTable(); q.focus(); });

renderTable();

/* ===========================
   Simulador de diapasón (0–7)
=========================== */
const fretboard = $('#fretboard');
const posHead = $('#posHead');

function buildFretHead(){
  posHead.innerHTML = '';
  // Columna 0 = título; columnas 1..8 = posiciones 0..7
  posHead.style.display = 'grid';
  posHead.style.gridTemplateColumns = '170px repeat(8, minmax(80px,1fr))';
  posHead.style.gap = '6px';

  const title = document.createElement('div');
  title.className = 'pos-title';
  title.textContent = 'Posición';
  posHead.appendChild(title);

  for(let p=0;p<=7;p++){
    const pill = document.createElement('div');
    pill.className = 'pos-pill';
    pill.textContent = p;
    posHead.appendChild(pill);
  }
}

function buildFretboard(){
  fretboard.innerHTML = '';
  const rows = [
    { lab:'4ª (Sol)', key:'s4', s:4 },
    { lab:'3ª (Re)',  key:'s3', s:3 },
    { lab:'2ª (La)',  key:'s2', s:2 },
    { lab:'1ª (Mi)',  key:'s1', s:1 },
  ];
  const useLatin = namingSel.value === 'latin';

  rows.forEach((r)=>{
    const row = document.createElement('div');
    row.className = 'fret-row';
    row.style.display = 'grid';
    row.style.gridTemplateColumns = '170px repeat(8, minmax(80px,1fr))';
    row.style.gap = '6px';

    const label = document.createElement('div');
    label.className = 'fret-label';
    label.textContent = r.lab;
    row.appendChild(label);

    for(let p=0;p<=7;p++){
      const cell = document.createElement('div');
      cell.className = 'fret-cell';
      const [lat, ang] = DATA[p][r.key];
      const name = useLatin ? lat : ang;
      cell.textContent = name;
      cell.title = `${r.lab} · pos ${p} → ${name}`;
      cell.dataset.string = r.s;
      cell.dataset.pos = p;

      cell.addEventListener('click', ()=>{
        $$('.hit').forEach(el=>el.classList.remove('hit'));
        cell.classList.add('hit');
        const td = tableBody.querySelector(`td[data-pos="${p}"][data-string="${r.s}"]`);
        td && td.classList.add('hit');
        if(navigator.clipboard){ navigator.clipboard.writeText(name).catch(()=>{}); }
      });

      row.appendChild(cell);
    }

    fretboard.appendChild(row);
  });
}

buildFretHead();
buildFretboard();
namingSel.addEventListener('change', ()=>{ buildFretHead(); buildFretboard(); });

/* ===========================
   Modo práctica (sin puntajes)
=========================== */
const practiceTarget = $('#practiceTarget');
const practiceCount  = $('#practiceCount');
const btnNext = $('#practiceNext');
const btnShow = $('#practiceShow');
let timerId = null;

const PRACTICE_NOTES = [
  'Do','Do♯/Re♭','Re','Re♯/Mi♭','Mi','Fa',
  'Fa♯/Sol♭','Sol','Sol♯/La♭','La','La♯/Si♭','Si'
];

function coordsForNote(term){
  const t = normalizeNote(term);
  const coords = [];
  DATA.forEach(row=>{
    ['s4','s3','s2','s1'].forEach((k,i)=>{
      const [lat, ang] = row[k];
      if (normalizeNote(lat).includes(t) || normalizeNote(ang).includes(t)){
        coords.push([4-i, row.pos]); // [string, pos]
      }
    });
  });
  return coords;
}

function startTimer(seconds=3){
  clearInterval(timerId);
  let n = seconds;
  practiceCount.textContent = n;
  timerId = setInterval(()=>{
    n--; practiceCount.textContent = n;
    if(n<=0){ clearInterval(timerId); }
  }, 1000);
}

function nextPractice(){
  $$('.hit').forEach(el=>el.classList.remove('hit'));
  const note = PRACTICE_NOTES[Math.floor(Math.random()*PRACTICE_NOTES.length)];
  practiceTarget.textContent = note;
  startTimer(3);
}

btnNext.addEventListener('click', nextPractice);
btnShow.addEventListener('click', ()=>{
  const note = practiceTarget.textContent.trim();
  if(!note || note==='—') return;
  const coords = coordsForNote(note);
  coords.forEach(([s,p])=>{
    const td = tableBody.querySelector(`td[data-pos="${p}"][data-string="${s}"]`);
    td && td.classList.add('hit');
    const cell = fretboard.querySelector(`.fret-cell[data-pos="${p}"][data-string="${s}"]`);
    cell && cell.classList.add('hit');
  });
});
