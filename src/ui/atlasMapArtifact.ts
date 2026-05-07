export const ATLAS_MAP_SVG_HTML = String.raw`
<svg class="map-svg" viewBox="0 0 1224 664" preserveAspectRatio="none" aria-hidden="true">
      <defs>
        <pattern id="waterHatch" patternUnits="userSpaceOnUse" width="14" height="14" patternTransform="rotate(8)">
          <line x1="0" y1="3" x2="14" y2="3" stroke="#79d9ff" stroke-width="0.7" stroke-opacity="0.5"/>
          <line x1="0" y1="9" x2="14" y2="9" stroke="#79d9ff" stroke-width="0.5" stroke-opacity="0.35"/>
        </pattern>
        <pattern id="waterHatchDense" patternUnits="userSpaceOnUse" width="10" height="10" patternTransform="rotate(-3)">
          <line x1="0" y1="2.5" x2="10" y2="2.5" stroke="#79d9ff" stroke-width="0.6" stroke-opacity="0.55"/>
          <line x1="0" y1="6.5" x2="10" y2="6.5" stroke="#79d9ff" stroke-width="0.5" stroke-opacity="0.4"/>
        </pattern>
        <filter id="inkRough">
          <feTurbulence type="fractalNoise" baseFrequency="2.2" numOctaves="2" seed="3"/>
          <feDisplacementMap in="SourceGraphic" scale="0.6"/>
        </filter>
      </defs>

      
      
      <path d="M 0 480 Q 90 470 180 478 T 380 484 Q 480 490 600 478 T 820 484 Q 920 480 1050 488 T 1224 484 L 1224 664 L 0 664 Z"
            fill="url(#waterHatchDense)"/>

      
      <path d="M 220 530 Q 260 520 300 532 Q 320 552 296 568 Q 250 574 222 558 Q 208 544 220 530 Z"
            fill="url(#waterHatch)" stroke="#79d9ff" stroke-width="0.8" stroke-opacity="0.6"/>
      <path d="M 880 540 Q 940 528 990 544 Q 1010 568 970 580 Q 910 584 878 568 Q 868 552 880 540 Z"
            fill="url(#waterHatch)" stroke="#79d9ff" stroke-width="0.8" stroke-opacity="0.6"/>

      
      <path class="draw" pathLength="1200" stroke-dasharray="1200" stroke-dashoffset="1200"
            d="M -4 478 Q 60 468 104 476 Q 138 488 174 480 Q 220 466 268 482 Q 312 494 352 478 Q 392 466 438 484 Q 488 498 530 482 Q 572 466 612 480 Q 654 492 698 478 Q 750 464 800 484 Q 854 498 902 480 Q 950 466 1000 484 Q 1054 500 1108 484 Q 1160 472 1228 482"
            fill="none" stroke="#080a12" stroke-width="1.4" stroke-linecap="round"/>
      
      <path class="draw draw-2" pathLength="1200" stroke-dasharray="1200" stroke-dashoffset="1200"
            d="M -4 472 Q 60 462 104 470 Q 138 482 174 474 Q 220 460 268 476 Q 312 488 352 472 Q 392 460 438 478 Q 488 492 530 476 Q 572 460 612 474 Q 654 486 698 472 Q 750 458 800 478 Q 854 492 902 474 Q 950 460 1000 478 Q 1054 494 1108 478 Q 1160 466 1228 476"
            fill="none" stroke="#10131f" stroke-width="0.6" stroke-opacity="0.7" stroke-linecap="round"/>

      
      <text x="80" y="610" font-family="Caveat, cursive" font-style="italic" font-size="22" fill="#10131f" opacity="0.75" transform="rotate(-3 80 610)">the flooded coast</text>

      
      <path class="draw draw-3" pathLength="800" stroke-dasharray="800" stroke-dashoffset="800"
            d="M 612 480 Q 600 440 614 400 Q 628 360 612 320 Q 596 280 614 244 Q 626 218 614 188"
            fill="none" stroke="#79d9ff" stroke-width="1.1" stroke-opacity="0.7" stroke-linecap="round"/>
      
      <path d="M 612 480 Q 600 440 614 400 Q 628 360 612 320"
            fill="none" stroke="#79d9ff" stroke-width="0.5" stroke-opacity="0.4" stroke-linecap="round" transform="translate(2 -1)"/>

      
      <g stroke="#080a12" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.9">
        
        <path class="draw draw-2" pathLength="600" stroke-dasharray="600" stroke-dashoffset="600"
              d="M 140 220 q 14 -10 28 -1 q 12 -10 26 1 q 10 -8 22 2" stroke-width="0.9"/>
        <path class="draw draw-2" pathLength="600" stroke-dasharray="600" stroke-dashoffset="600"
              d="M 200 240 q 12 -8 24 0 q 10 -6 20 2" stroke-width="0.7"/>
        <path class="draw draw-2" pathLength="600" stroke-dasharray="600" stroke-dashoffset="600"
              d="M 88 196 q 10 -7 20 -1 q 9 -8 18 0" stroke-width="0.8"/>

        <path class="draw draw-2" pathLength="600" stroke-dasharray="600" stroke-dashoffset="600"
              d="M 760 308 q 14 -10 26 -1 q 12 -8 24 1 q 10 -7 22 1" stroke-width="0.9"/>
        <path class="draw draw-2" pathLength="600" stroke-dasharray="600" stroke-dashoffset="600"
              d="M 820 328 q 11 -7 22 -1 q 10 -6 20 1" stroke-width="0.7"/>

        <path class="draw draw-2" pathLength="600" stroke-dasharray="600" stroke-dashoffset="600"
              d="M 420 168 q 12 -10 24 -1 q 11 -9 22 0 q 10 -8 20 1" stroke-width="0.8"/>
        <path class="draw draw-2" pathLength="600" stroke-dasharray="600" stroke-dashoffset="600"
              d="M 470 188 q 10 -7 20 -1" stroke-width="0.6"/>

        
        <g stroke-width="0.7" stroke-opacity="0.85">
          <path d="M 156 268 l 0 -6 M 154 268 l 4 0"/>
          <path d="M 168 274 l 0 -5 M 166 274 l 4 0"/>
          <path d="M 144 280 l 0 -6 M 142 280 l 4 0"/>
          <path d="M 178 280 l 0 -5"/>

          <path d="M 770 360 l 0 -6 M 768 360 l 4 0"/>
          <path d="M 780 366 l 0 -5"/>
          <path d="M 790 372 l 0 -6 M 788 372 l 4 0"/>

          <path d="M 432 220 l 0 -6 M 430 220 l 4 0"/>
          <path d="M 446 226 l 0 -5"/>
          <path d="M 458 220 l 0 -6"/>
        </g>
      </g>

      
      <text x="200" y="350" font-family="Fraunces, serif" font-style="italic" font-size="13" fill="#10131f" opacity="0.55" transform="rotate(-4 200 350)">old highway, sunk</text>
      <text x="900" y="430" font-family="Fraunces, serif" font-style="italic" font-size="13" fill="#10131f" opacity="0.55" transform="rotate(2 900 430)">tide turns here</text>
      <text x="1020" y="180" font-family="Caveat, cursive" font-style="italic" font-size="14" fill="#10131f" opacity="0.5" transform="rotate(3 1020 180)">signal pylons?</text>

      
      <g opacity="0.55">
        <line x1="1080" y1="160" x2="1082" y2="120" stroke="#9aa2ff" stroke-width="0.8"/>
        <line x1="1108" y1="172" x2="1112" y2="140" stroke="#9aa2ff" stroke-width="0.7"/>
        <line x1="1138" y1="166" x2="1140" y2="130" stroke="#9aa2ff" stroke-width="0.6"/>
        <circle cx="1082" cy="120" r="1.6" fill="#9aa2ff"/>
        <circle cx="1112" cy="140" r="1.4" fill="#9aa2ff"/>
        <circle cx="1140" cy="130" r="1.2" fill="#9aa2ff"/>
      </g>

      
      <g fill="none" stroke="#84f7d5" stroke-width="1.4" stroke-linecap="round" stroke-dasharray="3 5" opacity="0.85">
        
        <path d="M 612 540 Q 740 530 850 520"/>
        
        <path d="M 612 540 Q 500 552 380 558"/>
        
        <path d="M 612 540 Q 700 500 770 460"/>
        
        <path d="M 612 540 Q 540 510 470 472"/>
      </g>

      
      <g class="mint-pins">
        <g class="pin-pulse">
          <circle cx="850" cy="520" r="4.5" fill="#84f7d5"/>
          <circle cx="850" cy="520" r="9" fill="none" stroke="#84f7d5" stroke-width="0.8" opacity="0.5"/>
        </g>
        <g class="pin-pulse">
          <circle cx="380" cy="558" r="4.5" fill="#84f7d5"/>
          <circle cx="380" cy="558" r="9" fill="none" stroke="#84f7d5" stroke-width="0.8" opacity="0.5"/>
        </g>
        <g class="pin-pulse">
          <circle cx="770" cy="460" r="4.5" fill="#84f7d5"/>
          <circle cx="770" cy="460" r="9" fill="none" stroke="#84f7d5" stroke-width="0.8" opacity="0.5"/>
        </g>
        <g class="pin-pulse">
          <circle cx="470" cy="472" r="4.5" fill="#84f7d5"/>
          <circle cx="470" cy="472" r="9" fill="none" stroke="#84f7d5" stroke-width="0.8" opacity="0.5"/>
        </g>
      </g>

      
      <text x="680" y="496" font-family="Caveat, cursive" font-style="italic" font-size="13" fill="#10131f" opacity="0.6" transform="rotate(-2 680 496)">east run</text>
      <text x="410" y="578" font-family="Caveat, cursive" font-style="italic" font-size="13" fill="#10131f" opacity="0.6" transform="rotate(-3 410 578)">salt path</text>

    </svg>
`;

