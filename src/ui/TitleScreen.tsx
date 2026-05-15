import type { CSSProperties } from "react";
import { useEffect, useState } from "react";

import "./TitleScreen.css";
import { STORAGE_KEY } from "./localStorageSave";
import { TITLE_SCREEN_AMBIENT_SVG_HTML } from "./titleScreenAmbient";

const TITLE_PLATE_URL = new URL(
  "../../visuals/generated/capsule/cap_header.png",
  import.meta.url
).href;

const TITLE_LOGO_URL = new URL(
  "../../visuals/generated/capsule/cap_logo.png",
  import.meta.url
).href;

const TITLE_RAIN_AMBIENCE_URL = new URL(
  "../../visuals/generated/video/vid_rain_ambience.webm",
  import.meta.url
).href;

const TITLE_LANTERNS = [
  { left: "7%", top: "10px", delay: "0s" },
  { left: "18%", top: "22px", delay: "-0.35s" },
  { left: "31%", top: "13px", delay: "-0.7s" },
  { left: "45%", top: "24px", delay: "-1.05s" },
  { left: "59%", top: "14px", delay: "-1.4s" },
  { left: "73%", top: "23px", delay: "-1.75s" },
  { left: "87%", top: "11px", delay: "-2.1s" }
] as const;

export const TITLE_SCREEN_ASSET_URLS = {
  plate: TITLE_PLATE_URL,
  logo: TITLE_LOGO_URL,
  rainAmbience: TITLE_RAIN_AMBIENCE_URL
} as const;

interface TitleScreenProps {
  readonly reducedMotion: boolean;
  readonly onNewVillage: () => void;
  readonly onContinue: () => void;
  readonly onSettings: () => void;
  readonly onCredits: () => void;
  readonly onQuit?: () => void;
}

