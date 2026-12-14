import gsap from 'gsap';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';

const L = 3.2, A = 2.1, TOPO = 2.68;
const toque = matchMedia('(pointer: coarse)').matches;

// Texturas desenhadas no navegador (sem baixar imagens)
function textura(desenho, rx = 1, ry = 1) {
  const c = document.createElement('canvas'); c.width = c.height = 512;
  desenho(c.getContext('2d'));
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping;
  t.repeat.set(rx, ry); t.anisotropy = toque ? 4 : 8;
  return t;
}
const riscos = (g, base, n, w, h, alfa) => {
  g.fillStyle = base; g.fillRect(0, 0, 512, 512);
  for (let i = 0; i < n; i++) {
    g.fillStyle = `rgba(${i % 2 ? '255,255,255' : '60,45,30'},${Math.random()*alfa})`;
    g.fillRect(Math.random()*512, Math.random()*512, w*(.3 + Math.random()), h);
  }
};
export function criarCena(canvas, calmo) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(Math.min(devicePixelRatio, toque ? 1.5 : 2));
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = toque ? THREE.PCFShadowMap : THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  const scene = new THREE.Scene();
  const reflexos = new THREE.PMREMGenerator(renderer).fromScene(new RoomEnvironment(), .04).texture;
  scene.environment = reflexos;
  const camera = new THREE.PerspectiveCamera(45, 1, .1, 40);
  let sujo = true;
  const mat = (color, extra) => new THREE.MeshStandardMaterial({ color, roughness: .85, ...extra });
  function peca(pai, geo, material, x, y, z) {
    const m = new THREE.Mesh(geo, material);
    m.position.set(x, y, z);
    m.castShadow = m.receiveShadow = true;
    pai.add(m);
    return m;
  }
  const caixa = (pai, w, h, d, cor, x, y, z) => peca(pai, new RoundedBoxGeometry(w, h, d, 3, Math.min(w, h, d)*.3), mat(cor), x, y, z);

  const reboco = mat('#fff', { map: textura(g => riscos(g, '#eeeeee', 9000, 3, 3, .07), 2, 3), roughness: .95 });
  const moldura = mat('#55595d');
  // Parede com o vão da janela, piso e esquadria
  [[3.4,6,-3.3,3],[3.4,6,3.3,3],[3.2,.6,0,.3],[3.2,3.4,0,4.3]].forEach(([w,h,x,y]) => peca(scene, new THREE.BoxGeometry(w,h,.14), reboco, x, y, -.08));
  const tabuas = textura(g => {
    riscos(g, '#a57a52', 2500, 90, 2, .18);
    g.fillStyle = '#0004';
    for (let x = 0; x < 512; x += 64) { g.fillRect(x, 0, 2, 512); g.fillRect(x, (x*3) % 512, 64, 2); }
  }, 4, 3);
  const porcelanato = (base, veio) => textura(g => {
    g.fillStyle = base; g.fillRect(0, 0, 512, 512);
    g.strokeStyle = veio;
    for (let i = 0; i < 26; i++) {
      const x = Math.random()*512, y = Math.random()*512;
      g.lineWidth = .5 + Math.random()*2; g.beginPath(); g.moveTo(x, y);
      g.bezierCurveTo(x + 40, y + 10, x + 50, y + 70, x + 120, y + 90); g.stroke();
    }
    g.fillStyle = '#b9b5ae';
    [0, 256].forEach(v => { g.fillRect(v, 0, 2, 512); g.fillRect(0, v, 512, 2); });
  }, 5, 4);
  const pisos = { sala: tabuas, casal: porcelanato('#dcd8d1', '#a39c9240'), solteiro: porcelanato('#eae7e2', '#9a9ca03a') };
  const piso = mat('#fff', { map: tabuas, roughness: .42 });
  peca(scene, new THREE.BoxGeometry(10, .1, 8), piso, 0, -.05, 3.9);
  [-1.6,0,1.6].forEach(x => peca(scene, new THREE.BoxGeometry(.05, 2, .06), moldura, x, 1.6, -.08));
  [.6,2.6].forEach(y => peca(scene, new THREE.BoxGeometry(3.25, .06, .12), moldura, 0, y, -.06));

  // Vista da cidade em duas camadas (dá profundidade ao arrastar): fundo distante e copas/prédio vizinho.
  // Cada camada tem versão de dia e de noite (à noite a cidade fica com as janelas e postes acesos).
  const carregador = new THREE.TextureLoader();
  const imagem = arq => { const t = carregador.load(`/assets/img/${arq}`, () => sujo = true);
    t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = toque ? 4 : 8; return t; };
  const camadaVista = (w, h, nome, transparente) => {
    let noite; // a textura da noite só é baixada na primeira vez que for usada
    const texturas = { dia: imagem(`vista-dia-${nome}.webp`), get noite() { return noite ??= imagem(`vista-noite-${nome}.webp`); } };
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: texturas.dia, transparent: transparente, toneMapped: false }));
    m.userData.texturas = texturas;
    return m;
  };
  const longe = camadaVista(12, 6, 'longe', false), perto = camadaVista(8, 4, 'perto', true);
  longe.position.set(0, 1.9, -3.5); perto.position.set(0, 1.55, -2);
  scene.add(longe, perto);
  const vistas = [longe, perto];

  // Ambientes
  const sala = new THREE.Group(), casal = new THREE.Group(), solteiro = new THREE.Group();
  scene.add(sala, casal, solteiro);
  // Os móveis dos quartos ficam à frente da cortina (que pende rente à janela), nunca atravessados por ela
  const RECUO = .28;
  casal.position.z = solteiro.position.z = RECUO;
  const linho = textura(g => riscos(g, '#e4e4e4', 9000, 10, 2, .25), 2, 2);
  const pano = cor => mat(cor, { map: linho, bumpMap: linho, bumpScale: .8 });
  const madeira = mat('#8a5a36', { map: textura(g => riscos(g, '#ddd', 1600, 170, 2, .4)), roughness: .45 });
  const barro = mat('#c4704a'), palhinha = mat('#c69a63', { side: THREE.DoubleSide, map: linho }), metal = mat('#b08a4a', { metalness: .8, roughness: .3 });
  const bloco = (g, w, h, d, m, x, y, z, r = .3) => peca(g, new RoundedBoxGeometry(w, h, d, 4, Math.min(w, h, d)*r), m, x, y, z);
  const cil = (g, r1, r2, h, m, x, y, z) => peca(g, new THREE.CylinderGeometry(r1, r2, h, 32), m, x, y, z);
  function almofada(g, w, h, d, m, x, y, z) {
    const geo = new THREE.SphereGeometry(1, 32, 20), p = geo.attributes.position;
    const s = v => Math.sign(v)*Math.abs(v)**.55;
    for (let i = 0; i < p.count; i++) p.setXYZ(i, s(p.getX(i))*w/2, s(p.getY(i))*h/2, p.getZ(i)*d/2);
    geo.computeVertexNormals();
    return peca(g, geo, m, x, y, z);
  }
  const forma = new THREE.Shape();
  forma.moveTo(0, 0); forma.bezierCurveTo(.55, .15, .5, .8, 0, 1); forma.bezierCurveTo(-.5, .8, -.55, .15, 0, 0);
  const folhaGeo = new THREE.ShapeGeometry(forma, 12), p = folhaGeo.attributes.position;
  for (let i = 0; i < p.count; i++) p.setZ(i, p.getX(i)**2*.6 - p.getY(i)**2*.22);
  folhaGeo.computeVertexNormals();
  const verdes = ['#2e6b3f', '#3f8a4b', '#245534'].map(c => mat(c, { side: THREE.DoubleSide, roughness: .55 }));
  function planta(g, x, z, alt, n, tam, fino = 1) {
    cil(g, .2, .15, .36, barro, x, .18, z);
    for (let i = 0; i < n; i++) {
      const a = i*2.4, y = .4 + alt*(i/n);
      cil(g, .008, .012, y - .3, verdes[2], x, (y + .3)/2, z);
      const f = peca(g, folhaGeo.clone(), verdes[i % 3], x, y, z);
      f.scale.set(tam*fino, tam, tam); f.rotation.set(.5 + (i % 3)*.35, a, 0, 'YXZ');
    }
  }
  function quadro(g, x, y, w, h, fundo, tinta) {
    bloco(g, w, h, .04, madeira, x, y, .02, .1);
    bloco(g, w - .07, h - .07, .02, mat(fundo), x, y, .04, .05);
    const f = peca(g, folhaGeo.clone(), mat(tinta), x, y - h*.3, .06); f.scale.set(w*.6, h*.6, .05);
  }
  function pendente(g, x, y, z) {
    cil(g, .006, .006, 1.4, metal, x, y + .85, z);
    peca(g, new THREE.SphereGeometry(.28, 32, 16, 0, Math.PI*2, 0, Math.PI/2), palhinha, x, y, z);
    peca(g, new THREE.SphereGeometry(.08), mat('#fff', { emissive: '#ffd08a', emissiveIntensity: 1.4 }), x, y + .03, z);
  }
  // Caixa do cômodo: paredes laterais, teto e spots
  const lateral = reboco, teto = mat('#dedad4', { emissive: '#dedad4', emissiveIntensity: .2 });   // laterais usam o mesmo material da parede do fundo
  const laterais = [-2.98, 2.98].map(x => peca(scene, new THREE.BoxGeometry(.1, 3.1, 6), lateral, x, 1.5, 3));
  peca(scene, new THREE.BoxGeometry(6, .08, 6), teto, 0, 3.05, 3).castShadow = false;
  const cupula = mat('#f3e4c4', { emissive: '#f3c678', side: THREE.DoubleSide });
  const luzSpot = mat('#fff', { emissive: '#ffe2b0', emissiveIntensity: 1.5 });
  [-2.1, -.7, .7, 2.1].forEach(x => cil(scene, .06, .06, .02, luzSpot, x, 3, .55));
  const branco = mat('#f4f2ee', { roughness: .6 }), preto = mat('#1c1d1f', { metalness: .4, roughness: .3 });
  // grupo encostado numa parede lateral (lado -1 esquerda, 1 direita); x local corre ao longo da parede
  const naParede = (g, lado, z, larg = 2.92) => { const n = new THREE.Group(); n.position.set(lado*larg, 0, z); n.rotation.y = -lado*Math.PI/2; g.add(n); return n; };
  function arte(g, x, y, w, h, cores) {
    bloco(g, w, h, .03, madeira, x, y, .02, .1);
    bloco(g, w - .05, h - .05, .02, mat('#f6f2ea'), x, y, .035, .05);
    bloco(g, w*.5, h*.4, .012, mat(cores[0]), x - w*.1, y + h*.08, .048, .1);
    cil(g, w*.2, w*.2, .012, mat(cores[1]), x + w*.12, y - h*.14, .056).rotation.x = Math.PI/2;
  }
  const livros = (g, x, y, z) => ['#d8cbb5', '#3f4a50', '#f1ede5'].forEach((c, i) => bloco(g, .34 - i*.03, .04, .24, mat(c), x, y + i*.042, z, .15));
  // Porta-retrato de apoio: (x, y, z) é o pé da peça; moldura, passe-partout e foto (céu + sol + colina), levemente inclinado para trás
  function retrato(g, x, y, z, larg, alt, moldura, [ceu, colina], giro = 0) {
    const r = new THREE.Group(); r.position.set(x, y, z); r.rotation.set(-.14, giro, 0, 'YXZ'); g.add(r);
    const fl = larg - .075, fa = alt - .075;
    bloco(r, larg, alt, .018, moldura, 0, alt/2, 0, .12);
    bloco(r, larg - .035, alt - .035, .01, mat('#f6f2ea'), 0, alt/2, .008, .1);
    bloco(r, fl, fa, .008, mat(ceu), 0, alt/2, .013, .08);
    bloco(r, fl, fa*.32, .008, mat(colina), 0, .0375 + fa*.16, .019, .08);
    cil(r, fl*.14, fl*.14, .008, mat('#f4e2b0'), fl*.18, alt*.64, .019).rotation.x = Math.PI/2;
  }
  // Ramo em vasinho: três hastes finas com folhas
  function ramo(g, x, y, z) {
    [[-.2, .26], [.04, .34], [.24, .22]].forEach(([inc, h], i) => {
      const t = new THREE.Group(); t.position.set(x, y, z); t.rotation.z = inc; g.add(t);
      cil(t, .004, .004, h, verdes[2], 0, h/2, 0);
      for (let k = 0; k < 4; k++) { const f = peca(t, folhaGeo.clone(), verdes[(i + k) % 3], 0, h*(.45 + k*.17), 0); f.scale.set(.07, .11, .07); f.rotation.set(.4 + (k % 2)*.4, k*2.4 + i, 0, 'YXZ'); }
    });
  }

  // Sala: painel ripado com TV, sofá em L, mesa de centro e poltrona
  cil(sala, 1.9, 1.9, .016, pano('#cdbfa8'), 0, .008, 1.9).scale.z = .8;
  const tv = naParede(sala, -1, 1.5);
  for (let i = 0; i < 24; i++) bloco(tv, .055, 3, .04, madeira, -1.2 + i*.1, 1.5, .01);
  bloco(tv, 1.7, .95, .05, preto, .1, 1.45, .07, .2);
  bloco(tv, 2.3, .28, .38, branco, 0, .48, .23, .12);
  retrato(tv, -.98, .62, .24, .2, .26, madeira, ['#b9cfd9', '#6f8f9e'], -.55);
  retrato(tv, -.74, .62, .3, .16, .2, metal, ['#e3c9a9', '#a98a67'], -.4);
  retrato(tv, -.52, .62, .22, .13, .17, preto, ['#e5b9aa', '#8c6b6a'], -.3);
  livros(tv, .75, .64, .25);
  // Sofá em L: base, braços, encosto, assentos e almofadas separados
  const sofa = pano('#cdbfa9');
  const b = (w, h, d, x, y, z, r = .22) => bloco(sala, w, h, d, sofa, x, y, z, r);
  [[2.05, .6], [2.82, .6], [2.05, 3.1], [2.82, 3.1], [1.1, .65], [1.1, 1.4]].forEach(([x, z]) => cil(sala, .03, .02, .1, preto, x, .05, z));
  b(.96, .22, 2.66, 2.42, .21, 1.84, .15);
  b(.98, .22, .92, 1.47, .21, 1.02, .15);
  b(.22, .5, 2.66, 2.8, .55, 1.84);
  [.6, 3.08].forEach(z => b(.96, .34, .18, 2.42, .48, z, .35));
  b(1.68, .17, .72, 1.84, .4, 1.07, .35);
  [1.83, 2.6].forEach(z => b(.72, .17, .74, 2.33, .4, z, .35));
  [1.07, 1.83, 2.6].forEach(z => { b(.2, .46, .74, 2.6, .7, z, .45).rotation.z = -.13; });
  [['#8d8172', 1.05], ['#ece5d8', 1.45], ['#a9977d', 2.72]].forEach(([c, z]) => bloco(sala, .13, .34, .38, pano(c), 2.42, .66, z, .48).rotation.z = -.22);

  bloco(sala, 1.25, .06, .7, madeira, 0, .38, 1.8, .2);
  [-.58, .58].forEach(x => [1.5, 2.1].forEach(z => bloco(sala, .03, .36, .03, preto, x, .18, z)));
  livros(sala, -.3, .43, 1.8); livros(sala, .28, .43, 1.9);
  retrato(sala, -.03, .41, 1.58, .22, .28, madeira, ['#c4d6c0', '#6f8f6a'], 0);
  retrato(sala, .2, .41, 1.55, .13, .17, metal, ['#d9c3df', '#8a6f93'], -.3);
  planta(sala, -2.5, .3, 1, 18, .3, .7);
  bloco(sala, .45, .55, .4, madeira, 2.65, .28, .25, .1);
  cil(sala, .05, .1, .3, mat('#8d8172'), 2.65, .7, .25);
  cil(sala, .16, .23, .28, cupula, 2.65, .99, .25);
  arte(naParede(sala, 1, 1.6), 0, 1.75, .9, 1.15, ['#cbb89c', '#8d8172']);

  // Quarto de casal: cama sob a janela, painel ripado, criado e pendente à esquerda
  const cabeceira = pano('#cfc9c1'), lencol = pano('#f7f5f0'), cinza = pano('#8b8e92');
  bloco(casal, 4.6, .6, .14, cabeceira, 0, .3, .09, .25);
  const xadrez = textura(g => { g.fillStyle = '#e4e4e4'; g.fillRect(0, 0, 512, 512); g.fillStyle = '#fff'; for (let i = 0; i < 512; i += 85) { g.fillRect(i, 0, 5, 512); g.fillRect(0, i, 512, 5); } });
  const geom = textura(g => { g.fillStyle = '#f4f4f2'; g.fillRect(0, 0, 512, 512); g.strokeStyle = '#2b2f33'; g.lineWidth = 16;
    for (let i = -512; i < 1024; i += 128) { g.beginPath(); g.moveTo(i, 0); g.lineTo(i + 512, 512); g.moveTo(i + 512, 0); g.lineTo(i, 512); g.stroke(); } });
  const manta = mat('#8b8e92', { map: xadrez });
  bloco(casal, 2.05, .22, 2.2, cabeceira, .1, .13, 1.27, .2);
  bloco(casal, 2, .2, 2.16, lencol, .1, .32, 1.28, .35);
  bloco(casal, 2.07, .1, 1.05, manta, .1, .41, 1.86, .4);
  [-.4, .6].forEach(x => bloco(casal, .86, .34, .16, lencol, x, .58, .34, .48).rotation.x = -.25);
  [[-.45, cinza], [.55, mat('#fff', { map: geom })]].forEach(([x, m]) => bloco(casal, .56, .34, .15, m, x, .57, .54, .48).rotation.x = -.3);
  bloco(casal, .56, .27, .14, mat('#eee', { map: geom }), .02, .53, .72, .48).rotation.x = -.35;
  const cobre = mat('#c07a52', { metalness: .85, roughness: .25 });
  [[-1.5, -1.62], [1.7, 1.82]].forEach(([x, xl]) => {
    bloco(casal, .56, .44, .44, branco, x, .28, .42, .08);
    [.19, .37].forEach(y => bloco(casal, .15, .018, .02, madeira, x, y, .65));
    if (x < 0) {
      retrato(casal, x - .1, .5, .4, .2, .26, madeira, ['#9fb9c8', '#5f8196'], .25);
      cil(casal, .045, .05, .11, mat('#e8dfd0'), x + .13, .555, .45);
      cil(casal, .02, .03, .06, mat('#e8dfd0'), x + .13, .64, .45);
      ramo(casal, x + .13, .67, .45);
    } else {
      livros(casal, x - .11, .52, .42);
      cil(casal, .032, .032, .05, mat('#e8dfd0'), x - .11, .65, .42);
      retrato(casal, x + .16, .5, .44, .15, .2, metal, ['#d9b99b', '#a07b5c'], -.25);
    }
    cil(casal, .006, .006, 1.7, cobre, xl, 2.18, .5);
    cil(casal, .035, .13, .18, cobre, xl, 1.26, .5);
    cil(casal, .05, .05, .06, luzSpot, xl, 1.14, .5);
  });
  const quadros = naParede(casal, -1, 1.3, 2.3);
  arte(quadros, -.38, 1.55, .66, .84, ['#e59a78', '#9aa7b5']);
  arte(quadros, .4, 1.5, .6, .74, ['#9cc4d8', '#e8c27a']);

  const felpa = textura(g => riscos(g, '#d8d8d8', 16000, 5, 3, .35), 3, 3);
  const tapete = cor => mat(cor, { map: felpa, bumpMap: felpa, bumpScale: 2, roughness: 1 });
  bloco(casal, 3.9, .022, 2.3, tapete('#8f8a84'), .1, .012, 1.85, .4);
  bloco(casal, 3.66, .026, 2.08, tapete('#e8e2d8'), .1, .015, 1.85, .4);
  bloco(solteiro, 2.7, .022, 2, tapete('#8f8a84'), .35, .012, 1.85, .4);
  bloco(solteiro, 2.46, .026, 1.78, tapete('#e8e2d8'), .35, .015, 1.85, .4);

  // Quarto de solteiro: escrivaninha em L e armários à esquerda, cama à direita
  const rosa = mat('#d5c4c8', { roughness: .6 }), clara = mat('#d2ad84', { roughness: .5 }), estofado = pano('#bda9ac');
  const s = (w, h, d, m, x, y, z, r = .06) => bloco(solteiro, w, h, d, m, x, y, z, r);
  // Cama: cabeceira reta em madeira, colchão, edredom e travesseiro retangulares
  s(1.14, .6, .07, clara, 1.62, .36, .1, .05);
  s(1.04, .2, 2.18, clara, 1.62, .16, 1.21, .08);
  s(.98, .2, 2.04, lencol, 1.62, .36, 1.25, .12);
  s(1.02, .1, 1.36, pano('#c3c9ce'), 1.62, .485, 1.58, .25);
  s(1.02, .11, .2, pano('#d5dade'), 1.62, .5, .93, .4);
  s(.66, .14, .42, pano('#f6f4f0'), 1.62, .53, .5, .22).rotation.x = -.1;
  // Criado-mudo em madeira com abajur de cúpula
  s(.5, .46, .4, clara, .78, .23, .32, .05);
  s(.44, .16, .012, mat('#bf966a'), .78, .33, .526, .2);
  s(.14, .014, .014, metal, .78, .33, .538, .4);
  peca(solteiro, new THREE.SphereGeometry(.075, 24, 16), branco, .78, .535, .32);
  cil(solteiro, .012, .012, .24, metal, .78, .64, .32);
  cil(solteiro, .13, .17, .22, cupula, .78, .83, .32);
  s(.58, .05, 2.05, clara, -1.89, .6, 1.02, .2);
  s(1.3, .05, .5, clara, -1.05, .6, .27, .2);
  [.5, 1.75].forEach(z => { s(.56, .57, .55, rosa, -1.9, .29, z); [.2, .4].forEach(y => s(.02, .012, .45, branco, -1.61, y, z)); });
  s(.4, .57, .45, branco, -.62, .29, .27);
  const aluminioNote = mat('#8b9096', { metalness: .7, roughness: .3 });
  s(.3, .022, .44, aluminioNote, -1.82, .636, 1.13, .3);
  s(.17, .004, .36, preto, -1.84, .649, 1.13, .2);
  const tampa = new THREE.Group(); tampa.position.set(-1.97, .645, 1.13); tampa.rotation.z = .22; solteiro.add(tampa);
  bloco(tampa, .016, .29, .44, aluminioNote, 0, .145, 0, .3);
  bloco(tampa, .004, .25, .4, mat('#20344a', { emissive: '#3d6a94', emissiveIntensity: .6 }), .011, .148, 0, .2);
  [1.25, 1.6].forEach(y => s(.24, .035, 1.7, branco, -2.07, y, .95, .2));
  ['#8fae8b', '#d9a595', '#7a8fa6', '#e8c27a', '#b7799a', '#f1ede5', '#5f7f70'].forEach((c, i) => s(.17, .24 - (i % 3)*.03, .05, mat(c), -2.05, 1.38, 1.3 + i*.058));
  // Porta-retratos (virados para o quarto) e uma plantinha na prateleira de baixo
  [[.3, '#9fb9c8', .2, .16], [.62, '#d9b99b', .16, .2]].forEach(([z, foto, alt, larg]) => {
    const r = new THREE.Group(); r.position.set(-2.06, 1.2675 + alt/2, z); r.rotation.y = -.7; solteiro.add(r);
    bloco(r, larg + .03, alt + .03, .016, madeira, 0, 0, 0, .15);
    bloco(r, larg, alt, .008, mat(foto), 0, 0, .009, .1);
  });
  cil(solteiro, .055, .04, .09, barro, -2.06, 1.3125, .95);
  for (let i = 0; i < 8; i++) { const f = peca(solteiro, folhaGeo.clone(), verdes[i % 3], -2.06, 1.36, .95); f.scale.set(.1, .15, .1); f.rotation.set(.35 + (i % 3)*.25, i*2.4, 0, 'YXZ'); }
  s(.36, .72, .85, rosa, -2.02, 2.45, 1.45, .04);
  s(.36, .5, .7, rosa, -2.02, 2.56, .65, .04);
  s(.36, .04, .7, clara, -2.02, 1.95, .65);
  s(.56, 3, .8, rosa, -1.92, 1.5, 2.5, .03);
  const assento = pano('#a9aeb5'), cadeira = new THREE.Group();
  solteiro.add(cadeira); cadeira.position.set(-1.3, 0, 1.13); cadeira.rotation.y = Math.PI/2;
  bloco(cadeira, .48, .09, .46, assento, 0, .42, 0, .45);
  bloco(cadeira, .42, .52, .08, assento, 0, .72, .24, .48).rotation.x = .1;
  cil(cadeira, .025, .025, .34, branco, 0, .22, 0);
  for (let i = 0; i < 5; i++) { const g = new THREE.Group(); g.rotation.y = i*Math.PI*.4; cadeira.add(g); bloco(g, .035, .03, .3, branco, 0, .05, .15); }

  // Luz: o sol entra pela janela e desenha a sombra das lâminas no piso
  const ambiente = new THREE.HemisphereLight('#ffffff', '#b8a792', .9);
  const sol = new THREE.DirectionalLight('#ffe9c4', 2.8);
  sol.position.set(-2, 4.2, -3.5); sol.target.position.set(.3, 0, 1.6);
  // Bias em unidades de profundidade: com near/far padrão (0,5–500 m) -.0005 valia ~25 cm e a luz "vazava" para tudo
  // que estivesse atrás da cortina. Com o alcance justo da cena o vazamento some.
  sol.castShadow = true; sol.shadow.mapSize.setScalar(toque ? 1024 : 2048); sol.shadow.bias = -.0004; sol.shadow.normalBias = .015;
  Object.assign(sol.shadow.camera, { left:-5, right:5, top:5, bottom:-5, near:1, far:18 });
  sol.shadow.camera.updateProjectionMatrix();
  const frente = new THREE.DirectionalLight('#fff6ea', .7);
  frente.position.set(1, 2.5, 5);
  scene.add(ambiente, sol, sol.target, frente);
  // Cada luz nasce da própria peça: spots no teto e lâmpadas dentro das cúpulas
  // (as duas peças do meio do teto ficam só na sala; nos quartos ficavam muito próximas da câmera)
  [-1.1, 1.1].forEach(x => cil(sala, .06, .06, .02, luzSpot, x, 3, 2.3).castShadow = false);
  const noturnas = [];
  const sombra = l => { l.castShadow = true; l.shadow.mapSize.setScalar(toque ? 256 : 512); l.shadow.camera.near = .08; l.shadow.bias = -.002; l.shadow.normalBias = .03; };
  function foco(g, x, y, z, forca, angulo, projeta) {
    const l = new THREE.SpotLight('#ffd6a0', forca, 7, angulo, .75, 2);
    l.position.set(x, y, z); l.target.position.set(x, 0, z + .1);
    if (projeta) sombra(l);
    g.add(l, l.target); noturnas.push(l);
  }
  function lampada(g, x, y, z, forca) {
    const l = new THREE.PointLight('#ffbf73', forca, 5, 2);
    l.position.set(x, y, z); sombra(l); g.add(l); noturnas.push(l);
  }
  [-2.1, -.7, .7, 2.1].forEach(x => foco(scene, x, 2.95, .55, 5, .6));
  [-1.1, 1.1].forEach(x => foco(scene, x, 2.95, 2.3, 8, .8, true));
  lampada(sala, 2.65, .99, .25, 2.2);
  lampada(solteiro, .78, .83, .32, 1.6);
  [-1.62, 1.82].forEach(x => foco(casal, x, 1.12, .5, 3.5, 1.05, true));
  // cúpulas e lâmpadas não podem bloquear a própria luz
  scene.traverse(m => { if (m.material === cupula || m.material === luzSpot) m.castShadow = false; });

  // Persianas: geometria curva, dobras e tramas
  const rig = new THREE.Group();
  rig.position.set(0, TOPO, .1); scene.add(rig);
  const trama = textura(g => { riscos(g, '#e8e8e8', 14000, 14, 1, .22); for (let x = 0; x < 512; x += 4) { g.fillStyle = '#0000000d'; g.fillRect(x, 0, 1, 512); } }, 3, 3);
  const palha = textura(g => riscos(g, '#dcdcdc', 5000, 45, 3, .5), 1, 3);
  const veio = textura(g => riscos(g, '#d8d0c8', 1800, 160, 2, .45), 2, 1);
  const tecido = mat('#eee', { side: THREE.DoubleSide, map: trama, bumpMap: trama, bumpScale: .6, emissiveMap: trama });
  // Cortina de verdade: tecido opaco (não deixa passar luz), sem brilho próprio; o volume vem das dobras
  const tecidoCortina = new THREE.MeshPhysicalMaterial({ color: '#eee', side: THREE.DoubleSide, map: trama, bumpMap: trama, bumpScale: .5,
    roughness: .92, vertexColors: true, sheen: 1, sheenRoughness: .55, sheenColor: new THREE.Color('#ffffff'), emissiveMap: trama });
  const veu = tecido.clone(); Object.assign(veu, { transparent: true, opacity: .38, depthWrite: false });
  const perfil = mat('#d9d7d2', { metalness: .6, roughness: .35 });
  // folha deformada: z(u, v) dá a curva ou a prega (u = largura, v = altura, de 0 a 1)
  function folha(w, h, z, x = 0, material = tecido, sx = 1, sy = 1) {
    const geo = new THREE.PlaneGeometry(w, h, sx, sy), p = geo.attributes.position, uv = geo.attributes.uv;
    for (let i = 0; i < p.count; i++) p.setZ(i, z(uv.getX(i), uv.getY(i)));
    geo.translate(0, -h/2, 0); geo.computeVertexNormals();
    return peca(rig, geo, material, x, 0, 0);
  }
  const reta = () => 0;
  const laminas = (material, alt, curva) => {
    const n = Math.round(A / (alt*.92));
    const lista = Array.from({ length: n }, (_, i) => {
      const m = folha(L + .06, alt, (u, v) => Math.sin(v*Math.PI)*curva, 0, material, 1, 8);
      m.geometry.translate(0, alt/2, 0); m.position.y = -.05 - i*alt*.92; return m;
    });
    [-1.1, 0, 1.1].forEach(x => caixa(rig, .022, A, .004, '#bdb6aa', x, -A/2, alt*.55));
    caixa(rig, L + .08, .06, alt*.8, '#888', 0, -A - .03, 0).material = material;
    return a => lista.forEach(m => m.rotation.x = .15 + (1 - a)*1.2);
  };
  const paineis = () => {
    const lista = [0,1,2,3].map(i => {
      const m = folha(.86, A + .4, reta); m.position.z = i*.03;
      const peso = caixa(m, .86, .05, .025, '#c9c7c2', 0, -A - .4, 0); peso.material = perfil;
      return m;
    });
    return a => lista.forEach((m, i) => m.position.x = THREE.MathUtils.lerp(-1.23 + i*.82, -1.23 + i*.06, a));
  };
  // Prega com leve irregularidade (tecido nunca cai perfeito) e sombreamento nos vales das dobras
  function folhaCortina(w, h, prega, lado) {
    const sx = 240, sy = 24, geo = new THREE.PlaneGeometry(w, h, sx, sy), p = geo.attributes.position, uv = geo.attributes.uv;
    const zs = [];
    for (let i = 0; i < p.count; i++) {
      const u = uv.getX(i), v = uv.getY(i);
      const solta = 1 + .2*Math.sin(u*5.3 + lado*1.7)*Math.sin(v*2.2 + .6) + .1*Math.sin(u*23 + lado);
      const z = prega(u, v)*solta + (1 - v)*.012*Math.sin(u*3.1 + lado);   // a barra solta um pouco mais embaixo
      zs.push(z); p.setZ(i, z);
    }
    const zmin = Math.min(...zs), zmax = Math.max(...zs), cor = new Float32Array(p.count*3);
    zs.forEach((z, i) => {
      const t = (z - zmin)/(zmax - zmin), v = uv.getY(i);
      const k = (.68 + .32*Math.pow(t, .8))*(.92 + .08*v);   // vale escuro, crista clara
      cor.set([k, k, k], i*3);
    });
    geo.setAttribute('color', new THREE.BufferAttribute(cor, 3));
    geo.translate(0, -h/2, 0); geo.computeVertexNormals();
    return peca(rig, geo, tecidoCortina, 0, 0, 0);
  }
  const cortina = prega => {
    const lados = [-1, 1].map(lado => {
      const m = folhaCortina(1.8, 2.66, prega, lado);
      m.geometry.translate(-lado*.9, 0, 0); m.position.x = lado*1.8; m.position.z = .11; return m;
    });
    return a => lados.forEach(m => m.scale.x = 1 - a*.75);
  };
  const onda = (u, n) => Math.sin(u*n*Math.PI*2);
  // Faixas do Rolô Vision: um período = metade opaca (embaixo) + metade translúcida (em cima)
  const faixa = () => textura(g => { g.fillStyle = '#fff'; g.fillRect(0, 256, 512, 256); g.fillStyle = 'rgba(255,255,255,.28)'; g.fillRect(0, 0, 512, 256); });
  const faixaF = faixa(), faixaT = faixa();
  const visaoF = mat('#fff', { map: faixaF, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const visaoT = mat('#fff', { map: faixaT, transparent: true, depthWrite: false, side: THREE.DoubleSide });
  const modelos = {
    rolo() {
      const pano = folha(L + .1, A, reta), barra = caixa(rig, L + .12, .045, .045, '#ccc', 0, -A, 0);
      return a => { pano.scale.y = 1 - a*.9; barra.position.y = -A*pano.scale.y; };
    },
    vision() {
      // Rolô Vision (zebra): duas camadas de tecido, cada uma com faixas opacas alternadas com faixas translúcidas.
      // Ao puxar o cordão a persiana sobe/desce e uma camada desliza sobre a outra:
      // faixas opacas desencontradas = tudo coberto (escuro); faixas opacas alinhadas = luz passa pelas translúcidas (claro).
      const P = .2, CICLOS = 2;   // P = altura de uma faixa opaca + uma translúcida; CICLOS = quantas vezes clareia/escurece no curso todo
      const frente = folha(L + .1, A, reta, 0, visaoF), tras = folha(L + .1, A, reta, 0, visaoT);
      frente.position.z = .02; tras.position.z = -.02;
      // a sombra só vem das faixas opacas (as translúcidas deixam o sol passar)
      frente.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: faixaF, alphaTest: .5 });
      tras.customDepthMaterial = new THREE.MeshDepthMaterial({ depthPacking: THREE.RGBADepthPacking, map: faixaT, alphaTest: .5 });
      const barra = caixa(rig, L + .12, .05, .05, '#ccc', 0, -A, .0);
      return a => {
        const D = A*(1 - a*.88);   // quanto da janela a persiana ainda cobre
        [[frente, faixaF, 0], [tras, faixaT, .5 + a*CICLOS]].forEach(([m, t, fase]) => {
          m.scale.y = D/A; t.repeat.y = D/P; t.offset.y = fase;   // faixas presas à barra de baixo
        });
        barra.position.y = -D;
      };
    },
    madeira: () => laminas(mat('#fff', { map: veio, roughness: .38, side: THREE.DoubleSide }), .09, .006),
    aluminio: () => laminas(mat('#fff', { metalness: .55, roughness: .3, side: THREE.DoubleSide }), .06, .014),
    romana() {
      let pano;
      return a => {
        if (pano) { rig.remove(pano); pano.geometry.dispose(); }
        const h = A*(1 - a*.72);
        pano = folha(L + .1, h, (u, v) => Math.pow(Math.abs(Math.sin(v*7*Math.PI)), .5)*(.02 + a*.11*(1 - v*.5)), 0, tecido, 1, 112);
      };
    },
    vertical() {
      const lista = Array.from({ length: 29 }, (_, i) => folha(.128, A + .35, u => Math.sin(u*Math.PI)*.018, -1.62 + i*.116, tecido, 8, 1));
      return a => lista.forEach(m => m.rotation.y = .25 + a*1.2);
    },
    painel: paineis,
    japonesa: paineis,
    wave: () => cortina(u => onda(u, 9)*.07),
    americana: () => cortina((u, v) => { const f = (u*8) % 1, topo = Math.pow(v, 6);
      return onda(u, 8)*.055*(1 - topo) + (f < .4 ? onda(f/.4, 1.5)*.045*topo : 0); }),
    macho: () => cortina(u => THREE.MathUtils.clamp(onda(u, 7)*2.6, -1, 1)*.045)
  };
  let aplicar, visto = { abrir: 0 }, estado;
  function montar(forma) {
    rig.traverse(m => m.geometry?.dispose());
    rig.clear();
    aplicar = modelos[forma]();
    caixa(rig, L + .2, .09, .13, '#dcdad5', 0, .03, 0).material = perfil;
    aplicar(visto.abrir);
  }
  const anima = (alvo, v, dur = .5) => gsap && !calmo
    ? gsap.to(alvo, { ...v, duration: dur, ease: 'power3.out', overwrite: 'auto', onUpdate: () => sujo = true })
    : (Object.assign(alvo, v), sujo = true);

  function atualizar(e, oQue) {
    estado = e;
    const cor = new THREE.Color(e.hex);
    [tecido, veu, tecidoCortina].forEach(m => {
      m.color.copy(cor); m.emissive.copy(cor);
      m.emissiveIntensity = e.noite ? 0 : m === tecidoCortina ? .11 : e.tipo === 'blackout' ? .04 : .16;
      m.map = m.bumpMap = m.emissiveMap = e.forma === 'japonesa' ? palha : trama;
    });
    [visaoF, visaoT].forEach(m => { m.color.copy(cor); m.emissive.copy(cor); m.emissiveIntensity = e.noite ? 0 : .16; });
    tecido.transparent = e.tipo === 'solar'; tecido.opacity = e.tipo === 'solar' ? .9 : 1;
    if (oQue === 'tipo') {
      montar(e.forma);
      anima(visto, { abrir: e.abrir });
    }
    if (oQue === 'abrir') { gsap?.killTweensOf(visto); visto.abrir = e.abrir; }
    rig.traverse(m => { const mm = m.material;
      if (mm && (mm.map === veio || mm.metalness === .55)) mm.color.copy(cor); });
    const clara = cor.r*.21 + cor.g*.72 + cor.b*.07 > .2;
    const quartoAtual = e.sala !== 'sala';
    reboco.color.set(e.parede !== 'auto' ? e.parede : !clara ? '#f1eee8' : quartoAtual ? '#d8d6d2' : '#a8937c');
    // brilho próprio leve: as 3 paredes ficam com o mesmo tom, sem diferença de iluminação entre elas
    reboco.emissive.copy(reboco.color); reboco.emissiveIntensity = e.noite ? 0 : .22;
    // teto um pouco mais escuro que a parede, como no ambiente real (menos luz chega nele)
    teto.color.set('#dedad4').lerp(reboco.color, .2); teto.emissive.copy(teto.color);
    const larg = { sala: 2.98, casal: 2.36, solteiro: 2.26 }[e.sala];
    laterais[0].position.x = -larg; laterais[1].position.x = larg;
    moldura.color.set(quartoAtual ? '#f2f2f0' : '#55595d');
    piso.map = pisos[e.sala]; piso.roughness = quartoAtual ? .14 : .42;
    teto.emissiveIntensity = e.noite ? 0 : .2;
    scene.environment = e.noite ? null : reflexos;
    noturnas.forEach(l => l.visible = e.noite);
    luzSpot.emissiveIntensity = e.noite ? 2.2 : .15;
    cupula.emissiveIntensity = e.noite ? .9 : .05;
    sol.color.set(e.noite ? '#8fa8d8' : '#ffe9c4');
    frente.visible = !e.noite;
    sala.visible = e.sala === 'sala'; casal.visible = e.sala === 'casal'; solteiro.visible = e.sala === 'solteiro';
    if (oQue === 'luz' || oQue === 'tipo') {
      anima(ambiente, { intensity: e.noite ? .12 : .9 });
      anima(frente, { intensity: e.noite ? .05 : .7 });
      anima(sol, { intensity: e.noite ? .25 : 2.8 });
      anima(renderer, { toneMappingExposure: 1 });
      vistas.forEach(v => { v.material.map = v.userData.texturas[e.noite ? 'noite' : 'dia']; v.material.needsUpdate = true; });
    }
    sujo = true;
  }

  // Olhar em volta arrastando
  const olhar = { x: 0, y: 0 };
  let inicio;
  canvas.onpointerdown = ev => { inicio = { x: ev.clientX, y: ev.clientY, ox: olhar.x, oy: olhar.y }; canvas.setPointerCapture(ev.pointerId); };
  canvas.onpointerup = canvas.onpointercancel = () => inicio = null;
  canvas.onpointermove = ev => {
    if (!inicio) return;
    const limitar = THREE.MathUtils.clamp;
    anima(olhar, { x: limitar(inicio.ox - (ev.clientX - inicio.x)*.004, -.3, .3),
                   y: limitar(inicio.oy + (ev.clientY - inicio.y)*.003, -.1, .25) }, .35);
  };
  new ResizeObserver(() => {
    const { clientWidth: w, clientHeight: h } = canvas;
    renderer.setSize(w, h, false);
    camera.aspect = w/h;
    // O ângulo vertical acompanha a proporção do canvas para manter sempre o mesmo campo horizontal:
    // o cômodo inteiro aparece em qualquer largura, sem "salto" de zoom ao redimensionar.
    // (antes havia dois ramos de fórmula que se desencontravam perto da proporção 1,1: de 60° caía para 42°)
    const tg = Math.tan(THREE.MathUtils.degToRad(32.4)) / camera.aspect;
    camera.fov = THREE.MathUtils.clamp(THREE.MathUtils.radToDeg(2*Math.atan(tg)), 40, camera.aspect >= 1.1 ? 60 : 90);
    camera.updateProjectionMatrix(); sujo = true;
  }).observe(canvas);

  let visivel = true;
  new IntersectionObserver(([x]) => { visivel = x.isIntersecting; sujo = true; }).observe(canvas);
  // Só desenha quando algo muda: poupa bateria no celular
  renderer.setAnimationLoop(() => {
    if (!sujo || !visivel) return;
    sujo = false;
    if (estado) aplicar?.(visto.abrir);
    camera.position.set(Math.sin(olhar.x)*5.6, 1.9 + olhar.y*2, Math.cos(olhar.x)*5.6);
    camera.lookAt(0, 1.15, 0);
    renderer.render(scene, camera);
  });
  // Celulares fracos podem perder o contexto WebGL
  canvas.addEventListener('webglcontextlost', e => { e.preventDefault(); document.querySelector('#status').textContent = 'O 3D foi interrompido. Recarregue a página.'; });
  canvas.addEventListener('webglcontextrestored', () => { document.querySelector('#status').textContent = ''; sujo = true; });
  return { atualizar, destruir: () => { renderer.setAnimationLoop(null); renderer.dispose(); } };
}