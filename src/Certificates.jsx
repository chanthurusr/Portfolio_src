import React, { useState } from 'react';
import { ArrowUpRight, Download, Search, Award } from 'lucide-react';
import certificates from './data/certificates.json';
import './certificates.css';

const categories = ['All', ...new Set(certificates.map(certificate => certificate.category))];

export default function Certificates() {
  const [category, setCategory] = useState('All');
  const [query, setQuery] = useState('');
  const [expanded, setExpanded] = useState(false);
  const matches = certificates.filter(certificate =>
    (category === 'All' || certificate.category === category) &&
    `${certificate.title} ${certificate.issuer} ${certificate.date}`.toLowerCase().includes(query.trim().toLowerCase())
  );
  const visible = expanded ? matches : matches.slice(0, 6);

  return (
    <section id="certificates" className="wrap section certificate-section" aria-labelledby="certificates-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">07 / LEARNING, DOCUMENTED</p>
          <h2 id="certificates-title">Certificates & credentials<span>.</span></h2>
        </div>
        <p>From cloud foundations to hands-on experiences. Explore my courses, events, internship, and professional membership.</p>
      </div>
      <div className="certificate-toolbar">
        <span className="certificate-total"><Award size={18}/>{certificates.length} credentials</span>
        <label className="certificate-search"><Search size={16}/><span className="screen-reader-only">Search certificates</span><input type="search" value={query} onChange={event => { setQuery(event.target.value); setExpanded(false); }} placeholder="Search title, issuer, or year…"/></label>
      </div>
      <div className="certificate-filters" role="group" aria-label="Filter certificates by category">
        {categories.map(item => <button key={item} type="button" aria-pressed={category === item} onClick={() => { setCategory(item); setExpanded(false); }}>{item}<span>{item === 'All' ? certificates.length : certificates.filter(c => c.category === item).length}</span></button>)}
      </div>
      <p className="certificate-results" role="status">Showing {visible.length} of {matches.length} {category === 'All' ? 'credentials' : category.toLowerCase()}</p>
      <div className="certificate-gallery">
        {visible.map(certificate => <article className="credential-card" key={certificate.id}>
          <a className="credential-preview" href={certificate.file} target="_blank" rel="noreferrer" aria-label={`View ${certificate.title} certificate`}><img src={certificate.thumbnail} alt={`${certificate.title} — certificate awarded to Chanthuru S R`} loading="lazy" width="800" height="600"/></a>
          <div className="credential-info">
            <span className="credential-category">{certificate.category}</span>
            <h3>{certificate.title}</h3>
            <p>{certificate.issuer}</p>
            <span className="credential-date">{certificate.date}</span>
            <div className="credential-actions"><a href={certificate.file} target="_blank" rel="noreferrer" aria-label={`View ${certificate.title}`}>View certificate <ArrowUpRight size={14}/></a><a href={certificate.file} download aria-label={`Download ${certificate.title}`}><Download size={15}/><span>Download</span></a></div>
          </div>
        </article>)}
      </div>
      {matches.length === 0 && <div className="certificate-empty"><p>No certificates match your search.</p><button className="button secondary" onClick={() => { setQuery(''); setCategory('All'); setExpanded(false); }}>Clear filters</button></div>}
      {matches.length > 6 && <button className="button secondary certificate-more" aria-expanded={expanded} onClick={() => setExpanded(!expanded)}>{expanded ? 'Show fewer certificates' : `Show all ${matches.length} certificates`}</button>}
    </section>
  );
}
