/**
 * GENERATED FILE — edit src/client/*.js and run `node scripts/build-client.mjs`.
 * The modules share one module-loader closure; their order matters.
 */
window.__ModuleLoader__.load({
  id: "dsh-coding-sound",
  factory(require) {
    try {
      //#region src/client/entry.js
      /**
       * Browser half of the coding-sound plugin — module-loader entry.
       *
       * The DSH client loads exactly one `client.js` artifact per package, so the
       * sources under `src/client/` are concatenated into one factory closure in the
       * order declared by the `MODULES` manifest in `scripts/build-client.mjs`. This
       * first module opens the shared scope: it resolves React through the loader's
       * own module table and declares the hooks the Settings section uses. The last
       * module (`apply.js`) returns the plugin object.
       *
       * Architecture map (entry → apply):
       *   entry / constants / styles / locale / icons
       *   presets → settings → chimes → engine → observer → sessions
       *   section (Settings → 声音与提醒) → apply (plugin body)
       *
       * Lifecycle: every timer, listener and audio node is created inside
       * `ctx.effect`, so an unload or HMR tears the sound down instead of leaving a
       * context playing after the plugin is gone.
       */

      const React = require("react");
      const h = React.createElement;
      const { useState, useEffect, useReducer, useCallback, useRef } = React;

      /**
       * Offline-test seam: every pure module publishes its public surface here and
       * `apply.js` exposes the object as `__test` on the plugin export. Nothing in
       * the plugin reads it at runtime; `test.mjs` evaluates the built bundle and
       * exercises these helpers/classes without a browser.
       */
      const __test = {};
      //#endregion src/client/entry.js

      //#region src/client/constants.js
      /**
       * Package identity, the Settings section coordinates, and the audition timing
       * windows shared by the section and the plugin body.
       */

      /** Package identity; also the Loader row id. */
      const PACKAGE_ID = "dsh-coding-sound";
      /** Loader row id, which is also the `configForms` namespace for this row. */
      const SETTINGS_SCOPE = "coding-sound";
      /** Locale namespace owned by the settings section. */
      const SETTINGS_NS = "settings.coding-sound";
      /** Stylesheet marker, unique to this plugin. */
      const STYLE_ID = "dsh-coding-sound/style.css";
      /** Settings nav entry id and position. */
      const SECTION_ID = "coding-sound";
      const SECTION_ORDER = 35;
      /** How long a 试听 button stays disabled after a click (no stacked previews). */
      const PREVIEW_LOCK_MS = 700;
      /** A phase audition is a phrase, not a single chime: keep it from stacking. */
      const PHASE_PREVIEW_LOCK_MS = 1800;
      /** The card's panel id, referenced by `aria-controls`. */
      const PANEL_ID = "coding-sound-panel";
      //#endregion src/client/constants.js

      //#region src/client/styles.js
      /** The plugin's stylesheet, scoped to the `dcs-` prefix. */

      const CSS = `
      .dcs-card{display:flex;flex-direction:column;box-sizing:border-box;width:100%;max-width:720px;padding:12px 14px;border:0.5px solid var(--dsw-alias-border-l1,rgba(127,127,127,.22));border-radius:12px;background:var(--dsw-alias-bg-layer-1,transparent);color:var(--dsw-alias-label-primary,inherit)}
      .dcs-head{display:flex;align-items:center;gap:10px;min-height:28px}
      .dcs-icon{display:inline-flex;flex:none;align-items:center;justify-content:center;width:28px;height:28px;border-radius:8px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.14));color:var(--dsw-alias-label-secondary,inherit)}
      .dcs-titles{display:flex;flex:1;flex-direction:column;gap:2px;min-width:0}
      .dcs-title{font-size:13px;font-weight:600;line-height:1.35}
      .dcs-hint{font-size:11px;line-height:1.35;color:var(--dsw-alias-label-secondary,inherit);opacity:.85;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
      .dcs-badge{flex:none;padding:2px 8px;border-radius:999px;border:0.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.3));font-size:10px;line-height:1.6;white-space:nowrap}
      .dcs-badge--allOff{color:var(--dsw-alias-state-idle-primary,var(--dsw-alias-label-secondary,inherit))}
      .dcs-badge--enabled{color:var(--dsw-alias-state-success-primary,var(--dsw-alias-label-primary,inherit));border-color:var(--dsw-alias-state-success-primary,var(--dsw-alias-border-l2,rgba(127,127,127,.3)))}
      .dcs-badge--custom{color:var(--dsw-alias-brand-primary,var(--dsw-alias-label-primary,inherit));border-color:var(--dsw-alias-brand-primary,var(--dsw-alias-border-l2,rgba(127,127,127,.3)))}
      .dcs-toggle{display:inline-flex;flex:none;align-items:center;justify-content:center;width:24px;height:24px;padding:0;border:0;border-radius:6px;background:transparent;color:var(--dsw-alias-label-secondary,inherit);cursor:pointer}
      .dcs-toggle:hover{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.14));color:var(--dsw-alias-label-primary,inherit)}
      .dcs-toggle:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,currentColor);outline-offset:1px}
      .dcs-list{display:flex;flex-direction:column;gap:10px;margin-top:12px;padding-top:12px;border-top:0.5px solid var(--dsw-alias-border-l1,rgba(127,127,127,.18))}
      .dcs-group{display:flex;flex-direction:column;gap:10px}
      .dcs-group+.dcs-group{margin-top:6px;padding-top:10px;border-top:0.5px dashed var(--dsw-alias-border-l1,rgba(127,127,127,.14))}
      .dcs-group-title{font-size:11px;font-weight:600;letter-spacing:.02em;color:var(--dsw-alias-label-secondary,inherit);opacity:.9}
      .dcs-row{display:flex;align-items:center;gap:12px;min-height:26px}
      .dcs-label{flex:1;min-width:0;font-size:12px;line-height:1.4;color:var(--dsw-alias-label-secondary,inherit)}
      .dcs-control{display:inline-flex;flex:none;align-items:center;gap:6px}
      .dcs-select{min-width:112px;height:26px;box-sizing:border-box;padding:0 6px;border:0.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.3));border-radius:7px;background:var(--dsw-alias-bg-layer-1,transparent);color:var(--dsw-alias-label-primary,inherit);font:inherit;font-size:12px;line-height:1;cursor:pointer}
      .dcs-select:hover{background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.1))}
      .dcs-select:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,currentColor);outline-offset:1px}
      .dcs-preview{display:inline-flex;flex:none;align-items:center;justify-content:center;width:26px;height:26px;padding:0;border:0.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.3));border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary,inherit);cursor:pointer}
      .dcs-preview:hover:not(:disabled){background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.14));color:var(--dsw-alias-label-primary,inherit)}
      .dcs-preview:disabled{opacity:.45;cursor:default}
      .dcs-preview:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,currentColor);outline-offset:1px}
      .dcs-slider{-webkit-appearance:none;appearance:none;width:148px;height:3px;margin:0;border-radius:999px;background:var(--dsw-alias-border-l2,rgba(127,127,127,.35));outline:none;cursor:pointer}
      .dcs-slider::-webkit-slider-thumb{-webkit-appearance:none;appearance:none;width:12px;height:12px;border:0;border-radius:50%;background:var(--dsw-alias-brand-primary,#2f6feb);cursor:pointer}
      .dcs-slider::-moz-range-thumb{width:12px;height:12px;border:0;border-radius:50%;background:var(--dsw-alias-brand-primary,#2f6feb);cursor:pointer}
      .dcs-slider:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,currentColor);outline-offset:3px}
      .dcs-value{min-width:40px;font-size:12px;text-align:right;font-variant-numeric:tabular-nums;color:var(--dsw-alias-label-secondary,inherit)}
      .dcs-note{margin-top:2px;font-size:11px;line-height:1.45;color:var(--dsw-alias-label-secondary,inherit);opacity:.75}
      .dcs-stack{display:flex;flex-direction:column;gap:12px;width:100%;max-width:720px}
      .dcs-stack .dcs-card{max-width:none}
      .dcs-phase-row{display:flex;align-items:center;gap:10px;min-height:30px;flex-wrap:wrap}
      .dcs-phase-row .dcs-label{flex:1;min-width:64px}
      .dcs-phase-controls{display:flex;align-items:center;gap:6px;flex-wrap:wrap;justify-content:flex-end}
      .dcs-select--compact{min-width:88px}
      .dcs-select:disabled{opacity:.45;cursor:default}
      .dcs-switch{position:relative;flex:none;width:34px;height:20px;padding:0;border:0.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.35));border-radius:999px;background:var(--dsw-alias-bg-layer-2,rgba(127,127,127,.2));cursor:pointer;transition:background .15s ease}
      .dcs-switch::after{content:"";position:absolute;top:2px;left:2px;width:14px;height:14px;border-radius:50%;background:var(--dsw-alias-bg-base,#fff);transition:transform .15s ease}
      .dcs-switch[aria-checked="true"]{background:var(--dsw-alias-brand-primary,#2f6feb);border-color:transparent}
      .dcs-switch[aria-checked="true"]::after{transform:translateX(14px)}
      .dcs-switch:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,currentColor);outline-offset:2px}
      .dcs-chip{flex:none;height:24px;padding:0 9px;border:0.5px solid var(--dsw-alias-border-l2,rgba(127,127,127,.35));border-radius:999px;background:transparent;color:var(--dsw-alias-label-secondary,inherit);font:inherit;font-size:11px;line-height:1;cursor:pointer;transition:background .15s ease,color .15s ease}
      .dcs-chip[aria-pressed="true"]{background:var(--dsw-alias-brand-primary,#2f6feb);border-color:transparent;color:#fff}
      .dcs-chip:disabled{opacity:.45;cursor:default}
      .dcs-chip:focus-visible{outline:2px solid var(--dsw-alias-brand-primary,currentColor);outline-offset:2px}
      @media (prefers-reduced-motion: no-preference){.dcs-toggle svg{transition:transform .12s ease}}
      `;

      /** Insert the plugin stylesheet once; removed by the plugin's disposer. */
      function ensureStyles(document) {
        if (document === undefined || document === null) return null;
        const existing = document.querySelector(`style[data-plugin-css="${STYLE_ID}"]`);
        if (existing !== null) return existing;
        const tag = document.createElement("style");
        tag.dataset.plugin = PACKAGE_ID;
        tag.dataset.pluginCss = STYLE_ID;
        tag.textContent = CSS;
        document.head.appendChild(tag);
        return tag;
      }
      //#endregion src/client/styles.js

      //#region src/client/locale.js
      /**
       * The Settings section dictionaries. `zh` is the reference text; `en` mirrors
       * every key. Registered through `ctx.locale` by `apply.js`.
       */

      const zh = Object.freeze({
        nav: "声音与提醒",
        title: "声音与提醒",
        hint: "背景音乐、阶段声音与完成/等待提示音",
        "status.allOff": "全部关闭",
        "status.enabled": "已启用",
        "status.custom": "已自定义",
        expand: "展开声音设置",
        collapse: "折叠声音设置",
        music: "生成式背景音乐",
        "music.off": "关闭",
        "music.ethereal": "空灵",
        "music.classic": "经典",
        "music.digital": "数字",
        "music.retro": "复古",
        notifyVolume: "通知音量",
        success: "生成完成",
        attention: "等待操作",
        "sound.off": "关闭",
        "sound.synth": "合成音效",
        "sound.positive": "正面通知",
        "sound.correct": "正确提示",
        "sound.start": "界面启动",
        "sound.back": "界面返回",
        preview: "试听",
        currentVolume: "当前会话音乐音量",
        otherVolume: "其他会话音乐音量",
        otherVolumeHint: "其他会话仍在后台工作时使用的音乐音量",
        noAudio: "这个浏览器不支持 Web Audio，声音无法播放。",
        groupMusic: "背景音乐",
        groupNotifications: "通知提示音",
        phaseTitle: "阶段声音",
        phaseHint: "背景音乐层的三个阶段：思考 / 回答 / 工具执行，可分别关闭、调频率与音高",
        phaseNeedsMusic: "阶段声音属于背景音乐层：先启用一个音乐预设，运行中才会发声（试听仍可用）。",
        phaseThinking: "思考",
        phaseAnswer: "回答正文",
        phaseTool: "工具执行",
        charsPerBeat: "字/拍",
        density: "密度",
        pitch: "音高",
        pitchLow: "低",
        pitchNormal: "标准",
        pitchHigh: "高",
        toolPulse: "脉冲频率",
        toolRandom: "随机",
        toolRandomHint: "脉冲间隔随机浮动，像打字机",
        secondsUnit: "秒",
      });

      const en = Object.freeze({
        nav: "Sound & alerts",
        title: "Sound & alerts",
        hint: "Background music, phase sounds and completion/attention chimes",
        "status.allOff": "All off",
        "status.enabled": "Enabled",
        "status.custom": "Customized",
        expand: "Expand sound settings",
        collapse: "Collapse sound settings",
        music: "Generative background music",
        "music.off": "Off",
        "music.ethereal": "Ethereal",
        "music.classic": "Classic",
        "music.digital": "Digital",
        "music.retro": "Retro",
        notifyVolume: "Notification volume",
        success: "Generation complete",
        attention: "Waiting for input",
        "sound.off": "Off",
        "sound.synth": "Synth",
        "sound.positive": "Positive",
        "sound.correct": "Correct",
        "sound.start": "UI start",
        "sound.back": "UI back",
        preview: "Preview",
        currentVolume: "Current session music volume",
        otherVolume: "Other sessions music volume",
        otherVolumeHint: "Music volume used by sessions still working in the background",
        noAudio: "This browser has no Web Audio; sound cannot play.",
        groupMusic: "Background music",
        groupNotifications: "Notifications",
        phaseTitle: "Phase sounds",
        phaseHint: "Three modes of the music layer: thinking / answer / tool execution — each can be muted, retimed or transposed",
        phaseNeedsMusic: "Phase sounds belong to the music layer: enable a preset to hear them live (preview still works).",
        phaseThinking: "Thinking",
        phaseAnswer: "Answer",
        phaseTool: "Tool execution",
        charsPerBeat: "chars/beat",
        density: "density",
        pitch: "pitch",
        pitchLow: "Low",
        pitchNormal: "Normal",
        pitchHigh: "High",
        toolPulse: "pulse rate",
        toolRandom: "Random",
        toolRandomHint: "Jitter the pulse like a typewriter",
        secondsUnit: "s",
      });
      //#endregion src/client/locale.js

      //#region src/client/icons.js
      /** Inline glyphs shared by the Settings section and the plugin body. */

      /** A speaker glyph in the host's label color. */
      function speakerIcon(size = 16) {
        return h(
          "svg",
          { viewBox: "0 0 24 24", width: size, height: size, fill: "none", "aria-hidden": true },
          h("path", {
            d: "M4 9.5h3.2L11 6.2a.9.9 0 0 1 1.4.7v10.2a.9.9 0 0 1-1.4.7L7.2 14.5H4a1 1 0 0 1-1-1v-3a1 1 0 0 1 1-1z",
            fill: "currentColor",
          }),
          h("path", {
            d: "M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11",
            stroke: "currentColor",
            strokeWidth: 1.6,
            strokeLinecap: "round",
          }),
        );
      }

      /**
       * The Settings nav glyph. The shell owns the button and icon container and
       * passes the requested square edge; this component only supplies the drawing.
       */
      function CodingSoundIcon(props) {
        const size = typeof props?.size === "number" ? props.size : 16;
        return speakerIcon(size);
      }

      function playIcon() {
        return h("svg", { viewBox: "0 0 16 16", width: 13, height: 13, "aria-hidden": true }, h("path", { d: "M5 3.5v9l7-4.5z", fill: "currentColor" }));
      }

      function chevronIcon(expanded) {
        return h(
          "svg",
          { viewBox: "0 0 16 16", width: 15, height: 15, fill: "none", "aria-hidden": true, style: { transform: expanded ? "rotate(180deg)" : "none" } },
          h("path", { d: "M4 6.5 8 10.5l4-4", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" }),
        );
      }
      //#endregion src/client/icons.js

      //#region src/client/presets.js
      /**
       * Generative-music presets, ported parameter for parameter from the reference
       * desktop implementation (`generative-music.ts`).
       *
       * The numbers are not tuned here on purpose: the five dropdown entries must
       * sound like the reference, so every envelope, filter and reverb value is
       * copied exactly. `engine.js` only decides how those values are wired.
       */

      /** Dropdown order in the Sound settings card. */
      const PRESET_IDS = ["off", "ethereal", "classic", "digital", "retro"];

      /** Presets that actually synthesize something (everything but `off`). */
      const MUSIC_PRESETS = Object.freeze({
        classic: Object.freeze({
          oscillatorType: "triangle",
          attack: 0.01,
          decay: 0.2,
          sustain: 0.2,
          release: 0.3,
          filterFreq: 2000,
          reverbDecay: 0.3,
          reverbWet: 0.2,
          masterVolume: 0.08,
        }),
        ethereal: Object.freeze({
          oscillatorType: "sine",
          attack: 0.1,
          decay: 0.4,
          sustain: 0.4,
          release: 0.8,
          filterFreq: 3000,
          reverbDecay: 0.8,
          reverbWet: 0.35,
          masterVolume: 0.07,
        }),
        digital: Object.freeze({
          oscillatorType: "square",
          attack: 0.005,
          decay: 0.1,
          sustain: 0.1,
          release: 0.1,
          filterFreq: 5000,
          reverbDecay: 0.05,
          reverbWet: 0.05,
          masterVolume: 0.06,
        }),
        retro: Object.freeze({
          oscillatorType: "sawtooth",
          attack: 0.02,
          decay: 0.3,
          sustain: 0.3,
          release: 0.4,
          filterFreq: 1500,
          reverbDecay: 0.35,
          reverbWet: 0.25,
          masterVolume: 0.08,
        }),
      });

      /**
       * C-major pentatonic, C4–D5: no semitones, so every random order stays
       * consonant. The low octave is used 15% of the time.
       */
      const SCALE_FREQS = Object.freeze([261.63, 293.66, 349.23, 392.0, 440.0, 523.25, 587.33]);
      const OCTAVE_FREQS = Object.freeze([130.81, 146.83, 174.61, 196.0, 220.0, 261.63, 293.66]);

      /** One beat per this many streamed characters (reference: per 4 tokens). */
      const TOKENS_PER_BEAT = 4;

      /** Two beats are never closer than this, regardless of how fast text arrives. */
      const MIN_BEAT_INTERVAL_MS = 100;

      /** Probability that a beat takes the low octave. */
      const LOW_OCTAVE_CHANCE = 0.15;

      /** Random detune applied to every note: ±5%. */
      const DETUNE_SPREAD = 0.1;

      /** Fade used when a session's music starts or stops, in seconds. */
      const VOICE_FADE_SECONDS = 0.25;
      /** Fade used when a running session finishes, in seconds (reference: 0.3). */
      const VOICE_STOP_SECONDS = 0.3;
      /** How long the voice is kept after its stop fade so the tail is not cut. */
      const VOICE_REAP_MS = 420;

      /** Whether a preset id synthesizes music. */
      function isMusicPreset(preset) {
        return Object.hasOwn(MUSIC_PRESETS, preset);
      }

      /** Preset config, or undefined for `off`/unknown ids. */
      function presetConfig(preset) {
        return isMusicPreset(preset) ? MUSIC_PRESETS[preset] : undefined;
      }

      __test.presets = {
        PRESET_IDS,
        MUSIC_PRESETS,
        SCALE_FREQS,
        OCTAVE_FREQS,
        TOKENS_PER_BEAT,
        MIN_BEAT_INTERVAL_MS,
        LOW_OCTAVE_CHANCE,
        DETUNE_SPREAD,
        VOICE_FADE_SECONDS,
        VOICE_STOP_SECONDS,
        VOICE_REAP_MS,
        isMusicPreset,
        presetConfig,
      };
      //#endregion src/client/presets.js

      //#region src/client/settings.js
      /**
       * Persisted sound settings for the coding-sound plugin.
       *
       * The values belong to the browser that plays the sound, not to the DSH
       * profile: two browsers on the same profile keep independent sound settings,
       * and a slider applies immediately instead of waiting for a Host round trip.
       * They live as one plain-JSON document in `localStorage`, and every read is
       * hardened — a stale or hand-edited value must never break the chat.
       *
       * Host values (future plugin `Config`) are accepted as a base layer: a
       * browser-local key wins when it is present, everything else falls back to the
       * Host value and finally to {@link DEFAULTS}.
       */

      /** One document key, versioned so a later format change can migrate. */
      const STORAGE_KEY = "dsh:coding-sound:v1";
      /** Whether the card is expanded; the reference keeps it in memory, we persist it. */
      const EXPANDED_KEY = "dsh:coding-sound:expanded";

      /** The chime choices, in the dropdown's order. */
      const SOUND_PREF_IDS = ["off", "synth", "positive", "correct", "start", "back"];

      /** Pitch choices for the thinking, answer and tool phases. */
      const PITCH_IDS = ["low", "normal", "high"];
      /** Per-phase beat densities offered by the card, in characters per note. */
      const DENSITY_VALUES = [1, 2, 3, 4, 6, 8];
      /**
       * Tool/idle pulse rates, in milliseconds between pulses. `off` silences the
       * phase. Ten steps instead of the old 慢/标准/快, from the fastest text beat
       * (100 ms, which is what `density = 1` plays) up to a once-every-2-seconds
       * heartbeat, and a separate pitch transposes it.
       */
      const TOOL_PULSE_INTERVALS = Object.freeze({
        100: 100,
        150: 150,
        200: 200,
        300: 300,
        400: 400,
        600: 600,
        900: 900,
        1200: 1200,
        1600: 1600,
        2000: 2000,
      });
      /** Values the tool-sound dropdown offers: every interval, plus `off`. */
      const TOOL_SPEED_IDS = ["off", ...Object.keys(TOOL_PULSE_INTERVALS)];
      /**
       * Stored values written by the three-step card (慢/标准/快). They keep working:
       * the same setting is adopted at its nearest new step instead of being reset.
       */
      const LEGACY_TOOL_SPEED_IDS = Object.freeze({ slow: "1200", normal: "900", fast: "600" });

      /** Every persisted field, in a stable order. */
      const SETTINGS_KEYS = [
        "musicPreset",
        "notifyVolume",
        "successSound",
        "attentionSound",
        "musicVolumeCurrent",
        "musicVolumeOther",
        "thinkingSound",
        "thinkingDensity",
        "thinkingPitch",
        "answerSound",
        "answerDensity",
        "answerPitch",
        "toolSound",
        "toolRandom",
        "toolPitch",
      ];

      /**
       * First-run values. A freshly installed plugin is audible — the user installed
       * a sound plugin — with the notification chimes at full volume and the
       * non-current session layer at 80%.
       *
       * The first-run preset is `ethereal` (sine, slow attack), not `digital`: a
       * square wave's odd harmonics are the brightest material the engine can make,
       * and the default is what a user hears for a whole session. They can still
       * choose `digital` deliberately.
       *
       * Thinking is denser than the answer (one note per 2 reasoning characters) so a
       * long reasoning stream reads as continuous music rather than a slow pulse; the
       * user can change or disable each phase in the settings card.
       */
      const DEFAULTS = Object.freeze({
        musicPreset: "ethereal",
        notifyVolume: 100,
        successSound: "synth",
        attentionSound: "synth",
        musicVolumeCurrent: 100,
        musicVolumeOther: 80,
        thinkingSound: true,
        thinkingDensity: 2,
        thinkingPitch: "normal",
        answerSound: true,
        answerDensity: 4,
        answerPitch: "normal",
        toolSound: "900",
        toolRandom: true,
        toolPitch: "normal",
      });

      /** Volume floor/ceiling and slider step for both kinds of volume. */
      const VOLUME_MIN = 0;
      const VOLUME_MAX = 100;
      const VOLUME_STEP = 5;

      /**
       * Relative loudness of the four named chime options.
       *
       * The four WAV samples differed by up to 4.1 LUFS; the plugin used to trim them
       * to the quietest source so switching options never jumped in volume. The WAVs
       * are gone (the options are synthesized now), but the same ratios are kept so
       * the four options still sit at the loudness users heard from the samples.
       */
      const CHIME_VARIANT_LEVEL = Object.freeze({
        positive: 0.62,
        correct: 0.85,
        start: 1,
        back: 0.7,
      });

      const PRESET_SET = new Set(PRESET_IDS);
      const SOUND_SET = new Set(SOUND_PREF_IDS);
      const PITCH_SET = new Set(PITCH_IDS);
      const TOOL_SPEED_SET = new Set(TOOL_SPEED_IDS);

      /** A stored preset that is no longer offered falls back to the default. */
      function normalizePreset(value, fallback) {
        return PRESET_SET.has(value) ? value : fallback;
      }

      /** A stored chime that is no longer offered falls back to the default. */
      function normalizeSound(value, fallback) {
        return SOUND_SET.has(value) ? value : fallback;
      }

      function bool(value, fallback) {
        return typeof value === "boolean" ? value : fallback;
      }

      /** A phase pitch, falling back to the default. */
      function normalizePitch(value, fallback) {
        return PITCH_SET.has(value) ? value : fallback;
      }

      /** A tool pulse rate, accepting the 慢/标准/快 values written by older cards. */
      function normalizeToolSpeed(value, fallback) {
        const legacy = LEGACY_TOOL_SPEED_IDS[value];
        const id = legacy !== undefined ? legacy : value;
        return TOOL_SPEED_SET.has(id) ? id : fallback;
      }

      /** Characters per beat, clamped to the offered 1–8 range. */
      function normalizeDensity(value, fallback) {
        const numeric = Number(value);
        if (!Number.isFinite(numeric)) return fallback;
        return Math.min(8, Math.max(1, Math.round(numeric)));
      }

      /** Clamp one notification volume to 0–100, rounding to the stored integer. */
      function normalizeNotificationVolume(value, fallback = DEFAULTS.notifyVolume) {
        const raw = typeof value === "string" ? value.trim() : value;
        if (raw === "" || raw === null || raw === undefined) return fallback;
        const numeric = Number(raw);
        if (!Number.isFinite(numeric)) return fallback;
        return Math.min(VOLUME_MAX, Math.max(VOLUME_MIN, Math.round(numeric)));
      }

      /** Clamp one music/session volume to 0–100. */
      function normalizeMusicVolume(value, fallback) {
        const numeric = Number(value);
        if (!Number.isFinite(numeric)) return fallback;
        return Math.min(VOLUME_MAX, Math.max(VOLUME_MIN, Math.round(numeric)));
      }

      /** Every field clamped and validated; never throws. */
      function normalizeSettings(raw) {
        const source = raw !== null && typeof raw === "object" ? raw : {};
        return {
          musicPreset: normalizePreset(source.musicPreset, DEFAULTS.musicPreset),
          notifyVolume: normalizeNotificationVolume(source.notifyVolume, DEFAULTS.notifyVolume),
          successSound: normalizeSound(source.successSound, DEFAULTS.successSound),
          attentionSound: normalizeSound(source.attentionSound, DEFAULTS.attentionSound),
          musicVolumeCurrent: normalizeMusicVolume(source.musicVolumeCurrent, DEFAULTS.musicVolumeCurrent),
          musicVolumeOther: normalizeMusicVolume(source.musicVolumeOther, DEFAULTS.musicVolumeOther),
          thinkingSound: bool(source.thinkingSound, DEFAULTS.thinkingSound),
          thinkingDensity: normalizeDensity(source.thinkingDensity, DEFAULTS.thinkingDensity),
          thinkingPitch: normalizePitch(source.thinkingPitch, DEFAULTS.thinkingPitch),
          answerSound: bool(source.answerSound, DEFAULTS.answerSound),
          answerDensity: normalizeDensity(source.answerDensity, DEFAULTS.answerDensity),
          answerPitch: normalizePitch(source.answerPitch, DEFAULTS.answerPitch),
          toolSound: normalizeToolSpeed(source.toolSound, DEFAULTS.toolSound),
          toolRandom: bool(source.toolRandom, DEFAULTS.toolRandom),
          toolPitch: normalizePitch(source.toolPitch, DEFAULTS.toolPitch),
        };
      }

      /**
       * Effective settings for this browser: browser-local keys win over the Host
       * document, field by field; a field neither layer carries keeps its default.
       */
      function resolveSettings(hostDefaults, localOverrides) {
        const base = normalizeSettings(hostDefaults);
        const overrides = localOverrides !== null && typeof localOverrides === "object" ? localOverrides : {};
        const merged = { ...base };
        for (const key of SETTINGS_KEYS) {
          if (Object.hasOwn(overrides, key) && overrides[key] !== undefined) merged[key] = overrides[key];
        }
        return normalizeSettings(merged);
      }

      /**
       * The card's three-state badge, copied from the reference `summarizeSoundStatus`:
       * count the audible layers; 0 = all off, 1 = enabled, 2–3 = customized.
       *
       * `phasesAudible` is whether any phase of the music layer is on. It defaults to
       * true for callers that predate the phase card, but the client passes it: a
       * music preset with every phase muted makes no sound at all, so the badge must
       * not still claim the section is audible.
       */
      function summarizeSoundStatus(music, success, attention, notificationVolume, phasesAudible = true) {
        const notificationsAudible = notificationVolume > 0;
        const musicAudible = music !== "off" && phasesAudible === true;
        const count = [
          musicAudible,
          notificationsAudible && success !== "off",
          notificationsAudible && attention !== "off",
        ].filter(Boolean).length;
        if (count === 0) return "allOff";
        if (count === 1) return "enabled";
        return "custom";
      }

      /** Notification volume (0–100) as a linear gain. */
      function notificationVolumeToGain(volume) {
        return normalizeNotificationVolume(volume) / VOLUME_MAX;
      }

      /** Output gain for one named chime option: notification volume × its level. */
      function chimeVariantLevel(preference, outputVolume) {
        const level = CHIME_VARIANT_LEVEL[preference];
        if (level === undefined) return 0;
        const volume = Number.isFinite(outputVolume) ? Math.min(1, Math.max(0, outputVolume)) : 0;
        return volume * level;
      }

      /** Whether the completion chime is audible under these settings. */
      function successChimeAudible(settings) {
        return settings.successSound !== "off" && settings.notifyVolume > 0;
      }

      /** Whether the attention chime is audible under these settings. */
      function attentionChimeAudible(settings) {
        return settings.attentionSound !== "off" && settings.notifyVolume > 0;
      }

      /**
       * Dedupe key for one attention chime.
       *
       * Approval and ask prompts are re-delivered after a reconnect or a session
       * replay, so "a prompt appeared" is not the same as "the user has not been
       * told yet". The key is the prompt's own identity: turn ids are stable across
       * detach/reattach, while a prompt id alone could be reissued by a rebuilt
       * controller.
       *
       * @param {{kind?: string, turnId?: string, promptId?: string, hostId?: string, tabId?: string}} event
       * @returns {string | undefined} undefined when the event carries no identity.
       */
      function attentionChimeEventKey(event) {
        if (event === null || typeof event !== "object") return undefined;
        const kind = event.kind === "approval" ? "approval" : event.kind === "ask" ? "ask" : undefined;
        if (kind === undefined) return undefined;
        const promptId = event.promptId;
        if (promptId === undefined || promptId === null || String(promptId) === "") return undefined;
        const turnId = event.turnId;
        const identity = [kind, turnId ?? "", String(promptId)];
        if (event.hostId !== undefined && event.hostId !== "" && event.hostId !== "local") identity.push(event.hostId);
        return turnId ? `turn:${JSON.stringify(identity)}` : `${kind}:${event.tabId ?? ""}:${promptId}`;
      }

      /** Bounded seen-set: prompt ids are unique, so the set would only grow. */
      const ATTENTION_CHIME_SEEN_CAP = 512;

      /**
       * Remember one prompt identity and report whether its chime should play.
       * Past the cap the oldest half is dropped (insertion order), which still covers
       * everything a reconnect can replay.
       */
      function shouldPlayAttentionChimeForEvent(event, seen) {
        const key = attentionChimeEventKey(event);
        if (key === undefined || seen.has(key)) return false;
        if (seen.size >= ATTENTION_CHIME_SEEN_CAP) {
          let drop = seen.size - ATTENTION_CHIME_SEEN_CAP / 2;
          for (const stale of seen) {
            if (drop-- <= 0) break;
            seen.delete(stale);
          }
        }
        seen.add(key);
        return true;
      }

      /**
       * Drop view-scoped keys after a runtime rebuild, keeping turn-scoped ones: the
       * ids of a rebuilt controller restart from 1 and would collide, while turn ids
       * must keep suppressing a replay.
       */
      function clearAttentionChimeKeys(seen, tabId) {
        if (tabId === undefined || tabId === "") {
          for (const key of seen) if (!key.startsWith("turn:")) seen.delete(key);
          return;
        }
        for (const key of [...seen]) {
          if (key.startsWith(`approval:${tabId}:`) || key.startsWith(`ask:${tabId}:`)) seen.delete(key);
        }
      }

      /**
       * Settings facade over `localStorage`.
       *
       * One snapshot object is published per change so React can subscribe with
       * `useSyncExternalStore`; a browser without `localStorage` (private mode, a
       * locked-down WebView) still gets working in-memory defaults.
       */
      class SettingsStore {
        /**
         * @param {Storage | null | undefined} storage
         * @param {object | undefined} hostDefaults Host Config document, when one exists
         */
        constructor(storage, hostDefaults) {
          this.storage = storage ?? null;
          this.hostDefaults = hostDefaults;
          this.listeners = new Set();
          /** @type {Record<string, unknown>} only the keys this browser chose */
          this.local = this.#readLocal();
          /** @type {ReturnType<typeof normalizeSettings>} */
          this.value = resolveSettings(this.hostDefaults, this.local);
          this.expanded = this.#readExpanded();
          this.snapshot = Object.freeze({ settings: this.value, expanded: this.expanded });
        }

        #readLocal() {
          try {
            const stored = this.storage?.getItem(STORAGE_KEY);
            if (stored === null || stored === undefined) return {};
            const parsed = JSON.parse(stored);
            return parsed !== null && typeof parsed === "object" ? parsed : {};
          } catch {
            return {};
          }
        }

        #readExpanded() {
          try {
            const stored = this.storage?.getItem(EXPANDED_KEY);
            return stored === null || stored === undefined ? true : stored === "1";
          } catch {
            return true;
          }
        }

        get() {
          return this.value;
        }

        getSnapshot() {
          return this.snapshot;
        }

        isExpanded() {
          return this.expanded;
        }

        #publish() {
          this.snapshot = Object.freeze({ settings: this.value, expanded: this.expanded });
          for (const listener of [...this.listeners]) listener(this.snapshot);
        }

        /**
         * Merge a patch into this browser's overrides, persist it, and notify
         * subscribers. Only the keys actually written are stored, so a later change
         * to the Host defaults still reaches fields this browser never touched.
         * @param {Partial<ReturnType<typeof normalizeSettings>>} patch
         */
        set(patch) {
          if (patch !== null && typeof patch === "object") {
            for (const key of SETTINGS_KEYS) {
              if (Object.hasOwn(patch, key) && patch[key] !== undefined) this.local[key] = patch[key];
            }
          }
          this.value = resolveSettings(this.hostDefaults, this.local);
          try {
            this.storage?.setItem(STORAGE_KEY, JSON.stringify(this.local));
          } catch {
            /* private mode or a full quota: the in-memory value already changed */
          }
          this.#publish();
          return this.value;
        }

        /** Adopt (or replace) the Host Config document as the base layer. */
        setHostDefaults(hostDefaults) {
          this.hostDefaults = hostDefaults;
          this.value = resolveSettings(hostDefaults, this.local);
          this.#publish();
          return this.value;
        }

        /** Persist the card's open/closed state. */
        setExpanded(expanded) {
          this.expanded = expanded === true;
          try {
            this.storage?.setItem(EXPANDED_KEY, this.expanded ? "1" : "0");
          } catch {
            /* same fallback as above */
          }
          this.#publish();
          return this.expanded;
        }

        /** @param {(snapshot: {settings: typeof DEFAULTS, expanded: boolean}) => void} listener */
        subscribe(listener) {
          this.listeners.add(listener);
          return () => {
            this.listeners.delete(listener);
          };
        }
      }

      __test.settings = {
        STORAGE_KEY,
        EXPANDED_KEY,
        SETTINGS_KEYS,
        SOUND_PREF_IDS,
        PITCH_IDS,
        DENSITY_VALUES,
        TOOL_SPEED_IDS,
        TOOL_PULSE_INTERVALS,
        LEGACY_TOOL_SPEED_IDS,
        DEFAULTS,
        VOLUME_MIN,
        VOLUME_MAX,
        VOLUME_STEP,
        CHIME_VARIANT_LEVEL,
        ATTENTION_CHIME_SEEN_CAP,
        normalizeSettings,
        normalizeNotificationVolume,
        normalizeMusicVolume,
        resolveSettings,
        summarizeSoundStatus,
        notificationVolumeToGain,
        chimeVariantLevel,
        successChimeAudible,
        attentionChimeAudible,
        attentionChimeEventKey,
        shouldPlayAttentionChimeForEvent,
        clearAttentionChimeKeys,
        SettingsStore,
      };
      //#endregion src/client/settings.js

      //#region src/client/chimes.js
      /**
       * The two notification voices, synthesized.
       *
       * The `synth` option keeps the reference implementation's completion and
       * attention phrases. The four named options (`positive`, `correct`, `start`,
       * `back`) are synthesized renditions of the four interface sounds the plugin
       * originally bundled — rising, confirm, ascending arpeggio, descending — so the
       * package ships no third-party audio assets and every option still sounds
       * distinct.
       *
       * Playback is tuned for long listening: the phrase tables below keep the
       * reference intervals, while the player transposes them one octave down
       * ({@link CHIME_TRANSPOSE}) so the fundamentals sit at 261–1046 Hz instead of
       * 523–2093 Hz — below the ear's 2–5 kHz sensitivity peak — and uses a 2×
       * shimmer at 6% instead of a 4× shimmer at 12%. The attack is 8 ms rather than
       * 2 ms, which removes the edge a half-cycle ramp gives low notes. A trim keeps
       * the two alert voices present without being startling.
       *
       * Every note is a sine carrier plus its octave shimmer (decaying to 60% of the
       * note's duration). A failed/unsupported `AudioContext` leaves the call silent
       * instead of throwing into the caller.
       */

      /**
       * The `synth` option, note for note: a kind-specific phrase.
       * `at` is seconds from the start, `level` is relative to the output volume.
       */
      const SYNTH_NOTES = Object.freeze({
        success: Object.freeze([
          Object.freeze({ freq: 1318.5, at: 0, duration: 0.2, level: 0.35 }),
          Object.freeze({ freq: 1568.0, at: 0.07, duration: 0.22, level: 0.3 }),
          Object.freeze({ freq: 2093.0, at: 0.14, duration: 0.3, level: 0.24 }),
        ]),
        attention: Object.freeze([
          Object.freeze({ freq: 1760.0, at: 0, duration: 0.14, level: 0.4 }),
          Object.freeze({ freq: 1318.5, at: 0.09, duration: 0.22, level: 0.34 }),
        ]),
      });

      /**
       * The four named options. Each is one fixed phrase, used for both the
       * completion and the attention slot — the bundled samples behaved the same way.
       */
      const CHIME_VARIANTS = Object.freeze({
        positive: Object.freeze([
          Object.freeze({ freq: 1318.5, at: 0, duration: 0.18, level: 0.34 }),
          Object.freeze({ freq: 1760.0, at: 0.08, duration: 0.3, level: 0.3 }),
        ]),
        correct: Object.freeze([
          Object.freeze({ freq: 1046.5, at: 0, duration: 0.16, level: 0.38 }),
          Object.freeze({ freq: 1568.0, at: 0.09, duration: 0.28, level: 0.32 }),
        ]),
        start: Object.freeze([
          Object.freeze({ freq: 523.25, at: 0, duration: 0.16, level: 0.3 }),
          Object.freeze({ freq: 659.25, at: 0.07, duration: 0.16, level: 0.3 }),
          Object.freeze({ freq: 783.99, at: 0.14, duration: 0.18, level: 0.3 }),
          Object.freeze({ freq: 1046.5, at: 0.21, duration: 0.36, level: 0.34 }),
        ]),
        back: Object.freeze([
          Object.freeze({ freq: 783.99, at: 0, duration: 0.16, level: 0.34 }),
          Object.freeze({ freq: 523.25, at: 0.08, duration: 0.3, level: 0.3 }),
        ]),
      });

      /**
       * Comfort tuning applied at playback, not baked into the reference tables.
       *
       * Human hearing is most sensitive around 2–5 kHz (the ear-canal resonance), and
       * sustained energy there is what makes a chime feel piercing after a while.
       * One octave down moves every fundamental into 261–1046 Hz, where the same
       * loudness is comfortable rather than sharp; the octave shimmer stays musical
       * and consonant. The slower attack avoids the transient click, and the trim
       * keeps the alert audible without jumping out of the background mix.
       */
      const CHIME_TRANSPOSE = 0.5;
      const CHIME_ATTACK_SECONDS = 0.008;
      const SHIMMER_RATIO = 2;
      const SHIMMER_LEVEL = 0.06;
      const SHIMMER_DURATION_RATIO = 0.6;
      const CHIME_OUTPUT_TRIM = 0.8;

      /** How long one phrase keeps sounding, in seconds. */
      function scheduleDuration(notes) {
        let end = 0;
        for (const note of notes ?? []) end = Math.max(end, note.at + note.duration);
        return end;
      }

      /** How long the `synth` option's phrase for one kind keeps sounding. */
      function chimeDuration(kind) {
        return scheduleDuration(SYNTH_NOTES[kind]);
      }

      /** How long one named option's phrase keeps sounding. */
      function variantDuration(preference) {
        return scheduleDuration(CHIME_VARIANTS[preference]);
      }

      /** The preference a chime kind uses under these settings. */
      function preferredSound(settingsValue, kind) {
        return kind === "success" ? settingsValue.successSound : settingsValue.attentionSound;
      }

      /** The notes one preference plays for one chime kind, or undefined for `off`. */
      function chimeNotes(preference, kind) {
        if (preference === "synth") return SYNTH_NOTES[kind];
        return CHIME_VARIANTS[preference];
      }

      /**
       * Plays the notification voices through one shared `AudioContext`.
       *
       * The context is owned elsewhere (`AudioBus`) because the music engine shares
       * it: one context per page keeps the browser's small context limit and the
       * autoplay gesture single.
       */
      class ChimePlayer {
        /** @param {{bus: {context: () => AudioContext, resume: () => Promise<boolean>}}} options */
        constructor(options) {
          this.bus = options.bus;
        }

        /**
         * Play one chime kind, honoring `off`, `synth`, and the four variants.
         * @param {"success" | "attention"} kind
         * @param {ReturnType<typeof normalizeSettings>} settingsValue
         * @returns {boolean} whether sound was scheduled
         */
        play(kind, settingsValue) {
          const preference = preferredSound(settingsValue, kind);
          if (preference === "off") return false;
          const volume = notificationVolumeToGain(settingsValue.notifyVolume);
          if (volume <= 0) return false;
          const notes = chimeNotes(preference, kind);
          if (notes === undefined) return false;
          // `synth` uses the reference levels as they are; the named options carry the
          // loudness ratio the trimmed samples had.
          const output = preference === "synth" ? volume : volume * chimeVariantLevel(preference, 1);
          this.#play(notes, output);
          return true;
        }

        /** Play one chime kind right now; used by 试听. */
        preview(kind, settingsValue) {
          return this.play(kind, settingsValue);
        }

        #play(notes, outputVolume) {
          let ctx;
          try {
            ctx = this.bus.context();
          } catch {
            return;
          }
          void this.bus.resume();
          const base = ctx.currentTime + 0.01;
          for (const note of notes) {
            const start = base + note.at;
            scheduleSynthNote(
              ctx,
              ctx.destination,
              note.freq * CHIME_TRANSPOSE,
              start,
              outputVolume * note.level * CHIME_OUTPUT_TRIM,
              note.duration,
            );
          }
        }
      }

      /** One synthesized note: a sine carrier plus its octave shimmer. */
      function scheduleSynthNote(ctx, destination, freq, startTime, peak, duration) {
        const osc = ctx.createOscillator();
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, startTime);
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(0, startTime);
        gain.gain.linearRampToValueAtTime(peak, startTime + CHIME_ATTACK_SECONDS);
        gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);
        osc.connect(gain);
        gain.connect(destination);
        osc.start(startTime);
        osc.stop(startTime + duration);

        const shimmer = ctx.createOscillator();
        shimmer.type = "sine";
        shimmer.frequency.setValueAtTime(freq * SHIMMER_RATIO, startTime);
        const shimmerGain = ctx.createGain();
        shimmerGain.gain.setValueAtTime(0, startTime);
        shimmerGain.gain.linearRampToValueAtTime(peak * SHIMMER_LEVEL, startTime + CHIME_ATTACK_SECONDS);
        shimmerGain.gain.exponentialRampToValueAtTime(0.001, startTime + duration * SHIMMER_DURATION_RATIO);
        shimmer.connect(shimmerGain);
        shimmerGain.connect(destination);
        shimmer.start(startTime);
        shimmer.stop(startTime + duration);
      }

      __test.chimes = {
        SYNTH_NOTES,
        CHIME_VARIANTS,
        CHIME_TRANSPOSE,
        CHIME_ATTACK_SECONDS,
        CHIME_OUTPUT_TRIM,
        SHIMMER_RATIO,
        SHIMMER_LEVEL,
        SHIMMER_DURATION_RATIO,
        scheduleDuration,
        chimeDuration,
        variantDuration,
        preferredSound,
        chimeNotes,
        scheduleSynthNote,
        ChimePlayer,
      };
      //#endregion src/client/chimes.js

      //#region src/client/engine.js
      /**
       * The music engine: one shared `AudioContext`, one shared voice chain, and one
       * gain per session.
       *
       * The signal path is the reference implementation's, with the single-session
       * master split into per-session voices and a comfort stage added after the
       * preset's own filter:
       *
       *   per-session gain → preset lowpass ─┬────────────────────→ comfort → master → out
       *                                     └→ convolver → wet ───→ comfort
       *
       * The comfort stage is deliberate: the human ear is most sensitive around
       * 2–5 kHz (the ear-canal resonance), and energy there is what makes a
       * continuously playing sound read as harsh after a long session. A gentle
       * second-order lowpass at {@link COMFORT_LOWPASS_HZ}, with no resonant peak,
       * keeps the musical body and rolls off the fatigue band. The preset filter's Q
       * was lowered for the same reason: a resonant lowpass boosts the very octave
       * the stage is meant to tame.
       *
       * One context per page, never one per session: browsers cap live contexts at a
       * handful. A session's music exists only while that session is running; the
       * context stays alive (suspended when idle) so the next session costs nothing.
       *
       * Note scheduling is entirely on the audio clock (`ctx.currentTime`); no timer
       * drives a note, so a throttled background page cannot shift the rhythm.
       */

      /**
       * Preset used before a stored preference is known, and when one is invalid.
       *
       * A sine preset with a slow attack, not the square-wave `digital` one: the
       * first-run sound is the one a user hears for hours, and a square wave's odd
       * harmonics are the brightest (and most fatiguing) material this engine can
       * make.
       */
      const DEFAULT_PRESET = "ethereal";

      /**
       * Comfort tone stage, shared by the live and audition chains.
       *
       * 2.5 kHz is below the ear's 2–5 kHz sensitivity peak while still keeping the
       * first three harmonics of the C4–D5 scale (261–587 Hz) intact; Q 0.5 is
       * non-resonant, so the cutoff itself does not become a new harsh edge.
       */
      const COMFORT_LOWPASS_HZ = 2500;
      const COMFORT_LOWPASS_Q = 0.5;

      /**
       * The preset filter is a lowpass at the preset's own cutoff (1.5–5 kHz). It
       * used to run at Q 1, which put a small resonant peak right inside the band
       * the comfort stage is reducing; half a Q keeps the transition flat.
       */
      const PRESET_FILTER_Q = 0.5;

      /** The audition chain plays this much louder than the live layer, so a preview is audible while still tracking the volume slider. */
      const PREVIEW_GAIN = 2;

      /**
       * Spacing of one density step, shared by the live beat and the phase audition.
       *
       * The density setting is "characters per beat", but a streamed answer reaches
       * the page several characters per DOM flush, so the character gate on its own
       * cannot set the tempo: with a fixed floor the note rate was whatever the flush
       * cadence happened to be, and changing the setting was inaudible while the
       * audition (which used this spacing) responded. The live beat therefore uses the
       * same spacing, so the setting is heard everywhere and the audition predicts the
       * stream.
       */
      const BEAT_INTERVAL_BASE_MS = 60;
      const BEAT_INTERVAL_STEP_MS = 30;
      /** Densities the setting offers; anything else is clamped into this range. */
      const MIN_DENSITY = 1;
      const MAX_DENSITY = 8;

      /**
       * Minimum gap between two text-driven notes at one density, in milliseconds.
       * Never faster than {@link MIN_BEAT_INTERVAL_MS}, so a burst of characters can
       * still not stack notes.
       */
      function densityIntervalMs(density) {
        const beats = Number.isFinite(density)
          ? Math.min(MAX_DENSITY, Math.max(MIN_DENSITY, Math.round(density)))
          : TOKENS_PER_BEAT;
        return Math.max(MIN_BEAT_INTERVAL_MS, BEAT_INTERVAL_BASE_MS + beats * BEAT_INTERVAL_STEP_MS);
      }

      /**
       * Headroom between the moment a note is scheduled and the moment it starts.
       * The engine builds its nodes before reading the audio clock, so a stalled main
       * thread (a chat re-render right at a phase switch, a GC pause) cannot push the
       * start time into the past and turn the attack into a click.
       */
      const SCHEDULE_LEAD_SECONDS = 0.02;

      /**
       * Owns the page's single `AudioContext` and the first-gesture unlock.
       *
       * Opening a context outside a user gesture is allowed but starts it suspended;
       * `resume()` is therefore called on the first pointer/key event and whenever a
       * note is about to play. A browser without Web Audio reports `available()`
       * false instead of throwing into the caller.
       */
      class AudioBus {
        constructor(ContextCtor) {
          this.ContextCtor = ContextCtor ?? globalThis.AudioContext ?? globalThis.webkitAudioContext;
          this.audio = null;
        }

        available() {
          return typeof this.ContextCtor === "function";
        }

        context() {
          if (!this.available()) throw new Error("Web Audio is not available in this page");
          if (this.audio === null) this.audio = new this.ContextCtor();
          return this.audio;
        }

        /** Resume from the autoplay suspension; resolves to whether sound may start. */
        resume() {
          let audio;
          try {
            audio = this.context();
          } catch {
            return Promise.resolve(false);
          }
          if (audio.state === "running") return Promise.resolve(true);
          try {
            const result = audio.resume();
            if (result !== null && typeof result === "object" && typeof result.then === "function") {
              return result.then(
                () => audio.state === "running",
                () => false,
              );
            }
          } catch {
            return Promise.resolve(false);
          }
          return Promise.resolve(audio.state === "running");
        }

        /** Release the context; the plugin owns no page-lifetime audio after this. */
        dispose() {
          const audio = this.audio;
          this.audio = null;
          if (audio === null) return;
          try {
            const closing = audio.close();
            if (closing !== null && typeof closing === "object" && typeof closing.catch === "function") {
              closing.catch(() => undefined);
            }
          } catch {
            /* already closed */
          }
        }
      }

      /** All scheduled audio resources, owned by one MusicEngine. */
      class MusicEngine {
        /**
         * @param {object} options
         * @param {AudioBus} options.bus
         * @param {() => number} [options.random] injectable for tests
         * @param {() => number} [options.clock] wall clock in ms, for the beat throttle
         */
        constructor(options) {
          this.bus = options.bus;
          this.random = options.random ?? Math.random;
          this.clock = options.clock ?? (() => performance.now());
          /** @type {ReturnType<typeof presetConfig> | null} the live response chain */
          this.chain = null;
          /** @type {string} */
          this.preset = DEFAULT_PRESET;
          /** @type {Map<string, {gain: GainNode, volume: number, paused: boolean, stopping: boolean}>} */
          this.voices = new Map();
          /** @type {Map<string, number>} characters waiting to reach a whole beat */
          this.carry = new Map();
          /** @type {Map<string, string>} phase the carry belongs to, so a phase switch starts clean */
          this.carryPhase = new Map();
          /** @type {Map<string, number>} wall-clock time of the last beat per session */
          this.lastBeat = new Map();
          /** @type {Map<string, AudioBuffer>} impulse responses, keyed by decay */
          this.impulses = new Map();
          /** @type {Set<ReturnType<typeof setTimeout>>} */
          this.timers = new Set();
        }

        /** Whether any session currently holds a voice. */
        isRunning() {
          for (const voice of this.voices.values()) if (!voice.stopping) return true;
          return false;
        }

        /** The live preset, or `off`. */
        getPreset() {
          return this.preset;
        }

        /**
         * Change the preset. A live chain is rebuilt in place (voices are reattached,
         * nothing restarts); `off` tears the chain down and silences every session.
         */
        setPreset(preset) {
          if (preset === this.preset) return;
          this.preset = preset;
          if (presetConfig(preset) === undefined) {
            this.#teardownChain();
            this.voices.clear();
            this.carry.clear();
            this.lastBeat.clear();
            return;
          }
          if (this.chain !== null) this.#rebuildChain();
        }

        /**
         * Add or revive one session's voice.
         * @returns {boolean} whether the voice exists (false without Web Audio).
         */
        startVoice(sessionId, volume) {
          if (presetConfig(this.preset) === undefined) return false;
          if (!this.#ensureChain()) return false;
          const existing = this.voices.get(sessionId);
          if (existing !== undefined) {
            existing.stopping = false;
            existing.paused = false;
            existing.volume = volume;
            this.#ramp(existing.gain.gain, volume, VOICE_FADE_SECONDS);
            return true;
          }
          let gain;
          try {
            gain = this.bus.context().createGain();
          } catch {
            return false;
          }
          gain.gain.value = 0;
          gain.connect(this.chain.filter);
          this.voices.set(sessionId, { gain, volume, paused: false, stopping: false });
          this.carry.set(sessionId, 0);
          this.carryPhase.delete(sessionId);
          this.lastBeat.delete(sessionId);
          this.#ramp(gain.gain, volume, VOICE_FADE_SECONDS);
          return true;
        }

        /** Update one voice's session-volume fraction (0–1). */
        setVolume(sessionId, volume) {
          const voice = this.voices.get(sessionId);
          if (voice === undefined) return;
          voice.volume = volume;
          if (!voice.paused && !voice.stopping) this.#ramp(voice.gain.gain, volume, VOICE_FADE_SECONDS);
        }

        /** Fade one session's voice out while it waits for the user. */
        pauseVoice(sessionId) {
          const voice = this.voices.get(sessionId);
          if (voice === undefined || voice.paused) return;
          voice.paused = true;
          this.#ramp(voice.gain.gain, 0, VOICE_FADE_SECONDS);
        }

        /** Bring a paused voice back after the interaction was answered. */
        resumeVoice(sessionId) {
          const voice = this.voices.get(sessionId);
          if (voice === undefined || !voice.paused) return;
          voice.paused = false;
          this.#ramp(voice.gain.gain, voice.volume, VOICE_FADE_SECONDS);
        }

        /** Fade one voice out and reap it; the session's music is no longer running. */
        stopVoice(sessionId) {
          const voice = this.voices.get(sessionId);
          if (voice === undefined) return;
          voice.stopping = true;
          voice.paused = false;
          this.#ramp(voice.gain.gain, 0, VOICE_STOP_SECONDS);
          this.#after(VOICE_REAP_MS, () => {
            const current = this.voices.get(sessionId);
            // A new turn can start inside the reap window: `startVoice` revives this
            // same voice (stopping=false), and the stale timer must not delete it.
            if (current !== voice || !voice.stopping) return;
            this.voices.delete(sessionId);
            this.carry.delete(sessionId);
            this.carryPhase.delete(sessionId);
            this.lastBeat.delete(sessionId);
            try {
              voice.gain.disconnect();
            } catch {
              /* already disconnected */
            }
            if (!this.isRunning()) this.#teardownChain();
          });
        }

        /** Silence every session immediately (plugin disposal). */
        stopAll() {
          for (const voice of this.voices.values()) {
            voice.stopping = true;
            this.#ramp(voice.gain.gain, 0, 0.05);
            try {
              voice.gain.disconnect();
            } catch {
              /* already disconnected */
            }
          }
          this.voices.clear();
          this.carry.clear();
          this.carryPhase.clear();
          this.lastBeat.clear();
          this.#teardownChain();
        }

        /**
         * Feed streamed characters into one session's beat counter.
         *
         * Two gates: one beat per `charactersPerBeat` characters, and never two beats
         * closer than that density's own spacing ({@link densityIntervalMs}) — the
         * same spacing the phase audition uses, so the setting is audible on the live
         * stream and not only in 试听. Characters that arrive during the throttle are
         * dropped rather than queued, which is what keeps the music on the text that
         * is being typed now instead of trailing it.
         *
         * @param {string} sessionId
         * @param {number} characters
         * @param {{charactersPerBeat?: number, velocity?: number, pitch?: "low"|"normal"|"high", phase?: string}} [options]
         *   `charactersPerBeat` is the per-phase density, `velocity` scales the
         *   envelope (the working pulse uses a lower value), `pitch` transposes the
         *   note by octaves, and `phase` resets the carry when the streamed phase
         *   changes so a reasoning remainder cannot sound in the answer.
         * @returns {boolean} whether a note was scheduled
         */
        note(sessionId, characters, options = {}) {
          const voice = this.voices.get(sessionId);
          if (voice === undefined || voice.paused || voice.stopping) return false;
          if (this.chain === null || this.bus.audio === null) return false;
          if (!Number.isFinite(characters) || characters <= 0) return false;
          const perBeat = Number.isFinite(options.charactersPerBeat)
            ? Math.min(MAX_DENSITY, Math.max(MIN_DENSITY, Math.round(options.charactersPerBeat)))
            : TOKENS_PER_BEAT;
          const phase = typeof options.phase === "string" ? options.phase : "answer";
          if (this.carryPhase.get(sessionId) !== phase) {
            this.carry.set(sessionId, 0);
            this.carryPhase.set(sessionId, phase);
          }
          const carry = (this.carry.get(sessionId) ?? 0) + characters;
          const beats = Math.floor(carry / perBeat);
          if (beats <= 0) {
            this.carry.set(sessionId, carry);
            return false;
          }
          this.carry.set(sessionId, carry % perBeat);
          const now = this.clock();
          if (now - (this.lastBeat.get(sessionId) ?? -Infinity) < densityIntervalMs(perBeat)) return false;
          this.lastBeat.set(sessionId, now);
          return this.#playNote(voice, options.velocity ?? 1, options.pitch ?? "normal");
        }

        /**
         * Play one pulse note, bypassing the character carry.
         *
         * Used for the tool/idle phase, where there is no text to count. The same
         * per-session voice and throttle apply, so a pulse can never double up with a
         * text beat.
         */
        pulse(sessionId, options = {}) {
          const voice = this.voices.get(sessionId);
          if (voice === undefined || voice.paused || voice.stopping) return false;
          if (this.chain === null || this.bus.audio === null) return false;
          const now = this.clock();
          if (now - (this.lastBeat.get(sessionId) ?? -Infinity) < MIN_BEAT_INTERVAL_MS) return false;
          this.lastBeat.set(sessionId, now);
          return this.#playNote(voice, options.velocity ?? 1, options.pitch ?? "normal");
        }

        /**
         * Play the reference audition: four ascending notes on the preset's own
         * response chain, twice as loud as the background layer.
         *
         * @param {string} preset
         * @param {number} [volume] current-session fraction (0–1), so the audition
         *   follows the volume slider instead of ignoring it.
         */
        preview(preset, volume) {
          const config = presetConfig(preset);
          if (config === undefined) return false;
          let context;
          try {
            context = this.bus.context();
          } catch {
            return false;
          }
          void this.bus.resume();
          try {
            const chain = this.#buildAuditionChain(context, config, volume);
            const notes = [SCALE_FREQS[0], SCALE_FREQS[2], SCALE_FREQS[4], SCALE_FREQS[6]];
            const base = context.currentTime + 0.01;
            notes.forEach((freq, index) => this.#auditionNote(context, chain.filter, config, freq, base + index * 0.05, 1));
            this.#after(3000, () => this.#disposeAuditionChain(chain));
            return true;
          } catch {
            return false;
          }
        }

        /**
         * Audition one phase: a short ascending phrase with that phase's pitch,
         * velocity and pacing, on the current preset's timbre. It works with no
         * running session and while the music preset is `off` (the default preset is
         * used then), so a phase can be heard before it ever plays live.
         *
         * @param {{count?: number, intervalMs?: number, density?: number, velocity?: number, pitch?: "low"|"normal"|"high", volume?: number}} [options]
         *   `density` paces the phrase exactly like the live beat of that phase;
         *   `intervalMs` overrides it for callers that pace by time (the tool pulse);
         *   `volume` is the current-session fraction the audition should follow.
         */
        previewPhrase(options = {}) {
          const config = presetConfig(this.preset) ?? presetConfig(DEFAULT_PRESET);
          let context;
          try {
            context = this.bus.context();
          } catch {
            return false;
          }
          void this.bus.resume();
          const count = Number.isFinite(options.count) ? Math.min(8, Math.max(1, Math.round(options.count))) : 4;
          const clampMs = (value) => Math.min(4000, Math.max(40, Math.round(value)));
          const intervalMs = Number.isFinite(options.intervalMs)
            ? clampMs(options.intervalMs)
            : densityIntervalMs(Number.isFinite(options.density) ? options.density : TOKENS_PER_BEAT);
          const intervals = Array.isArray(options.intervals) ? options.intervals : undefined;
          const velocity = Number.isFinite(options.velocity) ? Math.min(1, Math.max(0, options.velocity)) : 1;
          const shift = options.pitch === "low" ? 0.5 : options.pitch === "high" ? 2 : 1;
          try {
            const chain = this.#buildAuditionChain(context, config, options.volume);
            const scale = [SCALE_FREQS[0], SCALE_FREQS[2], SCALE_FREQS[4], SCALE_FREQS[6], SCALE_FREQS[1], SCALE_FREQS[3], SCALE_FREQS[5]];
            const base = context.currentTime + 0.01;
            let offsetMs = 0;
            for (let index = 0; index < count; index += 1) {
              const freq = (scale[index % scale.length] ?? SCALE_FREQS[0]) * shift;
              this.#auditionNote(context, chain.filter, config, freq, base + offsetMs / 1000, velocity);
              offsetMs += clampMs(intervals?.[index] ?? intervalMs);
            }
            this.#after(offsetMs + 1400, () => this.#disposeAuditionChain(chain));
            return true;
          } catch {
            return false;
          }
        }

        /** Drop every scheduled resource this engine owns (timers included). */
        dispose() {
          for (const timer of this.timers) clearTimeout(timer);
          this.timers.clear();
          this.stopAll();
          this.impulses.clear();
        }

        #ensureChain() {
          if (this.chain !== null) return true;
          if (presetConfig(this.preset) === undefined) return false;
          try {
            this.#buildChain();
            return true;
          } catch {
            return false;
          }
        }

        /**
         * One tone chain: preset filter → comfort stage → master, with the reverb
         * send filtered by the same comfort stage so the wet tail cannot reintroduce
         * the high band the dry path just removed.
         */
        #buildToneChain(context, config, masterVolume) {
          const master = context.createGain();
          master.gain.value = masterVolume;
          master.connect(context.destination);

          const filter = context.createBiquadFilter();
          filter.type = "lowpass";
          filter.frequency.value = config.filterFreq;
          filter.Q.value = PRESET_FILTER_Q;

          const comfort = context.createBiquadFilter();
          comfort.type = "lowpass";
          comfort.frequency.value = COMFORT_LOWPASS_HZ;
          comfort.Q.value = COMFORT_LOWPASS_Q;
          comfort.connect(master);

          const reverb = context.createConvolver();
          reverb.buffer = this.#impulse(config.reverbDecay);
          const wet = context.createGain();
          wet.gain.value = config.reverbWet;
          filter.connect(comfort);
          filter.connect(reverb);
          reverb.connect(wet);
          wet.connect(comfort);
          return { master, filter, comfort, reverb, wet };
        }

        #buildChain() {
          const context = this.bus.context();
          const config = presetConfig(this.preset) ?? presetConfig(DEFAULT_PRESET);
          const tone = this.#buildToneChain(context, config, config.masterVolume);
          this.chain = { ...tone, config };
        }

        #rebuildChain() {
          const previous = this.chain;
          // Build the new chain first so a reattach never leaves a gap of silence,
          // then move every live voice across and drop the old nodes.
          this.chain = null;
          try {
            this.#buildChain();
          } catch {
            this.chain = previous;
            return;
          }
          for (const voice of this.voices.values()) {
            try {
              voice.gain.disconnect();
              voice.gain.connect(this.chain.filter);
            } catch {
              /* a reaped voice */
            }
          }
          if (previous !== null) {
            for (const node of [previous.filter, previous.comfort, previous.reverb, previous.wet, previous.master]) {
              try {
                node.disconnect();
              } catch {
                /* already disconnected */
              }
            }
          }
        }

        #teardownChain() {
          const chain = this.chain;
          this.chain = null;
          if (chain === null) return;
          for (const node of [chain.filter, chain.comfort, chain.reverb, chain.wet, chain.master]) {
            try {
              node.disconnect();
            } catch {
              /* already disconnected */
            }
          }
        }

        /**
         * A detached audition chain: same timbre and comfort stage as the live one,
         * {@link PREVIEW_GAIN} times louder than the background layer, scaled by the
         * current session volume so the slider is audible in 试听 too.
         */
        #buildAuditionChain(context, config, volume) {
          const level = Number.isFinite(volume) ? Math.min(1, Math.max(0, volume)) : 1;
          return this.#buildToneChain(context, config, config.masterVolume * PREVIEW_GAIN * level);
        }

        #disposeAuditionChain(chain) {
          for (const node of [chain.filter, chain.comfort, chain.reverb, chain.wet, chain.master]) {
            try {
              node.disconnect();
            } catch {
              /* already disconnected */
            }
          }
        }

        /** One audition note; the envelope is the reference preview's, scaled by velocity. */
        #auditionNote(context, destination, config, freq, start, velocity) {
          const level = Math.min(1, Math.max(0, velocity));
          const osc = context.createOscillator();
          osc.type = config.oscillatorType;
          osc.frequency.setValueAtTime(freq, start);

          const envelope = context.createGain();
          const gain = envelope.gain;
          gain.setValueAtTime(0, start);
          gain.linearRampToValueAtTime(level, start + config.attack);
          gain.linearRampToValueAtTime(config.sustain * level, start + config.attack + config.decay);
          gain.setValueAtTime(config.sustain * level, start + 0.05);
          gain.linearRampToValueAtTime(0.001, start + config.attack + config.decay + config.release);

          osc.connect(envelope);
          envelope.connect(destination);
          osc.start(start);
          osc.stop(start + config.attack + config.decay + config.release + 0.05);
        }

        /**
         * Schedule one note on the shared chain; `velocity` scales the envelope.
         *
         * The envelope lands on the session's own gain — not on the shared filter.
         * That gain is the per-session volume (the current/other sliders, the
         * start/pause/stop fades), so a note that skipped it ignored every volume
         * setting and every fade: the music kept playing at full level while the
         * session waited, and moving a slider changed nothing.
         */
        #playNote(voice, velocity = 1, pitch = "normal") {
          const chain = this.chain;
          if (chain === null || voice === undefined || voice.stopping) return false;
          let context;
          try {
            context = this.bus.context();
          } catch {
            return false;
          }
          // A suspended context freezes `currentTime`, so every note scheduled while
          // it waits would land on the same timestamp and fire together on resume —
          // the burst of overlapping notes that reads as a buzz/hiss. Drop the note
          // instead (and nudge the context awake) so the music simply resumes.
          if (context.state !== "running") {
            void this.bus.resume();
            return false;
          }
          const config = chain.config;
          const level = Number.isFinite(velocity) ? Math.min(1, Math.max(0, velocity)) : 1;
          const pitchShift = pitch === "low" ? 0.5 : pitch === "high" ? 2 : 1;
          const useLow = this.random() < LOW_OCTAVE_CHANCE;
          const scale = useLow ? OCTAVE_FREQS : SCALE_FREQS;
          const freq = scale[Math.floor(this.random() * scale.length)] ?? SCALE_FREQS[0];
          const detune = 1 + (this.random() - 0.5) * DETUNE_SPREAD;

          try {
            const osc = context.createOscillator();
            osc.type = config.oscillatorType;
            const envelope = context.createGain();
            // Read the audio clock once the nodes exist: a busy main thread (a chat
            // re-render right at a phase switch) could otherwise turn a 5 ms lead into
            // a start time in the past, truncating the attack into a click.
            const start = context.currentTime + SCHEDULE_LEAD_SECONDS;
            osc.frequency.setValueAtTime(freq * detune * pitchShift, start);

            const gain = envelope.gain;
            gain.setValueAtTime(0, start);
            gain.linearRampToValueAtTime(level, start + config.attack);
            gain.linearRampToValueAtTime(config.sustain * level, start + config.attack + config.decay);
            gain.setValueAtTime(config.sustain * level, start + config.attack + config.decay + 0.01);
            gain.linearRampToValueAtTime(0.001, start + config.attack + config.decay + 0.01 + config.release);

            osc.connect(envelope);
            envelope.connect(voice.gain);
            osc.start(start);
            osc.stop(start + config.attack + config.decay + config.release + 0.01);
            return true;
          } catch {
            return false;
          }
        }

        /** White-noise impulse response shaped like the reference's reverb tail. */
        #impulse(duration) {
          const key = String(duration);
          const cached = this.impulses.get(key);
          if (cached !== undefined) return cached;
          const context = this.bus.context();
          const sampleRate = context.sampleRate;
          const length = Math.max(Math.round(sampleRate * duration), 1);
          const buffer = context.createBuffer(2, length, sampleRate);
          for (let channel = 0; channel < 2; channel += 1) {
            const data = buffer.getChannelData(channel);
            for (let index = 0; index < length; index += 1) {
              const t = index / length;
              data[index] = (this.random() * 2 - 1) * Math.pow(1 - t, 1.5) * (1 + Math.sin(t * Math.PI * 3) * 0.3);
            }
          }
          this.impulses.set(key, buffer);
          return buffer;
        }

        #ramp(parameter, target, seconds) {
          try {
            const now = this.bus.audio?.currentTime ?? 0;
            parameter.cancelScheduledValues(now);
            parameter.setValueAtTime(parameter.value, now);
            parameter.linearRampToValueAtTime(target, now + seconds);
          } catch {
            /* a closed context */
          }
        }

        #after(milliseconds, callback) {
          const timer = setTimeout(() => {
            this.timers.delete(timer);
            callback();
          }, milliseconds);
          this.timers.add(timer);
        }
      }

      __test.engine = {
        DEFAULT_PRESET,
        COMFORT_LOWPASS_HZ,
        COMFORT_LOWPASS_Q,
        PRESET_FILTER_Q,
        PREVIEW_GAIN,
        BEAT_INTERVAL_BASE_MS,
        BEAT_INTERVAL_STEP_MS,
        MIN_DENSITY,
        MAX_DENSITY,
        densityIntervalMs,
        AudioBus,
        MusicEngine,
      };
      //#endregion src/client/engine.js

      //#region src/client/observer.js
      /**
       * The chat-transcript observer: turns the rendered assistant text into
       * character deltas, which the engine turns into beats.
       *
       * Why the rendered transcript: a streaming chat node exposes no per-character
       * signal on its slot props, and "the music follows what is being typed" means
       * reading what the host actually painted. The watcher is limited to the
       * `data-chat-flow-kind` wrappers the Conversation layer already publishes.
       *
       * Both halves of an assistant step count: the thinking half
       * (`data-chat-group-part="reasoning"`) and the answer prose both stream token by
       * token, so both sound. Tool rows are a different flow kind and do not.
       *
       * The hard part is telling a stream from a repaint. The host reuses rows,
       * mounts finished answers whole, re-renders markdown as it becomes valid, and
       * attaches footers when a turn ends; each of those looks like "text appeared" to
       * a naive counter. Three cheap invariants separate them:
       *
       *  - a row's text only ever grows by appending (prefix test) — a swapped row is
       *    a different conversation's content on a recycled element;
       *  - a row's first read is always a baseline, never a beat;
       *  - a single flush that reveals a whole block at once is a mount, not typing.
       */

      /** A root's FIRST growth this large is content arriving whole, not typing. */
      const FIRST_GROWTH_MAX = 24;
      /** A frame longer than this would schedule a burst; keep one beat and move on. */
      const MAX_DELTA = 24;
      /** Any later single flush revealing more than this is a re-render, never typing. */
      const MOUNT_JUMP = 160;
      /** Flow wrappers tracked at once, so a long session stays bounded. */
      const MAX_TRACKED = 400;
      /** Rendered characters kept per wrapper: enough to recognise an append. */
      const TEXT_HEAD = 2048;

      /** Subtrees that are chrome or payload, never prose. */
      const EXCLUDED_TAGS = new Set([
        "PRE",
        "CODE",
        "KBD",
        "SAMP",
        "BUTTON",
        "SVG",
        "TIME",
        "INPUT",
        "TEXTAREA",
        "SELECT",
        "SCRIPT",
        "STYLE",
      ]);

      /** Hashed class names keep their semantic suffix, which is what these match. */
      const EXCLUDED_HINTS = ["CodeBlock", "JsonBlock", "actions", "toolbar"];

      function isElement(value) {
        const ElementClass = globalThis.Element;
        return typeof ElementClass === "function" && value instanceof ElementClass;
      }

      function attributeOf(element, name) {
        return typeof element.getAttribute === "function" ? element.getAttribute(name) : null;
      }

      function isExcluded(element) {
        const tagName = element.tagName;
        if (typeof tagName === "string" && EXCLUDED_TAGS.has(tagName)) return true;
        const className = typeof element.className === "string" ? element.className : "";
        for (const hint of EXCLUDED_HINTS) if (className.includes(hint)) return true;
        if (attributeOf(element, "hidden") !== null) return true;
        // The host marks its own hover toolbar with this; it is not part of the answer.
        if (attributeOf(element, "data-actions-reveal") !== null) return true;
        return false;
      }

      /** Nearest ancestor wrapper the Conversation layer marked as one chat flow item. */
      function flowRootOf(node) {
        let current = isElement(node) ? node : node?.parentElement ?? null;
        while (current !== null && current !== undefined) {
          if (current.hasAttribute?.("data-chat-flow-kind") === true) return current;
          current = current.parentElement;
        }
        return null;
      }

      /**
       * Walk one flow wrapper and report the characters it contributes.
       * Excluded subtrees are skipped, and whitespace is dropped: a beat per visible
       * character, not per space.
       */
      function walkFlowCharacters(root, visit) {
        for (const child of root.childNodes ?? []) {
          if (child.nodeType === 1) {
            if (!isExcluded(child)) walkFlowCharacters(child, visit);
            continue;
          }
          if (child.nodeType !== 3) continue;
          for (const character of Array.from(child.data ?? "")) {
            if (/\s/.test(character)) continue;
            visit(character);
          }
        }
      }

      /**
       * Everything one flow wrapper currently shows.
       * @returns {{text: string, count: number, kept: string[]}}
       */
      function readFlow(root) {
        const kept = [];
        let text = "";
        walkFlowCharacters(root, (character) => {
          kept.push(character);
          text += character;
        });
        return { text, count: kept.length, kept };
      }

      /**
       * The default root filter: any rendered assistant step.
       *
       * The thinking half carries `data-chat-group-part="reasoning"` and the answer
       * prose does not; both stream token by token and both should sound. Tool rows
       * are `turn-process`, not `assistant-step`, so they stay out.
       */
      function isAnswerRoot(root) {
        return attributeOf(root, "data-chat-flow-kind") === "assistant-step";
      }

      /**
       * Which phase one assistant-step root belongs to.
       *
       * The thinking half carries `data-chat-group-part="reasoning"`; everything else
       * that streams as an assistant step is answer prose. The phase travels with the
       * characters so each one can have its own density, pitch, and on/off switch.
       */
      function phaseOf(root) {
        return attributeOf(root, "data-chat-group-part") === "reasoning" ? "thinking" : "answer";
      }

      /** Reads the rendered transcript and reports the characters that appeared. */
      class ChatTextObserver {
        /**
         * @param {object} options
         * @param {(characters: string[], phase: "thinking" | "answer") => void} options.onCharacters
         * @param {(root: Element) => boolean} [options.shouldTrackRoot]
         * @param {Document} [options.document]
         * @param {typeof MutationObserver} [options.MutationObserver]
         */
        constructor(options) {
          this.onCharacters = options.onCharacters;
          this.shouldTrackRoot = options.shouldTrackRoot ?? isAnswerRoot;
          this.document = options.document ?? globalThis.document;
          this.MutationObserverClass = options.MutationObserver ?? globalThis.MutationObserver;
          this.observer = null;
          /** @type {Map<Element, {head: string, length: number, count: number, grows: number}>} */
          this.seen = new Map();
          this.pending = 0;
          this.targets = new Set();
        }

        start() {
          if (this.observer !== null || this.document === undefined || this.document === null) return;
          const Observer = this.MutationObserverClass;
          if (typeof Observer !== "function") return;
          const body = this.document.body;
          if (body === null || body === undefined) {
            // A bundle may load before <body> exists; wait instead of losing the watcher.
            this.document.addEventListener?.("DOMContentLoaded", () => this.start(), { once: true });
            return;
          }
          // Whatever the transcript already shows is the baseline: a reply that mounts
          // whole (a restored session, a scrolled-in turn) animates in, it does not type.
          this.seed(body);
          this.observer = new Observer((records) => this.#onMutations(records));
          this.observer.observe(body, { subtree: true, childList: true, characterData: true });
        }

        /** Record the current state of every flow wrapper under `body`. */
        seed(body = this.document?.body) {
          if (body === null || body === undefined || typeof body.querySelectorAll !== "function") return;
          for (const root of body.querySelectorAll("[data-chat-flow-kind]")) {
            this.seen.set(root, this.#fingerprint(root));
          }
        }

        stop() {
          this.observer?.disconnect();
          this.observer = null;
          this.seen.clear();
          this.targets.clear();
          this.pending = 0;
        }

        /** Forget what has been counted; the next read counts a whole turn as a baseline. */
        reset() {
          this.seen.clear();
          this.targets.clear();
          this.pending = 0;
        }

        #fingerprint(root) {
          const { text, count } = readFlow(root);
          return { head: text.slice(0, TEXT_HEAD), length: text.length, count, grows: 0 };
        }

        #onMutations(records) {
          for (const record of records) {
            if (record.type === "characterData") {
              this.#countFrom(record.target);
              continue;
            }
            for (const node of record.removedNodes ?? []) {
              if (isElement(node) && this.seen.has(node)) this.seen.delete(node);
            }
            for (const node of record.addedNodes ?? []) this.#countFrom(node);
          }
          this.#flush();
        }

        #countFrom(node) {
          const root = flowRootOf(node ?? null);
          if (root === null) return;
          this.targets.add(root);
          this.pending += 1;
        }

        #flush() {
          if (this.pending === 0) return;
          this.pending = 0;
          if (this.targets.size === 0) return;
          /** @type {{thinking: string[], answer: string[]}} */
          const characters = { thinking: [], answer: [] };
          for (const root of this.targets) {
            const { text, count, kept } = readFlow(root);
            const head = text.slice(0, TEXT_HEAD);
            const previous = this.seen.get(root);
            // A wrapper seen for the first time already held whatever it holds:
            // mounted content, not typed content.
            if (previous === undefined) {
              this.seen.set(root, { head, length: text.length, count, grows: 0 });
              continue;
            }
            // Its text shrank, or no longer starts with what it showed before: the host
            // reused the element for other content. That is not speech; it is a baseline.
            if (text.length < previous.length || !text.startsWith(previous.head)) {
              this.seen.set(root, { head, length: text.length, count, grows: 0 });
              continue;
            }
            const delta = count - previous.count;
            const grows = delta > 0 ? previous.grows + 1 : previous.grows;
            this.seen.set(root, { head, length: text.length, count, grows });
            if (delta <= 0) continue;
            if (!this.shouldTrackRoot(root)) continue;
            // A block that landed in one flush, on a root that never typed before, was
            // mounted; so was anything this large even on a root that has been typing.
            if (delta > (previous.grows === 0 ? FIRST_GROWTH_MAX : MOUNT_JUMP)) continue;
            characters[phaseOf(root)].push(...kept.slice(Math.max(0, kept.length - Math.min(delta, MAX_DELTA))));
          }
          this.targets.clear();
          if (this.seen.size > MAX_TRACKED) this.#prune();
          for (const [phase, chars] of Object.entries(characters)) {
            if (chars.length > 0) this.onCharacters(chars, phase);
          }
        }

        /** Drop wrappers the transcript no longer holds, so a long session stays bounded. */
        #prune() {
          for (const root of [...this.seen.keys()]) {
            if (this.seen.size <= MAX_TRACKED) break;
            if (root.isConnected === false) this.seen.delete(root);
          }
        }
      }

      __test.observer = {
        FIRST_GROWTH_MAX,
        MAX_DELTA,
        MOUNT_JUMP,
        MAX_TRACKED,
        TEXT_HEAD,
        isAnswerRoot,
        phaseOf,
        flowRootOf,
        readFlow,
        ChatTextObserver,
      };
      //#endregion src/client/observer.js

      //#region src/client/sessions.js
      /**
       * Session state → sound edges, and the per-session music lifecycle.
       *
       * One subscription to `uiSession.sessionStatus` drives everything: which
       * sessions hold a music voice, which voice fades out because its session now
       * waits for the user, and which chimes ring. The pure edge derivation lives in
       * `deriveSessionEdges` so the transitions can be tested without a browser.
       *
       * The reference app has a single session; the multi-session rules here are this
       * plugin's extension:
       *  - every running session holds its own voice, at the current-session volume or
       *    the other-session volume;
       *  - a session that starts waiting for the user loses only its own music, while
       *    the other sessions keep playing;
       *  - the completion chime belongs to the current session only, and a subagent
       *    never rings it.
       */

      /** The completion chime waits this long, so a two-step turn never rings twice. */
      const SUCCESS_CHIME_DEBOUNCE_MS = 320;

      /** A non-current session's ambience: one beat every 700–1100 ms. */
      const OTHER_SESSION_PULSE_MIN_MS = 700;
      const OTHER_SESSION_PULSE_SPREAD_MS = 400;
      /**
       * How often the pulse scheduler wakes up, in milliseconds. It must stay well
       * below the fastest tool rate (100 ms) or the scheduler, not the setting, would
       * decide how fast the pulse runs.
       */
      const PULSE_TICK_MS = 50;

      /**
       * The current session's working pulse.
       *
       * Reasoning streams token by token and drives notes on its own; tool execution
       * and long pauses do not produce text at all. Once the current answer has been
       * quiet for {@link WORKING_PULSE_IDLE_MS}, a note around the pace selected by
       * the `toolSound` setting — jittered like typing, not fixed like a metronome —
       * keeps "still working" audible: the same idea as the non-current ambience, at
       * the current-session volume and, like a text beat, at full velocity.
       */
      const WORKING_PULSE_IDLE_MS = 1200;

      /**
       * The working pulse is not a metronome: the gap between two pulses is drawn
       * around the pace chosen in `toolSound`, so the phase reads like typing. Most
       * gaps stay within ±35% of the setting (triangular, peaking at the setting);
       * about one gap in seven stretches into a short pause, like the carriage return
       * between two lines.
       */
      const TOOL_PULSE_JITTER = 0.35;
      const TOOL_PULSE_PAUSE_CHANCE = 0.15;
      const TOOL_PULSE_PAUSE_MIN = 1.6;
      const TOOL_PULSE_PAUSE_MAX = 2.4;
      /** Never schedule two pulses closer together than the fastest text beat. */
      const TOOL_PULSE_MIN_MS = 100;

      /**
       * One gap between working pulses.
       *
       * @param {number} base configured pace in milliseconds
       * @param {() => number} random uniform source in [0, 1)
       */
      function toolPulseGap(base, random) {
        const roll = random();
        let factor;
        if (roll > 1 - TOOL_PULSE_PAUSE_CHANCE) {
          factor = TOOL_PULSE_PAUSE_MIN + random() * (TOOL_PULSE_PAUSE_MAX - TOOL_PULSE_PAUSE_MIN);
        } else {
          // Two uniform draws sum to a triangular distribution centred on the setting.
          factor = 1 - TOOL_PULSE_JITTER + (random() + random()) * TOOL_PULSE_JITTER;
        }
        return Math.max(TOOL_PULSE_MIN_MS, Math.round(base * factor));
      }

      const APPROVAL_KINDS = new Set(["approval", "approval_request", "approval-request"]);
      const ASK_KINDS = new Set(["ask", "ask_request", "ask-request", "question", "user-question", "user_question"]);

      /** First non-empty string among the candidates. */
      function firstString(...values) {
        for (const value of values) {
          if (typeof value === "string" && value !== "") return value;
          if (typeof value === "number" && Number.isFinite(value)) return String(value);
        }
        return undefined;
      }

      /**
       * A stable identity for one pending interaction.
       *
       * DSH's clients expose the pending interaction entry; its exact shape is owned
       * by the session controller, so the fields are read defensively. `signature`
       * always exists — a stable projection of the interaction's own primitive
       * fields — which keeps reconnect dedupe working even when no explicit prompt id
       * is present.
       */
      function pendingIdentity(interaction) {
        if (interaction === undefined || interaction === null) {
          return { kind: undefined, turnId: undefined, promptId: undefined, signature: undefined };
        }
        const source = typeof interaction === "object" ? interaction : { kind: String(interaction) };
        const prompt = source.prompt !== null && typeof source.prompt === "object" ? source.prompt : source;
        const rawKind = firstString(source.kind, source.type, prompt.kind);
        const kind = APPROVAL_KINDS.has(rawKind) ? "approval" : ASK_KINDS.has(rawKind) ? "ask" : rawKind ?? "attention";
        const turnId = firstString(source.turnId, source.turn_id, prompt.turnId, source.turn?.id);
        const explicitId = firstString(prompt.id, source.promptId, source.id, source.callId, prompt.callId);
        return { kind, turnId, promptId: explicitId, signature: stableSignature(source, [kind, turnId, explicitId]) };
      }

      /** JSON of an object's own primitive fields, sorted, so the same prompt hashes alike. */
      function stableSignature(source, knownParts) {
        const parts = knownParts.filter((part) => part !== undefined);
        for (const key of Object.keys(source).sort()) {
          if (key === "prompt" || key === "turn") continue;
          const value = source[key];
          if (typeof value === "string" || typeof value === "number" || typeof value === "boolean") {
            parts.push(`${key}=${String(value)}`);
          }
        }
        return parts.length > 0 ? parts.join("|") : "pending";
      }

      /** Normalize one `sessionStatus` entry. */
      function normalizeEntry(entry) {
        const pending = entry?.pendingInteraction;
        return {
          running: entry?.running === true,
          pending: pending !== undefined && pending !== null,
          pendingKey: pendingIdentity(pending),
        };
      }

      /** Normalize the whole `sessionStatus` map. */
      function normalizeSessions(snapshot) {
        const next = new Map();
        if (snapshot === null || snapshot === undefined || typeof snapshot.forEach !== "function") return next;
        snapshot.forEach((entry, id) => {
          next.set(String(id), normalizeEntry(entry));
        });
        return next;
      }

      /**
       * Report the edges between two normalized status maps.
       *
       * A session missing from `next` (a closed or unretained session) counts as
       * neither running nor waiting, so its voice and its pending music are cleaned
       * up rather than leaked.
       */
      function deriveSessionEdges(previous, next) {
        const started = [];
        const stopped = [];
        const pendingStarted = [];
        const pendingEnded = [];
        for (const [id, state] of next) {
          const before = previous.get(id);
          if (state.running && before?.running !== true) started.push(id);
          if (!state.running && before?.running === true) stopped.push(id);
          if (state.pending && before?.pending !== true) pendingStarted.push(id);
          if (!state.pending && before?.pending === true) pendingEnded.push(id);
        }
        for (const [id, state] of previous) {
          if (next.has(id)) continue;
          if (state.running) stopped.push(id);
          if (state.pending) pendingEnded.push(id);
        }
        return { started, stopped, pendingStarted, pendingEnded };
      }

      /**
       * Turns session-status edges into voices, fades and chimes.
       *
       * The class owns no subscription itself: `apply()` receives snapshots, which
       * keeps it testable and lets the client own the Cordis effect.
       */
      class SessionVoices {
        /**
         * @param {object} options
         * @param {{startVoice: Function, stopVoice: Function, pauseVoice: Function, resumeVoice: Function, setVolume: Function, note: Function}} options.engine
         * @param {{play: (kind: "success"|"attention", settings: object) => Promise<boolean>}} options.chimes
         * @param {() => ReturnType<typeof normalizeSettings>} options.getSettings
         * @param {() => string | undefined} options.getCurrentId
         * @param {(sessionId: string) => boolean} [options.isSubagent]
         * @param {() => number} [options.clock]
         * @param {() => number} [options.random]
         * @param {number} [options.successDebounceMs] overridable for tests
         */
        constructor(options) {
          this.engine = options.engine;
          this.chimes = options.chimes;
          this.getSettings = options.getSettings;
          this.getCurrentId = options.getCurrentId;
          this.isSubagent = options.isSubagent ?? (() => false);
          this.clock = options.clock ?? (() => performance.now());
          this.random = options.random ?? Math.random;
          this.successDebounceMs = options.successDebounceMs ?? SUCCESS_CHIME_DEBOUNCE_MS;

          /** @type {Map<string, ReturnType<typeof normalizeEntry>>} */
          this.states = new Map();
          this.baselined = false;
          /** Attention prompts already announced; bounded by the settings helper. */
          this.seenAttention = new Set();
          /** @type {Map<string, number>} last ambience beat per non-current session */
          this.lastPulse = new Map();
          /** Wall-clock time of the last text beat in the current conversation. */
          this.lastCurrentActivity = 0;
          /** @type {Map<string, number>} earliest time of the next working pulse per session */
          this.nextWorkingPulse = new Map();
          /** @type {Map<string, ReturnType<typeof setTimeout>>} completion debounce timers */
          this.successTimers = new Map();
          this.pulseTimer = null;
          this.disposed = false;
        }

        /** Feed one `sessionStatus` snapshot. */
        apply(snapshot) {
          const next = normalizeSessions(snapshot);
          if (!this.baselined) {
            // Opening the page while sessions already run (or already wait) is not a
            // transition: start their voices, but do not ring a chime for old news.
            this.baselined = true;
            this.states = next;
            this.lastCurrentActivity = this.clock();
            for (const [id, state] of next) this.#syncVoice(id, state);
            this.#pulse();
            return { started: [], stopped: [], pendingStarted: [], pendingEnded: [] };
          }

          const edges = deriveSessionEdges(this.states, next);
          this.states = next;

          for (const id of edges.started) {
            this.#syncVoice(id, next.get(id));
            // A fresh turn on screen: give it the full idle window before a pulse.
            if (id === this.getCurrentId()) this.lastCurrentActivity = this.clock();
          }

          for (const id of edges.stopped) {
            this.engine.stopVoice(id);
            this.lastPulse.delete(id);
            this.nextWorkingPulse.delete(id);
            this.#scheduleSuccessChime(id);
          }

          for (const id of edges.pendingStarted) {
            this.engine.pauseVoice(id);
            this.lastPulse.delete(id);
            this.nextWorkingPulse.delete(id);
            this.#ringAttentionChime(id);
          }

          for (const id of edges.pendingEnded) {
            const state = next.get(id);
            if (state?.running) {
              this.engine.resumeVoice(id);
              if (id === this.getCurrentId()) this.lastCurrentActivity = this.clock();
            }
          }

          this.#pulse();
          return edges;
        }

        /**
         * Re-point every running voice at its session volume.
         *
         * Called after a settings change (the two volume sliders) and when the
         * current tab switches. It deliberately does not touch the idle window: a
         * slider drag is not conversation activity, and resetting the window on every
         * `input` event would postpone the working pulse for as long as the user
         * keeps dragging.
         */
        reapplyVolumes() {
          for (const [id, state] of this.states) {
            if (state.running) this.engine.setVolume(id, this.#volumeFor(id));
          }
        }

        /** Re-point the current-session volume after the user switches tabs. */
        setCurrent() {
          this.reapplyVolumes();
          // Switching conversations is not "the current answer went quiet": start its
          // idle window from now.
          this.lastCurrentActivity = this.clock();
          this.#pulse();
        }

        /**
         * Reconcile every voice with its session after a preset change: turning the
         * music back on must recreate the voices the `off` preset tore down.
         */
        resync() {
          for (const [id, state] of this.states) this.#syncVoice(id, state);
        }

        /**
         * Characters that appeared in the current conversation; drives its beats.
         *
         * The observer labels each delta with its phase. Thinking and answer prose
         * each have their own density, pitch, and on/off switch; a muted phase still
         * counts as activity, so the tool/idle pulse does not fill a stream the user
         * deliberately silenced.
         */
        onCurrentCharacters(characters, phase = "answer") {
          if (this.disposed || characters.length === 0) return;
          const id = this.getCurrentId();
          if (id === undefined) return;
          const state = this.states.get(id);
          if (state === undefined || !state.running || state.pending) return;
          this.lastCurrentActivity = this.clock();
          const settingsValue = this.getSettings();
          const thinking = phase === "thinking";
          const audible = thinking ? settingsValue.thinkingSound : settingsValue.answerSound;
          if (!audible) return;
          this.engine.note(id, characters.length, {
            charactersPerBeat: thinking ? settingsValue.thinkingDensity : settingsValue.answerDensity,
            pitch: thinking ? settingsValue.thinkingPitch : settingsValue.answerPitch,
            phase,
          });
        }

        /** Start the ambience scheduler; `setInterval` is cleared by `dispose`. */
        startPulseScheduler() {
          if (this.pulseTimer !== null) return;
          this.pulseTimer = setInterval(() => this.#pulse(), PULSE_TICK_MS);
        }

        /** Run one ambience pass now (the scheduler calls this; tests call it directly). */
        tick() {
          this.#pulse();
        }

        /** Every scheduled resource this controller owns. */
        dispose() {
          this.disposed = true;
          if (this.pulseTimer !== null) clearInterval(this.pulseTimer);
          this.pulseTimer = null;
          for (const timer of this.successTimers.values()) clearTimeout(timer);
          this.successTimers.clear();
          this.lastPulse.clear();
          this.nextWorkingPulse.clear();
          this.seenAttention.clear();
          this.states.clear();
        }

        #volumeFor(sessionId) {
          const settingsValue = this.getSettings();
          const percentage = sessionId === this.getCurrentId() ? settingsValue.musicVolumeCurrent : settingsValue.musicVolumeOther;
          return Math.max(0, Math.min(1, percentage / 100));
        }

        /** Bring one voice in line with its session's state, or leave it alone. */
        #syncVoice(sessionId, state) {
          if (state === undefined) return;
          if (!state.running) {
            this.engine.stopVoice(sessionId);
            return;
          }
          this.engine.startVoice(sessionId, this.#volumeFor(sessionId));
          // A session may already be waiting when its voice is created (a page opened
          // onto a pending approval): the voice exists, but silently.
          if (state.pending) this.engine.pauseVoice(sessionId);
        }

        /** Completion chime: current session only, debounced, never for a subagent. */
        #scheduleSuccessChime(sessionId) {
          if (sessionId !== this.getCurrentId()) return;
          if (this.isSubagent(sessionId)) return;
          const existing = this.successTimers.get(sessionId);
          if (existing !== undefined) clearTimeout(existing);
          const timer = setTimeout(() => {
            this.successTimers.delete(sessionId);
            const state = this.states.get(sessionId);
            if (state?.running) return;
            void this.chimes.play("success", this.getSettings());
          }, this.successDebounceMs);
          this.successTimers.set(sessionId, timer);
        }

        /** Attention chime: any session, once per prompt identity. */
        #ringAttentionChime(sessionId) {
          const state = this.states.get(sessionId);
          if (state === undefined) return;
          const identity = state.pendingKey;
          if (identity === undefined || identity.signature === undefined) return;
          const event = {
            kind: identity.kind === "approval" || identity.kind === "ask" ? identity.kind : "attention",
            turnId: identity.turnId,
            // A prompt id alone can be reissued by a rebuilt controller; the fallback
            // signature is namespaced by session so two sessions cannot collide.
            promptId: identity.promptId ?? `${sessionId}:${identity.signature}`,
          };
          if (!shouldPlayAttentionChimeForEvent(event, this.seenAttention)) return;
          void this.chimes.play("attention", this.getSettings());
        }

        /**
         * Ambience for sessions the token stream cannot reach.
         *
         * The current conversation is token-driven while text arrives, then falls back
         * to a soft working pulse after {@link WORKING_PULSE_IDLE_MS} of quiet — that
         * is what keeps reasoning pauses, tool execution and long waits audible.
         * Background sessions have no DOM of their own, so they always use a slower
         * pulse on the other-session volume until the user opens them.
         */
        #pulse() {
          if (this.disposed) return;
          const now = this.clock();
          const current = this.getCurrentId();
          for (const [id, state] of this.states) {
            if (!state.running || state.pending) {
              this.lastPulse.delete(id);
              this.nextWorkingPulse.delete(id);
              continue;
            }
            if (id === current) {
              // `toolSound` is the phase's own switch and rate: `off` removes the
              // interval, which silences the pulse entirely; `toolPitch` transposes
              // it like the text phases.
              const settingsValue = this.getSettings();
              const interval = TOOL_PULSE_INTERVALS[settingsValue.toolSound];
              if (interval === undefined) continue;
              if (now - this.lastCurrentActivity < WORKING_PULSE_IDLE_MS) continue;
              const due = this.nextWorkingPulse.get(id);
              if (due !== undefined && now < due) continue;
              // Draw the next gap now, so a pulse cannot drift with the tick cadence
              // and every gap is sized from the current `toolSound` setting. `toolRandom`
              // turns the typewriter jitter off, leaving the plain metronome pace.
              const gap = settingsValue.toolRandom === false ? interval : toolPulseGap(interval, this.random);
              this.nextWorkingPulse.set(id, now + gap);
              this.engine.pulse(id, { pitch: settingsValue.toolPitch });
              continue;
            }
            const last = this.lastPulse.get(id);
            const gap = OTHER_SESSION_PULSE_MIN_MS + this.random() * OTHER_SESSION_PULSE_SPREAD_MS;
            if (last !== undefined && now - last < gap) continue;
            if (last === undefined) {
              this.lastPulse.set(id, now);
              continue;
            }
            this.lastPulse.set(id, now);
            this.engine.note(id, TOKENS_PER_BEAT);
          }
        }
      }

      __test.sessions = {
        SUCCESS_CHIME_DEBOUNCE_MS,
        OTHER_SESSION_PULSE_MIN_MS,
        OTHER_SESSION_PULSE_SPREAD_MS,
        PULSE_TICK_MS,
        WORKING_PULSE_IDLE_MS,
        toolPulseGap,
        pendingIdentity,
        stableSignature,
        normalizeEntry,
        normalizeSessions,
        deriveSessionEdges,
        SessionVoices,
      };
      //#endregion src/client/sessions.js

      //#region src/client/section.js
      /**
       * The "声音与提醒" Settings section: one grouped music/notification card plus the
       * phase card, and the small presentational controls both use. It renders with
       * the host's theme tokens and reads/writes the store from `settings.js`.
       */

      /**
       * How many notes a tool audition plays at one pulse rate: slow rates get two,
       * so a 2 s setting does not turn one click into a six-second phrase.
       */
      function toolPreviewNotes(intervalMs) {
        return intervalMs >= 1200 ? 2 : 3;
      }

      /** The tool audition's disable window, derived from the selected pulse rate. */
      function toolAuditionLockMs(toolSound, random = true) {
        const interval = TOOL_PULSE_INTERVALS[toolSound] ?? TOOL_PULSE_INTERVALS["900"];
        // The live pulse jitters each gap up to 2.4×; a fixed pace needs only the base.
        const factor = random ? 2.4 : 1;
        return Math.max(PHASE_PREVIEW_LOCK_MS, Math.round((toolPreviewNotes(interval) - 1) * interval * factor) + 1200);
      }

      /** React's external-store hook, with a legacy fallback for older React builds. */
      function useLegacyStoreSnapshot(store) {
        const [snapshot, setSnapshot] = useState(() => store.getSnapshot());
        useEffect(() => {
          setSnapshot(store.getSnapshot());
          return store.subscribe((next) => setSnapshot(next));
        }, [store]);
        return snapshot;
      }

      const useStoreSnapshot = typeof React.useSyncExternalStore === "function"
        ? function useStoreSnapshot(store) {
            return React.useSyncExternalStore(
              useCallback((listener) => store.subscribe(listener), [store]),
              useCallback(() => store.getSnapshot(), [store]),
            );
          }
        : useLegacyStoreSnapshot;

      /** One select plus its 试听 button; the button disappears for `off`. */
      function SelectControl(options) {
        const { label, value, choices, preview, previewLabel, onChange, previewLocked } = options;
        return h(
          "span",
          { className: "dcs-control" },
          h(
            "select",
            {
              className: "dcs-select",
              value,
              "aria-label": label,
              onChange: (event) => onChange(event.target.value),
            },
            choices.map((choice) => h("option", { key: choice.value, value: choice.value }, choice.label)),
          ),
          value === "off"
            ? null
            : h(
                "button",
                {
                  type: "button",
                  className: "dcs-preview",
                  title: previewLabel,
                  "aria-label": `${label} ${previewLabel}`,
                  disabled: previewLocked === true,
                  onClick: preview,
                },
                playIcon(),
              ),
        );
      }

      /** One range plus its `{value}%` readout and an optional audition. */
      function VolumeControl(options) {
        const { label, value, onChange, preview, previewLabel, previewLocked } = options;
        return h(
          "span",
          { className: "dcs-control" },
          h("input", {
            className: "dcs-slider",
            type: "range",
            min: VOLUME_MIN,
            max: VOLUME_MAX,
            step: VOLUME_STEP,
            value,
            "aria-label": label,
            onChange: (event) => onChange(Number(event.target.value)),
          }),
          h("output", { className: "dcs-value" }, `${value}%`),
          typeof preview === "function"
            ? h(
                "button",
                {
                  type: "button",
                  className: "dcs-preview",
                  title: previewLabel,
                  "aria-label": `${label} ${previewLabel}`,
                  disabled: previewLocked === true,
                  onClick: preview,
                },
                playIcon(),
              )
            : null,
        );
      }

      /** One labelled row: label on the left, control on the right. */
      function row(label, control, hint) {
        return h(
          "div",
          { className: "dcs-row" },
          h("span", { className: "dcs-label", title: hint }, label),
          control,
        );
      }

      /** A bare select without the audition button (phase settings). */
      function SelectBox(options) {
        const { label, value, choices, onChange, disabled } = options;
        return h(
          "select",
          {
            className: "dcs-select dcs-select--compact",
            value,
            "aria-label": label,
            disabled: disabled === true,
            onChange: (event) => onChange(event.target.value),
          },
          choices.map((choice) => h("option", { key: choice.value, value: choice.value }, choice.label)),
        );
      }

      /** The host-style on/off switch used by the phase rows. */
      function SwitchControl(options) {
        const { label, checked, onChange } = options;
        return h("button", {
          type: "button",
          role: "switch",
          className: "dcs-switch",
          "aria-checked": checked === true,
          "aria-label": label,
          onClick: () => onChange(checked !== true),
        });
      }

      /** A compact labeled toggle, used for the tool phase's random pacing. */
      function ChipToggle(options) {
        const { label, checked, onChange, disabled, title } = options;
        return h(
          "button",
          {
            type: "button",
            className: "dcs-chip",
            "aria-pressed": checked === true,
            "aria-label": label,
            title: title ?? label,
            disabled: disabled === true,
            onClick: () => onChange(checked !== true),
          },
          label,
        );
      }

      /** One phase row: label, on/off switch, then the phase's own controls. */
      function phaseRow(label, enabled, onToggle, controls) {
        return h(
          "div",
          { className: "dcs-phase-row" },
          h("span", { className: "dcs-label" }, label),
          h("span", { className: "dcs-phase-controls" }, h(SwitchControl, { label, checked: enabled, onChange: onToggle }), ...controls),
        );
      }

      /**
       * Build the Settings section component.
       *
       * The component is created inside `apply` so it can close over the store, the
       * bound translator and the audio actions; it renders as a normal slot entry and
       * subscribes to the store with `useSyncExternalStore`.
       */
      function createSoundSection(deps) {
        const { store, t, subscribeLocale, previewMusic, previewChime, previewNotificationVolume, previewPhase, audioAvailable } = deps;

        return function SoundSection() {
          const snapshot = useStoreSnapshot(store);
          const [, bumpLocale] = useReducer((version) => version + 1, 0);
          useEffect(() => subscribeLocale(() => bumpLocale()), [subscribeLocale]);
          // Rebuilt on every render so a locale switch relabels the dropdowns.
          const musicChoices = PRESET_IDS.map((value) => ({ value, label: t(`music.${value}`) }));
          const soundChoices = SOUND_PREF_IDS.map((value) => ({ value, label: t(`sound.${value}`) }));
          const [busy, setBusy] = useState({});
          const timers = useRef(new Set());
          useEffect(
            () => () => {
              for (const timer of timers.current) clearTimeout(timer);
              timers.current.clear();
            },
            [],
          );

          const lock = (key, action, duration = PREVIEW_LOCK_MS) => {
            if (busy[key] === true) return;
            setBusy((previous) => ({ ...previous, [key]: true }));
            const timer = setTimeout(() => {
              timers.current.delete(timer);
              setBusy((previous) => ({ ...previous, [key]: false }));
            }, duration);
            timers.current.add(timer);
            action();
          };

          const current = snapshot.settings;
          const expanded = snapshot.expanded;
          const phasesAudible = current.thinkingSound || current.answerSound || current.toolSound !== "off";
          const status = summarizeSoundStatus(
            current.musicPreset,
            current.successSound,
            current.attentionSound,
            current.notifyVolume,
            phasesAudible,
          );
          const densityChoices = DENSITY_VALUES.map((value) => ({ value: String(value), label: `${value} ${t("charsPerBeat")}` }));
          const pitchChoices = [
            { value: "low", label: t("pitchLow") },
            { value: "normal", label: t("pitchNormal") },
            { value: "high", label: t("pitchHigh") },
          ];
          const toolSpeedChoices = Object.entries(TOOL_PULSE_INTERVALS).map(([value, milliseconds]) => ({
            value,
            label: `${milliseconds / 1000} ${t("secondsUnit")}`,
          }));
          const phasePreview = (phase, enabled, label, lockMs = PHASE_PREVIEW_LOCK_MS) =>
            h(
              "button",
              {
                type: "button",
                className: "dcs-preview",
                title: t("preview"),
                "aria-label": `${label} ${t("preview")}`,
                disabled: !enabled || busy[`phase:${phase}`] === true,
                onClick: () => lock(`phase:${phase}`, () => previewPhase(phase), lockMs),
              },
              playIcon(),
            );

          // The tool row folds its on/off switch into the rate value (`off`), unlike
          // the two text rows, which have a separate switch key. Remember the last
          // live rate so toggling the switch back on does not silently reset the pace
          // the user chose.
          const lastToolRate = useRef(current.toolSound === "off" ? "900" : current.toolSound);
          const toolRate = current.toolSound === "off" ? lastToolRate.current : current.toolSound;
          // The per-phase card: thinking and answer are token-driven and each has its
          // own density/pitch; tool execution has no text, so its rate is the pulse
          // interval (ten steps plus off) and it has the same pitch choice.
          const phaseCard = h(
            "div",
            { className: "dcs-card" },
            h(
              "div",
              { className: "dcs-head" },
              h("span", { className: "dcs-icon", "aria-hidden": true }, speakerIcon()),
              h("span", { className: "dcs-titles" }, h("span", { className: "dcs-title" }, t("phaseTitle")), h("span", { className: "dcs-hint" }, t("phaseHint"))),
            ),
            h(
              "div",
              { className: "dcs-list" },
              phaseRow(t("phaseThinking"), current.thinkingSound, (on) => store.set({ thinkingSound: on }), [
                h(SelectBox, {
                  label: `${t("phaseThinking")} ${t("density")}`,
                  value: String(current.thinkingDensity),
                  choices: densityChoices,
                  disabled: !current.thinkingSound,
                  onChange: (value) => store.set({ thinkingDensity: Number(value) }),
                }),
                h(SelectBox, {
                  label: `${t("phaseThinking")} ${t("pitch")}`,
                  value: current.thinkingPitch,
                  choices: pitchChoices,
                  disabled: !current.thinkingSound,
                  onChange: (value) => store.set({ thinkingPitch: value }),
                }),
                phasePreview("thinking", current.thinkingSound, t("phaseThinking")),
              ]),
              phaseRow(t("phaseAnswer"), current.answerSound, (on) => store.set({ answerSound: on }), [
                h(SelectBox, {
                  label: `${t("phaseAnswer")} ${t("density")}`,
                  value: String(current.answerDensity),
                  choices: densityChoices,
                  disabled: !current.answerSound,
                  onChange: (value) => store.set({ answerDensity: Number(value) }),
                }),
                h(SelectBox, {
                  label: `${t("phaseAnswer")} ${t("pitch")}`,
                  value: current.answerPitch,
                  choices: pitchChoices,
                  disabled: !current.answerSound,
                  onChange: (value) => store.set({ answerPitch: value }),
                }),
                phasePreview("answer", current.answerSound, t("phaseAnswer")),
              ]),
              phaseRow(t("phaseTool"), current.toolSound !== "off", (on) => store.set({ toolSound: on ? lastToolRate.current : "off" }), [
                h(ChipToggle, {
                  label: t("toolRandom"),
                  title: t("toolRandomHint"),
                  checked: current.toolRandom,
                  disabled: current.toolSound === "off",
                  onChange: (on) => store.set({ toolRandom: on }),
                }),
                h(SelectBox, {
                  label: `${t("phaseTool")} ${t("toolPulse")}`,
                  value: toolRate,
                  choices: toolSpeedChoices,
                  disabled: current.toolSound === "off",
                  onChange: (value) => {
                    lastToolRate.current = value;
                    store.set({ toolSound: value });
                  },
                }),
                h(SelectBox, {
                  label: `${t("phaseTool")} ${t("pitch")}`,
                  value: current.toolPitch,
                  choices: pitchChoices,
                  disabled: current.toolSound === "off",
                  onChange: (value) => store.set({ toolPitch: value }),
                }),
                phasePreview("tool", current.toolSound !== "off", t("phaseTool"), toolAuditionLockMs(current.toolSound, current.toolRandom)),
              ]),
              // Phase sounds are the music layer's three modes, not the notification
              // chimes. With no preset there is no voice to play them through, so say
              // that instead of leaving the user wondering why a preview sounds but a
              // live turn does not.
              current.musicPreset === "off" ? h("div", { className: "dcs-note" }, t("phaseNeedsMusic")) : null,
            ),
          );

          const head = h(
            "div",
            { className: "dcs-head" },
            h("span", { className: "dcs-icon", "aria-hidden": true }, speakerIcon()),
            h("span", { className: "dcs-titles" }, h("span", { className: "dcs-title" }, t("title")), h("span", { className: "dcs-hint" }, t("hint"))),
            h("span", { className: `dcs-badge dcs-badge--${status}` }, t(`status.${status}`)),
            h(
              "button",
              {
                type: "button",
                className: "dcs-toggle",
                "aria-expanded": expanded,
                "aria-controls": PANEL_ID,
                title: t(expanded ? "collapse" : "expand"),
                "aria-label": t(expanded ? "collapse" : "expand"),
                onClick: () => store.setExpanded(!expanded),
              },
              chevronIcon(expanded),
            ),
          );

          // Two explicit categories, in the order they are used: the music layer with
          // its own two session volumes, then the notification layer with its volume
          // and its two chimes. The phase card below is the third category. Keeping
          // the volume next to the layer it controls is what stops "current session
          // volume" from looking like a property of the notification chimes.
          const group = (titleKey, children) =>
            h(
              "div",
              { className: "dcs-group" },
              h("div", { className: "dcs-group-title" }, t(titleKey)),
              ...children,
            );

          const list = h(
            "div",
            { className: "dcs-list", id: PANEL_ID },
              group("groupMusic", [
                row(
                  t("music"),
                  h(SelectControl, {
                    label: t("music"),
                    value: current.musicPreset,
                    choices: musicChoices,
                    previewLabel: t("preview"),
                    previewLocked: busy.music === true,
                    preview: () => lock("music", () => previewMusic(current.musicPreset)),
                    onChange: (next) => {
                      store.set({ musicPreset: next });
                      if (next !== "off") lock("music", () => previewMusic(next));
                    },
                  }),
                ),
                row(
                  t("currentVolume"),
                  h(VolumeControl, {
                    label: t("currentVolume"),
                    value: current.musicVolumeCurrent,
                    onChange: (value) => store.set({ musicVolumeCurrent: value }),
                  }),
                ),
                row(
                  t("otherVolume"),
                  h(VolumeControl, {
                    label: t("otherVolume"),
                    value: current.musicVolumeOther,
                    onChange: (value) => store.set({ musicVolumeOther: value }),
                  }),
                  t("otherVolumeHint"),
                ),
              ]),
              group("groupNotifications", [
                row(
                  t("notifyVolume"),
                  h(VolumeControl, {
                    label: t("notifyVolume"),
                    value: current.notifyVolume,
                    // The notification volume is the one slider whose effect cannot be
                    // heard live: it only shows up at the next chime. Give it its own
                    // audition so a drag is confirmed immediately.
                    previewLabel: t("preview"),
                    previewLocked: busy.notifyVolume === true,
                    preview: () => lock("notifyVolume", () => previewNotificationVolume()),
                    onChange: (value) => store.set({ notifyVolume: value }),
                  }),
                ),
                row(
                  t("success"),
                  h(SelectControl, {
                    label: t("success"),
                    value: current.successSound,
                    choices: soundChoices,
                    previewLabel: t("preview"),
                    previewLocked: busy.success === true,
                    preview: () => lock("success", () => previewChime("success")),
                    onChange: (next) => {
                      store.set({ successSound: next });
                      if (next !== "off") lock("success", () => previewChime("success"));
                    },
                  }),
                ),
                row(
                  t("attention"),
                  h(SelectControl, {
                    label: t("attention"),
                    value: current.attentionSound,
                    choices: soundChoices,
                    previewLabel: t("preview"),
                    previewLocked: busy.attention === true,
                    preview: () => lock("attention", () => previewChime("attention")),
                    onChange: (next) => {
                      store.set({ attentionSound: next });
                      if (next !== "off") lock("attention", () => previewChime("attention"));
                    },
                  }),
                ),
              ]),
              audioAvailable ? null : h("div", { className: "dcs-note", role: "note" }, t("noAudio")),
          );
          const mainCard = h("div", { className: "dcs-card" }, head, expanded ? list : null);
          // The chevron says it collapses the sound settings; both cards belong to
          // that section, so one state controls both instead of leaving the phase card
          // expanded below a collapsed control.
          return h("div", { className: "dcs-stack" }, mainCard, expanded ? phaseCard : null);
        };
      }
      //#endregion src/client/section.js

      //#region src/client/apply.js
      /**
       * The plugin body: build the page's sound runtime (audio bus, music engine,
       * chime player, session voices, transcript observer), wire `uiSession` state to
       * sound, and register the Settings section. Every resource is created inside a
       * `ctx.effect` so unload/HMR disposes it.
       */

      /** `localStorage`, or null in a browser that refuses it. */
      function safeStorage() {
        try {
          return globalThis.localStorage ?? null;
        } catch {
          return null;
        }
      }

      /** The Host settings-form handle for this plugin, when a Config row exists. */
      function configFormHandle(ctx) {
        try {
          // `ctx.get` reads a service without declaring it in `inject`, so the sound
          // plugin keeps loading on compositions that do not mount the settings form
          // provider; a row with no Config simply has no handle.
          const forms = typeof ctx.get === "function" ? ctx.get("configForms") : undefined;
          if (forms === null || forms === undefined || typeof forms.get !== "function") return undefined;
          return forms.get(SETTINGS_SCOPE);
        } catch {
          return undefined;
        }
      }

      /**
       * Plugin body: build the runtime, wire session state to sound, and register the
       * Settings section.
       * @param {import('@deepseek-ai/cordis').Context} ctx client root context.
       */
      function apply(ctx) {
        // Resolve required client services before allocating anything: an undeclared
        // injection must fail the plugin while it still owns no resource.
        const statusSource = ctx.uiSession.sessionStatus;
        const currentSource = ctx.uiSession.adapter.current;
        const document = globalThis.document;
        const bus = new AudioBus();
        const host = configFormHandle(ctx);
        const store = new SettingsStore(safeStorage(), host?.getSnapshot?.()?.value);
        const music = new MusicEngine({ bus });
        const player = new ChimePlayer({ bus });

        /** The session whose conversation is on screen, if any. */
        const getCurrentId = () => {
          try {
            return ctx.uiSession.adapter.current.getSnapshot()?.key;
          } catch {
            return undefined;
          }
        };

        const sessionsService = typeof ctx.get === "function" ? ctx.get("sessions") : undefined;
        /** A delegated child session: it may play music, but never rings completion. */
        const isSubagent = (sessionId) => {
          try {
            const binding = sessionsService?.binding?.(sessionId);
            const snapshot = binding?.session?.getSnapshot?.();
            return snapshot !== undefined && snapshot.subagent !== null && snapshot.subagent !== undefined;
          } catch {
            return false;
          }
        };

        const voices = new SessionVoices({
          engine: music,
          chimes: player,
          getSettings: () => store.get(),
          getCurrentId,
          isSubagent,
        });
        const observer = new ChatTextObserver({
          onCharacters: (characters, phase) => voices.onCurrentCharacters(characters, phase),
        });

        music.setPreset(store.get().musicPreset);
        const styleTag = ensureStyles(document);
        ctx.effect(() => () => styleTag?.remove(), "coding-sound: styles");

        ctx.effect(() => ctx.locale.register(SETTINGS_NS, { zh, en }), "coding-sound: dictionaries");
        const t = ctx.locale.bind(SETTINGS_NS);
        const subscribeLocale = (listener) => ctx.locale.subscribe(listener);

        // Settings → engine. A preset change rebuilds the chain and reconciles voices;
        // a volume change only re-points the per-session gains. Both are live: the
        // engine reads the store's current value, so a slider drag is heard at once.
        let lastPreset = store.get().musicPreset;
        ctx.effect(
          () =>
            store.subscribe(() => {
              const next = store.get();
              if (next.musicPreset !== lastPreset) {
                music.setPreset(next.musicPreset);
                lastPreset = next.musicPreset;
                voices.resync();
              }
              voices.reapplyVolumes();
            }),
          "coding-sound: settings to engine",
        );

        const unlock = () => {
          try {
            bus.context();
          } catch {
            return;
          }
          void bus.resume();
        };
        const onVisibility = () => {
          if (document?.hidden !== true) void bus.resume();
        };

        const SoundSection = createSoundSection({
          store,
          t,
          subscribeLocale,
          audioAvailable: bus.available(),
          previewMusic: (preset) => {
            if (preset === "off") return;
            void bus.resume();
            // 试听 follows the current-session volume, so the slider is audible here
            // too instead of the preview always playing at its own fixed level.
            music.preview(preset, store.get().musicVolumeCurrent / 100);
          },
          previewChime: (kind) => {
            void bus.resume();
            void player.play(kind, store.get());
          },
          previewNotificationVolume: () => {
            void bus.resume();
            const settingsValue = store.get();
            // A volume audition should still sound when both chimes are switched off;
            // fall back to the synth phrase in that case so the slider always gives
            // feedback. Otherwise it plays the completion chime the user selected.
            const sample = settingsValue.successSound === "off" ? { ...settingsValue, successSound: "synth" } : settingsValue;
            void player.play("success", sample);
          },
          previewPhase: (phase) => {
            const settingsValue = store.get();
            void bus.resume();
            const volume = settingsValue.musicVolumeCurrent / 100;
            // The audition is paced by the same interval the live stream uses, so it
            // predicts what the setting will actually sound like during a turn.
            if (phase === "thinking") {
              if (!settingsValue.thinkingSound) return;
              music.previewPhrase({ pitch: settingsValue.thinkingPitch, density: settingsValue.thinkingDensity, count: 4, volume });
              return;
            }
            if (phase === "answer") {
              if (!settingsValue.answerSound) return;
              music.previewPhrase({ pitch: settingsValue.answerPitch, density: settingsValue.answerDensity, count: 4, volume });
              return;
            }
            const interval = TOOL_PULSE_INTERVALS[settingsValue.toolSound];
            if (interval === undefined) return;
            const count = toolPreviewNotes(interval);
            // Preview the jittered gaps, so the audition sounds like the live phase.
            const intervals = settingsValue.toolRandom
              ? Array.from({ length: count - 1 }, () => toolPulseGap(interval, Math.random))
              : undefined;
            music.previewPhrase({
              count,
              intervalMs: interval,
              intervals,
              pitch: settingsValue.toolPitch,
              volume,
            });
          },
        });

        ctx.effect(
          () =>
            ctx.slots.inject("settings.section", () =>
              ctx.slots.register(
                {
                  name: "settings.section",
                  id: SECTION_ID,
                  order: SECTION_ORDER,
                  // DSH resolves the nav glyph through `settings.section.icon` and
                  // falls back to its own icon for unknown section ids, so the label
                  // stays plain localized text.
                  label: () => t("nav"),
                },
                SoundSection,
              ),
            ),
          "coding-sound: settings section",
        );

        ctx.effect(
          () =>
            ctx.slots.inject("settings.section.icon", () =>
              ctx.slots.register(
                { name: "settings.section.icon", id: SECTION_ID, order: SECTION_ORDER },
                CodingSoundIcon,
              ),
            ),
          "coding-sound: settings nav icon",
        );

        // The audio graph may only start inside a gesture; opening the context there
        // (rather than at the first note) is what keeps the first beat audible.
        document?.addEventListener("pointerdown", unlock, { capture: true });
        document?.addEventListener("keydown", unlock, { capture: true });
        document?.addEventListener("visibilitychange", onVisibility);

        // Subscribe before starting timers or the transcript observer, so a failure
        // leaves nothing running.
        const stopStatus = statusSource.subscribe(() => voices.apply(statusSource.getSnapshot()));
        const stopCurrent = currentSource.subscribe(() => {
          voices.setCurrent();
          observer.reset();
          void bus.resume();
        });
        voices.apply(statusSource.getSnapshot());

        observer.start();
        voices.startPulseScheduler();

        // The Host Config is the base layer when a row carries one; the browser's own
        // document always wins over it. Watching it keeps a Host-side edit effective
        // without a reload.
        let stopHost;
        if (host !== undefined && typeof host.subscribe === "function") {
          stopHost = host.subscribe(() => store.setHostDefaults(host.getSnapshot()?.value));
        }

        ctx.effect(
          () => () => {
            stopStatus();
            stopCurrent();
            stopHost?.();
            observer.stop();
            voices.dispose();
            music.dispose();
            bus.dispose();
            document?.removeEventListener("pointerdown", unlock, { capture: true });
            document?.removeEventListener("keydown", unlock, { capture: true });
            document?.removeEventListener("visibilitychange", onVisibility);
          },
          "coding-sound: runtime",
        );

        if (!bus.available()) {
          // No Web Audio (a locked-down WebView): the Settings section still renders,
          // and previewing is simply silent. Nothing else in the page changes.
          console.warn(`[${PACKAGE_ID}] Web Audio is unavailable in this browser; sound stays off`);
        }
      }

      return {
        // `uiSession.sessionStatus` is its own client service since DSH 0.2.2-rc.2:
        // the table lives in @deepseek-ai/dsh-client-ui-session-status and must be
        // declared here or reading it throws "cannot get property ... without inject".
        inject: ["slots", "uiSession", "uiSession.sessionStatus", "locale"],
        apply,
        __test,
      };
      //#endregion src/client/apply.js

    } catch (error) {
      /* Every module sits in an initial boot batch, so letting this escape
         would blank the whole page over a cosmetic audio plugin. Stay a plugin
         failure: no Settings section, and the reason on the console. */
      if (typeof console !== "undefined" && typeof console.error === "function") {
        console.error("[coding-sound] client module failed to load; Settings stays unchanged", error);
      }
      return { name: "coding-sound", apply() {} };
    }
  },
});
