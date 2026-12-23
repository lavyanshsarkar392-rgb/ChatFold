async function run(type){
 const info=document.querySelector('#info');
 try{
  const [t]=await chrome.tabs.query({active:true,currentWindow:true});
  const r=await chrome.tabs.sendMessage(t.id,{type});
  if(type==='pick'){window.close();return}
  if(type==='collapse'&&r.count){info.textContent='已折叠全部 '+r.count+' 个标题';return}
  info.textContent=r.busy?'请等回答完成后再开启':r.boxes?'阅读模式 · 段落框 '+r.boxes+' · 箭头 '+r.arrows:r.failures?'已退回原页，请刷新':(type==='scan'||type==='collapse')?'未找到标题，可手动选标题':'原页模式 · 等对话加载完成再开启';
 }catch{info.textContent='请先刷新 ChatGPT 对话页'}
}
for(const b of document.querySelectorAll('button'))b.onclick=()=>run(b.id);
run('status');
