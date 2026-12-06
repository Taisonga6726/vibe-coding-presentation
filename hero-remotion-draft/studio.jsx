import React, {useCallback, useLayoutEffect, useMemo, useRef} from 'react';
import {
  AbsoluteFill, Composition, IFrame, interpolate, registerRoot, staticFile,
  useCurrentFrame, useVideoConfig,
} from 'remotion';
import landing from '../index.html';

const draftStyles = [
  'html, body { overflow: hidden; }',
  'body { padding-bottom: 0; }',
  '*, *::before, *::after { animation: none !important; }',
  '.presentation-brand { color: #fff; text-shadow: 0 0 7px #d7ffff51; }',
  '#presentation-title[data-outline-text]::after {',
  '  -webkit-text-stroke: 1.35px #f4ffff; mask-position: var(--draft-contour-x) center;',
  '  filter: drop-shadow(0 0 2px #c6ffffa3);',
  '}',
  '.hero-vibe-glyphs { filter: brightness(.79) saturate(1.18); }',
  '.hero-vibe-outline {',
  '  mask-position: center var(--draft-contour-y);',
  '  filter: drop-shadow(-.95px 0 0 #edffff) drop-shadow(.95px 0 0 #edffff)',
  '    drop-shadow(0 -.8px 0 #abfaff) drop-shadow(0 .8px 0 #abfaff);',
  '}',
  '.hero .hero-vibe-label::after { background-position: center, center var(--draft-rail-y); }',
].join('\n');

function prepareBanner() {
  const source = new DOMParser().parseFromString(landing, 'text/html');
  const main = source.querySelector('main');
  const hero = source.getElementById('intro');
  const intro = source.querySelector('.presentation-intro');
  const brand = intro.querySelector('.presentation-brand');
  const heading = intro.querySelector('#presentation-title');
  heading.dataset.outlineText = heading.textContent.trim();
  intro.replaceChildren(brand, heading);
  main.replaceChildren(hero, intro);
  source.body.replaceChildren(source.querySelector('.site-header'), main);
  source.querySelectorAll('script').forEach(script => script.remove());
  const style = source.createElement('style');
  style.textContent = draftStyles;
  source.head.append(style);
  const html = source.documentElement.outerHTML.replace(
    /assets\/([\w.-]+)/g,
    (_, filename) => staticFile(filename),
  );
  return '<!doctype html>' + html;
}

const desktopOrnament = 'M 93 96 C 280 11 574 29 930 37 C 1295 35 1571 17 1746 95 C 1830 147 1833 270 1820 352 C 1806 454 1757 544 1692 618 C 1604 722 1474 779 1311 804 C 1130 832 720 836 452 819 C 265 808 167 797 104 755 C 36 709 21 618 33 522 C 45 421 61 350 61 272 C 62 192 66 137 93 96 Z';
const mobileOrnament = 'M 23 50 C 93 15 273 15 362 50 C 383 96 384 258 383 340 C 388 474 386 684 379 826 C 375 1001 367 1081 330 1133 C 277 1201 106 1201 55 1152 C 20 1112 14 1018 12 901 C 6 708 8 536 10 392 C 12 241 10 113 23 50 Z';

const desktopGlints = [
  {x:250,y:590,size:23,phase:.16},
  {x:445,y:707,size:24,phase:.34},
  {x:1185,y:726,size:18,phase:.63},
  {x:1510,y:610,size:24,phase:.77},
  {x:1560,y:397,size:18,phase:.89},
];
const mobileGlints = [
  {x:251,y:394,size:17,phase:.18},
  {x:88,y:458,size:13,phase:.43},
  {x:355,y:531,size:12,phase:.68},
];

