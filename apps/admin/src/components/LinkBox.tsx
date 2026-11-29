import {useState} from 'react';
import {linkKind} from '@yukti/ui';

const SITE_PAGES:[string,string][]=[['Home','/'],['Services','/services'],['Work','/work'],['Case studies','/case-studies'],['About','/about'],['Blog','/blog'],['Contact','/contact'],['Free growth audit','/free-growth-audit'],['Privacy policy','/privacy'],['Terms','/terms']];

// Shared "Add a link" panel for CMS text fields. Validates the address with the
// same allowlist the site uses to render links, then hands the finished
// [text](href) snippet to the parent, which inserts it at the cursor.
export function LinkBox({blogPosts=[],onInsert,onClose}:{blogPosts?:{slug:string;title:string}[];onInsert:(snippet:string)=>void;onClose:()=>void}){
 const[linkText,setLinkText]=useState('');const[linkMode,setLinkMode]=useState<'internal'|'external'>('internal');const[linkPath,setLinkPath]=useState('/');const[customPath,setCustomPath]=useState('');const[linkUrl,setLinkUrl]=useState('');const[linkError,setLinkError]=useState('');
 function insert(){const href=linkMode==='internal'?(linkPath==='custom'?customPath.trim():linkPath):linkUrl.trim();
  if(!linkKind(href)){setLinkError(linkMode==='internal'?'Paths on this website start with a single /, for example /contact.':'External links must start with https:// (mailto: and tel: also work).');return}
  onInsert('['+(linkText.trim()||href)+']('+href+')')}
 return <div className="review-linkbox"><h3>Add a link</h3><label>Link text<input className="yk-input" value={linkText} onChange={e=>setLinkText(e.target.value)} placeholder="Words readers click"/></label><label>Link type<select className="yk-select" value={linkMode} onChange={e=>{setLinkMode(e.target.value as 'internal'|'external');setLinkError('')}}><option value="internal">Page on this website</option><option value="external">External website</option></select></label>{linkMode==='internal'?<><label>Website page<select className="yk-select" value={linkPath} onChange={e=>{setLinkPath(e.target.value);setLinkError('')}}>{SITE_PAGES.map(([label,path])=><option key={path} value={path}>{label} · {path}</option>)}{blogPosts.filter(p=>p.slug).map(p=><option key={p.slug} value={'/blog/'+p.slug}>Blog: {p.title||p.slug}</option>)}<option value="custom">Custom path…</option></select></label>{linkPath==='custom'&&<label>Custom path<input className="yk-input" value={customPath} onChange={e=>setCustomPath(e.target.value)} placeholder="/services/your-service"/></label>}</>:<label>External address<input className="yk-input" value={linkUrl} onChange={e=>setLinkUrl(e.target.value)} placeholder="https://example.com/page"/></label>}<p className="muted">The link is inserted where your cursor is in the content. External links open in a new tab.</p>{linkError&&<p role="alert">{linkError}</p>}<button className="review-primary" onClick={insert}>Insert link</button> <button onClick={onClose}>Cancel</button></div>
}
