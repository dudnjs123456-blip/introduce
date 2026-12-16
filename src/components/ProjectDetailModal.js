import React, { useState, useEffect } from 'react';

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
const ProjectDetailModal = ({ projects, selectedProjectId, onClose }) => {
  const project = projects.find(p => p.id === selectedProjectId);
  
  const [currentView, setCurrentView] = useState('simple'); 
  const [currentSlideIndex, setCurrentSlideIndex] = useState(0); 

  useEffect(() => {
    setCurrentView('simple');
    setCurrentSlideIndex(0); 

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
  }, [selectedProjectId, onClose]);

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
    </div>
)}
      {currentSlide.type === 'image_text' && (
                <div className="slide slide-image-text">
                  <h3 className="slide-title-sm">{currentSlide.title}</h3>
                  
                  {Array.isArray(currentSlide.images) && currentSlide.images.length > 0 ? (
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
                  <div className="gallery-strip">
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

export default ProjectDetailModal;