export const ATLAS_RAINLINE_BOUNDARY_HTML = String.raw`
<svg class="rainline-band" viewBox="0 0 1224 28" preserveAspectRatio="none" aria-hidden="true">
        
        <path d="M 0 12 Q 200 6 400 12 Q 600 18 800 10 Q 1000 4 1224 12 L 1224 18 Q 1000 22 800 16 Q 600 10 400 18 Q 200 22 0 16 Z"
              fill="#84f7d5" fill-opacity="0.35"/>
        
        <g stroke="#84f7d5" stroke-width="0.8" stroke-linecap="round" opacity="0.65">
          <line x1="40" y1="14" x2="36" y2="28"/>
          <line x1="80" y1="16" x2="78" y2="28"/>
          <line x1="130" y1="14" x2="128" y2="28"/>
          <line x1="180" y1="16" x2="176" y2="28"/>
          <line x1="230" y1="14" x2="232" y2="28"/>
          <line x1="290" y1="16" x2="286" y2="28"/>
          <line x1="350" y1="14" x2="352" y2="28"/>
          <line x1="420" y1="16" x2="416" y2="28"/>
          <line x1="490" y1="14" x2="486" y2="28"/>
          <line x1="560" y1="16" x2="558" y2="28"/>
          <line x1="640" y1="14" x2="636" y2="28"/>
          <line x1="720" y1="16" x2="722" y2="28"/>
          <line x1="800" y1="14" x2="796" y2="28"/>
          <line x1="880" y1="16" x2="884" y2="28"/>
          <line x1="960" y1="14" x2="956" y2="28"/>
          <line x1="1030" y1="16" x2="1028" y2="28"/>
          <line x1="1100" y1="14" x2="1096" y2="28"/>
          <line x1="1170" y1="16" x2="1172" y2="28"/>
        </g>
      </svg>
      <span class="rainline-label">the rainline</span>
`;

