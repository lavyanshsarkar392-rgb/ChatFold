(() => {
'use strict';
const colors=['#ffc928','#62cf88','#63acff','#bb91ff','#ff757c'];
const names=['黄','绿','蓝','紫','红'];
const sections=new WeakMap();
let active, selection, timer;
const palette=document.createElement('div');
palette.className='cf-palette';
palette.hidden=true;
document.body.append(palette);
function button(host,title,label,action){
  const b=document.createElement('button');
  b.type='button'; b.title=title; b.setAttribute('aria-label',title);
  b.textContent=label;
  b.onclick=e=>{e.stopPropagation(); action()};
  host.append(b);
  return b;
}
function close(){palette.hidden=true;selection=null}
function apply(color){
  if(!selection)return;
  const {s,parts}=selection;
  close(); getSelection().removeAllRanges();
  // Overlay the new range, preserving unaffected ends of older marks.
  const next=s.marks.slice();
  for(const [id,a,b] of parts){
    for(let i=next.length-1;i>=0;i--){
      const [j,l,r,c]=next[i];
      if(j!==id||r<=a||l>=b)continue;
      next.splice(i,1);
      if(l<a)next.push([j,l,a,c]);
      if(b<r)next.push([j,b,r,c]);
    }
    if(color!==null)next.push([id,a,b,color]);
  }
  change(s,'edit',next);
}
colors.forEach((c,i)=>{
  const dot=document.createElement('i');
  dot.style.backgroundColor=c;
  button(palette,names[i]+'色高光','',()=>apply(i)).append(dot);
});
button(palette,'取消高光','×',()=>apply(null));
button(palette,'隐藏选中文字','隐藏',()=>apply(-1));
palette.onmousedown=e=>e.preventDefault();

function save(s){
  const data={marks:s.marks,folds:s.heads.map(h=>h.fold)};
  chrome.storage.local.set({[s.key]:data}).catch(()=>console.warn('ChatFold 保存失败'));
}
function change(s,action,next=[]){
  active=s; close();
  if(action==='undo'||action==='redo'){
    const from=action==='undo'?s.past:s.future;
    if(!from.length)return;
    (from===s.past?s.future:s.past).push(s.marks);
    s.marks=from.pop();
  }else{
    if(!next.length&&!s.marks.length)return;
    s.past.push(s.marks);
    if(s.past.length>80)s.past.shift();
    s.future=[]; s.marks=next;
  }
  render(s);save(s);
}
function render(s){
  s.undo.disabled=!s.past.length;s.redo.disabled=!s.future.length;
  s.reset.disabled=!s.marks.length;
  const byId=new Map();
  for(const m of s.marks){
    if(!byId.has(m[0]))byId.set(m[0],[]);
    byId.get(m[0]).push(m);
  }
  s.nodes.forEach((item,id)=>{
    const ranges=byId.get(id)||[];
    if(!ranges.length&&!item.wrap)return;
    if(!item.wrap){
      item.wrap=document.createElement('span');
      item.node.replaceWith(item.wrap);
    }
    const w=item.wrap;
    if(!ranges.length){w.replaceWith(item.node);item.wrap=null;return}
    w.replaceChildren();
    let pos=0;
    for(const [,a,b,c] of ranges.sort((x,y)=>x[1]-y[1])){
      if(a>pos)w.append(item.text.slice(pos,a));
      const el=document.createElement('span');
      el.textContent=item.text.slice(a,b);
      if(c===-1)el.hidden=true;
      else{el.className='cf-ink';el.style.setProperty('--ink',colors[c]+'80')}
      w.append(el);pos=b;
    }
    if(pos<item.text.length)w.append(item.text.slice(pos));
  });
  for(const p of s.box.querySelectorAll('p,li')){
    if(p.querySelector('img,svg,math,button,video'))continue;
    const copy=p.cloneNode(true);
    copy.querySelectorAll('span[hidden]').forEach(n=>n.remove());
    p.classList.toggle('cf-empty',!!p.querySelector('span[hidden]')&&!copy.textContent.trim());
  }
}
function fold(s){
  const stack=[];
  for(const el of s.items){
    const h=s.heads.find(x=>x.el===el);
    if(h){
      while(stack.length&&stack.at(-1)>=h.level)stack.pop();
      h.arrow.setAttribute('aria-expanded',String(!h.fold));
      h.el.classList.toggle('cf-folded',h.fold);
    }
    el.hidden=stack.length>0;
    if(h?.fold)stack.push(h.level);
  }
}
const heading='.cf-numbered,h1,h2,h3,h4,h5,h6,[role=heading][aria-level],.cf-title-wrap';

const views=new Map();
function restore(){
  watch.disconnect();
  for(const [box,originals] of views){
    box.remove();
    for(const el of originals)el.classList.remove('cf-original');
  }
  views.clear();
  document.querySelectorAll('.cf-title-wrap,.cf-numbered').forEach(el=>{
    if(!el.matches('.cf-manual')){el.classList.remove('cf-title-wrap','cf-numbered');delete el.dataset.cfLevel;}
  });
  active=null;close();
}
const watch=new MutationObserver(records=>{
  for(const [box,src] of views){
    if(!box.isConnected||src.some(el=>el.parentElement!==box.parentElement)||
       records.some(r=>src.some(el=>el.contains(r.target))||
         (r.target===box.parentElement&&[...r.addedNodes].some(n=>n.nodeType===1&&!n.matches('.cf-box'))))){
      restore();return;
    }
  }
});
async function mount(originals,identity){
  if(originals.some(el=>el.closest('.cf-original,.cf-box')||el.querySelector('iframe,object,embed,script,form,textarea,input,video,audio,[contenteditable=true],.cf-box,[data-message-author-role=user],[data-turn=user]')))return;
  const box=document.createElement('section');
  box.className='cf-box';
  const items=originals.map(el=>el.cloneNode(true));
  box.append(...items);
  for(const el of box.querySelectorAll('[id]'))el.removeAttribute('id');
  for(const el of box.querySelectorAll('button'))el.disabled=true;
  // Keep every original in its original parent, including all text nodes.
  originals[0].before(box);
  views.set(box,originals);
  originals.forEach(el=>el.classList.add('cf-original'));
  const s={box,items,nodes:[],heads:[],past:[],future:[],marks:[]};
  const walker=document.createTreeWalker(box,NodeFilter.SHOW_TEXT);
  while(walker.nextNode()){
    const node=walker.currentNode;
    if(!node.parentElement.closest(heading+',button,textarea,script,style,svg,math,.katex,pre,[contenteditable=true],[hidden]'))
      s.nodes.push({node,text:node.data});
  }
  // A changed answer gets fresh offsets. No conversation text goes into storage.
  const fingerprint=JSON.stringify([identity,items[0].textContent,s.nodes.map(n=>n.text)]);
  const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(fingerprint));
  s.key='cf:'+Array.from(new Uint8Array(digest)).join('.');
  const data=await chrome.storage.local.get(s.key).then(r=>r[s.key]).catch(()=>{failures++});
  if(!box.isConnected)return;
  s.marks=data?.marks||[];
  sections.set(box,s);
  for(const el of items.filter(e=>e.matches(heading))){
    const h={el,level:level(el),fold:data?.folds?.[s.heads.length]||false};
    function toggle(){active=s;close();h.fold=!h.fold;fold(s);save(s)}
    h.arrow=button(el,'展开或折叠本节','',toggle);
    h.arrow.className='cf-arrow';
    el.addEventListener('click',e=>{
      if(!e.target.closest('button,a')&&getSelection().isCollapsed)toggle();
    });
    s.heads.push(h);
  }
  const tools=document.createElement('div');
  tools.className='cf-tools';box.append(tools);
  s.undo=button(tools,'撤销 Ctrl+Z','↶',()=>change(s,'undo'));
  s.redo=button(tools,'重做 Ctrl+Y','↷',()=>change(s,'redo'));
  s.reset=button(tools,'恢复原文（可撤销）','↺',()=>change(s,'reset'));
  render(s);fold(s);
}
const assistant='[data-message-author-role="assistant"],[data-turn="assistant"],[data-testid="assistant-message"]';
let failures=0;

const exclude='.cf-original,.cf-box,nav,aside,footer,pre,table,button,[contenteditable=true],[data-message-author-role=user],[data-turn=user],.sr-only,[role=navigation],[role=dialog],.user-message-bubble-color';
const numbered=/^(?:第[一二三四五六七八九十百0-9]+[章节]|[一二三四五六七八九十百]+[、．.]|[0-9]{1,2}[、．.])\s*\S/;
function promote(el){
  el.classList.add('cf-numbered');
  el.dataset.cfLevel='2';
}
function status(){
 return {boxes:views.size,arrows:document.querySelectorAll('.cf-arrow').length,failures,busy:!!document.querySelector('[data-testid="stop-button"],.result-streaming')};
}
let ready=Promise.resolve();
function scan(){
  const jobs=[];
  restore();
  if(status().busy)return;

  let skipped=0,unknown=0;
  for(const el of document.querySelectorAll('p,div>strong:only-child,div>b:only-child')){
    if(el.closest(exclude+',h1,h2,h3,h4,h5,h6,.cf-numbered,li,blockquote'))continue;
    const text=el.textContent.trim();
    if(text.length>90||!numbered.test(text))continue;
    const bold=el.matches('strong,b')||el.querySelector(':scope>strong:only-child,:scope>b:only-child')||Number(getComputedStyle(el).fontWeight)>=600;
    if(bold)promote(el.matches('p')?el:el.parentElement);
  }

  const roots=new Map();
  const candidates=document.querySelectorAll(heading+',[role="heading"][aria-level]');
  for(const el of candidates){
    if(el.closest(exclude)){skipped++;continue}
    if(el.closest('.cf-title-wrap')&&!el.matches('.cf-title-wrap'))continue;
    let root=el.parentElement;
    if(!root||root===document.body)continue;
    const scope=el.closest(assistant)||el.closest('.markdown,.prose,[data-message-id],[data-testid^="conversation-turn-"],article,[data-turn-id]');
    const bodyLike=
      root.querySelector('p,pre,table,ul,ol')||numbered.test(el.textContent.trim());
    if(!scope&&!bodyLike&&!el.classList.contains('cf-numbered')){unknown++;continue}
    if(!scope&&root.matches('main,[role=main],#root'))continue;
    if(!scope&&!el.closest('main,[role=main]')&&!numbered.test(el.textContent.trim())&&!el.matches('.cf-numbered'))continue;
    if(!scope&&!el.closest('main,[role=main]')&&!numbered.test(el.textContent.trim())&&!el.matches('.cf-numbered'))continue;
    if(el.closest('.result-streaming')&&document.querySelector('[data-testid="stop-button"]'))continue;
    const msg=scope||root;
    if(root.children.length===1&&root.matches('div,section')&&root.nextElementSibling&&
       !root.matches(assistant+',article,[data-turn],.markdown,.prose')&&
       !root.parentElement.matches('main,body,[role=main]')&&!root.nextElementSibling.matches('[data-turn],article,[data-message-author-role]')){
      root.classList.add('cf-title-wrap');
      root.dataset.cfLevel=String(level(el));
      root=root.parentElement;
    }
    if(!roots.has(root))roots.set(root,msg);
  }
  let j=0;
  for(const [root,msg] of roots){
    const children=[...root.children];
    const levels=children.filter(e=>e.matches(heading)).map(level);
    if(!levels.length)continue;
    const top=Math.min(...levels);
    const groups=[];
    let current;
    for(const el of children){
      if(el.matches('.cf-box,footer,form,button,[role=toolbar],article,[data-turn],[data-message-author-role]')){current=null;continue}
      if(el.matches(heading)&&level(el)===top){current=[];groups.push(current)}
      current?.push(el);
    }
    const id=msg.closest('[data-message-id]')?.dataset.messageId||msg.closest('[data-turn-id]')?.dataset.turnId||location.pathname+'#'+[...document.querySelectorAll(assistant+',main .markdown,main .prose')].indexOf(msg);
    const index=[...msg.querySelectorAll('.markdown')].indexOf(root);
    const slot=index<0?j:index;
    j++;
    groups.forEach((g,k)=>jobs.push(mount(g,[id,slot,k]).catch(err=>{failures++;restore();console.warn('ChatFold',err)})));
  }
  ready=Promise.all(jobs);
  for(const box of views.keys())watch.observe(box.parentElement,{childList:true,characterData:true,subtree:true});
}
function level(el){return Number(el.dataset.cfLevel||el.getAttribute('aria-level')||el.tagName[1])}
let cancelPick;
function pick(){
  cancelPick?.();
  const note=document.createElement('div');
  note.className='cf-hint';
  note.textContent='ChatFold · 点击正文中的标题，Esc 退出';
  document.body.append(note);
  const ctrl=new AbortController(),opts={capture:true,signal:ctrl.signal};
  let target;
  cancelPick=()=>{ctrl.abort();note.remove();target?.classList.remove('cf-preview')};
  function find(e){
    const el=e.target.closest('h1,h2,h3,h4,h5,h6,[role=heading],p,div');
    if(!el||el.closest(exclude)||el===note||el.textContent.length>180||!el.textContent.trim()||el.querySelector('p,textarea,button,table,pre'))return;
    return el;
  }
  document.addEventListener('mousemove',e=>{
    target?.classList.remove('cf-preview');target=find(e);target?.classList.add('cf-preview');
  },opts);
  document.addEventListener('keydown',e=>{if(e.key==='Escape')cancelPick()},opts);
  document.addEventListener('click',e=>{
    const el=find(e);
    if(!el)return;
    e.preventDefault();e.stopImmediatePropagation();cancelPick();
    if(!el.matches(heading)){restore();promote(el);el.classList.add('cf-manual')}
    scan();
  },opts);
}
chrome.runtime?.onMessage?.addListener((req,_,reply)=>{
  if(req.type==='collapse'){
    cancelPick?.();
    if(!views.size)scan();
    ready.then(()=>{
      close();
      let count=0;
      for(const box of views.keys()){
        const s=sections.get(box);
        if(!s||!box.isConnected)continue;
        for(const h of s.heads){h.fold=true;count++}
        fold(s);save(s);
      }
      reply({...status(),count});
    }).catch(()=>reply({...status(),count:0,failures:1}));
    return true;
  }
  if(req.type==='pick'){restore();pick();reply({ok:true});return}
  if(req.type==='restore'){cancelPick?.();restore()}
  if(req.type==='scan'){cancelPick?.();scan();setTimeout(()=>reply(status()),400);return true}
  reply(status());
});
window.addEventListener('pagehide',restore);
window.addEventListener('popstate',restore);
document.addEventListener('pointerdown',e=>{
  if(palette.contains(e.target))return;
  close();active=sections.get(e.target.closest('.cf-box'));
},true);
document.addEventListener('pointerup',e=>{
  if(palette.contains(e.target)||!active)return;
  const s=active;
  requestAnimationFrame(()=>{
    const sel=getSelection();
    if(!sel.rangeCount||sel.isCollapsed)return;
    const range=sel.getRangeAt(0);
    if(!s.box.contains(range.commonAncestorContainer))return;
    const parts=[];
    s.nodes.forEach((item,id)=>{
      const nodes=item.wrap?[...item.wrap.childNodes]:[item.node];
      let offset=0;
      for(const child of nodes){
        const n=child.nodeType===3?child:child.firstChild;
        if(!n)continue;
        if(!child.hidden&&n.isConnected&&range.intersectsNode(n)){
          const a=n===range.startContainer?range.startOffset:0;
          const b=n===range.endContainer?range.endOffset:n.length;
          if(b>a&&n.parentElement.getClientRects().length)parts.push([id,offset+a,offset+b]);
        }
        offset+=n.length;
      }
    });
    if(!parts.length)return;
    selection={s,parts};
    const rect=range.getBoundingClientRect();
    palette.hidden=false;
    palette.style.left=Math.max(4,Math.min(innerWidth-palette.offsetWidth-5,e.clientX-palette.offsetWidth/2))+'px';
    palette.style.top=Math.max(4,Math.min(innerHeight-48,rect.top>50?rect.top-46:rect.bottom+6))+'px';
  });
});
window.addEventListener('scroll',close,true);
window.addEventListener('resize',close);
document.addEventListener('keydown',e=>{
  if(e.key==='Escape'){close();return}
  if(!active?.box.isConnected||!e.ctrlKey||e.altKey||e.shiftKey||e.isComposing||
    e.target.isContentEditable||e.target.closest('input,textarea,select,[role=textbox]'))return;
  const key=e.key.toLowerCase();
  if(key==='z'||key==='y'){
    e.preventDefault();e.stopPropagation();change(active,key==='z'?'undo':'redo');
  }
},true);
})();

