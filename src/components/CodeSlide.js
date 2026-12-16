import React, { useEffect, useState } from 'react';
import './CodeSlide.css';

/** "핵심 코드" 슬라이드: 파일 이름 + 왜 이렇게 짰는지 + 커밋 고정 코드 미리보기 */
export default function CodeSlide({ title, projectId }) {
  // 코드 미리보기 데이터는 첫 화면 번들에서 빼고, 이 슬라이드를 열 때 받는다
  const [items, setItems] = useState(null);
  useEffect(() => {
    let alive = true;
    import('../data/codeHighlights').then((m) => alive && setItems(m.CODE_HIGHLIGHTS[projectId] ?? []));
    return () => {
      alive = false;
    };
  }, [projectId]);
  if (!items) return <div className="slide slide-code"><h3 className="slide-title-sm">{title}</h3><p className="slide-code-intro">코드를 불러오는 중…</p></div>;
  return (
    <div className="slide slide-code">
      <h3 className="slide-title-sm">{title}</h3>
      <p className="slide-code-intro">면접에서 바로 열어 볼 수 있도록, 가장 어려운 결정이 담긴 파일만 골랐습니다. 링크는 커밋에 고정돼 있어 줄 번호가 바뀌지 않습니다.</p>
      <ol className="code-highlights">
        {items.map((item) => (
          <li key={item.url} className="code-highlight">
            <div className="code-highlight-head">
              <strong>{item.title}</strong>
              <a href={item.url} target="_blank" rel="noopener noreferrer" className="code-highlight-link">
                {item.file} <span>#{item.lines} · {item.sha}</span>
              </a>
            </div>
            <p className="code-highlight-why">{item.why}</p>
            <pre className="code-preview" tabIndex={0} aria-label={`${item.file} 코드 미리보기`}>
              {item.preview.map((part, i) => (
                <React.Fragment key={part.start}>
                  {i > 0 && <span className="code-gap">{'     ⋯'}</span>}
                  {part.code.split('\n').map((line, n) => (
                    <span key={n} className="code-line">
                      <span className="code-ln" aria-hidden="true">{part.start + n}</span>
                      {line || ' '}
                    </span>
                  ))}
                </React.Fragment>
              ))}
            </pre>
          </li>
        ))}
      </ol>
    </div>
  );
}
