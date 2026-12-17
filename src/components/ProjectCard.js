import React, { useState } from 'react';
import DemoVideo from './DemoVideo';
import { DEMO_VIDEOS } from '../data/demos';
import { CODE_PROJECTS } from '../data/codeHighlightsIndex';

/**
 * 프로젝트 카드. 영상이 있으면 썸네일 자리에 데모 영상(마우스를 올리거나 화면에 보이면 재생),
 * 핵심 코드가 있으면 GitHub 옆에 "코드 보기" 버튼.
 */
const ProjectCard = React.forwardRef(function ProjectCard({ project, delay, onOpen }, ref) {
  const [hovering, setHovering] = useState(false);
  const demo = DEMO_VIDEOS[project.id];
  const hasCode = CODE_PROJECTS.includes(project.id);
  const stop = (event) => event.stopPropagation();

  return (
    <div
      className={`project-card content-item${project.featured ? ' project-card-featured' : ''}`}
      ref={ref}
      style={{ transitionDelay: `${delay}s` }}
      onClick={() => onOpen(project.id)}
      onMouseEnter={() => setHovering(true)}
      onMouseLeave={() => setHovering(false)}
    >
      {demo ? (
        <div className="project-media">
          <DemoVideo demo={demo} alt={`${project.name} 데모: ${demo.label}`} hovering={hovering} />
          <span className="project-media-badge" aria-hidden="true">▶ 움직이는 화면</span>
        </div>
      ) : (
        <img src={project.thumbnail} alt={project.name} className="project-thumbnail" loading="lazy" width="800" height="500" />
      )}
      <div className="project-card-body">
        {project.featured && <span className="project-featured-label">대표 프로젝트</span>}
        <h3 className="project-title">{project.name}</h3>
        {project.result && <p className="project-result">{project.result}</p>}
        <p className="project-description">{project.description}</p>
        <div className="project-tech-stack">
          {project.techStack.map((tech) => <span key={tech}>{tech}</span>)}
        </div>
        {(project.github || project.demo) && (
          <div className="project-links">
            {project.github && <a href={project.github} target="_blank" rel="noopener noreferrer" className="btn-secondary" onClick={stop}>GitHub</a>}
            {hasCode && (
              <button
                type="button"
                className="btn-secondary btn-code"
                onClick={(event) => {
                  stop(event);
                  onOpen(project.id, { slide: 'code' });
                }}
              >
                코드 보기
              </button>
            )}
            {project.demo && <a href={project.demo} target="_blank" rel="noopener noreferrer" className="btn-secondary" onClick={stop}>{project.cardDemoLabel || '플레이하기'}</a>}
          </div>
        )}
      </div>
    </div>
  );
});

export default ProjectCard;