export const ATLAS_TIER0_BEFORE_SLOT_HTML = String.raw`
<svg class="tier-0-svg" viewBox="0 0 280 140" aria-hidden="true">
        
        <ellipse cx="140" cy="118" rx="120" ry="14" fill="none" stroke="#080a12" stroke-width="0.7" stroke-dasharray="2 3" opacity="0.55"/>
        <g fill="#10131f" opacity="0.5">
          <circle cx="80" cy="122" r="1"/>
          <circle cx="100" cy="124" r="0.9"/>
          <circle cx="120" cy="123" r="1"/>
          <circle cx="140" cy="125" r="1.1"/>
          <circle cx="160" cy="123" r="0.9"/>
          <circle cx="180" cy="124" r="1"/>
          <circle cx="200" cy="122" r="0.9"/>
        </g>

        
        <g>
          
          <path d="M 40 105 L 40 75 L 50 65 L 70 65 L 80 75 L 80 105 Z"
                fill="#d8c8a4" stroke="#080a12" stroke-width="1.1" stroke-linejoin="round"/>
          
          <path d="M 40 75 L 60 60 L 80 75" fill="none" stroke="#080a12" stroke-width="1"/>
          
          <ellipse class="window-glow" cx="60" cy="92" rx="14" ry="9" fill="#84f7d5" opacity="0.6"/>
          
          <path d="M 54 95 q 2 -8 6 -10 M 60 95 q 0 -10 4 -12 M 66 95 q -2 -8 2 -11" fill="none" stroke="#080a12" stroke-width="0.7"/>
          
          <rect x="56" y="98" width="8" height="7" fill="none" stroke="#080a12" stroke-width="0.7"/>
        </g>

        
        <g>
          <path d="M 95 105 L 95 80 L 105 70 L 125 70 L 135 80 L 135 105 Z"
                fill="#d8c8a4" stroke="#080a12" stroke-width="1.1" stroke-linejoin="round"/>
          <path d="M 95 80 L 115 65 L 135 80" fill="none" stroke="#080a12" stroke-width="1"/>
          
          <rect class="window-glow" x="106" y="86" width="18" height="10" fill="#ffca7a" opacity="0.92"/>
          <line x1="115" y1="86" x2="115" y2="96" stroke="#080a12" stroke-width="0.6"/>
          <line x1="106" y1="91" x2="124" y2="91" stroke="#080a12" stroke-width="0.6"/>
          
          <rect x="124" y="62" width="4" height="8" fill="#10131f"/>
          <path d="M 126 60 q 3 -4 -1 -8 q 4 -4 0 -8" fill="none" stroke="#10131f" stroke-width="0.7" opacity="0.7"/>
          
          <rect x="111" y="98" width="8" height="7" fill="none" stroke="#080a12" stroke-width="0.7"/>
        </g>

        
        <g>
          
          <path d="M 150 105 L 150 78 Q 150 60 170 60 Q 190 60 190 78 L 190 105"
                fill="none" stroke="#080a12" stroke-width="1.2"/>
          <line x1="148" y1="105" x2="192" y2="105" stroke="#080a12" stroke-width="1.1"/>
          
          <path d="M 152 70 Q 170 80 188 70" fill="none" stroke="#080a12" stroke-width="0.6" opacity="0.7"/>
          
          <circle class="window-glow" cx="158" cy="76" r="2" fill="#84f7d5"/>
          <circle class="window-glow" cx="170" cy="80" r="2.2" fill="#84f7d5"/>
          <circle class="window-glow" cx="182" cy="76" r="2" fill="#84f7d5"/>
        </g>

        
        <g>
          <rect x="206" y="78" width="32" height="28" fill="#d8c8a4" stroke="#080a12" stroke-width="1.1"/>
          
          <line x1="212" y1="106" x2="212" y2="114" stroke="#080a12" stroke-width="1"/>
          <line x1="232" y1="106" x2="232" y2="114" stroke="#080a12" stroke-width="1"/>
          
          <rect class="window-glow" x="210" y="82" width="10" height="9" fill="#ffca7a" opacity="0.9"/>
          
          <path d="M 224 86 l 10 0 M 224 90 l 8 0 M 224 94 l 10 0 M 224 98 l 6 0" stroke="#080a12" stroke-width="0.5" opacity="0.6"/>
          <path d="M 211 95 l 7 0 M 211 98 l 8 0" stroke="#080a12" stroke-width="0.5" opacity="0.6"/>
        </g>

        
        <path d="M 60 64 Q 110 50 115 65 Q 140 50 170 60 Q 200 50 222 78"
              fill="none" stroke="#080a12" stroke-width="0.55" opacity="0.7"/>
        <g fill="#84f7d5" opacity="0.85">
          <circle cx="85" cy="58" r="1.2"/>
          <circle cx="105" cy="55" r="1.2"/>
          <circle cx="135" cy="55" r="1.2"/>
          <circle cx="155" cy="55" r="1.2"/>
          <circle cx="190" cy="56" r="1.2"/>
          <circle cx="210" cy="65" r="1.2"/>
        </g>
      </svg>
      <div class="place-label">Rainline Commons</div>
`;