export default function TitleScreen({
  reducedMotion,
  onNewVillage,
  onContinue,
  onSettings,
  onCredits,
  onQuit = () => window.close()
}: TitleScreenProps) {
  const [plateLoaded, setPlateLoaded] = useState(false);
  const [logoLoaded, setLogoLoaded] = useState(false);
  const [saveAvailable, setSaveAvailable] = useState(() => hasLocalSave());
  const [quitAvailable] = useState(() => hasDesktopBridge());

  useEffect(() => {
    setSaveAvailable(hasLocalSave());
  }, []);

  useEffect(() => {
    const svg = document.getElementById("rain-svg");
    if (!svg) return;

    svg.replaceChildren();
    const isMobile = window.matchMedia?.("(max-width: 768px)").matches ?? false;
    const count = isMobile ? 30 : 70;
    const namespace = "http://www.w3.org/2000/svg";
    const fragment = document.createDocumentFragment();

    for (let index = 0; index < count; index += 1) {
      const x = Math.random() * 2200 - 100;
      const length = 8 + Math.random() * 4;
      const duration = `${(1.6 + Math.random() * 0.8).toFixed(2)}s`;
      const delay = `${(-Math.random() * 2.4).toFixed(2)}s`;
      const line = document.createElementNS(namespace, "line");
      line.setAttribute("class", "rain-stroke");
      line.setAttribute("x1", String(x));
      line.setAttribute("y1", "-20");
      line.setAttribute("x2", String(x - 2));
      line.setAttribute("y2", String(-20 + length));
      line.style.setProperty("--rd", duration);
      line.style.setProperty("--rdelay", delay);
      fragment.append(line);
    }

    svg.append(fragment);

    return () => {
      svg.replaceChildren();
    };
  }, []);

  useEffect(() => {
    const hint = document.getElementById("press-any");
    if (!hint) return;

    let dismissed = false;
    const dismiss = () => {
      if (dismissed) return;
      dismissed = true;
      hint.style.transition = "opacity .6s ease";
      hint.style.animation = "none";
      hint.style.opacity = "0";
    };
    const listenerOptions: AddEventListenerOptions = {
      once: true,
      passive: true
    };

    window.addEventListener("keydown", dismiss, listenerOptions);
    window.addEventListener("pointerdown", dismiss, listenerOptions);

    return () => {
      window.removeEventListener("keydown", dismiss);
      window.removeEventListener("pointerdown", dismiss);
    };
  }, []);

  const continueState = saveAvailable ? undefined : "disabled";
  const titleState = saveAvailable ? "returning" : "fresh";

  return (
    <main
      className="title-screen"
      data-region="root"
      data-screen-id="TITLE_RAINLINE_COMMONS"
      data-save-state={titleState}
      data-reduced-motion={reducedMotion ? "true" : undefined}
    >
      <section data-region="background-plate" aria-hidden="true">
        <div
          className="painted-fallback"
          style={plateLoaded ? { display: "none" } : undefined}
        />
        <div
          className="silhouette"
          style={plateLoaded ? { display: "none" } : undefined}
        />
        <img
          alt=""
          src={TITLE_PLATE_URL}
          style={{ display: plateLoaded ? "block" : "none" }}
          onLoad={() => setPlateLoaded(true)}
          onError={() => setPlateLoaded(false)}
        />
      </section>

      {!reducedMotion && (
        <section data-region="rain-video" aria-hidden="true">
          <video
            className="rain-video-loop"
            src={TITLE_RAIN_AMBIENCE_URL}
            autoPlay
            muted
            loop
            playsInline
            preload="metadata"
          />
        </section>
      )}

      <TitleRainlineCommonsPlate
        saveAvailable={saveAvailable}
        reducedMotion={reducedMotion}
      />

      <section
        data-region="ambient-svg"
        aria-hidden="true"
        dangerouslySetInnerHTML={{ __html: TITLE_SCREEN_AMBIENT_SVG_HTML }}
      />

      <div className="build-stamp" aria-hidden="true">
        v0.13
      </div>

      <section data-region="logo">
        <img
          alt="Neon Village"
          src={TITLE_LOGO_URL}
          style={{ display: logoLoaded ? "block" : "none" }}
          onLoad={() => setLogoLoaded(true)}
          onError={() => setLogoLoaded(false)}
        />
        <div
          className="logo-fallback"
          aria-hidden="true"
          style={logoLoaded ? { display: "none" } : undefined}
        >
          <div className="word">
            <span className="l1">N</span>
            <span className="l2">E</span>
            <span className="l3">O</span>
            <span className="l4">N</span>
          </div>
          <div className="word" style={{ marginTop: "-2px" }}>
            <span className="l5">V</span>
            <span className="l6">I</span>
            <span className="l7">L</span>
            <span className="l1">L</span>
            <span className="l2">A</span>
            <span className="l3">G</span>
            <span className="l4">E</span>
          </div>
          <svg
            className="logo-submark"
            viewBox="0 0 64 18"
            xmlns="http://www.w3.org/2000/svg"
          >
            <line
              x1="0"
              y1="6"
              x2="64"
              y2="6"
              stroke="rgba(132,247,213,.5)"
              strokeWidth=".8"
              strokeDasharray="3 4"
            />
            <circle cx="14" cy="11" r="2.4" fill="#84f7d5" />
            <circle cx="14" cy="11" r="5" fill="#84f7d5" opacity=".3" />
            <circle cx="32" cy="12" r="2.4" fill="#84f7d5" />
            <circle cx="32" cy="12" r="5" fill="#84f7d5" opacity=".3" />
            <circle cx="50" cy="11" r="2.4" fill="#84f7d5" />
            <circle cx="50" cy="11" r="5" fill="#84f7d5" opacity=".3" />
          </svg>
        </div>

        <section data-region="tagline">
          <div className="tagline-text">
            Beyond the rainline, the world keeps going.
          </div>
          <div className="tagline-genre">An Expedition Idle</div>
        </section>
      </section>

      <nav data-region="menu" aria-label="Main menu">
        <button
          className="menu-item primary"
          type="button"
          data-action="new-village"
          onClick={onNewVillage}
        >
          New Village
          <span className="baseline" aria-hidden="true" />
          <span className="underline" aria-hidden="true" />
        </button>

        <MenuMapDivider />

        <button
          className="menu-item"
          type="button"
          data-action="continue"
          data-state={continueState}
          aria-disabled={saveAvailable ? undefined : "true"}
          onClick={() => {
            if (!saveAvailable) return;
            onContinue();
          }}
        >
          Continue
          <span className="underline" aria-hidden="true" />
        </button>

        <MenuLineDivider />

        <button
          className="menu-item"
          type="button"
          data-action="settings"
          onClick={onSettings}
        >
          Settings
          <span className="underline" aria-hidden="true" />
        </button>

        <MenuLineDivider />

        <button
          className="menu-item"
          type="button"
          data-action="credits"
          onClick={onCredits}
        >
          Credits
          <span className="underline" aria-hidden="true" />
        </button>

        {quitAvailable && (
          <>
            <MenuLineDivider />
            <button
              className="menu-item"
              type="button"
              data-action="quit"
              data-platform="electron-only"
              onClick={onQuit}
            >
              Quit
              <span className="underline" aria-hidden="true" />
            </button>
          </>
        )}
      </nav>

      <footer data-region="footer">
        <div className="footer-hairline" aria-hidden="true" />
        <div className="footer-copy">Copyright 2026 Rainline Commons Studio</div>
        <div className="footer-hint" id="press-any">
          press any key to continue
        </div>
      </footer>
    </main>
  );
}

