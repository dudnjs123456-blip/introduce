import React, { useEffect, useState } from 'react';
import './HeroProcess.css';

/** 첫 화면: 어떻게 개발하는지 네 단계 문장 + 단계에 맞춰 바뀌는 작은 그림 */
const STEPS = [
  { key: 'doc', who: '나', text: '만들 것부터 문서로 정리합니다. 목표·기본 수치·마일스톤·하지 않을 것.' },
  { key: 'code', who: 'AI', text: '구현은 AI(Claude Code)에게 맡기고, 마일스톤마다 멈추게 합니다.' },
  { key: 'measure', who: '나', text: '직접 실행해 보고, 테스트와 측정한 숫자로 결과를 확인합니다.' },
  { key: 'loop', who: '나', text: '써 보며 느낀 불편을 다음 요구사항으로 넘깁니다.' },
];

const STEP_MS = 3200;

function Scene({ step }) {
  switch (step) {
    case 'doc':
      return (
        <div className="hp-doc">
          <span className="hp-doc-title" />
          <span /><span /><span /><span />
        </div>
      );
    case 'code':
      return (
        <div className="hp-code">
          <span className="hp-code-tag">AI</span>
          <i style={{ '--w': '62%', '--d': '0s' }} />
          <i className="c2" style={{ '--w': '44%', '--d': '0.35s' }} />
          <i className="c3" style={{ '--w': '72%', '--d': '0.7s' }} />
          <i style={{ '--w': '36%', '--d': '1.05s' }} />
          <i className="c2" style={{ '--w': '56%', '--d': '1.4s' }} />
        </div>
      );
    case 'measure':
      return (
        <div className="hp-measure">
          <span style={{ '--h': '45%', '--d': '0s' }} />
          <span style={{ '--h': '70%', '--d': '0.2s' }} />
          <span style={{ '--h': '58%', '--d': '0.4s' }} />
          <span style={{ '--h': '88%', '--d': '0.6s' }} />
          <b className="hp-check">✓</b>
        </div>
      );
    default:
      return (
        <div className="hp-loop">
          <span className="hp-loop-ring" />
          <span className="hp-loop-label">다음<br />마일스톤</span>
        </div>
      );
  }
}

export default function HeroProcess() {
  const [active, setActive] = useState(0);
  const [paused, setPaused] = useState(false);
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const update = () => setReduced(mq.matches);
    update();
    mq.addEventListener?.('change', update);
    return () => mq.removeEventListener?.('change', update);
  }, []);

  useEffect(() => {
    if (paused || reduced) return undefined;
    const timer = setTimeout(() => setActive((i) => (i + 1) % STEPS.length), STEP_MS);
    return () => clearTimeout(timer);
  }, [active, paused, reduced]);

  return (
    <div
      className={`hero-process${reduced ? ' is-reduced' : ''}`}
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
    >
      <div className="hp-visual" aria-hidden="true">
        <div className="hp-scene" key={STEPS[active].key}>
          <Scene step={STEPS[active].key} />
        </div>
      </div>
      <ol className="hp-steps" aria-label="개발하는 방식">
        {STEPS.map((step, index) => (
          <li key={step.key} className={index === active ? 'is-active' : ''}>
            <button type="button" onClick={() => setActive(index)} aria-current={index === active ? 'step' : undefined}>
              <span className="hp-num">{index + 1}</span>
              <span className="hp-text">
                <span className={`hp-who${step.who === 'AI' ? ' is-ai' : ''}`}>{step.who}</span>
                {step.text}
              </span>
            </button>
            {index === active && !reduced && !paused && (
              <span className="hp-progress" style={{ animationDuration: `${STEP_MS}ms` }} />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