export const ATLAS_FIRST_ROUTE_PLACEHOLDER_HTML = String.raw`
<svg viewBox="0 0 32 32" width="32" height="32" aria-hidden="true">
          
          <path d="M 4 8 L 12 6 L 20 9 L 28 7 L 28 24 L 20 26 L 12 23 L 4 25 Z"
                fill="#84f7d5" fill-opacity="0.18" stroke="#84f7d5" stroke-width="1.2" stroke-linejoin="round"/>
          <line x1="12" y1="6" x2="12" y2="23" stroke="#84f7d5" stroke-width="0.7" stroke-opacity="0.7"/>
          <line x1="20" y1="9" x2="20" y2="26" stroke="#84f7d5" stroke-width="0.7" stroke-opacity="0.7"/>
          
          <circle cx="16" cy="16" r="2.2" fill="#84f7d5"/>
          <line x1="16" y1="16" x2="16" y2="22" stroke="#84f7d5" stroke-width="1"/>
        </svg>
`;

export const ATLAS_POSTCARD_FALLBACK_HTML = String.raw`
<svg viewBox="0 0 200 150" aria-hidden="true">
            
            <path d="M 0 120 Q 40 100 80 110 Q 120 95 160 108 Q 180 112 200 105 L 200 150 L 0 150 Z"
                  fill="#84f7d5" fill-opacity="0.4"/>
            <path d="M 0 100 Q 50 80 100 92 Q 150 78 200 88 L 200 120 L 0 120 Z"
                  fill="#84f7d5" fill-opacity="0.25"/>
            <path d="M 60 90 L 70 70 L 80 90 Z M 90 95 L 102 72 L 114 95 Z M 130 88 L 140 68 L 150 88 Z"
                  fill="#080a12" fill-opacity="0.6"/>
            <circle cx="155" cy="35" r="14" fill="#ffca7a" fill-opacity="0.5"/>
          </svg>
          <span class="postcard-fallback-text">postcard pending</span>
`;