function TitleRainlineCommonsPlate({
  saveAvailable,
  reducedMotion
}: {
  readonly saveAvailable: boolean;
  readonly reducedMotion: boolean;
}) {
  const litCount = saveAvailable ? 7 : 4;

  return (
    <section
      className="title-commons-plate"
      data-region="title-commons-plate"
      data-screen-id="TITLE_RAINLINE_COMMONS"
      data-save-state={saveAvailable ? "returning" : "fresh"}
      data-motion={reducedMotion ? "still" : "ambient"}
      aria-hidden="true"
    >
      <div className="title-commons-rain title-commons-rain-back" />
      <div className="title-commons-horizon">
        <span className="title-commons-pylon title-commons-pylon-a" />
        <span className="title-commons-pylon title-commons-pylon-b" />
      </div>
      <div className="title-commons-glowhouse">
        <span className="title-commons-moss title-commons-moss-a" />
        <span className="title-commons-moss title-commons-moss-b" />
        <span className="title-commons-safe-window" />
      </div>
      <div className="title-commons-lantern-wire">
        {TITLE_LANTERNS.map((lantern, index) => (
          <span
            key={`${lantern.left}-${lantern.top}`}
            className="title-commons-bulb"
            data-lit={index < litCount ? "true" : "false"}
            data-returning-cue={index >= 4 ? "true" : "false"}
            style={
              {
                "--title-lantern-left": lantern.left,
                "--title-lantern-top": lantern.top,
                "--title-lantern-delay": lantern.delay
              } as CSSProperties
            }
          />
        ))}
      </div>
      <div className="title-commons-gate">
        <span className="title-commons-gate-ring" />
        <span className="title-commons-cord" />
        <span
          className="title-save-lantern"
          data-lit={saveAvailable ? "true" : "false"}
        />
      </div>
      <div className="title-commons-plaza">
        <span className="title-commons-plaza-diamond" />
        <span className="title-commons-plaza-pulse" />
        <span className="title-commons-puddle title-commons-puddle-a" />
        <span className="title-commons-puddle title-commons-puddle-b" />
      </div>
      <div className="title-commons-rain title-commons-rain-front" />
    </section>
  );
}

function MenuMapDivider() {
  return (
    <div className="menu-divider" aria-hidden="true">
      <svg
        className="map-icon"
        width="16"
        height="16"
        viewBox="0 0 16 16"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M2 4 L7 2.5 L11 4 L14 2.5 L14 13 L11 11.5 L7 13 L2 11.5 Z"
          fill="none"
          stroke="#84f7d5"
          strokeOpacity=".55"
          strokeWidth="1"
          strokeLinejoin="round"
        />
        <line
          x1="7"
          y1="2.5"
          x2="7"
          y2="13"
          stroke="#84f7d5"
          strokeOpacity=".35"
          strokeWidth=".6"
        />
        <line
          x1="11"
          y1="4"
          x2="11"
          y2="11.5"
          stroke="#84f7d5"
          strokeOpacity=".35"
          strokeWidth=".6"
        />
        <circle cx="9" cy="7.2" r="1.2" fill="#ffca7a" />
        <line
          x1="9"
          y1="7.2"
          x2="9"
          y2="9.6"
          stroke="#ffca7a"
          strokeWidth=".8"
        />
      </svg>
    </div>
  );
}

function MenuLineDivider() {
  return (
    <div className="menu-divider" aria-hidden="true">
      <svg
        width="240"
        height="2"
        viewBox="0 0 240 2"
        xmlns="http://www.w3.org/2000/svg"
      >
        <line
          x1="0"
          y1="1"
          x2="240"
          y2="1"
          stroke="#84f7d5"
          strokeOpacity=".22"
          strokeWidth="1"
          strokeDasharray="3 5"
        />
      </svg>
    </div>
  );
}

function hasLocalSave(): boolean {
  return window.localStorage.getItem(STORAGE_KEY) !== null;
}

function hasDesktopBridge(): boolean {
  if (window.neonVillageDesktop) return true;

  const maybeProcess = (
    globalThis as {
      process?: { versions?: { electron?: string } };
    }
  ).process;
  return Boolean(maybeProcess?.versions?.electron);
}
