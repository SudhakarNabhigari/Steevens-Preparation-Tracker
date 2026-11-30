import React from 'react';
import sunsetSidebarImg from '../assets/images/sunset_sidebar_1795682457775.jpg';
import sunsetHeaderImg from '../assets/images/sunset_header_1795682459975.jpg';
import loginDeskSceneImg from '../assets/images/login_desk_scene_1795682458699.jpg';
import heroStudyDeskImg from '../assets/images/hero_study_desk_1795682460301.jpg';
import heroAssessmentTrophyImg from '../assets/images/hero_assessment_trophy_1795682460254.jpg';
import heroAiCompanionImg from '../assets/images/hero_ai_companion_1795682461424.jpg';

const MASTER_MOUNTAIN_BACKGROUND_PATH =
  '/assets/aistudio/b84d0b11-7e00-440f-9b9e-935f2393aa32_9d389427.png';

export const UI_ARTWORK = {
  sunsetSidebar: sunsetSidebarImg,
  sunsetHeader: sunsetHeaderImg,
  loginDeskScene: loginDeskSceneImg,
  heroStudyDesk: heroStudyDeskImg,
  heroAssessmentTrophy: heroAssessmentTrophyImg,
  heroAiCompanion: heroAiCompanionImg,
  masterBackground: MASTER_MOUNTAIN_BACKGROUND_PATH
};

/** Shared full-screen fixed mountain background artwork preserved behind all 15 application pages */
export const MasterScenicBackground: React.FC = () => (
  <div
    className="fixed inset-0 w-screen h-screen z-0 pointer-events-none select-none overflow-hidden"
    aria-hidden="true"
  >
    <div className="w-full h-full bg-[url('/assets/aistudio/b84d0b11-7e00-440f-9b9e-935f2393aa32_9d389427.png')] bg-cover bg-no-repeat bg-[position:85%_center] xl:bg-[position:76%_center] 2xl:bg-center" />
    <div className="absolute inset-0 bg-[radial-gradient(ellipse_55%_42%_at_44%_26%,rgba(253,248,242,0.28)_0%,rgba(253,248,242,0.10)_55%,transparent_100%)]" />
  </div>
);

/** Golden Open Book + Laurel Wreath Emblem matching sidebar & login crest */
export const LaurelBookCrest: React.FC<{ className?: string }> = ({ className = 'w-12 h-9' }) => (
  <svg viewBox="0 0 80 56" fill="none" className={className} aria-hidden="true">
    {/* Left laurel branch */}
    <path
      d="M17 45C10 38 7 28 11 16M17 45C14 39 11 35 12 31M13 38C8 35 7 30 9 27M11 30C7 26 7 21 10 18M12 22C9 18 11 14 14 12"
      stroke="#F5B041"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Right laurel branch */}
    <path
      d="M63 45C70 38 73 28 69 16M63 45C66 39 69 35 68 31M67 38C72 35 73 30 71 27M69 30C73 26 73 21 70 18M68 22C71 18 69 14 66 12"
      stroke="#F5B041"
      strokeWidth="2.4"
      strokeLinecap="round"
    />
    {/* Laurel leaves */}
    <ellipse cx="14" cy="40" rx="2.8" ry="1.6" transform="rotate(-30 14 40)" fill="#F9C76B" />
    <ellipse cx="10" cy="33" rx="2.8" ry="1.6" transform="rotate(-20 10 33)" fill="#F9C76B" />
    <ellipse cx="9.5" cy="25" rx="2.8" ry="1.6" transform="rotate(-10 9.5 25)" fill="#F9C76B" />
    <ellipse cx="12" cy="17" rx="2.6" ry="1.5" transform="rotate(15 12 17)" fill="#F9C76B" />
    <ellipse cx="66" cy="40" rx="2.8" ry="1.6" transform="rotate(30 66 40)" fill="#F9C76B" />
    <ellipse cx="70" cy="33" rx="2.8" ry="1.6" transform="rotate(20 70 33)" fill="#F9C76B" />
    <ellipse cx="70.5" cy="25" rx="2.8" ry="1.6" transform="rotate(10 70.5 25)" fill="#F9C76B" />
    <ellipse cx="68" cy="17" rx="2.6" ry="1.5" transform="rotate(-15 68 17)" fill="#F9C76B" />
    {/* Open book pages */}
    <path
      d="M40 16C34 13 26 13 21 15V39C26 37 34 37 40 41C46 37 54 37 59 39V15C54 13 46 13 40 16Z"
      fill="#FDE3A7"
      stroke="#E7826D"
      strokeWidth="2"
      strokeLinejoin="round"
    />
    <path d="M40 16V41" stroke="#D66F5A" strokeWidth="2" />
    <path d="M25 21H35M25 26H35M25 31H34" stroke="#C76D4D" strokeWidth="1.6" strokeLinecap="round" />
    <path d="M45 21H55M45 26H55M46 31H55" stroke="#C76D4D" strokeWidth="1.6" strokeLinecap="round" />
  </svg>
);

