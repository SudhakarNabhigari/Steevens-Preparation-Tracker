import { useCallback, useEffect, useRef, useState } from 'react';

type IntroVideoProps = {
  onComplete: () => void;
};

type IntroStage = 'welcome' | 'sound' | 'playing';
type SoundPreference = 'on' | 'off' | null;

export function IntroVideo({ onComplete }: IntroVideoProps) {
  const screenRef = useRef<HTMLElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [stage, setStage] = useState<IntroStage>('welcome');
  const [fullscreenComplete, setFullscreenComplete] = useState(false);
  const [soundPreference, setSoundPreference] = useState<SoundPreference>(null);
  const [fullscreenMessage, setFullscreenMessage] = useState('');
  const [playbackFailed, setPlaybackFailed] = useState(false);

  useEffect(() => {
    const handleFullscreenChange = () => {
      const enteredThisScreen = document.fullscreenElement === screenRef.current;
      if (enteredThisScreen) {
        setFullscreenComplete(true);
      } else if (stage === 'sound') {
        setFullscreenComplete(false);
        setStage('welcome');
        setFullscreenMessage('Full screen ended. Enter full screen again to continue.');
      }
    };

    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, [stage]);

  const requestFullscreen = () => {
    const screen = screenRef.current;
    setFullscreenMessage('');

    if (!screen?.requestFullscreen) {
      setFullscreenMessage('Full screen is unavailable in this browser. Try again in a browser that supports full screen.');
      return;
    }

    try {
      // This call stays directly inside the button click for browser permission.
      void screen.requestFullscreen().then(() => {
        if (document.fullscreenElement === screen) {
          setFullscreenComplete(true);
          setStage('sound');
          setFullscreenMessage('');
        } else {
          setFullscreenMessage('Full screen did not start. Please try again.');
        }
      }).catch(() => {
        setFullscreenMessage('The full-screen request was blocked. Please try again.');
      });
    } catch {
      setFullscreenMessage('The full-screen request was blocked. Please try again.');
    }
  };

  const startPlayback = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      // Retry from the current position; the first mount starts at 00:00.
      await video.play();
      setPlaybackFailed(false);
    } catch {
      setPlaybackFailed(true);
    }
  };

  const selectSound = (preference: Exclude<SoundPreference, null>) => {
    if (!fullscreenComplete || document.fullscreenElement !== screenRef.current) {
      setFullscreenComplete(false);
      setStage('welcome');
      setFullscreenMessage('Enter full screen before choosing your audio experience.');
      return;
    }

    setSoundPreference(preference);
    setStage('playing');
  };

  const attachVideo = useCallback((video: HTMLVideoElement | null) => {
    videoRef.current = video;
    if (!video || soundPreference === null) return;

    // The video is newly mounted, so playback begins at 00:00 with audio set first.
    video.volume = 0.72;
    video.muted = soundPreference === 'off';
    void video.play()
      .then(() => setPlaybackFailed(false))
      .catch(() => setPlaybackFailed(true));
  }, [soundPreference]);

  const videoHasStarted = stage === 'playing' && soundPreference !== null;

  return (
    <main
      ref={screenRef}
      className={`intro-screen${videoHasStarted ? ' intro-screen--playing' : ''}`}
      aria-label="Steeven's Preparation Tracker introduction"
    >
      <div className="intro-screen__scene" aria-hidden="true">
        <div className="intro-screen__sky-glow" />
        <div className="intro-screen__sun-halo" />
        <div className="intro-screen__sun" />
        <div className="intro-screen__cloud intro-screen__cloud--left" />
        <div className="intro-screen__cloud intro-screen__cloud--right" />
        <div className="intro-screen__mountain intro-screen__mountain--distant" />
        <div className="intro-screen__mountain intro-screen__mountain--far" />
        <div className="intro-screen__mountain intro-screen__mountain--middle" />
        <div className="intro-screen__mountain intro-screen__mountain--near" />
        <div className="intro-screen__rock" />
        <div className="intro-screen__quote">
          <span className="intro-screen__quote-star" />
          <p>EVERY GREAT JOURNEY<br />BEGINS WITH ONE STEP.</p>
          <span className="intro-screen__quote-rule" />
          <small>STAY FOCUSED. KEEP LEARNING. NEVER STOP.</small>
        </div>
        <div className="intro-screen__signpost">
          <i className="intro-screen__signpost-pole" />
          <div className="intro-screen__sign intro-screen__sign--ai">
            <span className="intro-screen__sign-symbol">AI</span>
            <span>Generative AI</span>
          </div>
          <div className="intro-screen__sign intro-screen__sign--dsa">
            <span className="intro-screen__sign-symbol">&lt;/&gt;</span>
            <span>DSA in C++</span>
          </div>
          <div className="intro-screen__sign intro-screen__sign--azure">
            <span className="intro-screen__azure-mark" />
            <span>Microsoft Azure</span>
          </div>
        </div>
        <div className="intro-screen__horizon-glow" />
        <div className="intro-screen__symbol intro-screen__symbol--ai">AI</div>
        <div className="intro-screen__symbol intro-screen__symbol--code">&lt;/&gt;</div>
        <div className="intro-screen__symbol intro-screen__symbol--azure"><span className="intro-screen__azure-mark" /></div>
        <div className="intro-screen__symbol intro-screen__symbol--cap"><span className="intro-screen__cap-mark" /></div>
        <i className="intro-screen__particle intro-screen__particle--one" />
        <i className="intro-screen__particle intro-screen__particle--two" />
        <i className="intro-screen__particle intro-screen__particle--three" />
        <i className="intro-screen__particle intro-screen__particle--four" />
        <i className="intro-screen__particle intro-screen__particle--five" />
        <i className="intro-screen__particle intro-screen__particle--six" />
        <i className="intro-screen__particle intro-screen__particle--seven" />
        <i className="intro-screen__particle intro-screen__particle--eight" />
      </div>

      {stage === 'welcome' && (
        <section
          key="welcome"
          className="intro-screen__card intro-screen__card--welcome"
          role="dialog"
          aria-modal="true"
          aria-labelledby="intro-welcome-title"
        >
          <p className="intro-screen__eyebrow">Steeven&apos;s 180-Day Preparation Tracker</p>
          <h1 id="intro-welcome-title">STEEVEN&apos;S PREPARATION TRACKER</h1>
          <p className="intro-screen__subtitle">YOUR JOURNEY STARTS NOW.</p>
          <div className="intro-screen__voiceover">
            <span className="intro-screen__voiceover-mark" aria-hidden="true">MIC</span>
            <span>INTRO CONTAINS VOICEOVER</span>
          </div>
          <p className="intro-screen__description">Get ready to begin your learning journey.</p>
          <button
            className={`intro-screen__primary${fullscreenComplete ? ' is-selected' : ''}`}
            type="button"
            aria-pressed={fullscreenComplete}
            onClick={requestFullscreen}
          >
            {fullscreenComplete ? 'FULL SCREEN READY' : 'GO TO FULL SCREEN'}
          </button>
          {fullscreenMessage && (
            <div className="intro-screen__fullscreen-error" role="alert">
              <p>{fullscreenMessage}</p>
              <button className="intro-screen__retry" type="button" onClick={requestFullscreen}>
                Retry Full Screen
              </button>
            </div>
          )}
        </section>
      )}

      {stage === 'sound' && (
        <section
          key="sound"
          className="intro-screen__card intro-screen__card--sound"
          role="dialog"
          aria-modal="true"
          aria-labelledby="intro-sound-title"
        >
          <p className="intro-screen__eyebrow">One final choice</p>
          <h1 id="intro-sound-title">CHOOSE YOUR AUDIO EXPERIENCE</h1>
          <p className="intro-screen__description">
            Your introduction contains a voiceover. Choose how you want to experience it.
          </p>
          <div className="intro-screen__sound-options" role="group" aria-label="Choose intro audio">
            <button
              className="intro-screen__sound-choice intro-screen__sound-choice--on"
              type="button"
              onClick={() => selectSound('on')}
            >
              <span className="intro-screen__choice-icon" aria-hidden="true">MIC</span>
              <span>TURN ON SOUND</span>
              <small>Hear the original voiceover</small>
            </button>
            <button
              className="intro-screen__sound-choice intro-screen__sound-choice--off"
              type="button"
              onClick={() => selectSound('off')}
            >
              <span className="intro-screen__choice-icon" aria-hidden="true">MUTE</span>
              <span>TURN OFF SOUND</span>
              <small>Watch the introduction muted</small>
            </button>
          </div>
        </section>
      )}

      {videoHasStarted && (
        <>
          <video
            ref={attachVideo}
            className="intro-screen__video"
            src="/videos/intro.mp4"
            playsInline
            muted={soundPreference === 'off'}
            preload="auto"
            onEnded={onComplete}
            onError={() => setPlaybackFailed(true)}
          />
          {playbackFailed && (
            <section className="intro-screen__playback-error" role="alert">
              <h1>The introduction could not play.</h1>
              <p>Check your connection and try playback again.</p>
              <button className="intro-screen__retry" type="button" onClick={() => void startPlayback()}>
                Try again
              </button>
            </section>
          )}
        </>
      )}

      <style>{`
        .intro-screen {
          position: fixed;
          inset: 0;
          z-index: 2147483647;
          display: grid;
          place-items: center;
          width: 100%;
          min-height: 100vh;
          min-height: 100dvh;
          overflow: hidden;
          background: #292929;
          color: #292929;
          font-family: inherit;
          isolation: isolate;
        }
        .intro-screen__scene {
          position: absolute;
          inset: 0;
          overflow: hidden;
          isolation: isolate;
          background:
            radial-gradient(ellipse at 50% 62%, #ffd39b 0%, #e7826d 13%, transparent 43%),
            linear-gradient(180deg, #353d50 0%, #6d5260 31%, #c6786d 57%, #f4a16e 75%, #453a3a 100%);
          transition: opacity 800ms ease;
        }
        .intro-screen__sky-glow {
          position: absolute;
          inset: 0;
          background:
            radial-gradient(ellipse at 50% 54%, #fff1c9a8 0%, #f4b37978 15%, transparent 43%),
            radial-gradient(ellipse at 2% 49%, #f38a66a3 0%, transparent 28%),
            radial-gradient(ellipse at 100% 44%, #e78475a6 0%, transparent 31%);
          mix-blend-mode: screen;
        }
        .intro-screen__sun-halo {
          position: absolute;
          top: 13%;
          left: 50%;
          width: clamp(11rem, 31vw, 31rem);
          aspect-ratio: 1;
          transform: translateX(-50%);
          border: 2px solid #ffe4af95;
          border-radius: 50%;
          box-shadow: 0 0 2rem #ffd79b77, inset 0 0 2rem #ffd79b22;
          animation: intro-halo-pulse 9s ease-in-out infinite alternate;
        }
        .intro-screen__sun {
          position: absolute;
          top: 24%;
          left: 50%;
          width: clamp(7rem, 16vw, 16rem);
          aspect-ratio: 1;
          transform: translateX(-50%);
          border-radius: 50%;
          background: radial-gradient(circle at 48% 45%, #fff9df 0%, #ffe0a5 36%, #ffbd81 68%, #f59b78 100%);
          box-shadow: 0 0 2rem 0.8rem #ffe8bc88, 0 0 7rem 3rem #f6a56e77;
          animation: intro-sun-breathe 8s ease-in-out infinite alternate;
        }
        .intro-screen__cloud {
          position: absolute;
          z-index: 1;
          width: 33vw;
          height: 8vw;
          min-height: 3.5rem;
          border-radius: 50%;
          background: radial-gradient(ellipse, #ffc6a24d 0%, #f4a3832d 43%, transparent 72%);
          filter: blur(1rem);
          animation: intro-cloud-drift 22s ease-in-out infinite alternate;
        }
        .intro-screen__cloud--left { top: 38%; left: -7%; }
        .intro-screen__cloud--right { top: 34%; right: -8%; animation-delay: -11s; }
        .intro-screen__mountain {
          position: absolute;
          right: -5%;
          bottom: 0;
          left: -5%;
          clip-path: polygon(0 72%, 9% 52%, 15% 64%, 26% 31%, 35% 62%, 46% 24%, 56% 64%, 68% 30%, 77% 58%, 88% 35%, 100% 66%, 100% 100%, 0 100%);
        }
        .intro-screen__mountain--distant {
          z-index: 2;
          bottom: 15%;
          height: 44%;
          background: linear-gradient(160deg, #77717a 0%, #53515f 52%, #3d414e 100%);
          opacity: 0.7;
          transform: scaleX(-1);
        }
        .intro-screen__mountain--far {
          z-index: 3;
          bottom: 10%;
          height: 38%;
          background: linear-gradient(160deg, #66545a 0%, #493e46 60%, #312f38 100%);
        }
        .intro-screen__mountain--middle {
          z-index: 4;
          bottom: 5%;
          height: 31%;
          background: linear-gradient(150deg, #5c4845 0%, #3c3536 55%, #292929 100%);
          clip-path: polygon(0 66%, 13% 43%, 25% 70%, 38% 34%, 50% 66%, 63% 21%, 77% 61%, 90% 38%, 100% 62%, 100% 100%, 0 100%);
        }
        .intro-screen__mountain--near {
          z-index: 6;
          height: 22%;
          background: linear-gradient(180deg, #463b38 0%, #262626 85%);
          clip-path: polygon(0 51%, 9% 32%, 18% 67%, 31% 45%, 40% 72%, 55% 43%, 69% 65%, 80% 29%, 90% 61%, 100% 38%, 100% 100%, 0 100%);
        }
        .intro-screen__rock {
          position: absolute;
          z-index: 7;
          bottom: 3%;
          left: 5%;
          width: clamp(9rem, 25vw, 26rem);
          height: clamp(3.6rem, 10vw, 10rem);
          clip-path: polygon(0 56%, 14% 28%, 31% 39%, 44% 4%, 63% 31%, 78% 19%, 100% 51%, 92% 100%, 6% 100%);
          background: linear-gradient(145deg, #77605a, #302d2e 56%, #17191c);
          filter: drop-shadow(0 -0.5rem 0.5rem #f9ad7355);
        }
        .intro-screen__quote {
          position: absolute;
          z-index: 8;
          bottom: 34%;
          left: 4.5%;
          display: grid;
          justify-items: start;
          gap: 0.7rem;
          width: clamp(12rem, 22vw, 23rem);
          color: #fff1d9;
          text-shadow: 0 2px 0.35rem #211816, 0 0 1.1rem #e7826d88;
        }
        .intro-screen__quote p {
          margin: 0;
          font-family: Georgia, 'Times New Roman', serif;
          font-size: clamp(1rem, 1.65vw, 1.55rem);
          font-weight: 700;
          letter-spacing: 0.045em;
          line-height: 1.38;
        }
        .intro-screen__quote small {
          color: #ffe3bd;
          font-size: clamp(0.56rem, 0.78vw, 0.76rem);
          font-weight: 800;
          letter-spacing: 0.055em;
          line-height: 1.5;
        }
        .intro-screen__quote-star {
          width: 0.62rem;
          height: 0.62rem;
          clip-path: polygon(50% 0, 62% 38%, 100% 50%, 62% 62%, 50% 100%, 38% 62%, 0 50%, 38% 38%);
          background: #ffd88e;
          filter: drop-shadow(0 0 0.5rem #ffd88e);
        }
        .intro-screen__quote-rule {
          width: 3.5rem;
          height: 1px;
          background: linear-gradient(90deg, #f2ae70, #f2ae7000);
          box-shadow: 0 0 0.6rem #f2ae70a8;
        }
        .intro-screen__signpost {
          position: absolute;
          z-index: 8;
          right: 3.5%;
          bottom: 14%;
          display: grid;
          gap: clamp(0.35rem, 1vw, 0.85rem);
          width: clamp(10.5rem, 20vw, 21rem);
          padding: 0.5rem 0;
        }
        .intro-screen__signpost-pole {
          position: absolute;
          top: -8%;
          right: 14%;
          bottom: -5%;
          width: 0.8rem;
          border: 1px solid #7f4b2b;
          background: linear-gradient(90deg, #49291d, #a36b3e 45%, #44281d);
          box-shadow: 0 0 1rem #f5b77722;
        }
        .intro-screen__sign {
          position: relative;
          z-index: 1;
          display: flex;
          align-items: center;
          gap: 0.65rem;
          min-height: clamp(2.2rem, 4vw, 4rem);
          padding: 0.4rem 0.7rem 0.4rem 0.8rem;
          border: 1px solid #d49a5d;
          clip-path: polygon(7% 0, 100% 0, 93% 50%, 100% 100%, 7% 100%, 0 50%);
          background: repeating-linear-gradient(0deg, #57311f 0 0.55rem, #67402a 0.58rem 0.64rem, #43271d 0.67rem 0.72rem);
          box-shadow: inset 0 0 1rem #f0b76c24, 0 0.5rem 1rem #1117;
          color: #fff0d6;
          font-size: clamp(0.65rem, 1.2vw, 1.05rem);
          font-weight: 800;
          text-shadow: 0 1px 2px #1b120e;
          white-space: nowrap;
        }
        .intro-screen__sign--dsa { margin-left: 0.6rem; }
        .intro-screen__sign--azure { margin-left: 0.15rem; }
        .intro-screen__sign-symbol { min-width: 2rem; color: #ffdfad; text-align: center; }
        .intro-screen__azure-mark {
          display: inline-block;
          width: 1.5rem;
          height: 1.35rem;
          flex: 0 0 auto;
          clip-path: polygon(58% 0, 100% 100%, 0 100%, 36% 78%, 65% 78%, 45% 42%);
          background: linear-gradient(135deg, #fff0c9, #efa46c);
        }
        .intro-screen__horizon-glow {
          position: absolute;
          z-index: 5;
          right: 0;
          bottom: 19%;
          left: 0;
          height: 1px;
          background: #ffd89b;
          box-shadow: 0 0 1rem 0.5rem #f9a96e55;
        }
        .intro-screen__symbol {
          position: absolute;
          z-index: 7;
          display: grid;
          place-items: center;
          width: clamp(3.3rem, 7vw, 6rem);
          height: clamp(3.3rem, 7vw, 6rem);
          border: 1px solid #ffdfb58c;
          border-radius: 1.2rem;
          background: linear-gradient(145deg, #f3efe640, #2929294a);
          box-shadow: 0 0 1rem #ffd49c44, inset 0 0 1.2rem #fff2;
          color: #fff0d6;
          font-size: clamp(0.85rem, 1.8vw, 1.35rem);
          font-weight: 850;
          letter-spacing: 0.04em;
          text-shadow: 0 0 0.8rem #ffcf91;
          backdrop-filter: blur(8px);
          animation: intro-float 8s ease-in-out infinite;
        }
        .intro-screen__symbol--ai { top: 15%; left: 14%; animation-delay: -2s; }
        .intro-screen__symbol--code { top: 5%; left: 36%; animation-delay: -4s; }
        .intro-screen__symbol--azure { top: 5%; right: 34%; animation-delay: -1s; }
        .intro-screen__symbol--cap { top: 14%; right: 13%; animation-delay: -5s; }
        .intro-screen__cap-mark {
          position: relative;
          width: 2.6rem;
          height: 1.35rem;
        }
        .intro-screen__cap-mark::before {
          position: absolute;
          top: 0;
          left: 0;
          width: 100%;
          height: 0.9rem;
          clip-path: polygon(50% 0, 100% 48%, 50% 100%, 0 48%);
          background: #fff0d6;
          content: '';
        }
        .intro-screen__cap-mark::after {
          position: absolute;
          right: 0.2rem;
          bottom: 0;
          width: 1.45rem;
          height: 0.42rem;
          border-bottom: 2px solid #fff0d6;
          border-radius: 0 0 50% 50%;
          content: '';
        }
        .intro-screen__particle {
          position: absolute;
          z-index: 7;
          width: 0.3rem;
          height: 0.3rem;
          border-radius: 50%;
          background: #fff1cf;
          box-shadow: 0 0 0.9rem 0.28rem #ffc783a8;
          animation: intro-particle 6s ease-in-out infinite;
        }
        .intro-screen__particle--one { top: 8%; left: 29%; }
        .intro-screen__particle--two { top: 29%; left: 7%; animation-delay: -2s; }
        .intro-screen__particle--three { top: 11%; right: 26%; animation-delay: -4s; }
        .intro-screen__particle--four { right: 7%; bottom: 38%; animation-delay: -1s; }
        .intro-screen__particle--five { bottom: 16%; left: 40%; animation-delay: -3s; }
        .intro-screen__particle--six { top: 49%; right: 31%; animation-delay: -5s; }
        .intro-screen__particle--seven { top: 38%; left: 25%; animation-delay: -2.5s; }
        .intro-screen__particle--eight { right: 22%; bottom: 24%; animation-delay: -4.5s; }
        .intro-screen__card {
          position: relative;
          z-index: 10;
          width: min(46rem, calc(100% - 2rem));
          max-height: calc(100dvh - 1.5rem);
          overflow-y: auto;
          padding: clamp(1.35rem, 3.8vw, 2.7rem);
          border: 1px solid #fff5d8;
          border-radius: clamp(1.1rem, 2vw, 1.75rem);
          background: linear-gradient(145deg, #fff7e9ee, #f3efe6e8 58%, #f5dfcde8);
          box-shadow: 0 1.5rem 5rem #241b1a77, 0 0 2rem #ffe4b488, inset 0 1px #fff;
          color: #292929;
          text-align: center;
          backdrop-filter: blur(24px) saturate(130%);
          animation: intro-card-arrive 520ms cubic-bezier(.2,.75,.25,1) both;
        }
        .intro-screen__card--welcome { width: min(46rem, calc(100% - 2rem)); }
        .intro-screen__card--sound { width: min(48rem, calc(100% - 2rem)); }
        .intro-screen__eyebrow {
          margin: 0 0 0.7rem;
          color: #a84d39;
          font-size: clamp(0.62rem, 1.2vw, 0.76rem);
          font-weight: 850;
          letter-spacing: 0.15em;
          text-transform: uppercase;
        }
        .intro-screen__card h1 {
          max-width: 39rem;
          margin: 0 auto;
          color: #292929;
          font-size: clamp(1.65rem, 4.7vw, 3.15rem);
          font-weight: 900;
          letter-spacing: -0.045em;
          line-height: 1.08;
        }
        .intro-screen__subtitle {
          margin: 0.75rem 0 0.9rem;
          color: #d95321;
          font-size: clamp(0.78rem, 2vw, 1.12rem);
          font-weight: 900;
          letter-spacing: 0.13em;
        }
        .intro-screen__voiceover {
          display: inline-flex;
          align-items: center;
          gap: 0.55rem;
          padding: 0.43rem 0.85rem;
          border: 1px solid #e7826d;
          border-radius: 999px;
          background: #fff7eb88;
          color: #a7432d;
          font-size: clamp(0.62rem, 1.5vw, 0.83rem);
          font-weight: 850;
          letter-spacing: 0.08em;
        }
        .intro-screen__voiceover-mark { color: #d95321; font-size: 0.72rem; letter-spacing: 0.06em; }
        .intro-screen__description {
          max-width: 34rem;
          margin: 0.9rem auto 1.35rem;
          color: #403a36;
          font-size: clamp(0.9rem, 2vw, 1.12rem);
          line-height: 1.5;
        }
        .intro-screen__card--sound .intro-screen__description { margin-bottom: 1.5rem; }
        .intro-screen button {
          min-height: 3.15rem;
          border-radius: 999px;
          font: inherit;
          font-weight: 850;
          cursor: pointer;
          transition: transform 170ms ease, box-shadow 170ms ease, background 170ms ease, border-color 170ms ease;
        }
        .intro-screen button:hover { transform: translateY(-2px); }
        .intro-screen button:focus-visible { outline: 3px solid #e7826d; outline-offset: 4px; }
        .intro-screen__primary {
          width: min(100%, 25rem);
          padding: 0.86rem 1.5rem;
          border: 1px solid #ffad91;
          background: linear-gradient(100deg, #ef705e, #e75f4e);
          box-shadow: 0 0.7rem 1.7rem #c64c3d50;
          color: #fff8ed;
          letter-spacing: 0.06em;
          text-shadow: 0 1px 1px #6d342e55;
        }
        .intro-screen__primary:hover { background: linear-gradient(100deg, #f47e69, #ed6c58); box-shadow: 0 0.9rem 2rem #c64c3d66; }
        .intro-screen__primary.is-selected { border-color: #a84d39; background: #292929; color: #f3efe6; }
        .intro-screen__fullscreen-error {
          display: grid;
          justify-items: center;
          gap: 0.6rem;
          margin: 0.9rem auto 0;
          color: #853e32;
          font-size: 0.86rem;
          line-height: 1.4;
        }
        .intro-screen__fullscreen-error p { max-width: 31rem; margin: 0; }
        .intro-screen__retry {
          padding: 0.7rem 1rem;
          border: 1px solid #292929;
          background: #292929;
          color: #f3efe6;
        }
        .intro-screen__retry:hover { background: #46413c; }
        .intro-screen__sound-options {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 1rem;
        }
        .intro-screen__sound-choice {
          display: grid;
          justify-items: center;
          align-content: center;
          gap: 0.45rem;
          min-height: 8rem !important;
          padding: 1.1rem 1rem;
          border: 1px solid #2929292b;
          background: #fff9efb5;
          color: #292929;
          box-shadow: 0 0.5rem 1.3rem #29292912;
        }
        .intro-screen__sound-choice:hover { border-color: #e7826d; background: #fff7e9; box-shadow: 0 0.9rem 1.8rem #29292920; }
        .intro-screen__sound-choice--on { border-color: #e7826d; }
        .intro-screen__sound-choice--off { border-color: #73675e70; }
        .intro-screen__choice-icon { color: #b95543; font-size: 0.73rem; font-weight: 900; letter-spacing: 0.1em; }
        .intro-screen__sound-choice small { color: #625b54; font-size: 0.79rem; font-weight: 600; }
        .intro-screen__video {
          position: absolute;
          z-index: 4;
          inset: 0;
          width: 100%;
          height: 100%;
          background: #292929;
          object-fit: contain;
        }
        .intro-screen__playback-error {
          position: relative;
          z-index: 10;
          width: min(31rem, calc(100% - 2rem));
          padding: 1.5rem;
          border: 1px solid #fff0d6;
          border-radius: 1.25rem;
          background: #f3efe6ed;
          box-shadow: 0 1rem 3rem #0007;
          color: #292929;
          text-align: center;
          backdrop-filter: blur(18px);
        }
        .intro-screen__playback-error h1 { margin: 0; font-size: 1.4rem; }
        .intro-screen__playback-error p { color: #514c47; line-height: 1.5; }
        .intro-screen--playing .intro-screen__scene { opacity: 0; }
        @keyframes intro-card-arrive {
          from { opacity: 0; transform: translateY(0.8rem) scale(0.985); }
          to { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes intro-float {
          0%, 100% { transform: translateY(0) rotate(-2deg); }
          50% { transform: translateY(-0.75rem) rotate(2deg); }
        }
        @keyframes intro-particle {
          0%, 100% { opacity: 0.25; transform: translateY(0) scale(0.75); }
          50% { opacity: 0.95; transform: translateY(-1rem) scale(1.2); }
        }
        @keyframes intro-sun-breathe {
          from { opacity: 0.78; filter: saturate(0.9); }
          to { opacity: 1; filter: saturate(1.15); }
        }
        @keyframes intro-halo-pulse {
          from { opacity: 0.55; transform: translateX(-50%) scale(0.98); }
          to { opacity: 0.95; transform: translateX(-50%) scale(1.02); }
        }
        @keyframes intro-cloud-drift {
          from { transform: translateX(-1.5rem); opacity: 0.5; }
          to { transform: translateX(1.5rem); opacity: 0.85; }
        }
        @media (max-width: 1200px) {
          .intro-screen__quote {
            bottom: 2%;
            left: 50%;
            justify-items: center;
            width: min(92%, 24rem);
            gap: 0.3rem;
            text-align: center;
            transform: translateX(-50%);
          }
          .intro-screen__quote p { font-size: clamp(0.78rem, 2.4vw, 1rem); }
          .intro-screen__quote small { font-size: clamp(0.48rem, 1.4vw, 0.64rem); }
          .intro-screen__quote-rule { width: 2.3rem; }
        }
        @media (max-width: 700px) {
          .intro-screen__card { width: calc(100% - 1.25rem); padding: 1.3rem 1rem; border-radius: 1.15rem; }
          .intro-screen__sound-options { gap: 0.65rem; }
          .intro-screen__sound-choice { min-height: 6.5rem !important; padding: 0.8rem 0.55rem; font-size: 0.78rem; }
          .intro-screen__sound-choice small { font-size: 0.68rem; }
          .intro-screen__rock { left: -5%; bottom: 0; }
          .intro-screen__quote {
            bottom: 2%;
            left: 50%;
            justify-items: center;
            width: min(92%, 24rem);
            gap: 0.3rem;
            text-align: center;
            transform: translateX(-50%);
          }
          .intro-screen__quote p { font-size: clamp(0.78rem, 3.2vw, 1rem); }
          .intro-screen__quote small { font-size: clamp(0.48rem, 1.8vw, 0.64rem); }
          .intro-screen__quote-rule { width: 2.3rem; }
          .intro-screen__signpost { right: -3%; bottom: 8%; transform: scale(0.72); transform-origin: bottom right; }
          .intro-screen__symbol { width: 2.8rem; height: 2.8rem; border-radius: 0.85rem; }
          .intro-screen__symbol--ai { top: 5%; left: 5%; }
          .intro-screen__symbol--code { top: 3%; left: 31%; }
          .intro-screen__symbol--azure { top: 3%; right: 30%; }
          .intro-screen__symbol--cap { top: 5%; right: 5%; }
          .intro-screen__sun { top: 16%; width: 8rem; }
          .intro-screen__sun-halo { top: 8%; width: 14rem; }
        }
        @media (max-width: 420px) {
          .intro-screen__card h1 { font-size: clamp(1.4rem, 7vw, 1.8rem); }
          .intro-screen__sound-options { grid-template-columns: 1fr; gap: 0.55rem; }
          .intro-screen__sound-choice { min-height: 4.5rem !important; }
          .intro-screen__signpost { opacity: 0.75; transform: scale(0.57); }
        }
        @media (max-height: 720px) {
          .intro-screen__card { padding-top: 1rem; padding-bottom: 1rem; }
          .intro-screen__subtitle { margin: 0.45rem 0 0.6rem; }
          .intro-screen__description { margin-top: 0.6rem; margin-bottom: 0.8rem; }
          .intro-screen__sound-choice { min-height: 6rem !important; }
          .intro-screen__signpost { bottom: 7%; }
        }
        @media (prefers-reduced-motion: reduce) {
          .intro-screen__sun, .intro-screen__sun-halo, .intro-screen__cloud,
          .intro-screen__symbol, .intro-screen__particle, .intro-screen__card { animation: none; }
          .intro-screen button, .intro-screen__scene { transition: none; }
        }
      `}</style>
    </main>
  );
}