function OrnamentLight({mobile, progress}) {
  const route = mobile ? mobileOrnament : desktopOrnament;
  const glints = mobile ? mobileGlints : desktopGlints;
  const beams = [
    {length:180, width:mobile ? 12 : 29, opacity:.21, color:'#25e5e2', blur:mobile ? 5 : 12},
    {length:127, width:mobile ? 6 : 15, opacity:.49, color:'#ffd061', blur:mobile ? 2.2 : 5.3},
    {length:65, width:mobile ? 2.1 : 4.8, opacity:.88, color:'#fff1b0', blur:mobile ? .75 : 1.35},
    {length:10, width:mobile ? 2.4 : 5.1, opacity:1, color:'#fffcdf', blur:mobile ? .25 : .45},
  ];
  return (
    <svg
      aria-hidden="true"
      data-hero-ornament=""
      viewBox={mobile ? '0 0 390 1260' : '0 0 1860 960'}
      preserveAspectRatio="none"
      style={{position:'absolute', inset:0, width:'100%', height:'100%', pointerEvents:'none', mixBlendMode:'screen'}}
    >
      <defs>
        <linearGradient id="edge-falloff" x1="0" x2="1" y1="0" y2="0" gradientUnits="objectBoundingBox">
          <stop offset="0" stopColor="white" />
          <stop offset={mobile ? '.09' : '.11'} stopColor="#bbb" />
          <stop offset={mobile ? '.16' : '.23'} stopColor="#0c0c0c" />
          <stop offset={mobile ? '.84' : '.77'} stopColor="#0c0c0c" />
          <stop offset={mobile ? '.91' : '.89'} stopColor="#bbb" />
          <stop offset="1" stopColor="white" />
        </linearGradient>
        <mask id="edge-light-mask" x="0" y="0" width="100%" height="100%" maskUnits="userSpaceOnUse">
          <rect width="100%" height="100%" fill="url(#edge-falloff)" />
        </mask>
        <radialGradient id="glint-halo">
          <stop stopColor="#fffdeb" />
          <stop offset=".22" stopColor="#ffd888" stopOpacity=".74" />
          <stop offset="1" stopColor="#e5a938" stopOpacity="0" />
        </radialGradient>
      </defs>
      <g mask="url(#edge-light-mask)">
        {[75, 575].map((offset) => beams.map(({length, width, opacity, color, blur}) => (
          <path
            key={offset + '-' + length}
            d={route}
            pathLength="1000"
            fill="none"
            stroke={color}
            strokeWidth={width}
            strokeLinecap="round"
            strokeDasharray={length + ' ' + (1000 - length)}
            strokeDashoffset={length - offset - progress * 1000}
            opacity={opacity}
            style={{filter:'blur(' + blur + 'px)'}}
          />
        )))}
      </g>
      {glints.map(({x, y, size, phase}) => {
        const flash = Math.pow(Math.max(0, Math.cos((progress - phase) * Math.PI * 2)), 22);
        return (
          <g key={phase} transform={'translate(' + x + ' ' + y + ')'} opacity={flash * .86}>
            <circle r={size} fill="url(#glint-halo)" />
            <path d={'M ' + -size + ' 0 H ' + size + ' M 0 ' + -size * .43 + ' V ' + size * .43}
              stroke="#ffe8a9" strokeWidth=".8" opacity=".78" style={{filter:'blur(.65px)'}} />
            <circle r={mobile ? 1 : 1.65} fill="#fffef3" />
          </g>
        );
      })}
    </svg>
  );
}

function HeroDraft({mobile = false}) {
  const frame = useCurrentFrame();
  const {durationInFrames} = useVideoConfig();
  const progress = frame / durationInFrames;
  const iframe = useRef(null);
  const srcDoc = useMemo(prepareBanner, []);
  const applyFrame = useCallback(() => {
    const doc = iframe.current?.contentDocument;
    if (!doc?.documentElement) return;
    const contour = interpolate(progress, [0, 1], [100, 0]) + '%';
    doc.documentElement.style.setProperty('--draft-contour-x', contour);
    doc.documentElement.style.setProperty('--draft-contour-y', contour);
    doc.documentElement.style.setProperty('--draft-rail-y', (progress * 3 % 1) * 100 + '%');
    doc.querySelectorAll('#presentation-title, .hero-vibe-gradient').forEach((target) => {
      target.style.setProperty('--brand-flow-turn', progress * 360 + 'deg');
      target.style.setProperty('--brand-flow-shine', interpolate(progress, [0, 1], [-15, 115]) + '%');
    });
  }, [progress]);

  useLayoutEffect(() => { applyFrame(); }, [applyFrame]);

  return (
    <AbsoluteFill style={{background:'#034652', overflow:'hidden', isolation:'isolate'}}>
      <IFrame
        ref={iframe}
        title="Черновик HERO"
        srcDoc={srcDoc}
        onLoad={applyFrame}
        style={{width:'100%', height:'100%', border:0, pointerEvents:'none'}}
      />
      <OrnamentLight mobile={mobile} progress={progress} />
    </AbsoluteFill>
  );
}

registerRoot(() => <>
  <Composition
    id="Hero-Desktop" component={HeroDraft}
    width={1860} height={960} fps={30} durationInFrames={360}
  />
  <Composition
    id="Hero-Mobile" component={HeroDraft} defaultProps={{mobile:true}}
    width={390} height={1260} fps={30} durationInFrames={360}
  />
</>);