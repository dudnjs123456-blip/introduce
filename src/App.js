import React, { useState, useEffect, useRef } from 'react';
import './App.css';
import UpdateLog from './components/UpdateLog';
import HeroProcess from './components/HeroProcess';
import StatsCard from './components/StatsCard';
import NightSky from './components/NightSky';
import Runner from './components/Runner';
import CodeReview from './components/CodeReview';
import ProjectCard from './components/ProjectCard';
import DemoVideo from './components/DemoVideo';
import CodeSlide from './components/CodeSlide';
import AiWorkflow from './components/AiWorkflow';
import { droneBusinessPlanSlides } from './data/droneBusinessPlan';
import { DEMO_VIDEOS } from './data/demos';
import { CODE_PROJECTS } from './data/codeHighlightsIndex';

// 핵심 코드가 있는 프로젝트는 마지막 "links" 슬라이드 앞에 "핵심 코드" 슬라이드를 끼우고 번호를 하나씩 민다
function withCodeSlide(project) {
  const linksAt = project.slides.findIndex((s) => s.type === 'links');
  if (!CODE_PROJECTS.includes(project.id) || linksAt < 0) return project.slides;
  const links = project.slides[linksAt];
  const m = links.title.match(/^(\d+)\.\s*(.*)$/);
  const codeTitle = m ? `${m[1]}. 핵심 코드` : '핵심 코드';
  const linksTitle = m ? `${Number(m[1]) + 1}. ${m[2]}` : links.title;
  return [
    ...project.slides.slice(0, linksAt),
    { type: 'code', title: codeTitle, projectId: project.id },
    { ...links, title: linksTitle },
    ...project.slides.slice(linksAt + 1),
  ];
}

// 드론 프로젝트: 개발 슬라이드 12장 뒤에 사업계획 슬라이드를 넣고, 기술 스택·링크는 맨 뒤에 둔다
const DRONE_PLAN_SLIDES = droneBusinessPlanSlides(13);
const DRONE_TAIL_NO = 13 + DRONE_PLAN_SLIDES.filter((s) => s.type !== 'title').length;

// 기술 스택: 기술마다 실제로 쓴 프로젝트를 함께 적는다
const SKILL_GROUPS = [
  {
    title: 'Languages',
    items: [
      ['TypeScript', '드론 · 용의자 · Together · EYWA'],
      ['JavaScript (ES6+)', '법령 진단 · 알바툰 · 포트폴리오'],
      ['HTML · CSS', '모든 프로젝트'],
    ],
  },
  {
    title: 'Frontend',
    items: [
      ['React', '용의자 · 알바툰 · 포트폴리오'],
      ['Next.js', '드론 · 법령 진단 · Together · EYWA'],
      ['Three.js · React Three Fiber', 'Together · 드론'],
      ['Tailwind CSS', '드론 · EYWA'],
      ['zustand', '드론'],
      ['Redux Toolkit · React Router', '알바툰'],
    ],
  },
  {
    title: 'Backend · Data · 실시간',
    items: [
      ['Node.js', '용의자 · 알바툰 · 법령 진단'],
      ['Express', '용의자 · 알바툰'],
      ['Socket.IO', '용의자 · 알바툰'],
      ['Supabase · PostgreSQL', 'Together · EYWA'],
      ['Supabase Realtime · WebRTC', 'Together'],
      ['MySQL', '알바툰'],
      ['Claude API', 'Together · 용의자'],
    ],
  },
  {
    title: 'Tools · 배포 · 테스트',
    items: [
      ['Claude Code (AI 협업 개발)', '모든 프로젝트'],
      ['Vercel', '드론 · 법령 진단 · Together · 포트폴리오'],
      ['Render', '용의자'],
      ['Vitest', '드론'],
      ['Git · GitHub', '모든 프로젝트'],
    ],
  },
];

// 발표형 슬라이드 스타일(큰 글씨, 화면 캡처 크기 고정)을 쓰는 프로젝트
const PRESENTATION_PROJECTS = ['eywa', 'ironfist'];

// 포트폴리오 안에서 바로 플레이: 누르기 전에는 서버를 깨우지 않도록 iframe 을 늦게 띄운다
const PlaySlide = ({ slide }) => {
  const [started, setStarted] = useState(false);
  return (
    <div className="slide slide-play">
      <h3 className="slide-title-sm">{slide.title}</h3>
      <p className="slide-text">{slide.content}</p>
      <div className="play-phone">
        {started ? (
          <iframe src={slide.url} title={slide.title} allow="clipboard-write" />
        ) : (
          <button type="button" className="play-start" onClick={() => setStarted(true)}>
            <span className="play-start-icon" aria-hidden="true">▶</span>
            <span>여기서 바로 플레이</span>
            <small>첫 접속은 서버가 깨어나는 데 1분쯤 걸릴 수 있어요</small>
          </button>
        )}
      </div>
      <div className="project-detail-links">
        <a href={slide.url} target="_blank" rel="noopener noreferrer" className="btn-modal-link">새 창에서 열기 (친구에게 방 코드 공유)</a>
      </div>
    </div>
  );
};

