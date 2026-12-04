import React from 'react';
export function RichText({value='',className=''}) {
 const inline=s=>String(s).split(/(\*\*[^*]+\*\*|_[^_]+_)/g).map((v,i)=>v.startsWith('**')&&v.endsWith('**')?<strong key={i}>{v.slice(2,-2)}</strong>:v.startsWith('_')&&v.endsWith('_')?<em key={i}>{v.slice(1,-1)}</em>:v);
 return <div className={'richtext '+className}>{String(value).split(/\n\s*\n/).filter(Boolean).map((block,i)=>{
 const lines=block.split('\n');
 if(lines.every(l=>l.startsWith('- ')))return <ul key={i}>{lines.map((l,j)=><li key={j}>{inline(l.slice(2))}</li>)}</ul>;
 if(lines.every(l=>/^\d+\. /.test(l)))return <ol key={i}>{lines.map((l,j)=><li key={j}>{inline(l.replace(/^\d+\. /,''))}</li>)}</ol>;
 if(block.startsWith('## '))return <h3 key={i}>{inline(block.slice(3))}</h3>;
 if(block.startsWith('> '))return <blockquote key={i}>{inline(block.slice(2))}</blockquote>;
 return <p key={i}>{inline(block)}</p>;
 })}</div>;
}
