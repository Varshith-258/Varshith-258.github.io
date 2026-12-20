"use strict";
const menu = document.querySelector(".menu-toggle");
const navigation = document.getElementById("navigation");
const links = [...navigation.querySelectorAll("a")];
function closeMenu() {
  navigation.classList.remove("open");
  menu.setAttribute("aria-expanded","false");
  menu.setAttribute("aria-label","Open navigation");
}
menu.addEventListener("click", () => {
  const open = menu.getAttribute("aria-expanded") === "true";
  if(open) closeMenu();
  else {
    navigation.classList.add("open");
    menu.setAttribute("aria-expanded","true");
    menu.setAttribute("aria-label","Close navigation");
  }
});
links.forEach(link => link.addEventListener("click",closeMenu));
document.addEventListener("keydown",e=>{if(e.key==="Escape" && navigation.classList.contains("open")){closeMenu();menu.focus();}});
window.matchMedia("(min-width: 731px)").addEventListener("change",e=>{if(e.matches)closeMenu();});
const filters=[...document.querySelectorAll(".filter")];
const projects=[...document.querySelectorAll(".project-card")];
filters.forEach(filter => filter.addEventListener("click", () => {
  const value=filter.dataset.filter;
  filters.forEach(button=>{
    const selected=button===filter;
    button.classList.toggle("active",selected);
    button.setAttribute("aria-pressed",String(selected));
  });
  let count=0;
  projects.forEach(project=>{
    const match=value==="all" || project.dataset.category.split(" ").includes(value);
    project.hidden=!match;
    if(match)count++;
  });
  document.getElementById("filter-status").textContent=count+" project"+(count===1?"":"s")+" shown.";
}));
if("IntersectionObserver" in window){
  const observer=new IntersectionObserver(entries=>{
    for (const entry of entries){
      if(entry.isIntersecting){
        links.forEach(link=>{
          if(link.hash==="#"+entry.target.id)link.setAttribute("aria-current","location");
          else link.removeAttribute("aria-current");
        });
      }
    }
  },{rootMargin:"-20% 0px -60% 0px"});
  document.querySelectorAll("main section[id]").forEach(section=>observer.observe(section));
}
document.getElementById("year").textContent=new Date().getFullYear();

/* Accessible scroll reveals and visual progress. Content remains visible
   when JavaScript is unavailable and when reduced motion is requested. */
const reduceMotion=window.matchMedia("(prefers-reduced-motion: reduce)");
const progressBar=document.querySelector(".reading-progress");
let scrollFrame=0;
function renderReadingProgress(){
  const max=document.documentElement.scrollHeight-window.innerHeight;
  progressBar.style.transform="scaleX("+(max>0?Math.min(1,Math.max(0,scrollY/max)):0)+")";
  scrollFrame=0;
}
function scheduleProgress(){if(!scrollFrame)scrollFrame=requestAnimationFrame(renderReadingProgress);}
document.addEventListener("scroll",scheduleProgress,{passive:true});
window.addEventListener("resize",scheduleProgress,{passive:true});
renderReadingProgress();
if("IntersectionObserver" in window && !reduceMotion.matches){
  const revealElements=[...document.querySelectorAll(".section-heading,.stats>div,.about-copy,.education-panel,.project-card,.timeline-item,.skill-group,.recognition,.repositories-panel,.contact-inner>div")];
  const revealObserver=new IntersectionObserver(entries=>{
    for(const entry of entries)if(entry.isIntersecting){
      entry.target.classList.add("revealed");
      revealObserver.unobserve(entry.target);
    }
  },{threshold:0.055,rootMargin:"0px 0px 8px 0px"});
  revealElements.forEach((element,index)=>{
    if(element.getBoundingClientRect().top<innerHeight*.95){element.classList.add("revealed");}
    element.style.setProperty("--reveal-delay",String(Math.min(index%3,2)*75)+"ms");
    element.classList.add("reveal");
    revealObserver.observe(element);
  });
  document.body.classList.add("motion-ready");
  reduceMotion.addEventListener("change",event=>{
    if(event.matches){
      document.body.classList.remove("motion-ready");
      revealElements.forEach(el=>el.classList.add("revealed"));
      revealObserver.disconnect();
    }
  },{once:true});
}
filters.forEach(filter=>{
  filter.addEventListener("click",()=>{
    projects.filter(p=>!p.hidden).forEach((project,i)=>{
      project.classList.add("revealed");
      if(!reduceMotion.matches){
        project.classList.remove("filter-enter");
        // Trigger the short entrance animation on each filter selection.
        void project.offsetWidth;
        project.style.animationDelay=String(Math.min(i,5)*30)+"ms";
        project.classList.add("filter-enter");
        project.addEventListener("animationend",()=>{project.classList.remove("filter-enter");project.style.animationDelay="";},{once:true});
      }
    });
    scheduleProgress();
  });
});
if(!reduceMotion.matches && window.matchMedia("(pointer: fine)").matches){
  projects.forEach(project=>{
    const art=project.querySelector(".project-art");
    project.addEventListener("pointermove",e=>{
      const bounds=art.getBoundingClientRect();
      art.style.setProperty("--spot-x",Math.round((e.clientX-bounds.left)/bounds.width*100)+"%");
      art.style.setProperty("--spot-y",Math.round((e.clientY-bounds.top)/bounds.height*100)+"%");
    },{passive:true});
  });
}