// 프로젝트 상세 모달: 기본 정보 ↔ 슬라이드 보기. Esc 키나 바깥 클릭으로 닫힌다.
const ProjectDetailModal = ({ projects, selectedProjectId, initialSlide, onClose }) => {
  const baseProject = projects.find(p => p.id === selectedProjectId);
  const project = baseProject ? { ...baseProject, slides: withCodeSlide(baseProject) } : null;
  const demo = baseProject ? DEMO_VIDEOS[baseProject.id] : null;

  const [currentView, setCurrentView] = useState('simple');
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0);

  useEffect(() => {
    // 카드의 "코드 보기" 버튼으로 열면 바로 핵심 코드 슬라이드로 간다
    const codeAt = initialSlide === 'code' && project ? project.slides.findIndex((s) => s.type === 'code') : -1;
    setCurrentView(codeAt >= 0 ? 'slideshow' : 'simple');
    setCurrentSlideIndex(Math.max(codeAt, 0));

    // Escape 키를 누르면 모달을 닫는 이벤트 리스너 함수 정의
    const handleEscape = (event) => {
      if (event.key === 'Escape') {
        onClose(); // 모달 닫기 함수 호출
      }
    };

    document.addEventListener('keydown', handleEscape);

    return () => {
      document.removeEventListener('keydown', handleEscape);
    };
    // project 는 렌더마다 새로 만들어지므로 의존성에서 뺀다 (selectedProjectId 로 충분)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [selectedProjectId, initialSlide, onClose]);

  // 모달 외부 클릭 시 닫기 핸들러
  const handleOverlayClick = (event) => {
    // 이벤트 타겟(실제로 클릭된 요소)이 현재 타겟(이벤트 리스너가 달린 요소 = .modal-overlay)과 같으면
    // 즉, 모달의 내용이 아닌 오버레이 부분을 직접 클릭했을 때만 모달을 닫습니다.
    if (event.target === event.currentTarget) {
      onClose();
    }
  };



  // 프로젝트를 찾지 못하거나 슬라이드가 없는 경우 처리
  if (!project) {
    return null; 
  }

  const hasSlides = project.slides && project.slides.length > 0;
  const currentSlide = hasSlides ? project.slides[currentSlideIndex] : null;
  const totalSlides = hasSlides ? project.slides.length : 0;

  const handleNextSlide = () => {
    setCurrentSlideIndex((prevIndex) => Math.min(prevIndex + 1, totalSlides - 1));
  };

  const handlePrevSlide = () => {
    setCurrentSlideIndex((prevIndex) => Math.max(prevIndex - 1, 0));
  };

  return (
    // ✨ 이 div에 onClick 핸들러를 추가합니다. ✨
    <div className="modal-overlay" onClick={handleOverlayClick}>
      <div className="modal-content">
        {/* 모달 닫기 버튼 */}
        <button className="modal-close-btn" onClick={onClose} aria-label="프로젝트 상세 닫기">
          <span aria-hidden="true">×</span>
        </button>
        
        {currentView === 'simple' ? (
          // ==============================
          // 💡 기본 상세 정보 뷰 (Simple Detail View) 💡
          // ==============================
          <div className="simple-detail-view">
            <h2 className="modal-title">{project.name}</h2>
            {project.thumbnail && <img src={project.thumbnail} alt={project.name} className="project-detail-image" />}
            
            <p className="project-detail-description">{project.description}</p>
            
            {project.fullDescription && (
              <div className="project-detail-full-description">
                <h4>상세 개요</h4>
                <p>{project.fullDescription}</p>
              </div>
            )}

            {hasSlides && (
              <button className="btn-primary view-slideshow-btn" onClick={() => setCurrentView('slideshow')}>
                PPT 형태로 보기
              </button>
            )}

            {/* 하단 '돌아가기' 버튼 (모달 전체 닫기) */}
            {/* <button className="modal-close-btn bottom-close-btn" onClick={onClose}>프로젝트 목록으로 돌아가기</button> */}
          </div>
        ) : (
          // ==============================
          // 💡 슬라이드 뷰어 (Slideshow View) 💡
          // ==============================
          <div className={`slideshow-view${PRESENTATION_PROJECTS.includes(project.id) ? ' eywa-presentation' : ''}`}>
            <div className="slideshow-header">
              <button className="back-to-detail-btn" onClick={() => setCurrentView('simple')}>
                <span aria-hidden="true">←</span> 기본 정보
              </button>
            </div>
            <h2 className="modal-title slide-present-title">{project.name} - 상세 발표</h2>

            <div className="project-slide-viewer">
              {/* 각 슬라이드 페이지 렌더링 */}

{currentSlide.type === 'title' && (
    <div className="slide slide-title-page">
      <h2 className="slide-main-title">{currentSlide.title}</h2>
      <p className="slide-subtitle">{currentSlide.subtitle}</p>
      {demo && (
        <>
          <DemoVideo key={demo.id} demo={demo} mode="slide" alt={`${project.name} 데모: ${demo.label}`} />
          <p className="slide-video-caption">{demo.label}</p>
        </>
      )}
    </div>
)}
{currentSlide.type === 'code' && (
    <CodeSlide title={currentSlide.title} projectId={currentSlide.projectId} />
)}
      {currentSlide.type === 'image_text' && (
                <div className="slide slide-image-text">
                  <h3 className="slide-title-sm">{currentSlide.title}</h3>
                  
                  {currentSlide.video && DEMO_VIDEOS[currentSlide.video] ? (
                    <DemoVideo key={currentSlide.video} demo={DEMO_VIDEOS[currentSlide.video]} mode="slide" alt={DEMO_VIDEOS[currentSlide.video].label} />
                  ) : Array.isArray(currentSlide.images) && currentSlide.images.length > 0 ? (
                    <div className="multi-image-container">
                      {currentSlide.images.map((imgSrc, index) => (
                        <img 
                          key={index}
                          src={imgSrc}
                          alt={`${currentSlide.title}-${index}`}
                          className={`slide-image ${currentSlide.imageClassName || ''}`}
                          onClick={() => window.open(imgSrc, '_blank')} // ✨ 이미지 클릭 시 새 탭 열기 ✨
                          style={{ cursor: 'pointer' }} // ✨ 클릭 가능하다는 시각적 힌트 제공 ✨
                        />
                      ))}
                    </div>
                  ) : (
                    currentSlide.image && ( 
                      <img 
                        src={currentSlide.image} 
                        alt={currentSlide.title} 
                        className={`slide-image ${currentSlide.imageClassName || ''}`} 
                        onClick={() => window.open(currentSlide.image, '_blank')} // ✨ 이미지 클릭 시 새 탭 열기 ✨
                        style={{ cursor: 'pointer' }} // ✨ 클릭 가능하다는 시각적 힌트 제공 ✨
                      />
                    )
                  )}

      <p className={`slide-text ${currentSlide.contentClassName || ''}`} dangerouslySetInnerHTML={{ __html: currentSlide.content }}></p>
                </div>
              )}
{currentSlide.type === 'text' && (
    <div className="slide slide-text-only">
      <h3 className="slide-title-sm">{currentSlide.title}</h3>
      {currentSlide.content.split('\n').map((line, index) => ( // 줄바꿈 처리
        <p key={index} className="slide-text-line">{line}</p>
      ))}
    </div>
)}
              {currentSlide.type === 'tech_stack' && (
                <div className="slide slide-tech-stack">
                  <h3 className="slide-title-sm">{currentSlide.title}</h3>
                  <div className="slide-tech-list">
                    {project.techStack.map((tech, idx) => (
                      <span key={idx} className="tech-tag">{tech}</span>
                    ))}
                  </div>
                  <p className="slide-text">{currentSlide.content}</p>
                </div>
              )}
              {currentSlide.type === 'gallery' && (
                <div className="slide slide-gallery">
                  <h3 className="slide-title-sm">{currentSlide.title}</h3>
                  {currentSlide.content && <p className="slide-text">{currentSlide.content}</p>}
                  <div className={`gallery-strip ${currentSlide.galleryClassName || ''}`}>
                    {currentSlide.items.map((item, index) => (
                      <figure key={item.image} className="gallery-item">
                        <img src={item.image} alt={item.caption} onClick={() => window.open(item.image, '_blank')} />
                        <figcaption><strong>{index + 1}. {item.caption}</strong><span>{item.text}</span></figcaption>
                      </figure>
                    ))}
                  </div>
                </div>
              )}
              {currentSlide.type === 'play' && (
                <PlaySlide key={currentSlideIndex} slide={currentSlide} />
              )}
              {currentSlide.type === 'links' && (
                <div className="slide slide-links">
                  <h3 className="slide-title-sm">{currentSlide.title}</h3>
                  <p className="slide-text">{currentSlide.content}</p>
                  <div className="project-detail-links">
                    {project.github && <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-modal-link">GitHub</a>}
                    {project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn-modal-link">{project.demoLabel || '플레이해 보기'}</a>}
                  </div>
                </div>
              )}
            </div>

            {/* 슬라이드 네비게이션 */}
            <div className="slide-navigation">
              <button onClick={handlePrevSlide} disabled={currentSlideIndex === 0} className="slide-nav-btn">
                <span aria-hidden="true">←</span><span>이전</span>
              </button>
              <span className="slide-counter"><strong>{String(currentSlideIndex + 1).padStart(2, '0')}</strong><span> / {String(totalSlides).padStart(2, '0')}</span></span>
              <button onClick={handleNextSlide} disabled={currentSlideIndex === totalSlides - 1} className="slide-nav-btn">
                <span>다음</span><span aria-hidden="true">→</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};


// =============================================================
// 🚀 메인 App 컴포넌트 🚀
// =============================================================
function App() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedProjectId, setSelectedProjectId] = useState(null); 
  const [initialSlide, setInitialSlide] = useState(null); // "code": 카드의 코드 보기 버튼으로 열었을 때
    const contentRefs = useRef([]);
  let currentRefIndex = 10; // 첫 About 섹션에서 사용하는 0-9번 ref 다음 인덱스

useEffect(() => {
    const observer = new IntersectionObserver(
        (entries, obs) => {
            entries.forEach((entry) => {
                if (entry.isIntersecting) {
                    entry.target.classList.remove('is-exiting-left', 'is-exiting-right');
                    entry.target.classList.add('is-visible');
                    // 한 번 나타난 내용은 계속 보이게 둔다 (좌우로 빠지는 연출이 있는 소개 문단만 계속 지켜본다)
                    if (!entry.target.classList.contains('about-intro')) obs.unobserve(entry.target);
                } else {
                    entry.target.classList.remove('is-visible');
                    if (entry.target.classList.contains('about-intro')) {
                        const exitsAboveViewport = entry.boundingClientRect.top < entry.rootBounds.top;
                        entry.target.classList.toggle('is-exiting-left', exitsAboveViewport);
                        entry.target.classList.toggle('is-exiting-right', !exitsAboveViewport);
                    }
                }
            });
        },
        {
            root: null,
            rootMargin: '0px',
            threshold: 0.1
        }
    );

    // ✨✨✨ Netlify 로그와 ESLint 에러 해결을 위한 핵심 수정 부분 ✨✨✨
    // contentRefs.current의 현재 값을 캡처합니다.
    // ref 번호에 빠진 요소가 있어도 화면에 안 나타나는 일이 없도록, 페이지의 .content-item을 모두 함께 지켜본다
    const refsSnapshot = Array.from(new Set([
        ...contentRefs.current.filter(el => el !== null),
        ...document.querySelectorAll('.content-item:not(.is-visible)'),
    ]));

    refsSnapshot.forEach((el) => {
        observer.observe(el);
    });

    return () => {
        // 클린업 함수에서 캡처된 refsSnapshot을 사용합니다.
        refsSnapshot.forEach(el => {
            observer.unobserve(el);
        });
        observer.disconnect();
    };
}, []); // 의존성 배열은 비워두는 것이 이 로직에는 맞습니다.




  const projectsData = [
    {
      id: 'drone',
      name: '프로젝트 1: 드론 배송 3D 시뮬레이터',
      featured: true,
      result: '피크 운항 이격 위반 0건 · 테스트 142개',
      thumbnail: '/thumbs/drone.jpg',
      description: '아파트 단지에서 드론 16대가 건물·비행금지구역·바람을 피해 음식을 배송하는 과정을 브라우저에서 3D로 시뮬레이션하고, 구간별 시간과 안전 지표를 측정합니다.',
      fullDescription: '드론 배송이 실제로 쓸 만한지는 "드론이 날 수 있는가"보다 "가게에서 문 앞까지 몇 분 걸리고, 여러 대가 동시에 날 때 안전한가"에 달려 있습니다. 이 질문에 숫자로 답하려고, 가상 아파트 단지에서 배송 전 과정을 재현하는 3D 시뮬레이터를 만들었습니다.\n\n먼저 목표·기술 스택·설계 원칙·기본 수치·마일스톤(M1~M6)·하지 않을 것을 담은 기획 문서를 직접 작성했습니다. 그 문서를 바탕으로 AI(Claude Code)와 폴더 구조와 핵심 타입을 먼저 합의한 뒤, 마일스톤을 하나씩 구현하고 끝날 때마다 실행 결과를 보고받아 확인한 다음 넘어가는 방식으로 진행했습니다.\n\n드론은 3D 격자 위 A* 경로 탐색으로 건물과 비행금지구역을 피하고, 시간-공간 예약 테이블로 서로 15m 이상 떨어져 날도록 출발 시각·고도·패드를 배정받습니다. 가게의 조리·포장과 직원이 옥상 도크까지 운반하는 과정, 임시 비행금지구역·크레인·헬기·통신 두절 같은 돌발 상황 6종과 대응 정책, 고도에 따라 세지는 바람·돌풍·빌딩풍과 비·추위·안개의 영향까지 넣었습니다.\n\n이후 측정 결과를 보고 운영 구조를 바꿨습니다. 스테이션 배송원 대기열과 대시보드(M6), 드라이브스루처럼 가게 옥상 패드에 전속 드론을 두고 바쁘면 공유 드론이 지원하는 "드론 스루"(M7), 가구 발코니 도크로 바로 가져다주는 직배송(M8)까지 넣었고, 그 과정에서 코너 과속으로 건물에 부딪히는 문제 같은 숨은 안전 결함을 측정으로 찾아 고쳤습니다.\n\n시뮬레이션 로직은 화면과 완전히 분리해, 나중에 실제 드론 비행 소프트웨어(PX4 SITL·Gazebo)로 바꿔 끼울 수 있게 설계했습니다. TypeScript 약 1만 5천 줄, 테스트 142개를 작성했습니다.\n\n시뮬레이터를 만들면서 드론 배송 운영 관제 소프트웨어 창업도 구상하고 있습니다. 문제·시장·비즈니스 모델·실행 계획·규제 과제는 "PPT 형태로 보기"의 사업계획 슬라이드에 정리했습니다.',
      techStack: ['Next.js', 'TypeScript', 'React Three Fiber', 'Three.js', 'zustand', 'Tailwind CSS', 'Vitest', 'Vercel', 'Claude Code'],
      github: 'https://github.com/dudnjs123456-blip/drone-delivery-sim',
      demo: 'https://drone-delivery-sim-tau.vercel.app',
      demoLabel: '시뮬레이터 써 보기',
      cardDemoLabel: '바로가기',
      slides: [
        { type: 'title', title: '드론 배송 3D 시뮬레이터', subtitle: '가게에서 단지 스테이션까지, 드론 배송 전 과정을 3D로 재현하고 측정 · 기획 문서 기반 AI 협업 개발' },
        { type: 'text', title: '1. 프로젝트 개요', content: '도심 아파트 단지에서 드론 여러 대가 장애물과 바람을 피해 음식을 배송하는 과정을 웹 브라우저에서 3D로 시뮬레이션합니다.\n핵심은 보기 좋은 화면이 아니라 측정입니다. 주방 대기·조리·포장·도크까지 운반·적재·비행·문 앞 인계 같은 구간별 시간과, 드론 사이 최소 거리·비행금지구역 침범·추락 같은 안전 지표를 기록합니다.\n돌발 상황과 날씨를 원하는 시점에 넣어 보면서 "이 조건에서도 실제로 운영할 수 있는가"를 확인하는 도구입니다.' },
        { type: 'image_text', title: '2. 실제 화면: 운항 관제', image: '/drone-ops.jpg', imageClassName: 'eywa-screen-image', content: '아파트 13개 동, 상가 3개, 가게 4곳, 옥상 도크 2곳, 착륙 스테이션 2곳, 비행금지구역 1곳으로 이루어진 가상 단지입니다. 파란 선은 드론마다 A*로 찾은 경로이고, 라벨에 비행 단계와 배터리가 나옵니다. 오른쪽 패널에서 주문을 넣거나 분당 N건의 피크 주문을 켜고, 주문 진행 단계, 가게별 조리 현황, 운항 중 드론 수와 이격 위반 횟수를 실시간으로 봅니다.' },
        { type: 'text', title: '3. 기획 문서', content: '개발 전에 기획 문서를 직접 작성해 AI에게 전달했습니다.\n• 목표: 가게 → 옥상 도크 → 비행 → 단지 스테이션 → 문 앞 인계까지 구간별 배송 시간 측정\n• 설계 원칙: 시뮬레이션 로직과 화면을 완전히 분리하고 SimEngine 인터페이스를 두어 나중에 PX4 SITL·Gazebo로 교체 가능하게, 50ms 고정 간격 + 1·5·20배속, 모든 수치는 config.ts 한 곳에서 관리, 단위는 미터·초\n• 기본 수치: 순항 40km/h, 가속도 2m/s², 상승·하강 3m/s, 순항 고도 60m·최대 150m(국내 고도 제한), 비행 20분, 평균 풍속 10m/s·돌풍 15m/s 이상이면 운항 중단\n• 마일스톤 M1~M6과, 하지 않을 것(실제 드론 연동·지도 API·로그인·서버 DB)\n• 진행 규칙: 폴더 구조와 핵심 타입을 먼저 제안받아 승인, 마일스톤마다 실행 방법과 결과를 보고받고 확인한 뒤 다음 단계로' },
        { type: 'text', title: '4. 개발 절차', content: '기획 문서의 마일스톤을 하나씩 구현하고, 직접 실행해 본 뒤 다음 단계로 넘어갔습니다.\n• 11/23 설계 합의(폴더 구조·핵심 타입) → M1 3D 단지 → M2 드론 1대 비행 → M3 3D A* 경로 탐색\n• 11/24 M4 드론 16대 동시 운항과 시간-공간 예약, 돌발 상황 6종과 1인칭 시점, 가게 조리·운반 과정\n• 11/25 "넣어도 반응이 없다"는 피드백에 원클릭 시나리오 추가, M5 바람·날씨와 자유 비행 카메라\n• 11/27 M6 스테이션 배송원 대기열·대시보드, M7 가게 전속 + 공유 드론 "드론 스루"\n• 11/30 M8 발코니 도크 직배송, 바람 기준을 넘으면 스테이션으로 전환' },
        { type: 'text', title: '5. 경로 탐색과 충돌 회피', content: '공중을 5m × 5m × 10m 칸으로 나눈 3D 격자(약 17만 칸) 위에서 A*로 경로를 찾습니다. 비용은 거리 대신 비행 시간으로 계산해, 위로 넘어갈지 옆으로 돌아갈지를 드론 성능에 맞게 고릅니다. 찾은 경로는 직선으로 이어도 되는 점들을 건너뛰어 웨이포인트를 줄였습니다.\n여러 대가 동시에 날 때는 하늘을 15m 칸 × 1초 단위로 나눈 예약 표를 씁니다. 출발 전에 비행 전체를 미리 계산해 칸을 예약하고, 겹치면 출발을 5초씩 늦추거나 다른 고도(가는 길 60·120m, 오는 길 90m)나 다른 패드를 고릅니다.\n미리 계산한 비행과 실제 비행이 똑같도록 엔진과 예측이 같은 비행 함수를 쓰게 만들었고, 그 결과 바람이 없을 때는 피크 운항에서도 이격 위반 0건, 최소 거리 25m를 유지했습니다.' },
        { type: 'image_text', title: '6. 실제 화면: 돌발 상황 대응', video: 'drone-crane', image: '/drone-hazard.jpg', imageClassName: 'eywa-screen-image', content: '원클릭 시나리오 "지도에 없는 크레인"을 실행한 장면입니다. 드론이 순항에 들어가면 170m 앞에 지도에 없는 110m 타워크레인(노란 기둥)이 나타나고, 카메라가 그 드론을 따라갑니다. 관제 시스템은 크레인을 모르기 때문에 드론 센서 거리에 들어와야 알아챕니다. 대응 정책을 바꿔 다시 실행하면 안전 여부·대응 횟수·배송 성공·소요 시간이 결과 카드로 비교됩니다.' },
        { type: 'image_text', title: '7. 돌발 상황 6종과 1인칭 시점', image: '/drone-fpv.jpg', imageClassName: 'eywa-screen-image', content: '임시 비행금지구역, 지도에 없는 장애물, 비협조 비행체(ADS-B 신호 유무), 배터리 급감, 통신 두절, 스테이션 폐쇄를 즉시 또는 원하는 시각에 넣을 수 있습니다. 종류마다 재경로·복귀·공중 대기·고도 회피·비상착륙·다른 스테이션으로 전환 같은 대응 정책을 고를 수 있고, "관제가 알려 주는 정보는 통신이 있어야 받고, 센서는 탐지 거리 안에서만 본다"는 차이도 넣었습니다. 테스트로 "정면에서 다가오는 비행체는 멈추기만 해서는 못 피한다", "센서 거리가 너무 짧으면 충돌한다" 같은 결과를 확인했습니다. 화면은 드론 1인칭 시점으로, 고도·속도·방위·배터리와 주변 위협이 표시됩니다.' },
        { type: 'text', title: '8. 가게에서 도크까지', content: '배송 시간에서 비행보다 긴 경우가 많은 앞단도 재현했습니다.\n가게마다 조리 시간과 동시에 조리할 수 있는 수가 다르고(치킨 12~18분·10개, 카페 2~5분·3개 등), 포장 인원이 정해져 있습니다.\n포장된 음식은 직원이 가게 앞 → 엘리베이터 → 옥상 도크 선반으로 여러 개씩 들고 옮기고, 선반에 도착한 주문만 드론이 배정받아 패드에서 20초 동안 싣고 이륙합니다.\n주문마다 주방 대기·조리·포장·운반 대기·운반·드론 대기·적재 시각이 남아 구간별 평균을 막대로 보여 주고, 직원 따라가기 카메라로 도크까지 걸어가는 장면을 가까이 볼 수 있습니다.' },
        { type: 'image_text', title: '9. 실제 화면: 바람과 날씨', image: '/drone-weather.jpg', imageClassName: 'eywa-screen-image', content: '북서풍 7m/s를 건 장면입니다. 바람은 고도가 높을수록 세지고(지상 10m 7m/s → 순항 고도 60m 10.4m/s), 무작위 돌풍과 드론마다 다른 난류, 높은 건물 뒤의 빌딩풍 구역(주황색)이 있습니다. 드론은 공기 기준으로 날기 때문에 맞바람이면 느려지고 옆바람은 비스듬히 날아 보정합니다. 오른쪽 "영향 한눈에"에서 배터리 소모 ×1.55, 추위로 줄어든 비행 가능 시간, 맞바람 감속, 경로 이탈, 센서 거리를 쉬운 말로 보여 주고, 운항 중단 기준을 넘으면 새 출발을 멈추고 포장된 주문을 라이더에게 넘깁니다.' },
        { type: 'image_text', title: '10. 드론 스루와 발코니 도크', image: '/drone-thru.jpg', imageClassName: 'eywa-screen-image', content: '측정해 보니 30분 중 비행은 2분이 안 되고, 직원이 도크까지 나르는 4분과 스테이션 배송원 대기가 더 길었습니다. 그래서 운영 구조를 바꿨습니다.\n• 드론 스루: 가게 옥상 패드(자홍)에 전속 드론 2~3대, 주방 해치로 바로 올리고, 가게 드론이 모두 나가면 공유 드론이 지원 → 포장부터 적재까지 4.8분 → 1.3분(분당 2건)\n• 발코니 도크(보급률 50%): 벽에서 20m 떨어진 진입점까지 내려와 초속 1m로 다가가 받침대에 투입 → 같은 30분에 완료 24건 → 46건, 주문부터 문 앞까지 평균 20.1분 → 16.5분\n화면은 카페 옥상의 드론 스루 패드와 적재 칸, 지원 나온 공유 드론입니다.' },
        { type: 'text', title: '11. 바람 속 안전 검증 결과', content: '피크 주문(분당 5건)을 15분 동안 돌려 바람 세기별로 측정했습니다(시드 5개).\n• 무풍: 이격 위반 0회\n• 2·4·6m/s · 돌풍 30%: 충돌 0, 이격 위반 0회. 발코니는 진입점 바람이 돌풍 포함 7m/s를 넘으면 스테이션으로 돌려, 6m/s에서는 모두 스테이션 배송\n• 8m/s · 돌풍 50%(주의 단계): 배송 19~32건, 이격 위반 2~9회, 최소 거리 10~12m, 충돌 없음\n바람에 밀리면 예약대로 날 수 없어서 10초마다 실제 위치로 다시 예약하기, 8초 뒤 가장 가까워질 거리를 계산해 멈춰서 실제로 피할 수 있는 쪽이 양보하기, 한 패드는 한 대만 쓰고 기다리는 드론은 옆으로 비켜서기를 차례로 더했습니다.\n그래도 8m/s 돌풍에서는 15m 기준을 순간적으로 못 지키는 경우가 남았고, 이를 숨기지 않고 "주의 단계에서는 이격 기준을 늘리거나 운항 대수를 줄여야 한다"는 결론으로 정리했습니다.' },
        { type: 'text', title: '12. AI 협업 방식과 배운 점', content: '기획 문서로 목표·원칙·범위를 먼저 정해 두니, AI가 만든 결과가 방향에 맞는지 문서를 기준으로 판단할 수 있었습니다. 마일스톤마다 멈춰서 직접 실행해 보는 규칙 덕분에 문제를 그 단계에서 바로 잡았습니다.\n직접 써 보며 느낀 불편을 그대로 요구사항으로 바꿨습니다. "장애물을 넣어도 반응이 없다"는 원클릭 시나리오와 버린 경로·새 경로 표시로, "보고 싶은 곳을 못 본다"는 자유 비행 카메라로 이어졌습니다.\n바람을 넣자 이격 위반이 생겼고, 안전 여유를 크게 잡으면 배송이 거의 멈춘다는 것도 측정으로 알게 됐습니다. 발코니 직배송을 넣으면서는 원래 비행 코드의 코너 과속(경로에서 16m 이탈)과 바람 속 착륙 판정 오류처럼 숨어 있던 결함이 드러났고, 고치다 새로 만든 버그 때문에 잘못 잰 결과는 버리고 다시 측정했습니다. 시뮬레이터의 가치는 좋은 결과를 보여 주는 데가 아니라 어디서 한계가 오는지 숫자로 보여 주는 데 있다는 점을 배웠습니다.' },
        ...DRONE_PLAN_SLIDES,
        { type: 'tech_stack', title: `${DRONE_TAIL_NO}. 기술 스택`, content: 'Next.js와 React Three Fiber로 3D 화면을, 화면과 분리한 순수 TypeScript 엔진으로 비행·경로 탐색·예약·바람을, zustand로 화면 상태를, Vitest로 테스트 142개를 구현했습니다.' },
        { type: 'links', title: `${DRONE_TAIL_NO + 1}. 직접 써 보기`, content: '아래 링크에서 설치 없이 브라우저로 바로 실행해 볼 수 있습니다. 운항 관제 탭에서 운영 방식(도크 중심 / 가게 전속 / 전속 + 공유)과 발코니 도크 보급률을 바꿔 대시보드 숫자를 비교해 보고, 돌발 상황 탭의 원클릭 시나리오와 날씨 탭의 바람 강함도 눌러 보세요. 전체 코드와 테스트는 GitHub에서 확인할 수 있습니다.' }
      ]
    },
    {
      id: 'ai-law',
      name: '프로젝트 2: AI 법령 코드 진단',
      featured: true,
      result: '진단 시간 50초 → 7.5초 · 법령 25개 정리',
      thumbnail: '/thumbs/ai-law.jpg',
      description: '깃 저장소 주소를 넣으면 코드를 읽어 AI 기본법·개인정보보호법 등 AI 관련 법령에 걸릴 만한 부분을 찾아 주는 웹 서비스입니다.',
      fullDescription: '2026년 1월 22일 AI 기본법이 시행됐지만, 시행 100일이 지나서도 현장에서는 "우리 회사도 대상인가"부터 헷갈린다는 보도가 나왔습니다. 대부분의 진단 도구가 설문에 답하는 방식이라, 실제 서비스 코드가 어떤지는 회사가 스스로 판단해야 했습니다.\n\n그래서 설문 대신 코드를 직접 읽는 진단 서비스를 만들었습니다. 깃 저장소 주소를 넣으면 서버가 코드를 내려받아 읽고, 실행 중에 생성형 AI를 부르는 곳, 그 결과가 보이는 화면, 그 화면의 AI 표시 문구, 로그인 기능과 개인정보 처리방침 유무를 찾아 법령별로 판정합니다. 판정은 미리 정한 규칙으로 하기 때문에 같은 코드면 항상 같은 결과가 나오고, 결과마다 어느 파일 몇 번째 줄이 근거인지 보여 줍니다.\n\n국내외 AI 관련 법령과 정부 가이드라인 25개를 정리해 함께 보여 주고, 코드가 없는 회사를 위해 질문 7개로 진단하는 화면도 넣었습니다. 받은 코드는 실행하지 않고 읽기만 하며 진단이 끝나면 바로 지웁니다. 아이디어를 고르는 시장 조사부터 법령 조사, 진단 엔진, 서버, Vercel 배포까지 AI(Claude Code)와 협업해 진행했습니다.',
      techStack: ['Next.js', 'Node.js', 'JavaScript', '정적 분석', 'GitHub API', 'Vercel', 'Claude Code'],
      github: 'https://github.com/dudnjs123456-blip/ai-law-scanner',
      demo: 'https://ai-law-scanner.vercel.app',
      demoLabel: '서비스 써 보기',
      cardDemoLabel: '바로가기',
      slides: [
        { type: 'title', title: 'AI 법령 코드 진단', subtitle: '깃 저장소 코드로 AI 관련 법령 위반 가능성을 찾는 서비스 · AI 협업 개발' },
        { type: 'text', title: '1. 프로젝트 개요', content: '2026년 1월 AI 기본법이 시행되면서 AI 서비스를 운영하는 회사는 AI 사용 사실을 알리고 생성물에 표시해야 합니다.\n하지만 중소기업과 스타트업은 "우리도 대상인가"부터 판단하기 어렵고, 기존 진단은 대부분 설문 방식입니다.\n그래서 깃 저장소 주소만 넣으면 실제 코드를 읽고, 법령별로 걸릴 만한 부분과 그 근거가 되는 코드 줄, 고치는 방법을 보여 주는 서비스를 만들었습니다.' },
        { type: 'image_text', title: '2. 실제 화면: 코드 진단', image: '/ai-law-scan.jpg', imageClassName: 'eywa-screen-image', content: '깃 주소를 넣고 진단하기를 누르면 법령별로 위반 가능성 높음·검토 필요·확인 필요·조치 확인됨·해당 가능성 낮음 다섯 단계로 판정합니다. 각 항목에는 근거가 된 파일과 줄이 GitHub 링크로 붙고, 그 줄의 코드와 고치는 방법이 함께 나옵니다. 화면의 예시는 직접 만든 게임 Together를 진단한 결과입니다.' },
        { type: 'text', title: '3. 진단 방식', content: '진단은 AI가 그때그때 판단하는 방식이 아니라, 미리 정한 규칙으로 합니다.\n① 코드에서 OpenAI·Claude·Gemini 같은 생성형 AI SDK와 API 주소를 찾아, 개발용 스크립트와 실제 서비스 코드를 구분합니다.\n② 서버의 AI 호출 경로(예: /api/npc-chat)를 부르는 화면 파일까지 따라가서, 그 화면에 "AI가 만든" 같은 표시 문구가 있는지 확인합니다.\n③ 로그인 기능, 개인정보 처리방침, 사용자 입력이 해외 AI 서버로 가는지, 이미지·음성 생성 여부를 함께 모아 법령별 조건에 맞춰 판정합니다.\n같은 코드면 항상 같은 결과가 나오고, 모든 판정에 근거 줄이 남습니다. 사업자 여부나 해외 서비스 여부처럼 코드로 알 수 없는 것은 "확인 필요"로 따로 표시합니다.' },
        { type: 'image_text', title: '4. 실제 화면: AI 법령 모음', image: '/ai-law-laws.jpg', imageClassName: 'eywa-screen-image', content: 'AI 기본법, 개인정보보호법, 딥페이크 처벌법, 아청법, 부정경쟁방지법, 저작권법, 표시광고법 같은 핵심 법령부터 분야별 법령, 정부 가이드라인, EU·미국·중국·일본 법령까지 25개를 정리했습니다. 법령마다 핵심 의무, 위반하면 받는 제재, 코드 진단으로 어디까지 확인할 수 있는지, 출처를 함께 보여 줍니다.' },
        { type: 'text', title: '5. 서버와 보안', content: '서버는 GitHub API로 최신 커밋을 확인하고, 그 커밋의 코드를 압축 파일로 받아 임시 폴더에 풉니다.\n남이 보낸 코드를 다루기 때문에 코드는 설치하거나 실행하지 않고 읽기만 하며, 심볼릭 링크처럼 저장소 밖을 가리킬 수 있는 항목은 풀지 않고, 진단이 끝나면 바로 지웁니다.\n저장소 크기, 내려받는 양, 파일 수, 1분당 요청 횟수도 제한했습니다.\n처음에는 3D 모델과 음성 파일이 많은 저장소(약 95MB)가 크기 제한에 걸렸는데, 진단에는 소스 코드만 필요하다는 점에 맞춰 소스와 설정 파일만 내용을 풀고 나머지는 파일 이름만 남기도록 바꿨습니다.\n로컬에서 약 50초 걸리던 진단은 단계별 시간을 재서 받으면서 풀던 방식을 다 받고 한 번에 푸는 방식으로 바꿨고, Vercel 배포 후에는 7.5초로 줄었습니다.' },
        { type: 'text', title: '6. 오탐을 줄인 과정', content: '실제 저장소로 돌려 보면서 규칙이 잘못 잡은 사례를 하나씩 고쳤습니다.\n• 게임 속 약국 NPC의 "처방전 있으세요?" 인사말이 보건의료 AI 단서로 잡힘 → 고영향 AI 단서는 AI를 부르는 코드와 그 코드가 가져다 쓰는 파일 안에서만 찾도록 변경\n• NPC 대사 규칙의 "괄호 지문"이 지문 인식(생체인식)으로 잡힘 → "지문 인식·등록"처럼 구체적인 표현만 인정\n• 포트폴리오 소개글의 "ElevenLabs로 만든 목소리"가 AI 음성 사용으로 잡힘 → 개발용 AI 도구 흔적은 주석과 파일 이름에서만 세고, 화면 글자는 제외\n고칠 때마다 같은 상황을 담은 테스트 코드를 만들어, 고친 뒤에도 기존 진단 결과가 바뀌지 않는지 함께 확인했습니다.' },
        { type: 'text', title: '7. 실제 적용: Together 진단', content: '직접 만든 게임 Together를 진단해 실제로 고쳐야 할 문제를 찾았습니다.\n• NPC 대사를 Claude가 만드는데 대화창에 AI 안내가 없음 (AI 기본법 제31조)\n• 회원가입·로그인이 있는데 개인정보 처리방침이 없음 (개인정보보호법 제30조)\n• 플레이어가 NPC에게 입력한 글이 해외 AI 서버로 전송되는데 국외 이전 안내가 없음 (개인정보보호법 제28조의8)\n개인정보 문제 두 건은 진단 범위를 AI 기본법에서 관련 법령 전체로 넓히면서 새로 찾은 것입니다. 반대로 미리 만들어 둔 그림·음성 에셋은 정부 가이드라인에 따라 표시 의무 대상이 아닐 가능성이 높다고 구분했습니다.' },
        { type: 'image_text', title: '8. 실제 화면: 질문으로 진단', image: '/ai-law-survey.jpg', imageClassName: 'eywa-screen-image', content: '코드가 없거나 공개하기 어려운 회사를 위해 질문 7개로 진단하는 화면입니다. AI 기능 운영 여부, 고객 제공 여부, 생성형 여부, 실사 수준 여부, 고영향 분야, 사람의 최종 검토, 해외 회사 여부에 답하면 의무별 판정과 해야 할 일이 바로 바뀌고, 결과 요약을 복사할 수 있습니다.' },
        { type: 'text', title: '9. AI 협업 방식과 배운 점', content: 'Claude Code와 함께 창업 아이템을 찾는 것부터 시작했습니다. 리뷰 답글 자동화처럼 이미 플랫폼이 무료로 제공하는 아이템은 조사 결과를 보고 접었고, AI 기본법 시행이라는 시점과 "코드로 근거를 보여 준다"는 차별점이 있는 지금의 방향을 골랐습니다.\n먼저 Together를 손으로 진단해 보고, 그 과정을 규칙으로 옮긴 다음, 실제 저장소로 돌려 오탐을 고치는 순서로 진행했습니다.\n규칙 기반 진단은 근거를 정확히 설명할 수 있지만 규칙에 없는 것은 놓친다는 한계가 있고, 오탐은 실제 코드로 돌려 봐야 보인다는 것을 배웠습니다. 법률 판단은 자문이 아닌 실무 준비용 참고 자료라는 점을 화면에도 분명히 밝혔습니다.' },
        { type: 'tech_stack', title: '10. 기술 스택', content: 'Next.js와 Node.js로 진단 서버를, 외부 패키지 없이 직접 만든 정적 분석 엔진으로 법령별 판정을, GitHub API로 저장소 내려받기를, Vercel로 배포를 구현했습니다.' },
        { type: 'links', title: '11. 직접 써 보기', content: '아래 링크에서 GitHub 공개 저장소 주소를 넣어 바로 진단해 볼 수 있고, 전체 코드는 GitHub에서 확인할 수 있습니다.' }
      ]
    },
    {
      id: 'suspect',
      name: '프로젝트 3: 오늘 밤의 용의자',
      featured: true,
      result: '자동 플레이 테스트 47개 항목 · 3~4인 실시간',
      thumbnail: '/thumbs/suspect.jpg',
      description: '친구 3~4명이 각자 휴대폰으로 같은 호텔 지도를 돌아다니며 증거를 찾고, AI 증인을 심문하고, 범인을 지목하는 실시간 멀티플레이 추리 웹게임입니다.',
      fullDescription: '마피아나 어몽어스 같은 소셜 추리 게임은 말을 잘하는 사람이 이기기 쉽습니다. "오늘 밤의 용의자"는 말빨이 아니라 증거로 범인이 잡히도록 만든 머더미스터리 게임입니다. 플레이어는 1938년 경성의 호텔 3층을 위에서 내려다보는 2D 지도에서 실시간으로 움직이며 증거를 조사하고, 회의에서 어떤 증거를 공개할지 스스로 고릅니다.\n\n사건마다 고유 규칙이 있고, 첫 사건의 규칙은 "시간 되감기"입니다. 특정 증거가 회의에 공개되면 9:30·9:40·9:50 장면이 열리고, 지도 위에 그 시각 사람들의 얼굴 없는 흔적("검은 가방 · 안경")이 나타납니다. 범인 플레이어는 수사 중 몰래 약병을 치우거나 가짜 증거를 심을 수 있습니다.\n\n벨보이 증인은 Claude API(Haiku)가 연기합니다. 증인이 실제로 보고 들은 것만 사실로 말하고, 범인을 단정하지 않도록 프롬프트를 설계했고, 키가 없거나 호출이 실패하면 미리 써 둔 답변으로 대체해 게임이 멈추지 않게 했습니다.\n\n기술적으로는 서버만 게임을 진행하고, 플레이어마다 "그 사람에게 보여도 되는 정보"만 따로 만들어 보내는 구조가 핵심입니다. 남의 비밀, 범인 여부, 남이 찾은 증거 내용, 다른 방에 있는 사람의 위치는 아예 전송되지 않습니다. 사건 데이터는 코드와 분리된 JSON으로 두어, 나중에 AI가 같은 형식으로 새 사건을 만들 수 있게 했습니다.',
      techStack: ['React', 'TypeScript', 'Vite', 'Node.js', 'Express', 'Socket.IO', 'Claude API', 'Claude Code'],
      github: 'https://github.com/dudnjs123456-blip/tonight-suspect',
      demo: 'https://tonight-suspect.onrender.com',
      slides: [
        { type: 'title', title: '오늘 밤의 용의자', subtitle: '증거로 범인을 잡는 2D 실시간 멀티플레이 머더미스터리 · AI 증인 · AI 협업 개발' },
        { type: 'text', title: '1. 프로젝트 개요', content: '친구 3~4명이 각자 휴대폰 브라우저로 같은 게임방에 들어와, 호텔 3층 지도를 실시간으로 돌아다니며 범인을 찾는 추리 게임입니다.\n마피아·어몽어스와 다른 점은 두 가지입니다. 첫째, 말을 잘하는 사람이 아니라 증거를 잘 모은 사람이 이깁니다. 둘째, 사건마다 고유 규칙이 있고 첫 사건의 규칙은 "시간 되감기"입니다.\n진행 순서는 대기실 → 역할 확인 → 1차 수사(150초) → 회의 → 2차 수사(150초) → 범인 지목 → 진상 공개입니다.' },
        { type: 'gallery', title: '2. 플레이 흐름 한눈에', content: '배포된 실제 사이트에서 휴대폰 화면(390×844)으로 한 판을 진행하며 찍은 화면입니다. 옆으로 넘기고, 누르면 크게 볼 수 있습니다.', items: [
          { image: '/suspect-play-1-entry.jpg', caption: '입장', text: '닉네임을 넣고 방을 만들거나 4자리 방 코드로 참가합니다. 같은 닉네임으로 다시 들어오면 자리를 이어받습니다.' },
          { image: '/suspect-play-2-lobby.jpg', caption: '대기실', text: '방 코드를 친구에게 알려 주고 방장이 시작합니다. 4명이 안 되면 빈자리는 NPC가 채웁니다.' },
          { image: '/suspect-play-3-role.jpg', caption: '역할 카드', text: '나만 보는 인물·알리바이·비밀이 나옵니다. 범인에게는 범인 지령과 공작 방법이 함께 보입니다.' },
          { image: '/suspect-play-4-search.jpg', caption: '수사', text: '지도에서 한 칸씩 움직이며 노란 ?를 조사합니다. 범인만 "약병 치우기" 같은 공작 버튼을 봅니다.' },
          { image: '/suspect-play-5-meeting.jpg', caption: '회의 · 시간 되감기', text: '찾은 증거 중 무엇을 공개할지 고릅니다. 벨보이 진술이 공개되면 9:40 장면의 흔적이 나타납니다.' },
          { image: '/suspect-play-6-end.jpg', caption: '진상 공개', text: '투표 결과와 진범, 범인의 공작, 모든 인물의 비밀이 한 번에 공개됩니다.' }
        ] },
        { type: 'image_text', title: '3. 실제 화면: 수사', image: '/suspect-play-4-search.jpg', imageClassName: 'eywa-screen-image', content: '방향 버튼, 키보드, 지도 탭으로 한 칸씩 움직입니다. 내가 있는 방 밖은 어둡게 보이고, 같은 방에 있는 사람만 보입니다. 노란 ? 옆에 가면 "조사하기"가 나오고(증거가 여럿 붙어 있으면 "왼쪽", "오른쪽 위"처럼 방향으로 구분), 먼저 조사한 사람만 내용을 압니다. 이 화면은 범인 시점이라 범인에게만 보이는 "약병 치우기" 버튼이 함께 보입니다. 이미 조사된 곳은 모두에게 "누군가 조사해 간 흔적"으로 표시됩니다. 점선 테두리 인물은 사람이 부족해서 자기 방에 서 있는 NPC입니다.' },
        { type: 'text', title: '4. 증거를 내가 고르는 회의', content: '회의에서는 움직일 수 없고, 내가 찾은 증거를 "회의에 공개"할지 직접 고릅니다. 공개한 증거만 모두에게 보입니다.\n그래서 내 비밀이 드러나는 증거(예: 비서의 장부)를 숨길지, 범인을 잡기 위해 공개할지 고민하게 됩니다. 범인은 수사 중 약병을 치워 다른 사람이 빈 가방만 보게 하거나, 가수의 진주를 특실에 심어 의심을 돌릴 수 있습니다.\n최다 득표자가 범인이면 탐정단 승리, 아니면 범인 승리입니다.' },
        { type: 'image_text', title: '5. 실제 화면: 시간 되감기', image: '/suspect-play-5-meeting.jpg', imageClassName: 'eywa-screen-image', content: '벨보이 진술 메모가 회의에 공개되어 9:40 장면이 열린 모습입니다. 지도 위에 얼굴 없는 흔적 "검은 가방 · 안경"(복도)과 "찻잔 쟁반 · 붉은 드레스"(특실)가 점선 원으로 나타납니다. 누구인지는 알려 주지 않고, 인물의 생김새와 알리바이를 비교해 플레이어가 추리합니다. 9:30·9:50 장면은 각각 다른 증거가 공개되어야 열립니다.' },
        { type: 'text', title: '6. AI 증인 벨보이', content: '린넨실의 벨보이에게는 수사마다 한 번씩 자유롭게 질문할 수 있고, Claude API(Haiku)가 대답합니다.\n• 증인이 실제로 보고 들은 다섯 가지만 사실로 말하고, 모르는 건 얼버무리도록 프롬프트를 설계\n• 범인을 단정하지 않고, 1~3문장 구어체 대사만 출력\n• 프롬프트에 범인 정보를 아예 넣지 않아, 질문으로 속여도 정답이 새지 않음\n• 답은 질문한 사람에게 먼저 한 글자씩 스트리밍하고, 회의에서 모두에게 공개\n• API 키가 없거나 실패하면 키워드 기반 답변으로 대체해 게임이 멈추지 않음' },
        { type: 'text', title: '7. 비밀을 지키는 서버 구조', content: '이 게임은 정보가 새면 바로 망가집니다. 그래서 두 가지 원칙으로 만들었습니다.\n• 서버만 진행: 휴대폰은 "오른쪽으로 한 칸", "이 증거 조사" 같은 의도만 보내고, 서버가 벽·거리·단계·역할을 검사한 뒤 상태를 바꿉니다.\n• 사람마다 다른 화면 정보: 서버가 플레이어마다 보여도 되는 정보만 골라 따로 보냅니다. 남의 비밀, 범인 여부, 남이 찾은 증거 내용, 다른 방 사람의 위치는 아예 전송하지 않습니다.\n방장이 나가도 게임은 계속되고, 같은 방 코드와 닉네임으로 다시 들어오면 자리와 증거가 복구됩니다.' },
        { type: 'image_text', title: '8. 실제 화면: 진상 공개', image: '/suspect-play-6-end.jpg', imageClassName: 'eywa-screen-image', content: '두 사람 모두 박정우를 지목해 탐정단이 이긴 판입니다. 투표가 끝나면 승패, 진상, 범인이 몰래 한 공작, 투표 결과, 모든 인물의 비밀, 모든 증거와 누가 찾고 숨겼는지가 공개됩니다. 방장이 "다시 하기"를 누르면 같은 멤버로 대기실로 돌아갑니다.' },
        { type: 'text', title: '9. AI 협업 방식과 배운 점', content: '게임 규칙, 사건 데이터, 기술 스택, 아키텍처 원칙을 담은 기획서를 먼저 직접 쓰고, Claude Code에게 전달해 구현했습니다.\n특히 "비밀 정보는 당사자에게만 보낸다", "사건은 코드와 분리된 JSON으로 둔다" 같은 원칙을 미리 정해 둔 덕분에, 결과물이 방향에 맞는지 기준을 두고 확인할 수 있었습니다.\n완성 뒤에는 두 사람이 실제 소켓으로 처음부터 끝까지 플레이하는 자동 테스트 47개 항목(벽 통과 차단, 범인 행동 검증, 정보 누출 여부, 재접속 복구 등)과 휴대폰 화면 캡처로 확인했습니다. 실시간 게임은 "무엇을 보여 줄지"보다 "무엇을 보내지 않을지"를 먼저 설계해야 한다는 것을 배웠습니다.' },
        { type: 'play', title: '10. 지금 바로 플레이', url: 'https://tonight-suspect.onrender.com', content: '포트폴리오 안에서 바로 실행됩니다. 혼자 방을 만들어 시작하면 나머지 인물은 NPC가 맡고, 친구와 하려면 새 창으로 열어 방 코드를 공유하세요. 무료 서버라 한동안 접속이 없으면 잠들어 첫 접속에 1분쯤 걸릴 수 있습니다.' },
        { type: 'tech_stack', title: '11. 기술 스택', content: 'React와 Vite로 모바일 세로 화면을, SVG로 지도를, Node.js·Express·Socket.IO로 실시간 서버를, Anthropic SDK(Claude Haiku)로 AI 증인을 구현했고, 서버와 화면이 같은 TypeScript 타입과 지도 규칙을 공유합니다.' },
        { type: 'links', title: '12. 플레이 · 코드 보기', content: '아래 링크에서 바로 플레이할 수 있습니다. 휴대폰이나 브라우저 창 3~4개로 같은 방 코드에 들어오면 됩니다. 무료 서버라 한동안 접속이 없으면 잠들어, 첫 접속은 1분 정도 걸릴 수 있습니다. 전체 코드와 사건 데이터(JSON)는 GitHub 공개 저장소에서 확인할 수 있습니다.' }
      ]
    },
    {
      id: 'eywa',
      name: '프로젝트 4: EYWA 학원 관리 시스템',
      thumbnail: '/thumbs/eywa.jpg',
      description: '학부모가 셔틀 등하원 정보를 확인하고 변경할 수 있도록 실제 운영 흐름을 개선한 학원 관리 시스템입니다.',
      fullDescription: 'EYWA는 학원 운영과 학생·학부모 관리를 위한 웹 시스템입니다. 저는 AI와 협업하며 학부모가 셔틀 노선을 확인하고 탑승 장소를 변경하는 흐름을 중심으로 기능을 구체화하고 개선했습니다.\n\n먼저 학부모 등하원 화면과 계정을 연결하고, 호차별 전체 노선을 확인하는 수정 모달을 구성했습니다. 회차와 정류장을 선택해 변경하는 흐름을 만든 뒤, 화면에만 반영되던 변경을 실제 데이터베이스 저장으로 확장했습니다. 정기 배정 변경, 결석·미탑승 처리와 사유 입력, 수정 이력 기록도 연결해 학부모의 변경 사항을 셔틀 담당자가 확인할 수 있도록 했습니다.\n\n운영 화면에는 변경 내역과 호차별 묶음 보기, 이름·초성 검색을 반영했습니다. 사용자 요구사항을 기능 단위로 나누고 AI와 구현·검토를 반복하면서, 화면 경험뿐 아니라 저장 흐름과 변경 이력까지 함께 다룬 작업입니다.',
      techStack: ['Next.js', 'TypeScript', 'Tailwind CSS', 'Supabase', 'PostgreSQL', 'SQL', 'Claude AI'],
      github: 'https://github.com/BIGSHOL/eywa',
      slides: [
        { type: 'title', title: 'EYWA 학원 관리 시스템', subtitle: '학부모 셔틀 이용 흐름 개선 · AI 협업 개발' },
        { type: 'text', title: '1. 프로젝트 개요', content: 'EYWA는 학원 운영과 학생·학부모 관리를 돕는 웹 시스템입니다.\n저는 그중 학부모가 셔틀 등하원 정보를 확인하고 변경하는 흐름을 중심으로 개선 작업에 참여했습니다.\n목표는 화면에서 선택한 변경이 실제 운영 데이터와 담당자 확인까지 이어지도록 만드는 것이었습니다.' },
        { type: 'text', title: '2. 담당 작업 한눈에 보기', content: '• 학부모 계정과 등하원 화면 연결\n• 호차·회차별 전체 노선 조회 모달 구성\n• 회차와 정류장을 선택하는 탑승 장소 변경 흐름 구현\n• 변경 정보의 실제 DB 저장과 정기 배정 변경 연결\n• 결석·미탑승 사유 입력 및 출발 10분 전 수정 제한\n• 변경 이력 기록과 직원용 변경 내역·검색 화면 구현' },
        { type: 'text', title: '3. 학부모 셔틀 화면 구현', content: '학부모 계정 화면에서 자녀의 요일별 등하원 정보를 확인하도록 연결했습니다.\n호차별 전체 노선과 회차를 모달에서 확인하고, 다른 호차로 전환하거나 회차를 선택해 탑승 장소를 변경하도록 구현했습니다.\n수정 모드에서만 노선 정보를 조회하도록 구성해 평소 화면의 불필요한 데이터 조회를 피했습니다.' },
        { type: 'image_text', title: '4. 실제 화면: 등하원 정보 확인', image: '/eywa-parent-rides.png', imageClassName: 'eywa-screen-image', content: '학부모가 요일별 셔틀 일정과 회차별 정류장을 확인하고, 등원·하원 변경 화면으로 이동하는 흐름입니다.' },
        { type: 'image_text', title: '5. 실제 화면: 호차별 전체 노선', image: '/eywa-shuttle-route.png', imageClassName: 'eywa-screen-image', content: '수정 모달에서 호차와 회차별 노선을 확인하고, 자녀가 탑승하거나 내리는 정류장을 한눈에 볼 수 있습니다.' },
        { type: 'text', title: '6. DB 저장과 변경 규칙', content: '화면에서 선택한 탑승 장소가 새로고침 후에도 유지되도록 변경 내용을 DB에 저장했습니다.\n요일별 정기 배정 변경, 결석, 등원·하원만 타지 않기와 사유 입력을 연결했습니다.\n회차 출발 10분 전부터는 해당 회차의 수정을 막고, 같은 마감 규칙을 화면과 서버에서 확인하도록 했습니다.' },
        { type: 'text', title: '7. 변경 이력과 직원용 관리', content: '변경·취소 때 행위자와 전후 내용을 이력으로 남겨 누가 언제 무엇을 바꿨는지 확인하도록 했습니다.\n직원 화면에 날짜별 변경 내역, 호차별 묶음 보기, 이름 및 초성 검색을 추가했습니다.\n학부모 화면에는 직원 메모와 내부 변경 이력이 전달되지 않도록 조회 범위를 분리했습니다.' },
        { type: 'text', title: '8. AI 협업 방식과 배운 점', content: 'AI와 함께 사용자 요청을 화면 동작, 저장 규칙, 예외 상황으로 나누고 각 단계를 기능으로 구현했습니다.\n초기 화면 중심의 변경 흐름을 실제 저장과 변경 이력까지 확장하며, 제안된 구현을 직접 확인하고 다음 개선점을 정해 반복했습니다.\nAI를 활용하면 아이디어를 빠르게 시험하고 구현할 수 있지만, 문제의 우선순위를 정하고 결과가 사용자 요구에 맞는지 판단하는 책임은 개발자에게 있다는 점을 배웠습니다.' },
        { type: 'tech_stack', title: '9. 기술 스택', content: '프로젝트에서 사용된 기술과 구현 영역입니다.' },
        { type: 'links', title: '10. 저장소', content: '여러 명이 함께 개발하는 팀 저장소입니다. 제가 작업한 학부모 등하원·셔틀 기능은 커밋 기록(작성자: 윤여원)에서 확인할 수 있습니다.' }
      ]
    },
    {
      id: 'ironfist',
      name: '프로젝트 5: Together 웹 3D 격투 RPG',
      thumbnail: '/thumbs/together.jpg',
      description: '브라우저에서 바로 즐기는 3D 격투 RPG입니다. 격투 대전과 서울 동네를 걷는 생활 모드, 집 컴퓨터로 접속하는 몬스터 차원, 실시간 멀티플레이까지 담았습니다.',
      fullDescription: 'Together(옛 이름 IRON FIST)는 설치 없이 웹 브라우저에서 바로 하는 3D 격투 RPG입니다. 1:1 대전, 서울 동네 생활, 집 컴퓨터로 접속하는 몬스터 차원 이야기, 실시간 멀티플레이를 한 게임에 담았습니다. 2026년 10월에 시작해 Vercel에 배포했고, 기획부터 테스트·배포까지 AI(Claude Code)와 협업해 혼자 개발하고 있습니다. 코드는 src 아래 TypeScript 약 6만 8천 줄입니다.\n\n이야기는 주인공이 다른 차원을 게임이라고 믿다가 그 믿음이 깨지는 순서로 짰습니다. 프롤로그에서 정체 모를 그림자에게 쫓겨 벼랑에서 뛰어내리고, 0장에서 의문 수첩을 채우며 이곳이 "서울의 뒷면"이라는 것을 듣습니다. 1장에서는 마법사 노아가 실제 플레이 기록으로 근(根)을 정해 주고, 첫 의뢰에서 고블린 떼에 몰려 쓰러지기 직전 근이 처음 깨어나며, 먼저 온 저편 사람 도하가 흙벽으로 구해 업고 돌아옵니다.\n\n기술의 중심은 세 가지입니다. 같은 입력이면 늘 같은 결과가 나오는 1/60초 고정 간격 격투 엔진, 3D 모델 뼈에서 잰 팔·다리 길이로 실제로 닿을 때만 들어가는 타격 판정, 접속자 한 명의 브라우저가 계산해 나머지에게 나눠 주는 Supabase Realtime 멀티플레이입니다. 동네 NPC와는 Claude API로 자유롭게 대화하고, 사양이 낮은 컴퓨터에서는 화질을 9단계까지 자동으로 낮춥니다.',
      techStack: ['Next.js', 'TypeScript', 'Three.js', 'Supabase', 'Supabase Realtime', 'WebRTC', 'Claude API', 'Vercel'],
      github: 'https://github.com/dudnjs123456-blip/ONE',
      demo: 'https://tekken-web-five.vercel.app',
      slides: [
        { type: 'title', title: 'Together', subtitle: '웹 3D 격투 RPG · 기획부터 배포까지 AI 협업 개발 (진행 중)' },
        { type: 'text', title: '1. 프로젝트 개요', content: '무엇을: 설치 없이 브라우저에서 바로 하는 3D 격투 RPG입니다. 1:1 대전, 서울 동네 생활, 집 컴퓨터로 접속하는 몬스터 차원 이야기, 실시간 멀티플레이를 한 게임에 담았습니다.\n진행: 2026년 10월에 시작해 Vercel에 배포했고, 지금도 기능을 늘리고 있습니다. 기획·구현·테스트·배포를 AI(Claude Code)와 협업해 혼자 진행합니다.\n규모: src 아래 TypeScript 파일 226개, 약 6만 8천 줄입니다.' },
        { type: 'image_text', title: '2. 실제 화면: 메인 메뉴', image: '/ironfist-menu.jpg', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 레벨·골드·클라우드 저장 상태를 보여 주고 라이프·대전 모드를 고르는 첫 화면입니다.<br/><strong>어려웠던 점</strong> 이름을 IRON FIST에서 Together로 바꾸면서 첫인상을 새로 잡아야 했습니다.<br/><strong>해결</strong> 별이 반짝이는 밤하늘, 속도가 다른 구름, 창문 불빛이 켜진 도시 실루엣 위에 손글씨 로고와 반투명 유리 카드 메뉴를 올렸습니다. 글꼴 파일은 저장소에 직접 넣었습니다.<br/><strong>결과</strong> 어느 기기에서나 같은 모양으로 보이고, 기기에서 "동작 줄이기"를 켠 사용자에게는 구름과 별이 멈춘 채로 보입니다.' },
        { type: 'text', title: '3. 격투 엔진 설계', content: '무엇을: 1/60초 고정 간격으로 도는 격투 로직을 화면 그리기와 분리했습니다.\n어려웠던 점: 같은 입력이면 늘 같은 결과가 나와야 리플레이와 온라인 대전을 붙일 수 있습니다.\n해결: 기술을 발생·지속·후딜 프레임과 가드·히트 때의 이득으로 정의하고, 상·중·하단 판정, 띄우기 콤보, 횡이동 회피를 넣었습니다. 타격은 3D 모델 뼈에서 잰 팔·다리 길이로 매 프레임 주먹·발 위치를 계산해, 실제로 닿을 때만 들어갑니다.\n결과: 입력만 녹화해 그대로 다시 트는 리플레이가 동작하고, 잽이 가드당하면 +1, 맞히면 +8 프레임 이득이 나오는지 자동 검증으로 확인합니다.' },
        { type: 'image_text', title: '4. 실제 화면: 1:1 대전', image: '/ironfist-versus.jpg', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> VRM 3D 캐릭터와 모션 캡처 애니메이션으로 VS CPU·2P·연습 모드를 만들었습니다.<br/><strong>어려웠던 점</strong> 다른 캐릭터의 옷을 몸매가 다른 기본 몸에 입히면 몸이 옷을 뚫고 나왔습니다.<br/><strong>해결</strong> 뼈 위치 차이를 보정하고, 원래 몸과의 간격을 새 몸에 재현한 뒤, 뚫고 나온 곳을 밀어내는 변환 도구를 만들었습니다.<br/><strong>결과</strong> 옷만 담긴 0.4~0.8MB 파일로 상의·하의를 따로 갈아입고 치마 흔들림까지 옮겼습니다. 연습 모드는 콤보 시연·입력 기록·5초 녹화 허수아비를, VS CPU는 입문부터 철권왕까지 7단계 랭크를 지원합니다.' },
        { type: 'image_text', title: '5. 이야기: 집 컴퓨터와 소문난 게임', image: '/ironfist-dimension-game.png', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 몬스터 사냥을 메뉴가 아닌 이야기로 넣었습니다. 서울 내 집 컴퓨터에서 소문난 게임 DIMENSION을 깔면 다른 차원에 접속합니다.<br/><strong>어려웠던 점</strong> 이 "게임 속 게임"은 평범해 보이면서도 어딘가 이상해야 했습니다.<br/><strong>해결</strong> 커뮤니티 인기글에 "진짜 공기 냄새가 난다", "제작사가 검색해도 안 나온다" 같은 댓글을 달고, 약관·설치 막대는 평범하지만 캐릭터 이름 칸에는 내 아이디가 이미 적혀 있게 했습니다.<br/><strong>결과</strong> 접속하면 로딩 화면이 하얗게 번지며 그대로 그 세계로 넘어갑니다. 친구 집이나 근무 중에는 켤 수 없습니다.' },
        { type: 'image_text', title: '6. 이야기: 프롤로그, 게임인 줄 알았던 안개 숲', image: '/ironfist-prologue-forest.png', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 처음 접속하면 한 번만 보는 이야기입니다. 주인공은 이곳을 잘 만든 게임이라고 믿고 시작합니다.<br/><strong>어려웠던 점</strong> 그 믿음이 깨지는 순간을 설명 없이 화면으로 보여 줘야 했습니다.<br/><strong>해결</strong> 체력 바·미니맵·퀘스트 창을 띄워 두었다가, 그림자에게 쫓길수록 지지직거리며 하나씩 꺼지게 했습니다. 주먹이 통하지 않아 Shift로 달려 도망쳐야 하고, 벼랑에서 뛰어내리면 게임 화면이 완전히 사라집니다.<br/><strong>결과</strong> 여관 앞에서 깨어난 주인공이 "게임인데 왜 아프지?" 하고 처음 의심합니다. 진행 단계마다 자동 테스트로 확인합니다.' },
        { type: 'image_text', title: '7. 이야기: 2D 애니메이션 컷신', image: '/ironfist-cinematic-chase.png', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 그림자를 처음 만나는 순간, 3D 화면을 멈추고 영화 비율의 2D 애니메이션 컷신을 넣었습니다.<br/><strong>어려웠던 점</strong> 직접 그리지 않고도 캐릭터 그림과 어울리는 장면이 필요했습니다.<br/><strong>해결</strong> 원본 캐릭터 일러스트를 참조로 Adobe Firefly(Nano Banana 2)에서 장면 그림을 만들고, Kling 3.0으로 5초 영상으로 움직였습니다. 게임에는 영상과 그림 컷을 차례로 트는 재생기를 만들었습니다.<br/><strong>결과</strong> 컷신이 끝나는 순간 직접 달려 도망치는 조작으로 이어집니다. 언제든 건너뛸 수 있고, 불러오지 못한 컷은 자동으로 넘깁니다.' },
        { type: 'image_text', title: '8. 프롤로그 숲 ①: 2D 같던 나무를 입체로', image: '/ironfist-prologue-forest-v4.jpg', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 컷신과 3D 숲의 분위기가 따로 놀지 않도록 숲을 다시 만들었습니다.<br/><strong>어려웠던 점</strong> 원기둥·원뿔 나무는 "도형을 붙인 느낌", 카메라를 따라 도는 그림판 나무는 "2D 느낌"이 강하다는 피드백을 받았습니다.<br/><strong>해결</strong> Firefly로 그린 나무 그림을 줄기 축에서 반으로 갈라, 반쪽 가지 판을 진짜 원기둥 줄기 둘레에 별 모양으로 꽂았습니다. 판의 표면 방향을 둥근 덩어리처럼 굽혀 달빛 받는 쪽이 밝게 했습니다.<br/><strong>결과</strong> 가까운 나무부터 먼 배경 그림까지 같은 붓질로 이어지고, 수천 개 풀포기와 바위는 한 번에 그려 프레임을 지켰습니다.' },
        { type: 'image_text', title: '9. 프롤로그 숲 ②: 그림자를 진짜 3D 몸으로', image: '/ironfist-prologue-beast-3d.jpg', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 주인공을 쫓는 그림자를 전용 3D 모델로 만들었습니다.<br/><strong>어려웠던 점</strong> 그림 한 장으로 만든 그림자는 숲에서 종이처럼 떠 보였고, 팔을 따로 움직일 수 없었습니다.<br/><strong>해결</strong> Tripo의 이미지→3D 기능으로 콘셉트 그림에서 모양을 뽑고 gltf-transform으로 줄였습니다. 뼈대는 그림 속 관절 위치를 모델 좌표로 옮겨 직접 심고, 정점마다 뼈까지의 거리로 무게를 나눴습니다.<br/><strong>결과</strong> 삼각형 116만 개를 3만 개(560KB)로 줄였습니다. 할퀴기·움찔·숨쉬기 동작이 붙고, 붉은 눈과 심장만 빛납니다.' },
        { type: 'image_text', title: '10. 이야기: 0장, 의문 수첩', image: '/ironfist-chapter0.png', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 0장 「저편에서 온 사람」에서는 화면 오른쪽 의문 수첩의 ??? 다섯 줄을 채워 갑니다.<br/><strong>어려웠던 점</strong> 세계관 설명이 길면 지루하고, 주인공은 아직 게임이라고 믿고 있어야 했습니다.<br/><strong>해결</strong> 마을 사람과 대화하고 게시판·우물·방명록을 살피며 답을 하나씩 얻게 했습니다. 촌장 마루는 지금 마음을 세 가지 중에서 고르게 하고, 북문 기사 바위는 허수아비를 쳐 보게 해 주먹이 반만 닿는다는 것을 몸으로 느끼게 합니다.<br/><strong>결과</strong> 0장을 마칠 때까지 북문 밖으로 나갈 수 없고, 자동 진행(G)을 누르면 다음 사람 앞까지 걸어가 말을 겁니다. 순서와 북문 잠금은 자동 테스트로 확인합니다.' },
        { type: 'image_text', title: '11. 이야기: 1장, 내 생활을 읽는 근', image: '/ironfist-chapter1.png', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 1장 「기운 수련」에서는 마법사 노아가 서울에서 실제로 해 온 생활 기록을 읽어 근을 정해 줍니다.<br/><strong>어려웠던 점</strong> NPC가 "나를 안다"는 느낌을 정해진 대사로 주기 어려웠습니다.<br/><strong>해결</strong> 낚시·아르바이트·펫·이웃·싸움 기록으로 대사를 만들어, 낚시를 많이 한 사람에게는 "물가에 앉아 멀리 줄을 던지고 오래 기다렸죠?"라고 말하게 했습니다. 첫 의뢰에서는 고블린 떼에 몰려 쓰러지기 직전 근이 처음 깨어나고, 도하가 흙벽으로 막아 구해 업고 돌아옵니다.<br/><strong>결과</strong> 여관에서 깨어난 플레이어가 그 힘에 직접 이름을 붙입니다. 단계 순서·근 판정·의뢰 세기는 자동 테스트로 확인합니다.' },
        { type: 'image_text', title: '12. 이야기: 대사마다 바뀌는 표정', image: '/ironfist-story-faces.png', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 스토리 대사창의 주인공 초상화가 대사마다 다른 표정을 짓게 했습니다.<br/><strong>어려웠던 점</strong> 기분마다 그림이 하나뿐이라 같은 그림이 계속 반복됐습니다.<br/><strong>해결</strong> 원본 일러스트를 참조로 Firefly(Nano Banana 2)에서 표정 그림 18장을 만들고, 프롤로그부터 1장까지 주인공 대사 73줄에 알맞은 표정을 붙였습니다.<br/><strong>결과</strong> "그래픽 미쳤다"에는 감탄하는 얼굴, "일단 도망!"에는 패닉 얼굴이 나옵니다. 산타 원피스 초상화 28장을 더해 Esc 메뉴에서 "기본1·산타1" 묶음을 고를 수 있고, 은발이 회색 배경과 섞여 생기던 구멍은 줄마다 배경색을 재는 스크립트로 막았습니다.' },
        { type: 'gallery', galleryClassName: 'gallery-wide', title: '13. 경계 마을 · 달빛 여관 · 겨울', content: '이야기의 무대인 경계 마을입니다. 처음엔 무늬까지 코드로 그려 장난감 같았는데, 프롤로그 숲과 같은 붓질로 맞추려고 Firefly로 이음매 없는 벽·돌·지붕 그림을 뽑아 바꿨습니다. 지붕은 무채색 그림 한 장에 집마다 다른 색을 곱해 같이 씁니다.', items: [
          { image: '/ironfist-village-v3.jpg', caption: '경계 마을', text: 'NPC 다섯 명에게 E 키로 말을 겁니다. 몬스터는 돌담 안으로 들어오지 못합니다.' },
          { image: '/ironfist-inn-room.jpg', caption: '달빛 여관', text: '2층 내 방 침대에서 실제 시간으로 자고, 같은 방에 있는 사람끼리만 서로 보입니다.' },
          { image: '/ironfist-village-winter.jpg', caption: '겨울', text: '12~2월에는 셰이더에 "위를 보는 면에 눈이 쌓인다" 계산만 넣어, 모델을 새로 만들지 않고 눈이 덮입니다.' }
        ] },
        { type: 'image_text', title: '14. 사냥터와 근 기술', image: '/ironfist-outskirts.jpg', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 북문 밖에 외곽 길을 내고, 고블린 들판(Lv.1)부터 흑기사 폐허(Lv.9)까지 사냥 구역을 나눴습니다. 갈림목에서 구역 입구까지 흙길을 잇고 구역마다 말뚝 울타리와 이름 팻말을 세웠으며, 몬스터는 자기 구역 안에서만 돌아다닙니다. 몬스터는 Firefly로 앞·옆·뒤 세 방향을 그린 뒤, 앞 그림을 로컬 TripoSG로 3D 몸으로 만들고 세 그림을 실루엣에 맞춘 각도로 몸에 비춰 입혀, 어느 방향에서 돌아봐도 붓질이 살아 있는 입체로 보입니다. 옆면은 3D 몸을 옆에서 찍은 회색 모습을 참조로 Firefly에서 다시 그려 실루엣과 겹치는 정도를 평균 0.68에서 0.84로 올렸고, 명암은 그림에 박힌 빛을 눌러 편 뒤 서리와 같은 툰 3단으로 냅니다. 몸마다 직접 짠 뼈대를 넣어 사람형은 다리를 번갈아 딛고 무기를 치켜들었다 내리치며, 두꺼비는 뒷다리로 뛰고, 귀신은 옷자락이 물결치고, 이무기는 목 마디마다 물결이 타고 오릅니다. 소품은 높이·표면 지도로 부풀린 입체 그림판으로 해와 그림자를 받습니다. 흑기사 폐허 옆 통로(Lv.10부터)를 지나면 서울 한강 자리에 해당하는 다음 지역 「강변 갈대밭」이 열리고, 갈대 가재·늪 두꺼비·물안개 귀신·강 이무기가 사는 네 구역에서 사냥할 수 있습니다.<br/><strong>어려웠던 점</strong> 근 기술이 단순한 공격 버튼처럼 느껴지지 않아야 했습니다.<br/><strong>해결</strong> 작은은발소녀는 공간의 근 공(空)을, 곁의 여우 정령 서리는 마음의 근 심(心)을 맡아 함께 싸웁니다. Q 「한 걸음 너머」는 거리를 접어 차고 서리가 홀림 표식을 붙이며, W 「접힌 틈」은 0.6초 동안 공격을 흘린 뒤 3초짜리 환영을 남기고, E 「건너뛰기」는 6m를 순간이동해 둘레 적을 서리 꼬리로 움찔하게 합니다. 궁극기 R 「접힌 하늘」은 둘레 7m 적을 한 점으로 끌어모은 뒤 별 모양으로 돌며 다섯 번 찹니다.<br/><strong>결과</strong> 흘리기에 성공하면 Q 대기 시간이 절반이 되고, 환영과 끌어모으기는 같은 차원의 다른 사람 화면에도 똑같이 보입니다.' },
        { type: 'image_text', title: '15. 정령 파트너 서리: 그림 한 장에서 3D 몸으로', image: '/ironfist-seori-3d.jpg', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 작은은빛소녀와 함께 싸울 여우 정령 서리를 필드에서 옆을 따라다니게 했습니다. 단계가 오르면 몸이 커지고 꼬리가 1·3·5·7·9개로 늘어납니다.<br/><strong>어려웠던 점</strong> 코드로 만든 3D 여우는 도형 티가 났고, 여러 방향 그림판은 돌 때 2D처럼 보인다는 피드백을 받았습니다.<br/><strong>해결</strong> Firefly로 5방향 설정화를 그리고, 오픈소스 TripoSG를 내 PC에서 돌려 3D 몸을 만들었습니다. 색은 5방향 그림을 실루엣에 맞춰 8방향에서 투영하고, 뼈대는 직접 심었습니다.<br/><strong>결과</strong> 걷기·두리번·숨쉬기가 붙고, 스프링으로 따라가며 돌 때 고개가 먼저 돌아 얼굴이 일그러지지 않습니다.' },
        { type: 'image_text', title: '16. 서리의 기술과 연계 아홉 가지', image: '/ironfist-seori-combo.jpg', imageClassName: 'eywa-screen-image', content: '<strong>무엇을</strong> 서리가 직접 쓰는 기술 셋을 넣었습니다. A 홀림은 적 하나를 2초 멈추고, S 환영은 소녀의 환영 셋을 흩뿌리며, D 읽기는 둘레 적의 다음 공격 범위와 약점을 보여 줍니다.<br/><strong>어려웠던 점</strong> 키가 일곱 개라 따로 누르면 둘이 함께 싸우는 느낌이 나지 않았습니다.<br/><strong>해결</strong> 서리 기술이 걸린 동안 Q W E를 누르면 저절로 연계가 되게 해 아홉 칸을 모두 채웠습니다. 홀림 뒤 Q는 멈춘 적 등 뒤로 접혀 치명타(여우 사냥), 환영 뒤 Q는 환영마다 가까운 적에게 한 발씩(그림자 발, 사진), 읽기 뒤 W는 흘리고 등 뒤로 넘어가 반격(되받기)합니다. 서리 기술끼리도 6가지로 이어집니다(홀림 뒤 환영 = 멈춘 적 둘레 환영 울타리).<br/><strong>결과</strong> 연계 결과는 몬스터를 계산하는 사람에게 전달돼 같은 차원 모두에게 똑같이 일어나고, 자동 시험 110개로 확인합니다.' },
        { type: 'gallery', galleryClassName: 'gallery-wide', title: '17. 서울 생활 · 노래방 · 놀이공원', content: '한강이 보이는 서울 동네에서 내 집(행복빌라)에 들어가고, 아르바이트·낚시·옷 가게·펫·집안일을 합니다. 날씨 6가지가 달마다 다르게 바뀌고, 실사 재질(PBR, 물리 기반 렌더링)과 360° 하늘 사진(HDRI)으로 빛을 받습니다.', items: [
          { image: '/ironfist-city.jpg', caption: '서울 동네', text: '잠든 캐릭터가 뒤척이는 때와 방향도 서버 시각과 아이디로 정해, 친구 화면과 똑같습니다.' },
          { image: '/ironfist-karaoke.jpg', caption: '코인노래방', text: '방을 빌려 유튜브 노래방 반주를 틀고, 재생이 막힌 영상은 같은 노래의 다른 반주로 자동으로 바꿉니다.' },
          { image: '/ironfist-themepark.jpg', caption: '놀이공원', text: '롤러코스터 속도는 높이와 마찰로 계산합니다(최고 49m, 약 105km/h). 같은 시각으로만 움직여 친구와 나란히 탑니다.' }
        ] },
        { type: 'text', title: '18. 서버 연동과 멀티플레이', content: '무엇을: 같은 동네·차원에 접속한 사람들을 Supabase Realtime(실시간 통신)으로 묶고, 로그인하면 기록을 서버에 자동 저장합니다.\n어려웠던 점: 내가 보는 친구와 친구가 보는 내가 달라지면 안 됐습니다.\n해결: 날씨·행인·자동차·몬스터는 접속자 중 한 명의 브라우저가 계산해 나머지에게 보내고(몬스터는 초당 10번), 그 사람이 나가면 다음 사람이 받은 장면에서 이어서 계산합니다. 음성 대화는 WebRTC(브라우저끼리 직접 연결)로, 거리에 따라 크기와 좌우가 달라집니다.\n결과: 함께 때린 몬스터는 때린 사람 모두가 보상을 받고, 한 아이디는 한 창에서만 접속되게 해 저장이 꼬이지 않습니다. 사냥 피해는 방어력(100÷(100+방어))과 모든 공격의 확률 치명타로 계산하며, 치명은 때린 사람이 굴려 보내 모두가 같은 숫자를 봅니다.' },
        { type: 'text', title: '19. AI NPC 대화', content: '무엇을: 동네 NPC와 정해진 대사 대신 Claude API로 자유롭게 대화합니다.\n어려웠던 점: API 키를 지키고, AI의 답이 게임을 깨지 않게 해야 했습니다.\n해결: 키는 서버에만 두고, 답을 대사·감정·호감도 형식으로 받아 서버에서 한 번 더 검사합니다. NPC마다 성격·말투·선물만 데이터로 정의하면 같은 대화창과 서버를 그대로 씁니다.\n결과: AI가 고른 기분 9가지에 맞춰 일러스트 표정이 바뀝니다. ElevenLabs로 만든 목소리와, 기술 이름을 외칠 때 지나가는 실시간 3D 컷인도 친구 화면에 똑같이 나옵니다.' },
        { type: 'text', title: '20. 검증 방식과 배운 점', content: '무엇을: 격투 엔진·차원 사냥·도시·저장·멀티플레이·낚시·놀이공원을 화면 없이 자동으로 돌리는 검증 스크립트를 만들었습니다.\n어려웠던 점: 기능이 많아질수록 한 곳을 고치면 다른 곳이 깨졌습니다.\n해결: "두 사람이 같은 몬스터를 보는가", "계산하던 사람이 나가면 이어받는가"처럼 숫자로 확인할 기준을 먼저 정했습니다. 느린 컴퓨터는 그래픽카드를 보고 시작 화질을 정하고, 프레임이 떨어지면 9단계까지 자동으로 낮춥니다.\n배운 점: AI와 큰 게임을 만들 때는 코드를 빨리 쓰는 것보다 기능을 작게 나누고 확인 기준을 세우는 일이 더 중요했습니다.' },
        { type: 'tech_stack', title: '21. 기술 스택', content: 'Next.js와 Three.js로 3D 화면을, Supabase로 로그인·저장·실시간 통신을, WebRTC로 음성 대화를, Claude API로 NPC 대화를 구현했습니다.' },
        { type: 'links', title: '22. 직접 플레이해 보기', content: '아래 링크에서 바로 플레이해 보실 수 있고, 전체 코드는 GitHub에서 확인할 수 있습니다.' }
      ]
    },
    {
      id: 'albartoon',
      name: '프로젝트 6: 알바 근무 관리 플랫폼 알바툰',
      thumbnail: '/thumbs/albartoon.jpg',
      description: '알바툰은 자영업 가게 사장님과 아르바이트생 모두에게 실질적인 도움이 되고자 만든 근무 관리 플랫폼입니다.',
      fullDescription: '알바툰은 자영업 가게를 운영하는 사장님과 그곳에서 일하는 아르바이트생에게 실질적인 도움이 되고자 만들었습니다. 직접 아르바이트를 하면서 근태 관리, 근무일지, 시급 계산 같은 일을 여전히 손으로 기록하는 경우가 많고, 이를 체계적으로 관리해 주는 플랫폼은 찾기 어렵다고 느꼈습니다.\n\n기존 구인 플랫폼은 일자리를 찾는 단계에 초점이 맞춰져 있어, 실제로 일하는 동안의 출퇴근 기록이나 일정 공유까지는 다루지 않습니다. 알바툰은 이 빈자리를 채우는 것을 목표로 출근부, 일정표, 실시간 채팅, 게시판, 근무일지 기능을 만들고, 구인 공고 기능도 함께 넣어 사용자를 모을 수 있는 구조로 설계했습니다. 좋은 서비스는 사용자의 불편을 해결하는 동시에 지속 가능한 수익 구조까지 고민해야 한다고 생각했습니다.',
      techStack: ['React', 'Redux Toolkit', 'React Router', 'Node.js', 'Express', 'MySQL', 'Socket.IO', 'JWT'],
      github: 'https://github.com/dudnjs123456-blip/Albartoon',
      slides: [
        { type: 'title', title: '알바툰', subtitle: '알바 근무 관리 플랫폼' },
        { type: 'text', title: '1. 프로젝트 개요', content: '알바툰에 사용한 기술과, 그 기술이 실제 가게 운영에 어떻게 도움이 되는지, 생산성을 높이고 수익으로 이어지는 방법을 설명합니다.' },
        { type: 'tech_stack', title: '2. 기술 스택', content: 'React와 Redux Toolkit으로 화면과 상태를 관리하고, Node.js·Express 서버와 MySQL로 데이터를 저장했습니다. 로그인은 JWT, 실시간 채팅은 Socket.IO로 구현했습니다.'},
        { type: 'image_text', imageClassName: 'main-p1', images: [
          '/메인페이지.jpg',
          '/메인페이지하단.jpg'
        ], title: '3. 알바툰의 메인 화면과 구성', content: '알바툰은 업무를 돕는 기능, 가게별로 관리하는 기능, 가게와 아르바이트생을 이어 주는 구인 기능, 이렇게 세 가지 큰 틀로 나뉘어 있습니다.' },
        { type: 'image_text', title: '4. 유저 섹션', imageClassName: 'main-p2', images: [
          '/유저이력서.png',
          '/가게메인.jpg'
        ], content: '알바툰은 가게마다 하나의 페이지를 제공합니다. 가게 관리자인 사장님이 가게 정보를 등록하고, 구성원을 추가하거나 수정합니다. 개인 사용자는 마이페이지에서 자신의 정보를 수정하고 추가할 수 있습니다.'},
        { type: 'image_text', imageClassName: 'main-p3', contentClassName: 'albartoon-main-features', images: [
          '/가게출근부.png',
          '/가게일정표.png',
          '/가게채팅방.png',
          '/가게게시판내용.png',
          '/가게근무일지.png',
        ], title: '5. 알바툰의 주요 기능', content: `주요 기능은 모두 상단 메뉴에 모여 있습니다.
<br/><span class="highlight-num-1">첫 번째</span>는 알바툰의 핵심 기능인 출근부입니다. 가게에 속한 모든 사용자가 쓸 수 있고, 출근 버튼과 퇴근 버튼을 누를 때마다 기록이 DB에 저장되며 하루 단위로 초기화됩니다.
<br/><span class="highlight-num-2">두 번째</span>는 일정표입니다. 원하는 날짜에 일정을 적고 저장하면 가게 구성원 모두가 볼 수 있습니다.
<br/><span class="highlight-num-3">세 번째</span>는 채팅방입니다. 다른 기능은 하나의 서버를 거쳐 DB에 저장하지만, 실시간 대화를 위해 Socket.IO를 쓰는 채팅 전용 서버를 따로 두었습니다.
<br/><span class="highlight-num-4">네 번째</span>는 게시판입니다. 모든 구성원이 공지사항 같은 글을 올리고 볼 수 있습니다.
<br/><span class="highlight-num-5">마지막</span>은 근무일지 검색입니다. 관리자 권한이 있는 사람만 볼 수 있으며, 특정 날짜에 어떤 구성원이 얼마나 근무했는지 확인할 수 있습니다.`},
        { type: 'image_text', imageClassName: 'main-p4', images: [
          '/회원가입.jpg',
          '/로그인바.jpg',
          '/채팅방권한.jpg',
        ], title: '6. 회원가입·로그인과 접근 제어', content: '회원가입과 로그인 과정, 로그인하지 않은 상태에서 메뉴 기능을 눌렀을 때 접근을 막는 과정입니다. Node.js로 백엔드 서버를 구축하고 MySQL에 데이터를 저장했으며, JWT 토큰으로 로그인 여부를 확인해 기능별 접근 권한을 부여했습니다.'},
        { type: 'image_text', imageClassName: 'main-p5', images: [
          '/구인공고글.png',
          '/공고세션.png',
          '/공고카테고리.png',
        ], title: '7. 알바툰의 목표', content: '근무 관리 기능뿐 아니라 가게가 직접 구인 공고를 올리고, 사용자가 카테고리별로 공고를 보고 지원할 수 있도록 만들었습니다. 근무 관리와 구인을 한곳에서 해결해, 기존 구인 플랫폼과 차별화된 알바 플랫폼으로 자리 잡는 것이 알바툰의 목표입니다.'},
      ]
    },
  ];

  const handleProjectClick = (projectId, opts = {}) => {
    setInitialSlide(opts.slide ?? null);
    setSelectedProjectId(projectId); // 클릭된 프로젝트의 ID를 selectedProjectId에 저장
    setIsModalOpen(true); // 모달 열기
  };

  // 모달 닫기 핸들러
  const handleCloseModal = () => {
    setIsModalOpen(false); // 모달 닫기
    setSelectedProjectId(null); // 선택된 프로젝트 ID 초기화
  };

  const name = "Yoon Yeo Won"; 
  return (
    <div className='portfolio-container'>
      <NightSky />
      <div className="panel-dock-bar" aria-hidden="true" />
      <UpdateLog />
      <StatsCard />
      <Runner />
      
      {/* ============================================================= */}
      {/* 🚀 1. 헤더 (Header) 섹션 - 사이트의 얼굴, 내비게이션 🚀 */}
      {/* ============================================================= */}
      <header id="header" className="section-header">
        <div className="header-content">





<h1 className="site-title">
  {/* accessibility를 위해 전체 텍스트를 aria-label에 넣어줍니다. */}
  <span aria-label={name}>
    {name.split('').map((char, index) => (
      // 각 글자를 .letter 클래스의 span으로 감쌉니다.
      // 공백은 특수 공백 문자(&nbsp;에 해당)로 처리하여 CSS 애니메이션이 잘 적용되도록 합니다.
      <span key={index} className="letter" style={{ animationDelay: `${index * 0.08}s` }}>
        {char === ' ' ? '\u00A0' : char}
      </span>
    ))}
  </span>
</h1>
          <nav className="main-nav">
            <ul>
              <li><a href="#hero">Home</a></li>
              <li><a href="#about-skills">About & Skills</a></li>
              <li><a href="#projects">Projects</a></li>
              <li><a href="#ai-workflow">AI 협업</a></li>
              <li><a href="#code-review">Code Review</a></li>
              <li><a href="#contact">Contact</a></li>
            </ul>
          </nav>
        </div>
      </header>

      {/* ============================================================= */}
      {/* 🌟 2. 히어로 섹션 (HeroSection) - 방문자를 사로잡는 첫인상 🌟 */}
      {/* ============================================================= */}
      <section id="hero" className="section-hero">
        <div className="hero-content">
          <div className="profile-image-wrap">
            <span className="profile-wave" aria-hidden="true" />
            <span className="profile-wave" aria-hidden="true" />
            <span className="profile-wave" aria-hidden="true" />
            <img src="/프론트1.png" alt="윤여원 프로필" className="profile-image" />
          </div>
          <p className="hero-subtitle" aria-label="안녕하세요!">
            {'안녕하세요!'.split('').map((char, index) => (
              <span
                className="greeting-letter"
                aria-hidden="true"
                key={`${char}-${index}`}
                style={{ animationDelay: `${index * 0.12}s` }}
              >
                {char}
              </span>
            ))}
          </p>
          <h2 className="hero-title"><span className="hero-title-intro">아이디어를 코드로 구현하는</span> <span className="highlight">프론트엔드 개발자</span> <span className="animated-name">윤여원</span>입니다!</h2>
          <p className="hero-description">AI와 협업해 기획부터 배포까지 혼자 끝내고, 결과를 숫자로 검증합니다.</p>
          <HeroProcess />
          <a href="#projects" className="btn-primary">내 프로젝트 보러가기</a>
          <div className="social-links">
            <a href="https://github.com/dudnjs123456-blip" target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </div>
      </section>

          <section id="about-skills" className="section-about-skills">
      <div className="section-content">
        <h2 
          className="section-title content-item" 
          ref={el => contentRefs.current[0] = el} // 첫 번째 요소
          style={{ transitionDelay: '0s' }} // delay를 0s로 시작
        >
          나에 대해 & 기술 스택
        </h2>
        
        <div className="about-me-content">
          <div
            className="about-intro content-item"
            ref={el => contentRefs.current[1] = el}
            style={{ transitionDelay: '0.1s' }}
          >
          <img
            src="/내사진.jpg"
            alt="윤여원 사진"
            className="about-me-image"
          />

          <p className="about-intro-copy">
            저는 AI(Claude Code)와 협업해 기획 문서부터 화면·서버 구현, 테스트, 배포까지 혼자 끝내는 프론트엔드 개발자입니다. JavaScript와 TypeScript로 <span className="highlight">React·Next.js 웹 애플리케이션과 Three.js 웹 3D 화면</span>을 만들고, 화면이 실제 데이터 저장과 운영 흐름까지 이어지도록 Node.js 서버와 Supabase·PostgreSQL도 다룹니다.
          </p>
          <p className="about-intro-copy">
            결과는 <span className="highlight">숫자로 확인</span>합니다. 드론 배송 3D 시뮬레이터에서는 테스트 142개와 바람 세기별 측정으로 피크 운항 이격 위반 0건을 확인했고, 강한 돌풍에서 기준을 못 지키는 한계도 그대로 정리했습니다. AI 법령 코드 진단에서는 단계별 시간을 재서 진단 시간을 50초에서 7.5초로 줄였고, 오늘 밤의 용의자에서는 두 사람이 실제로 끝까지 플레이하는 자동 테스트 47개 항목으로 비밀 정보가 새지 않는지 확인했습니다.
          </p>
          <p className="about-intro-copy">
            AI가 만든 코드를 그대로 쓰지 않고, <span className="highlight">목표·원칙·범위를 먼저 문서로 정한 뒤 그 기준으로 결과를 판단</span>합니다. 여러 명이 함께 쓰는 학원 관리 시스템 EYWA 저장소에서는 학부모 셔틀 기능을 맡아, 화면에서 고른 변경이 DB 저장과 변경 이력까지 이어지도록 만들었습니다.
          </p>
          </div>

          <div 
            className="personal-info-list content-item"
            ref={el => contentRefs.current[4] = el} // 다섯 번째 요소
            style={{ transitionDelay: '0.4s' }} // 0.4초 뒤에 나타남
          >
              <h4>기본 정보</h4>
              <ul>
                  <li><strong>이름:</strong> 윤여원</li>
                  <li><strong>출생:</strong> 1998년생</li>
                  <li><strong>학력:</strong> 대구가톨릭대학교 컴퓨터공학과 (2025년 졸업)</li>
                  <li><strong>직무:</strong> 프론트엔드 개발자</li>
                  <li><strong>경력:</strong> 인재원 학원 근무 (2026년 8월 ~ 현재)</li>
                  <li><strong>거주지:</strong> 대구광역시</li>
                  <li><strong>관심 분야:</strong> 웹 개발, 웹 3D·게임, UX 디자인</li>
                  <li><strong>기타 경험:</strong> 드라마 쇼츠 유튜브 채널 운영 (업스케일링으로 화질을 높여 최고 조회수 760만)</li>
              </ul>
          </div>
          
        </div>

        <div className="skills-content">
          <h3
            className="content-item"
            ref={el => contentRefs.current[5] = el}
            style={{ transitionDelay: '0.5s' }}
          >
            기술 스택
          </h3>
          <p className="skills-note content-item is-visible">기술 옆 작은 글씨는 그 기술을 실제로 쓴 프로젝트입니다.</p>
          {SKILL_GROUPS.map((group, i) => (
            <div
              key={group.title}
              className="skill-category content-item"
              ref={el => contentRefs.current[6 + i] = el}
              style={{ transitionDelay: `${0.6 + i * 0.1}s` }}
            >
              <h4>{group.title}</h4>
              <ul className="skill-list">
                {group.items.map(([skill, where]) => (
                  <li key={skill}>{skill}<small className="skill-where">{where}</small></li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>
    </section>

      {/* ======================= 새로 추가되는 '프로젝트' 섹션 ======================= */}
      <section id="projects" className="section-projects">
        <div className="section-content">
          <h2
            className="section-title content-item"
            ref={el => contentRefs.current[currentRefIndex++] = el} // 이전 섹션에 이어서 인덱스 9부터 시작!
            style={{ transitionDelay: '0.9s' }} // 이전 요소보다 약간 뒤에 나타나도록
          >
            내 손으로 만든 프로젝트들
          </h2>
          <p
            className="projects-hint content-item"
            ref={el => contentRefs.current[currentRefIndex++] = el}
            style={{ transitionDelay: '0.95s' }} // 제목 바로 뒤, 카드보다 먼저 나타나도록
          >
            프로젝트 카드를 누르면 상세 내용을 볼 수 있어요.
          </p>
          <div className="projects-grid projects-grid-featured">
            {projectsData.filter(project => project.featured).map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                ref={el => contentRefs.current[currentRefIndex++] = el}
                delay={1 + (i + 0) * 0.1}
                onOpen={handleProjectClick}
              />
            ))}
          </div>
          <div className="projects-grid projects-grid-rest">
            {projectsData.filter(project => !project.featured).map((project, i) => (
              <ProjectCard
                key={project.id}
                project={project}
                ref={el => contentRefs.current[currentRefIndex++] = el}
                delay={1 + (i + 3) * 0.1}
                onOpen={handleProjectClick}
              />
            ))}
          </div>
        </div>
      </section>

      {/* ======================= AI를 이렇게 씁니다 (기획 문서 → AI 구현 → 직접 확인) ======================= */}
      <AiWorkflow />

      {/* ======================= 코드 리뷰 (매일 밤 Claude 가 그날 커밋을 리뷰해 Supabase 에 올린 글) ======================= */}
      <section id="code-review" className="section-code-review">
        <div className="section-content">
          <h2
            className="section-title content-item"
            ref={el => contentRefs.current[currentRefIndex++] = el}
            style={{ transitionDelay: '0.2s' }}
          >
            코드 리뷰
          </h2>
          <p
            className="cr-desc content-item"
            ref={el => contentRefs.current[currentRefIndex++] = el}
            style={{ transitionDelay: '0.3s' }}
          >
            매일 밤 AI(Claude)가 그날 GitHub 에 올라온 커밋을 읽고, 고쳐야 할 부분과 눈여겨볼 코드를 골라 리뷰합니다.
          </p>
          <CodeReview />
        </div>
      </section>

     <section id="post-project-review" className="section-post-review">
        <div className="section-content">
          <h2
            className="section-title content-item"
            ref={el => contentRefs.current[currentRefIndex++] = el}
            style={{ transitionDelay: '0.9s' }} // 이전 섹션의 마지막 딜레이에 이어지는 값 (조정 필요)
          >
            프로젝트를 만들고 난 후기
          </h2>
          <div className="review-content">
            <p
              className="content-item"
              ref={el => contentRefs.current[currentRefIndex++] = el}
              style={{ transitionDelay: '1.0s' }}
            >
              '알바툰' 프로젝트를 처음 시작했을 때는 웹에 글자 하나 띄우는 것만으로도 신기하고 재미있었습니다. 그 재미가 제가 이 분야에 들어오게 된 큰 계기입니다.
              개발을 '업'으로 생각하고 실제 문제들을 마주하면서, <span className="review-growth-highlight">하고 싶은 일만 좇는 것이 아니라 맡은 일을 끝까지 해내는 '책임감'이 가장 중요하다는 것을 깊이 깨달았습니다.</span>
              회사에서는 하고 싶은 일보다 해야 하는 일을 마주하는 순간이 훨씬 많을 것입니다. 그런 상황에 처했을 때도 피하지 않고 문제를 끝까지 해결해 나가겠습니다.
            </p>

            <p
              className="content-item"
              ref={el => contentRefs.current[currentRefIndex++] = el}
              style={{ transitionDelay: '1.1s' }}
            >
              프로젝트를 진행하며 마주한 많은 문제 속에서 <span className="review-ai-highlight">AI는 문제 해결의 속도와 생산성을 크게 높여 주었습니다.</span> 다만 AI가 만든 코드를 그대로 쓰지 않고, 왜 그렇게 동작하는지 이해하고 직접 확인한 뒤에 반영하는 것을 원칙으로 삼았습니다. 그리고 현대 개발자에게는 코드 작성 능력과 함께 <span className="review-strength-highlight">'큰 그림을 그리는 능력'과 '실질적인 비즈니스 가치를 만드는 능력'</span>이 중요하다고 생각합니다.
              '이 기능이 사용자와 회사에 어떤 도움이 될까?', '어떻게 하면 서비스의 생산성을 높일 수 있을까?'와 같은 비즈니스 관점의 고민을 꾸준히 해 왔고, 이것이 저의 강점이라고 생각합니다.
            </p>

            <p
              className="content-item"
              ref={el => contentRefs.current[currentRefIndex++] = el}
              style={{ transitionDelay: '1.2s' }}
            >
              알바툰은 처음부터 혼자 만든 프로젝트로, 아직 완성되지 않았습니다. 혼자서 기획, 화면, 서버, 데이터베이스까지 모두 다뤄 보면서 웹 서비스 하나를 완성하는 데 얼마나 많은 일이 필요한지 알게 되었고, <span className="review-collaboration-highlight">협업의 중요성</span>을 몸소 체험했습니다.
              실무 협업은 아직 경험이 많지 않지만, 협업의 가치를 잘 알기에 적극적으로 배우고 기여하며 성장하겠습니다.
            </p>

            <p
              className="content-item"
              ref={el => contentRefs.current[currentRefIndex++] = el}
              style={{ transitionDelay: '1.3s' }}
            >
              EYWA 학원 관리 시스템의 셔틀 기능을 개선하며, 저는 <span className="review-ai-highlight">AI와 대화해 사용자의 불편을 구체적인 기능으로 바꾸고, 아이디어를 실제 동작하는 코드로 구현하는 과정</span>을 경험했습니다. 학부모가 노선을 확인하고 탑승 장소를 바꾸는 흐름을 함께 설계한 뒤, 데이터 저장과 변경 이력까지 단계적으로 연결했습니다. 원하는 결과가 나올 때까지 AI와 구현 방향을 조정하고, 화면과 동작을 확인해 다시 개선하는 과정을 반복했습니다.
              <span className="review-growth-highlight"> AI가 제안한 코드를 그대로 받아들이는 데 그치지 않고, 무엇을 만들지 결정하고 결과를 검토하며 다음 개선점을 찾는 주체는 저였습니다.</span> 이 경험을 통해 AI를 활용한 개발은 더 빠르게 코드를 만드는 것뿐 아니라, 더 많은 해결 방법을 시도하고 아이디어를 끝까지 구체화하는 일이라는 것을 배웠습니다.
            </p>

            <p
              className="content-item"
              ref={el => contentRefs.current[currentRefIndex++] = el}
              style={{ transitionDelay: '1.4s' }}
            >
              지금은 웹 3D 격투 RPG <span className="review-ai-highlight">'Together'</span>를 개발하고 있습니다. 브라우저에서 3D 캐릭터가 싸우고, 친구와 실시간으로 같은 동네를 돌아다니는 게임을 만들면서 웹이 할 수 있는 일의 범위가 생각보다 훨씬 넓다는 것을 느꼈습니다. 기능이 많아질수록 한 곳을 고쳤을 때 다른 곳에 문제가 생기지 않는지 확인하는 일이 중요해졌고, 그래서 격투 판정, 사냥 밸런스, 저장, 멀티플레이를 화면 없이 자동으로 검증하는 테스트를 만들어 변경할 때마다 확인했습니다.
              <span className="review-growth-highlight"> 만들고 싶은 것을 끝까지 만들어 실제로 배포하고, 직접 플레이하며 고쳐 나가는 과정</span>이 개발자로서 가장 즐겁고 크게 성장하는 순간이라는 것을 다시 한번 느끼고 있습니다.
            </p>

            <p
              className="content-item"
              ref={el => contentRefs.current[currentRefIndex++] = el}
              style={{ transitionDelay: '1.5s' }}
            >
              마지막으로 저는 <span className="review-innovation-highlight">끊임없이 배우고 늘 새로운 시도를 추구합니다.</span> 유튜브 채널 활동이 이런 성향을 잘 보여 줍니다. '어떻게 하면 적은 자원으로 큰 결과를 낼 수 있을까?'라는 고민 끝에 드라마 쇼츠의 화질을 업스케일링으로 최대한 끌어올리는 시도를 했고, 당시에는 흔치 않던 방식으로 최고 760만 조회수를 기록했습니다. 수익으로 이어지지는 않았지만, 새로운 시도에 대한 반응을 분석하며 인사이트를 얻은 값진 경험이었습니다.
              저는 현재 <span className="review-frontend-developer">프론트엔드 개발자</span>이지만, 단순히 기술에만 국한되지 않는 <span className="review-potential">무궁무진한 가능성을 가진 '윤여원'</span>이라는 사람을 소개하고 싶습니다! 감사합니다.
            </p>
          </div>
        </div>
      </section>

      {/* ======================= 새로 추가되는 '연락처' 섹션 ======================= */}
      <section id="contact" className="section-contact">
        <div className="section-content">
          <p
            className="contact-description content-item"
            ref={el => contentRefs.current[currentRefIndex++] = el}
            style={{ transitionDelay: '1.7s' }}
          >
            궁금한 점이 있거나, 함께 일하고 싶으시다면 언제든지 편하게 연락 주세요!
          </p>
          <div
            className="contact-info content-item"
            ref={el => contentRefs.current[currentRefIndex++] = el}
            style={{ transitionDelay: '1.8s' }}
          >
            <p><strong>Email:</strong> <a href="mailto:ghkfkddlqtl@naver.com">ghkfkddlqtl@naver.com</a></p>
            <p><strong>GitHub:</strong> <a href="https://github.com/dudnjs123456-blip" target="_blank" rel="noopener noreferrer">github.com/dudnjs123456-blip</a></p>
          </div>
        </div>
      </section>

      {/* 푸터 */}
      <footer className="section-footer">
        <p>&copy; {new Date().getFullYear()} <span className="animated-name">윤여원</span>. All rights reserved.</p>
        <p>Made with ❤️ using React</p>
      </footer>

      {/* 모달 렌더링 */}
      {isModalOpen && selectedProjectId && (
        <ProjectDetailModal 
          projects={projectsData} 
          selectedProjectId={selectedProjectId} 
          initialSlide={initialSlide}
          onClose={handleCloseModal} 
        />
      )}

    </div>
  );
}

export default App;