export const ATLAS_TIER2_HTML = String.raw`
<svg viewBox="0 0 240 160" aria-hidden="true" style="width:100%; display:block;">
        
        <g stroke="#10131f" fill="none" stroke-linecap="round" stroke-linejoin="round" opacity="0.55">
          <path d="M 30 110 L 50 100 L 50 90 L 70 80 L 70 70 L 90 62 L 110 60 L 130 64 L 150 60 L 170 68 L 190 76 L 210 86 L 210 110 Z"
                fill="#10131f" fill-opacity="0.18" stroke-width="0.9"/>
          
          <path d="M 50 90 L 90 90 M 70 80 L 130 80 M 90 70 L 170 70 M 110 60 L 150 60" stroke-width="0.6" stroke-dasharray="2 2"/>
          
          <path d="M 95 60 L 95 50 L 99 50 L 99 60 M 130 64 L 130 52 L 134 52 L 134 64 M 165 66 L 165 56 L 169 56 L 169 66" stroke-width="0.7"/>
          
          <path d="M 0 118 Q 60 116 120 119 T 240 117" stroke-width="0.7" stroke-dasharray="3 3"/>
        </g>

        
        <ellipse class="fog-smudge" cx="80" cy="80" rx="60" ry="32" fill="#9aa2ff" fill-opacity="0.55"/>
        <ellipse class="fog-smudge" cx="160" cy="60" rx="55" ry="28" fill="#9aa2ff" fill-opacity="0.5"/>
        <ellipse class="fog-smudge" cx="120" cy="100" rx="70" ry="22" fill="#9aa2ff" fill-opacity="0.4"/>
      </svg>
      <div class="tier-2-label">—— ——</div>
`;