/* Public GitHub repository explorer. Never require a token. If the GitHub API
   is unavailable or rate limited, the curated projects and profile link remain. */
const repoStatus=document.getElementById("repo-status");
const repoList=document.getElementById("repo-list");
const repoRetry=document.getElementById("repo-retry");
const username="Varshith-258";
const curated=new Set(["linear-pbft","multi-paxos"]);
let repoLoading=false;
async function loadRepos(){
  if(repoLoading)return;
  repoLoading=true;repoRetry.hidden=true;repoRetry.disabled=true;
  repoStatus.textContent="Loading public repositories…";
  const controller=new AbortController();
  const timeout=setTimeout(()=>controller.abort(),8000);
  try {
    let all=[];
    for(let page=1;page<=20;page++){
      const endpoint="https://api.github.com/users/"+encodeURIComponent(username)+"/repos?type=owner&sort=updated&per_page=100&page="+page;
      const response=await fetch(endpoint,{headers:{Accept:"application/vnd.github+json"},signal:controller.signal});
      if(!response.ok)throw new Error("GitHub returned "+response.status);
      const batch=await response.json();
      if(!Array.isArray(batch))throw new Error("Unexpected format");
      all=all.concat(batch);
      if(batch.length<100)break;
    }
    const seen=new Set();
    const filtered=all.filter(repository=>{
      if(typeof repository.name!=="string" || typeof repository.html_url!=="string" || repository.private)return false;
      if(!/^https:\/\/github\.com\/Varshith-258\/[^/]+\/?$/i.test(repository.html_url))return false;
      const name=repository.name.toLowerCase();
      if(name===username.toLowerCase() || curated.has(name) || seen.has(name))return false;
      seen.add(name);
      return true;
    });
    repoList.replaceChildren();
    for(const repository of filtered){
      const card=document.createElement("a");
      card.className="repo-card";card.href=repository.html_url;card.target="_blank";card.rel="noopener noreferrer";
      const title=document.createElement("h4");
      title.textContent=repository.name;
      const description=document.createElement("p");
      description.textContent=repository.description || "";
      const meta=document.createElement("span");
      meta.className="repo-meta";
      meta.textContent=[repository.language,repository.fork?"Fork":null,repository.archived?"Archived":null].filter(Boolean).join(" · ") || "Public repository";
      card.append(title);if(repository.description) card.append(description);card.append(meta);repoList.append(card);
    }
    repoStatus.textContent=filtered.length?filtered.length+" additional public repositor"+(filtered.length===1?"y":"ies")+".":"No additional repositories returned. Featured projects are listed above.";
  }catch{
    repoStatus.textContent="Showing the last verified repository list. Live updates are temporarily unavailable.";
    repoRetry.hidden=false;
  }finally{
    clearTimeout(timeout);repoRetry.disabled=false;repoLoading=false;scheduleProgress();
  }
}
repoRetry.addEventListener("click",loadRepos);
if("IntersectionObserver" in window){
  const repoObserver=new IntersectionObserver(entries=>{if(entries.some(e=>e.isIntersecting)){loadRepos();repoObserver.disconnect();}},{rootMargin:"250px"});
  repoObserver.observe(document.getElementById("repositories"));
}else{loadRepos();}
