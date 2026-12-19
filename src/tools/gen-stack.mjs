import fs from 'fs';
// Sobre o gen-stack.mjs: Ele só serve para gerar os dois SVGs, 
// e os SVGs prontos em assets/ já são o resultado final. 
// Se quiser guardá-lo para editar a lista de tecnologias depois,
//  coloque numa pasta como tools/. Antes de rodar, 
// instale as bibliotecas de ícones com npm i simple-icons devicon e troque o caminho de saída,
//  que hoje aponta para a minha pasta de trabalho.

const si = n => ({ file: `node_modules/simple-icons/icons/${n}.svg`, vb: 24 });
const dv = (n, v='plain') => ({ file: `node_modules/devicon/icons/${n}/${n}-${v}.svg`, vb: 128 });
const items = [
  ['React', si('react')], ['Next.js', si('nextdotjs')], ['TypeScript', si('typescript')], ['JavaScript', si('javascript')],
  ['HTML5', si('html5')], ['CSS3', dv('css3')], ['Tailwind CSS', si('tailwindcss')], ['Redux', si('redux')],
  ['Java', dv('java')], ['Spring Boot', si('springboot')], ['Scala', si('scala')], ['Node.js', si('nodedotjs')],
  ['NestJS', si('nestjs')], ['PostgreSQL', si('postgresql')], ['MongoDB', si('mongodb')], ['Redis', si('redis')],
  ['Kafka', si('apachekafka')], ['RabbitMQ', si('rabbitmq')], ['Docker', si('docker')], ['Kubernetes', si('kubernetes')],
  ['GitHub Actions', si('githubactions')], ['Git', si('git')], ['AWS', dv('amazonwebservices')], ['Vite', si('vite')],
];
const paths = ic => [...fs.readFileSync(ic.file,'utf8').matchAll(/\sd="([^"]+)"/g)].map(m=>m[1]).join(' ');
const themes = {
  dark:  { bg:'#04050a', line:'#1b2231', accent:'#7dd3fc', muted:'#8a90a3', icon:'#e8eaf0' },
  light: { bg:'#f3f1ec', line:'#d6d9df', accent:'#0b5cad', muted:'#5a6070', icon:'#14161c' },
};
const MONO = "ui-monospace, SFMono-Regular, 'SF Mono', Menlo, Consolas, 'Liberation Mono', monospace";
const W=1200, COLS=8, CW=128, GAP=12, X0=40, Y0=86, CH=84, RGAP=12, ROWS=3;
const H = Y0 + ROWS*CH + (ROWS-1)*RGAP + 34;
const S = 36;
for (const [name,t] of Object.entries(themes)) {
  let cells = '';
  items.forEach(([label, ic], i) => {
    const c=i%COLS, r=Math.floor(i/COLS);
    const x=X0+c*(CW+GAP), y=Y0+r*(CH+RGAP), cx=x+CW/2;
    const b=9;
    const br=`M${x} ${y+b}V${y}H${x+b} M${x+CW-b} ${y}H${x+CW}V${y+b} M${x+CW} ${y+CH-b}V${y+CH}H${x+CW-b} M${x+b} ${y+CH}H${x}V${y+CH-b}`;
    const sc=S/ic.vb, ix=cx-S/2, iy=y+16;
    cells += `<g class="ro" style="animation-delay:${(0.35+i*0.05).toFixed(2)}s">
  <path d="${br}" fill="none" stroke="${t.accent}" stroke-width="1.2"/>
  <g transform="translate(${ix} ${iy}) scale(${sc})"><path fill="${t.icon}" d="${paths(ic)}"/></g>
  <text x="${cx}" y="${y+CH-16}" text-anchor="middle" font-family="${MONO}" font-size="11" fill="${t.muted}">${label}</text>
</g>
`;
  });
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="Onboard systems: React, Next.js, TypeScript, JavaScript, HTML5, CSS3, Tailwind CSS, Redux, Java, Spring Boot, Scala, Node.js, NestJS, PostgreSQL, MongoDB, Redis, Kafka, RabbitMQ, Docker, Kubernetes, GitHub Actions, Git, AWS, Vite.">
<style>
.frame{animation:fade 1s ease-out both}
.ro{animation:rise .8s cubic-bezier(0.16, 1, 0.3, 1) both}
@keyframes fade{from{opacity:0}}
@keyframes rise{from{opacity:0;transform:translateY(8px)}}
@media (prefers-reduced-motion: reduce) { * { animation: none !important; } }</style>
<g class="frame">
  <rect x="0.5" y="0.5" width="${W-1}" height="${H-1}" rx="14" fill="${t.bg}" stroke="${t.line}"/>
  <path d="M14 36V14H36 M${W-36} 14H${W-14}V36 M${W-14} ${H-36}V${H-14}H${W-36} M36 ${H-14}H14V${H-36}" fill="none" stroke="${t.accent}" stroke-width="1.5"/>
  <text x="40" y="52" font-family="${MONO}" font-size="12" letter-spacing="3" fill="${t.accent}">ONBOARD SYSTEMS</text>
  <text x="${W-40}" y="52" text-anchor="end" font-family="${MONO}" font-size="12" letter-spacing="2" fill="${t.muted}">HORIZON IV  ·  @TIAGOCODER2022</text>
  <line x1="40" y1="66" x2="${W-40}" y2="66" stroke="${t.line}"/>
</g>
${cells}</svg>`;
  fs.mkdirSync('/mnt/user-data/outputs/assets',{recursive:true});
  fs.writeFileSync(`/mnt/user-data/outputs/assets/singularity-stack-${name}.svg`, svg);
}
console.log('ok', H);
