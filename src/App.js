import React, { useState, useCallback } from 'react';
import './App.css';
import './Redesign.css';
import CodeReview from './components/CodeReview';
import ProjectDetailModal from './components/ProjectDetailModal';
import { projectsData } from './data/projects';
import { heroStats, featured, others, aiPrinciples, aiFlow, lessons } from './data/highlights';

const EMAIL = 'ghkfkddlqtl@naver.com';
const GITHUB = 'https://github.com/dudnjs123456-blip';
const YOUTUBE = 'https://www.youtube.com/@onein1004';

const byId = (id) => projectsData.find((p) => p.id === id) || {};

function FeaturedProject({ item, index, onOpen }) {
  const project = byId(item.id);
  const reverse = index % 2 === 1;
  return (
    <article className={`rd-feature is-${item.tint}${reverse ? ' is-reverse' : ''}`}>
      <button
        type="button"
        className={`rd-feature-media${item.phone ? ' is-phone' : ''}`}
        onClick={() => onOpen(item.id)}
        aria-label={`${item.title} 상세 보기`}
      >
        <img src={item.image} alt={item.imageAlt} loading="lazy" style={item.imagePosition ? { objectPosition: item.imagePosition } : undefined} />
      </button>
      <div className="rd-feature-body">
        <p className="rd-feature-no">{String(index + 1).padStart(2, '0')}<span>{item.tag}</span></p>
        <h3 className="rd-feature-title">{item.title}</h3>
        <div className="rd-metric">
          <div className="rd-metric-value">{item.metric}</div>
          <div className="rd-metric-label">{item.metricLabel}</div>
        </div>
        <dl className="rd-psr">
          <dt>문제</dt><dd>{item.problem}</dd>
          <dt>해결</dt><dd>{item.solution}</dd>
          <dt>결과</dt><dd>{item.result}</dd>
        </dl>
        <div className="rd-tags">
          {item.tags.map((t) => <span key={t}>{t}</span>)}
        </div>
        <div className="rd-links">
          {project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer" className="rd-btn is-dark is-sm">{item.demoLabel} <span aria-hidden="true">→</span></a>}
          <button type="button" className="rd-btn is-sm" onClick={() => onOpen(item.id)}>케이스 스터디</button>
          {project.github && <a href={project.github} target="_blank" rel="noopener noreferrer" className="rd-text-link">코드</a>}
        </div>
      </div>
    </article>
  );
}

function App() {
  const [selectedId, setSelectedId] = useState(null);
  const open = useCallback((id) => setSelectedId(id), []);
  const close = useCallback(() => setSelectedId(null), []);

  return (
    <div className="rd">
      <header className="rd-header">
        <nav className="rd-nav rd-wrap" aria-label="주요 메뉴">
          <a href="#top" className="rd-logo">윤여원</a>
          <div className="rd-nav-links">
            <a href="#work">프로젝트</a>
            <a href="#ai">AI와 일하는 방식</a>
            <a href="#about">소개</a>
            <a href="#review">코드 리뷰</a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer">GitHub</a>
          </div>
        </nav>
      </header>

      <main>
        <section id="top" className="rd-hero">
          <div className="rd-wrap rd-hero-grid">
            <div className="rd-hero-text">
              <div className="rd-hero-id">
                <img src="/내사진.jpg" alt="윤여원 사진" className="rd-avatar" />
                <div>
                  <div className="rd-hero-name">윤여원 <span>프론트엔드 개발자</span></div>
                  <div className="rd-hero-meta">대구 · 컴퓨터공학 전공 · React · Next.js · Node.js</div>
                </div>
              </div>
              <h1 className="rd-hero-title">기획부터 배포까지,<br />AI와 끝까지 만들고<br /><span className="rd-mark">숫자로 검증</span>합니다.</h1>
              <p className="rd-hero-lead">사용자의 불편을 이해하기 쉬운 화면과 실제로 동작하는 기능으로 바꿉니다. 무엇을 만들지 문서로 먼저 정하고, AI와 구현한 결과를 직접 실행하고 측정해서 다음 단계를 결정합니다.</p>
              <div className="rd-cta">
                <a href="#work" className="rd-btn is-light">대표 프로젝트 보기 <span aria-hidden="true">→</span></a>
                <a href="#about" className="rd-btn is-outline">소개 더 보기</a>
              </div>
            </div>
            <div className="rd-hero-visual" aria-hidden="true">
              <figure className="rd-shot rd-shot-1">
                <img src="/drone-ops.jpg" alt="" />
                <figcaption>드론 16대 동시 운항</figcaption>
              </figure>
              <figure className="rd-shot rd-shot-2">
                <img src="/ai-law-scan.jpg" alt="" />
                <figcaption>법령 진단 7.5초</figcaption>
              </figure>
              <figure className="rd-shot rd-shot-3">
                <img src="/suspect-play-4-search.jpg" alt="" />
                <figcaption>AI 증인 추리 게임</figcaption>
              </figure>
            </div>
          </div>
          <div className="rd-wrap">
            <div className="rd-stats">
              {heroStats.map((s) => (
                <div key={s.label} className="rd-stat">
                  <div className="rd-stat-value">{s.value}</div>
                  <div className="rd-stat-label">{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="work" className="rd-wrap rd-section">
          <div className="rd-section-head">
            <h2>대표 프로젝트</h2>
            <span>문제 → 해결 → 결과</span>
          </div>
          {featured.map((item, i) => (
            <FeaturedProject key={item.id} item={item} index={i} onOpen={open} />
          ))}
        </section>

        <section className="rd-wrap rd-section">
          <div className="rd-section-head is-small"><h2>그 밖의 작업</h2></div>
          <div className="rd-others">
            {others.map((o) => (
              <button type="button" key={o.id} className="rd-other" onClick={() => open(o.id)}>
                <div className={`rd-other-media${o.portrait ? ' is-portrait' : ''}`}>
                  <img src={o.image} alt={o.imageAlt} loading="lazy" style={o.imagePosition ? { objectPosition: o.imagePosition } : undefined} />
                </div>
                <div className="rd-other-body">
                  <div className="rd-other-kicker">{o.kicker}</div>
                  <div className="rd-other-title">{o.title}</div>
                  <p>{o.text}</p>
                  <div className="rd-other-stack">{o.stack}</div>
                </div>
              </button>
            ))}
          </div>
        </section>

        <section id="ai" className="rd-band">
          <div className="rd-wrap">
            <p className="rd-eyebrow">HOW I WORK</p>
            <h2 className="rd-h2">AI를 이렇게 씁니다</h2>
            <p className="rd-band-lead">코드는 AI와 함께 쓰지만, 무엇을 만들지 정하고 결과를 검증하는 건 제가 합니다.</p>
            <div className="rd-principles">
              {aiPrinciples.map((p, i) => (
                <div key={p.title} className="rd-principle">
                  <div className="rd-principle-no">{String(i + 1).padStart(2, '0')}</div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              ))}
            </div>
            <ol className="rd-flow" aria-label="작업 흐름">
              {aiFlow.map((step, i) => (
                <li key={step} className={i === aiFlow.length - 1 ? 'is-last' : ''}>{step}</li>
              ))}
            </ol>
          </div>
        </section>

        <section id="about" className="rd-wrap rd-about">
          <div className="rd-about-side">
            <img src="/내사진.jpg" alt="윤여원 사진" className="rd-photo" loading="lazy" />
            <dl className="rd-facts">
              <dt>학력</dt><dd>대구가톨릭대학교 컴퓨터공학과 (2025 졸업)</dd>
              <dt>경력</dt><dd>인재원 학원 근무 (2026.08 ~ 현재)</dd>
              <dt>지역</dt><dd>대구광역시</dd>
              <dt>관심</dt><dd>웹 3D · 게임, UX, 영상 콘텐츠</dd>
            </dl>
          </div>
          <div className="rd-about-main">
            <p className="rd-eyebrow">ABOUT</p>
            <h2 className="rd-h2">소개</h2>
            <div className="rd-about-copy">
              <p>React · Next.js로 웹 애플리케이션을 만들고, Node.js 서버와 Supabase · MySQL 데이터 흐름까지 다룹니다.</p>
              <p>실무에서는 EYWA 학원 관리 시스템의 학부모 셔틀 기능을 맡아, 화면에서 바꾼 내용이 실제 저장과 운영 이력으로 이어지게 했습니다. 개인 프로젝트로는 드론 16대가 날아다니는 3D 시뮬레이터, 코드를 읽어 법령 위반 가능성을 찾는 진단 서비스, 휴대폰 멀티플레이 추리 게임을 만들어 배포했습니다.</p>
              <p>요구사항을 작은 기능으로 나누고, 결과를 직접 실행하고 측정해서 다음 단계를 정합니다. 좋은 결과보다 어디서 한계가 오는지를 숫자로 보여 주는 것을 더 중요하게 생각합니다.</p>
              <p className="rd-about-extra">개발 밖에서는 드라마 쇼츠를 업스케일링해 올리는 <a href={YOUTUBE} target="_blank" rel="noopener noreferrer">유튜브 채널</a>을 운영해 최고 조회수 760만을 기록했습니다.</p>
            </div>
            <h3 className="rd-h3">기술 스택</h3>
            <div className="rd-stack">
              <div><div className="rd-stack-head">프론트엔드</div><p>React · Next.js · TypeScript<br />Three.js · React Three Fiber<br />Redux Toolkit · zustand · Tailwind CSS</p></div>
              <div><div className="rd-stack-head">서버 · 데이터</div><p>Node.js · Express · REST API<br />Supabase · PostgreSQL · MySQL<br />Socket.IO · Supabase Realtime</p></div>
              <div><div className="rd-stack-head">도구 · AI</div><p>Claude Code · Claude API<br />Vitest · Git / GitHub<br />Vercel 배포</p></div>
            </div>
          </div>
        </section>

        <section id="review" className="rd-review">
          <div className="rd-wrap">
            <div className="rd-section-head is-light">
              <h2>매일 밤 코드 리뷰</h2>
              <span>Claude가 그날 GitHub 커밋을 읽고 고칠 점과 눈여겨볼 코드를 골라 리뷰합니다</span>
            </div>
            <CodeReview />
          </div>
        </section>

        <section className="rd-wrap rd-section">
          <div className="rd-section-head is-small"><h2>만들면서 배운 것</h2></div>
          <div className="rd-lessons">
            {lessons.map((l) => (
              <div key={l.title}>
                <div className="rd-lesson-title">{l.title}</div>
                <p>{l.text}</p>
              </div>
            ))}
          </div>
        </section>
      </main>

      <footer id="contact" className="rd-footer">
        <div className="rd-wrap">
          <h2>함께 일하고 싶으시다면</h2>
          <p>궁금한 점이 있으면 편하게 연락 주세요.</p>
          <div className="rd-cta">
            <a href={`mailto:${EMAIL}`} className="rd-btn is-light">{EMAIL}</a>
            <a href={GITHUB} target="_blank" rel="noopener noreferrer" className="rd-btn is-outline">GitHub</a>
          </div>
          <div className="rd-copy">© {new Date().getFullYear()} 윤여원</div>
        </div>
      </footer>

      {selectedId && (
        <ProjectDetailModal projects={projectsData} selectedProjectId={selectedId} onClose={close} />
      )}
    </div>
  );
}

export default App;