/** Reusable editorial Page Hero Banner matching Screenshots 6-14 */
interface EditorialHeroBannerProps {
  eyebrow?: string;
  titlePrefix: string;
  titleAccent?: string;
  subtitle: string;
  icon: React.ReactNode;
  artwork?: 'desk' | 'trophy' | 'ai';
  rightAction?: React.ReactNode;
  children?: React.ReactNode;
}

export const EditorialHeroBanner: React.FC<EditorialHeroBannerProps> = ({
  eyebrow,
  titlePrefix,
  titleAccent,
  subtitle,
  icon,
  artwork = 'desk',
  rightAction,
  children
}) => {
  const artworkSrc =
    artwork === 'trophy'
      ? UI_ARTWORK.heroAssessmentTrophy
      : artwork === 'ai'
      ? UI_ARTWORK.heroAiCompanion
      : UI_ARTWORK.heroStudyDesk;

  return (
    <div className="relative overflow-hidden rounded-2xl border border-[#E5D8CA] bg-gradient-to-r from-[#FDF9F5] via-[#FAF3EA] to-[#F7E5D7] shadow-sm">
      {/* Warm peach wave accent */}
      <div
        className="pointer-events-none absolute -right-12 -top-12 h-64 w-80 rounded-full bg-[#F3C8B2]/30 blur-2xl"
        aria-hidden="true"
      />
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 px-5 py-5 sm:px-7 sm:py-6">
        <div className="flex items-start gap-4 max-w-2xl">
          <div className="w-12 h-12 rounded-2xl bg-white border border-[#E7CFC0] shadow-sm flex items-center justify-center shrink-0 text-[#E7826D]">
            {icon}
          </div>
          <div className="space-y-1">
            {eyebrow && (
              <div className="text-[11px] font-extrabold uppercase tracking-wider text-[#D66F5A]">
                {eyebrow}
              </div>
            )}
            <h1 className="text-2xl sm:text-[28px] font-extrabold tracking-tight text-[#292929] leading-tight">
              {titlePrefix}
              {titleAccent && <span className="text-[#D66F5A]"> {titleAccent}</span>}
            </h1>
            <p className="text-xs sm:text-sm text-[#6B655E] leading-relaxed">{subtitle}</p>
            {children && <div className="pt-2">{children}</div>}
          </div>
        </div>

        <div className="flex items-center gap-4 shrink-0 self-end lg:self-center">
          {rightAction && <div className="relative z-20">{rightAction}</div>}
          <div className="hidden md:block relative w-56 lg:w-64 h-28 rounded-xl overflow-hidden border border-[#E5D8CA]/80 bg-[#FDF9F5] shadow-inner shrink-0">
            <img
              src={artworkSrc}
              alt=""
              className="w-full h-full object-cover object-center"
            />
          </div>
        </div>
      </div>
    </div>
  );
};