export const ATLAS_TIER3_HTML = String.raw`
<svg viewBox="0 0 480 90" preserveAspectRatio="none" aria-hidden="true" style="width:100%; display:block;">
        
        <g opacity="0.35">
          <path d="M 220 90 L 232 70 L 230 50 L 238 30 L 236 12 L 240 0 L 244 12 L 242 30 L 250 50 L 248 70 L 260 90 Z"
                fill="#9aa2ff"/>
          
          <path d="M 200 90 L 208 60 L 212 40 L 215 90 Z" fill="#9aa2ff" opacity="0.5"/>
          <path d="M 280 90 L 272 60 L 268 44 L 265 90 Z" fill="#9aa2ff" opacity="0.5"/>
          
          <ellipse cx="240" cy="86" rx="120" ry="10" fill="#9aa2ff" opacity="0.18"/>
        </g>
        
        <circle class="spire-light" cx="240" cy="2" r="1.8" fill="#9aa2ff"/>
      </svg>
`;

export const ATLAS_MAP_FURNITURE_HTML = String.raw`
<div class="compass">
        <span class="compass-label north">↑ rainline</span>
        <svg class="compass-svg" viewBox="0 0 100 100" aria-hidden="true">
          
          <circle cx="50" cy="50" r="38" fill="none" stroke="#080a12" stroke-width="1.1"/>
          <circle cx="50" cy="50" r="34" fill="none" stroke="#080a12" stroke-width="0.5" opacity="0.6"/>
          
          
          <path d="M 50 50 L 47 12 L 50 8 L 53 12 Z" fill="#84f7d5" stroke="#080a12" stroke-width="0.7"/>
          
          <path d="M 50 50 L 47 88 L 50 92 L 53 88 Z" fill="#10131f" stroke="#080a12" stroke-width="0.6"/>
          
          <path d="M 50 50 L 86 47 L 90 50 L 86 53 Z" fill="#d8c8a4" stroke="#080a12" stroke-width="0.6"/>
          
          <path d="M 50 50 L 14 47 L 10 50 L 14 53 Z" fill="#d8c8a4" stroke="#080a12" stroke-width="0.6"/>
          
          <circle cx="50" cy="50" r="2" fill="#080a12"/>
          
          <text x="50" y="6" text-anchor="middle" font-family="Fraunces, serif" font-style="italic" font-weight="500" font-size="9" fill="#080a12">N</text>
          <text x="50" y="99" text-anchor="middle" font-family="Fraunces, serif" font-style="italic" font-weight="500" font-size="8" fill="#080a12">S</text>
          <text x="98" y="53" text-anchor="middle" font-family="Fraunces, serif" font-style="italic" font-size="7" fill="#10131f" opacity="0.7">E</text>
          <text x="2" y="53" text-anchor="middle" font-family="Fraunces, serif" font-style="italic" font-size="7" fill="#10131f" opacity="0.7">W</text>
        </svg>
        <span class="compass-label south">↓ flooded coast</span>
      </div>

      <div class="scale-bar">
        <svg viewBox="0 0 130 14" width="130" height="14" aria-hidden="true">
          <line x1="2" y1="8" x2="128" y2="8" stroke="#080a12" stroke-width="1"/>
          <line x1="2" y1="4" x2="2" y2="12" stroke="#080a12" stroke-width="1"/>
          <line x1="44" y1="5" x2="44" y2="11" stroke="#080a12" stroke-width="0.8"/>
          <line x1="86" y1="5" x2="86" y2="11" stroke="#080a12" stroke-width="0.8"/>
          <line x1="128" y1="4" x2="128" y2="12" stroke="#080a12" stroke-width="1"/>
          <line x1="2" y1="8" x2="44" y2="8" stroke="#080a12" stroke-width="2.2"/>
          <line x1="86" y1="8" x2="128" y2="8" stroke="#080a12" stroke-width="2.2"/>
        </svg>
        <div>1 day's expedition</div>
      </div>

      <div class="tape-repair" aria-hidden="true"></div>
`;
