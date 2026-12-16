import React, { useEffect, useRef, useState } from 'react';
import './DemoVideo.css';

// 기기 설정의 "동작 줄이기"를 켠 사용자에게는 영상 대신 포스터 이미지만 보여 준다
function usePrefersReducedMotion() {
  const query = '(prefers-reduced-motion: reduce)';
  const [reduced, setReduced] = useState(() => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia(query).matches);
  useEffect(() => {
    if (!window.matchMedia) return undefined;
    const mq = window.matchMedia(query);
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener ? mq.addEventListener('change', onChange) : mq.addListener(onChange);
    return () => (mq.removeEventListener ? mq.removeEventListener('change', onChange) : mq.removeListener(onChange));
  }, []);
  return reduced;
}

// 마우스를 올릴 수 있는 기기(데스크톱)인지: 아니면 화면에 보일 때 재생한다
const canHover = () => typeof window !== 'undefined' && !!window.matchMedia && window.matchMedia('(hover: hover) and (pointer: fine)').matches;

/**
 * 데모 영상. preload="none" 이라 재생하기 전까지 영상 파일을 받지 않는다 (첫 화면 용량에 안 들어감).
 * - mode="card": 데스크톱은 hovering(카드에 마우스가 올라감)일 때만, 모바일은 화면에 절반 이상 보일 때만 재생
 * - mode="slide": 슬라이드가 열려 있는 동안 자동 재생 (상세 슬라이드)
 */
export default function DemoVideo({ demo, alt, mode = 'card', hovering = false, className = '' }) {
  const videoRef = useRef(null);
  const reduced = usePrefersReducedMotion();
  const [inView, setInView] = useState(false);
  // 포스터도 카드가 화면 근처(300px)에 올 때 받는다 → 첫 화면 용량에 안 들어감. 슬라이드는 바로
  const [near, setNear] = useState(mode === 'slide');
  const [hoverDevice] = useState(canHover);
  const base = `/demos/${demo.id}`;
  const poster = `${base}-poster.jpg`;

  useEffect(() => {
    const el = videoRef.current;
    if (!el || near) return undefined;
    if (!('IntersectionObserver' in window)) {
      setNear(true);
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => entry.isIntersecting && setNear(true), { rootMargin: '300px 0px' });
    io.observe(el);
    return () => io.disconnect();
  }, [near]);

  // 모바일 카드: 화면에 절반 이상 보이는지 지켜본다
  useEffect(() => {
    const el = videoRef.current;
    if (!el || reduced || mode !== 'card' || hoverDevice || !('IntersectionObserver' in window)) return undefined;
    const io = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.5 });
    io.observe(el);
    return () => io.disconnect();
  }, [reduced, mode, hoverDevice]);

  // 슬라이드는 열려 있는 동안 계속 재생, 카드는 데스크톱=마우스 올림 · 모바일=화면에 보임
  const shouldPlay = !reduced && (mode === 'slide' || (hoverDevice ? hovering : inView));

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (shouldPlay) {
      const p = el.play();
      if (p && p.catch) p.catch(() => {}); // 자동 재생이 막혀도 포스터가 남는다
    } else if (!el.paused) {
      el.pause();
    }
  }, [shouldPlay]);

  const classes = `demo-video demo-video-${mode}${demo.portrait ? ' demo-video-portrait' : ''} ${className}`;

  if (reduced) {
    return <img src={poster} alt={alt} className={classes} loading="lazy" width="960" height={demo.portrait ? 844 : 540} />;
  }
  return (
    <video
      ref={videoRef}
      className={classes}
      muted
      loop
      playsInline
      preload="none"
      poster={near ? poster : undefined}
      aria-label={alt}
      disablePictureInPicture
    >
      <source src={`${base}.webm`} type="video/webm" />
      <source src={`${base}.mp4`} type="video/mp4" />
    </video>
  );
}
