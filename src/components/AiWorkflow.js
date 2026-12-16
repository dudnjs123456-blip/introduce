import React, { useEffect, useRef } from 'react';
import { AI_FLOW, AI_WORK_CARDS, DRONE_PLAN_EXCERPT } from '../data/aiWorkflow';
import './AiWorkflow.css';

const ExtLink = ({ href, children }) =>
  href ? (
    <a href={href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <span>{children}</span>
  );

/** 프로젝트 목록 아래: AI에게 코드를 맡기되, 무엇을 만들지 정하고 결과를 검증하는 건 내가 한다 */
export default function AiWorkflow() {
  // 다른 섹션처럼 화면에 들어오면 제목이 떠오르게 한다 (content-item → is-visible)
  const titleRef = useRef(null);
  useEffect(() => {
    const el = titleRef.current;
    if (!el || !('IntersectionObserver' in window)) {
      if (el) el.classList.add('is-visible');
      return undefined;
    }
    const io = new IntersectionObserver(([entry]) => el.classList.toggle('is-visible', entry.isIntersecting), { threshold: 0.1 });
    io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="ai-workflow" className="section-ai-workflow">
      <div className="section-content">
        <h2 className="section-title content-item" ref={titleRef}>
          AI를 이렇게 씁니다
        </h2>
        <p className="aiw-lead">
          코드는 AI(Claude Code)에게 맡깁니다. 무엇을 만들지 정하고, 결과가 맞는지 확인하는 건 제가 합니다. 아래 자료는 모두 실제 저장소와 작업 기록에서 가져왔습니다.
        </p>

        <ol className="aiw-cards">
          {AI_WORK_CARDS.map((card) => (
            <li key={card.no} className="aiw-card">
              <span className="aiw-no">{card.no}</span>
              <h3>{card.title}</h3>
              <p className="aiw-body">{card.body}</p>

              {card.plan && (
                <details className="aiw-plan">
                  <summary>기획 문서 원문 펼치기</summary>
                  <pre>{DRONE_PLAN_EXCERPT}</pre>
                </details>
              )}

              {card.cases && (
                <ul className="aiw-cases">
                  {card.cases.map((c) => (
                    <li key={c.from}>
                      <span className="aiw-from">{c.from}</span>
                      <span className="aiw-arrow" aria-label="그래서">→</span>
                      <span className="aiw-to">{c.to}</span>
                      <small className="aiw-ref">
                        <ExtLink href={c.url}>{c.ref}</ExtLink>
                      </small>
                    </li>
                  ))}
                </ul>
              )}

              {card.evidence && (
                <ul className="aiw-evidence">
                  {card.evidence.map((e) => (
                    <li key={e.label}>
                      <strong>{e.value}</strong>
                      <span>{e.label}</span>
                      <small className="aiw-ref">
                        <ExtLink href={e.url}>{e.ref}</ExtLink>
                      </small>
                    </li>
                  ))}
                </ul>
              )}

              {card.sources && (
                <p className="aiw-source">
                  {card.sources.map((s) => (
                    <span key={s.label}>
                      {s.label}. {s.note}
                    </span>
                  ))}
                </p>
              )}
            </li>
          ))}
        </ol>

        <figure className="aiw-flow" aria-label="작업 흐름">
          <ol>
            {AI_FLOW.map((step, i) => (
              <li key={step} className={i === 1 ? 'is-ai' : ''}>
                <span className="aiw-flow-who">{i === 1 ? 'AI' : '나'}</span>
                {step}
              </li>
            ))}
          </ol>
          <figcaption>
            <span aria-hidden="true">↺</span> 마일스톤마다 이 순서를 되풀이합니다. AI가 맡는 건 가운데 한 칸입니다.
          </figcaption>
        </figure>
      </div>
    </section>
  );
}
