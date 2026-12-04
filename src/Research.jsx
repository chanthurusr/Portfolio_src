import React from 'react';
import { ArrowUpRight, BookOpen, FileText } from 'lucide-react';
import './research.css';

const authors = [
  { name: 'Padma E', id: '387530624791130' },
  { name: 'Mohana Prasath G', id: '944831999908480' },
  { name: 'Chanthuru S R', id: '300527671067357' },
  { name: 'Hariprasad M', id: '320223932308730' },
];

const papers = [
  {
    id: '11508244',
    year: '2026',
    title: 'Temporal Facial Dynamics-Driven Audio-Visual Emotion Recognition Using Vision Transformers',
    conference: '2026 IEEE Madhya Pradesh Section Conference (MPCON)',
    proceedings: '11508117',
    summary: 'Research into audio-visual emotion recognition using temporal facial dynamics and vision transformers, exploring emotional cues in speech and facial data for more understanding human–machine interactions.',
    topics: ['Vision transformers', 'Temporal facial dynamics', 'Emotion recognition'],
  },
  {
    id: '11436727',
    year: '2025',
    title: 'wavDINO-Emotion: A Self-Supervised Audio-Visual Transformer for Emotion Recognition',
    conference: '2025 International Conference on Signal Processing, Computation, Electronics, Power and Telecommunication (IConSCEPT)',
    proceedings: '11436094',
    summary: 'A multimodal framework combining Wav2Vec 2.0 speech features and DINOv2 facial features. The audio and visual embeddings are fused using a transformer to extract emotional cues through self-supervised learning.',
    topics: ['Wav2Vec 2.0', 'DINOv2', 'Self-supervised learning'],
  },
];

export default function Research() {
  return (
    <section id="research" className="wrap section" aria-labelledby="research-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">03 / RESEARCH & PUBLICATIONS</p>
          <h2 id="research-title">Beyond building. Discovering<span>.</span></h2>
        </div>
        <p>Two IEEE conference papers exploring the connection between speech, facial dynamics, and emotion.</p>
      </div>
      <div className="research-list">
        {papers.map(paper => (
          <article className="research-card" key={paper.id}>
            <div className="research-marker" aria-hidden="true"><BookOpen size={28} strokeWidth={1.2}/><span>{paper.year}</span></div>
            <div className="research-body">
              <div className="publication-meta"><span>IEEE</span><span>CONFERENCE PAPER</span><time dateTime={paper.year}>{paper.year}</time></div>
              <h3><a href={`https://ieeexplore.ieee.org/document/${paper.id}/`} target="_blank" rel="noreferrer">{paper.title}</a></h3>
              <p className="paper-authors">
                {authors.map((author, index) => (
                  <React.Fragment key={author.id}>
                    {index > 0 && <span aria-hidden="true"> · </span>}
                    <a className={author.name === 'Chanthuru S R' ? 'paper-self' : undefined} href={`https://ieeexplore.ieee.org/author/${author.id}`} target="_blank" rel="noreferrer">{author.name}</a>
                  </React.Fragment>
                ))}
              </p>
              <a className="paper-conference" href={`https://ieeexplore.ieee.org/xpl/conhome/${paper.proceedings}/proceeding`} target="_blank" rel="noreferrer">{paper.conference}</a>
              <p className="paper-summary">{paper.summary}</p>
              <div className="tags">{paper.topics.map(topic => <span key={topic}>{topic}</span>)}</div>
              <div className="paper-actions">
                <a href={`https://ieeexplore.ieee.org/document/${paper.id}/`} target="_blank" rel="noreferrer">Read on IEEE Xplore <ArrowUpRight size={15}/></a>
                <a href={`https://ieeexplore.ieee.org/stamp/stamp.jsp?tp=&arnumber=${paper.id}`} target="_blank" rel="noreferrer"><FileText size={15}/> View PDF</a>
              </div>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
