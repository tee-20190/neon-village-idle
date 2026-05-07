export const TITLE_SCREEN_AMBIENT_SVG_HTML = String.raw`
<svg class="fill" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="vignette" cx="50%" cy="55%" r="72%">
          <stop offset="55%" stop-color="#080a12" stop-opacity="0"/>
          <stop offset="100%" stop-color="#080a12" stop-opacity=".88"/>
        </radialGradient>
        <linearGradient id="rain-band" x1="0" x2="0" y1="0" y2="1">
          <stop offset="0" stop-color="#84f7d5" stop-opacity="0"/>
          <stop offset=".5" stop-color="#84f7d5" stop-opacity=".04"/>
          <stop offset="1" stop-color="#84f7d5" stop-opacity="0"/>
        </linearGradient>

        
        <symbol id="pylon" viewBox="0 0 20 200">
          <line x1="10" y1="0" x2="10" y2="200" stroke="#3a3f5a" stroke-width="1"/>
          <polygon points="2,200 18,200 14,80 6,80" fill="#2c3148"/>
          <line x1="2" y1="120" x2="18" y2="120" stroke="#3a3f5a" stroke-width=".7"/>
          <line x1="2" y1="150" x2="18" y2="150" stroke="#3a3f5a" stroke-width=".7"/>
          <circle cx="10" cy="0" r="3" fill="#9aa2ff"/>
          <circle cx="10" cy="0" r="9" fill="#9aa2ff" opacity=".25"/>
        </symbol>
      </defs>

      
      <rect x="0" y="540" width="1920" height="180" fill="url(#rain-band)"/>

      
      <use href="#pylon" x="1480" y="380" width="20" height="200" opacity=".7"/>
      <use href="#pylon" x="1560" y="420" width="14" height="160" opacity=".55"/>

      
      <g class="drone" transform="translate(0,0)">
        <g transform="translate(140 360)">
          
          <circle cx="0" cy="0" r="2.4" fill="#caffe8"/>
          <circle cx="0" cy="0" r="6" fill="#84f7d5" opacity=".35"/>
          <circle cx="0" cy="0" r="14" fill="#84f7d5" opacity=".10"/>
          
          <line x1="0" y1="-2.4" x2="3" y2="-7" stroke="#caffe8" stroke-width=".7" opacity=".75"/>
          <circle cx="3" cy="-7" r=".8" fill="#caffe8" opacity=".7"/>
        </g>
      </g>

      
      <rect width="1920" height="1080" fill="url(#vignette)"/>
    </svg>

    
    <svg class="fill" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg" id="rain-svg" aria-hidden="true"></svg>

    
    <svg class="fill" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="bulb-halo" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#ffca7a" stop-opacity=".95"/>
          <stop offset=".35" stop-color="#ffca7a" stop-opacity=".45"/>
          <stop offset=".7"  stop-color="#84f7d5" stop-opacity=".18"/>
          <stop offset="1"   stop-color="#84f7d5" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="bulb-halo-soft" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#ffca7a" stop-opacity=".7"/>
          <stop offset=".4" stop-color="#ffca7a" stop-opacity=".2"/>
          <stop offset="1"   stop-color="#ffca7a" stop-opacity="0"/>
        </radialGradient>
      </defs>

      
      <g class="lantern-string back">
        <path class="lantern-cable back" d="M 0 200 Q 480 168 960 184 Q 1440 200 1920 168"/>
        <g class="bulb" style="--bf:4.4s; --bfd:-1.1s">
          <circle cx="320" cy="190" r="22" fill="url(#bulb-halo-soft)"/>
          <circle cx="320" cy="190" r="3.2" class="bulb-core"/>
        </g>
        <g class="bulb" style="--bf:3.7s; --bfd:-2.4s">
          <circle cx="700" cy="180" r="22" fill="url(#bulb-halo-soft)"/>
          <circle cx="700" cy="180" r="3.2" class="bulb-core"/>
        </g>
        <g class="bulb" style="--bf:5.1s; --bfd:-.6s">
          <circle cx="1240" cy="194" r="22" fill="url(#bulb-halo-soft)"/>
          <circle cx="1240" cy="194" r="3.2" class="bulb-core"/>
        </g>
        <g class="bulb" style="--bf:4.1s; --bfd:-3.2s">
          <circle cx="1640" cy="178" r="22" fill="url(#bulb-halo-soft)"/>
          <circle cx="1640" cy="178" r="3.2" class="bulb-core"/>
        </g>
      </g>

      
      <g class="lantern-string">
        <path class="lantern-cable" d="M -40 110 Q 420 80 920 102 Q 1420 124 1960 88"/>
        
        <g class="bulb" style="--bf:4.0s; --bfd:0s">
          <line x1="220" y1="100" x2="220" y2="118" stroke="rgba(132,247,213,.4)" stroke-width=".8"/>
          <circle cx="220" cy="130" r="38" fill="url(#bulb-halo)"/>
          <circle cx="220" cy="130" r="4.5" class="bulb-core"/>
        </g>
        <g class="bulb" style="--bf:3.5s; --bfd:-1.4s">
          <line x1="540" y1="92"  x2="540" y2="112" stroke="rgba(132,247,213,.4)" stroke-width=".8"/>
          <circle cx="540" cy="124" r="40" fill="url(#bulb-halo)"/>
          <circle cx="540" cy="124" r="4.6" class="bulb-core"/>
        </g>
        <g class="bulb" style="--bf:4.6s; --bfd:-2.2s">
          <line x1="900" y1="96"  x2="900" y2="116" stroke="rgba(132,247,213,.4)" stroke-width=".8"/>
          <circle cx="900" cy="128" r="42" fill="url(#bulb-halo)"/>
          <circle cx="900" cy="128" r="4.8" class="bulb-core"/>
        </g>
        <g class="bulb" style="--bf:3.9s; --bfd:-.8s">
          <line x1="1280" y1="106" x2="1280" y2="126" stroke="rgba(132,247,213,.4)" stroke-width=".8"/>
          <circle cx="1280" cy="138" r="40" fill="url(#bulb-halo)"/>
          <circle cx="1280" cy="138" r="4.6" class="bulb-core"/>
        </g>
        <g class="bulb" style="--bf:4.3s; --bfd:-3.0s">
          <line x1="1620" y1="98"  x2="1620" y2="118" stroke="rgba(132,247,213,.4)" stroke-width=".8"/>
          <circle cx="1620" cy="130" r="38" fill="url(#bulb-halo)"/>
          <circle cx="1620" cy="130" r="4.4" class="bulb-core"/>
        </g>
      </g>
    </svg>

    
    <svg class="fill" viewBox="0 0 1920 1080" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg">
      <defs>
        <radialGradient id="puddle-mint" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#84f7d5" stop-opacity=".55"/>
          <stop offset=".6" stop-color="#84f7d5" stop-opacity=".15"/>
          <stop offset="1" stop-color="#84f7d5" stop-opacity="0"/>
        </radialGradient>
        <radialGradient id="puddle-amber" cx="50%" cy="50%" r="50%">
          <stop offset="0" stop-color="#ffca7a" stop-opacity=".45"/>
          <stop offset=".6" stop-color="#ffca7a" stop-opacity=".12"/>
          <stop offset="1" stop-color="#ffca7a" stop-opacity="0"/>
        </radialGradient>
      </defs>

      
      <rect x="640" y="740" width="640" height="3" fill="#ffca7a" opacity=".22"/>
      <rect x="640" y="748" width="640" height="2" fill="#ffca7a" opacity=".14"/>
      <rect x="640" y="756" width="640" height="1.6" fill="#ffca7a" opacity=".06"/>

      
      <g class="puddle">
        <ellipse cx="380" cy="930" rx="160" ry="9" fill="url(#puddle-mint)"/>
        <ellipse cx="380" cy="930" rx="80" ry="5" fill="#84f7d5" opacity=".5"/>
      </g>
      <g class="puddle b">
        <ellipse cx="940" cy="980" rx="220" ry="11" fill="url(#puddle-amber)"/>
        <ellipse cx="940" cy="980" rx="110" ry="6" fill="#ffca7a" opacity=".3"/>
      </g>
      <g class="puddle c">
        <ellipse cx="1480" cy="950" rx="170" ry="9" fill="url(#puddle-mint)"/>
        <ellipse cx="1480" cy="950" rx="85" ry="5" fill="#84f7d5" opacity=".42"/>
      </g>

      
      <g>
        <path class="fg-crate"
              d="M -10 1080 L -10 880 L 240 850 L 320 870 L 320 1080 Z"/>
        
        <line x1="-10" y1="900" x2="240" y2="870" stroke="#13202d" stroke-width="3" opacity=".9"/>
        <line x1="-10" y1="940" x2="240" y2="912" stroke="#13202d" stroke-width="2" opacity=".7"/>
        <line x1="-10" y1="980" x2="320" y2="956" stroke="#13202d" stroke-width="2" opacity=".55"/>
        
        <path class="fg-crate-trim"
              d="M -10 880 L 240 850 L 320 870"/>
      </g>
    </svg>
`;
