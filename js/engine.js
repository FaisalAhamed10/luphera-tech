/* LUPHERA — Autonomous Intelligence Engine (visual demo only; no AI backend is called) */
(() => {
  const sec = document.getElementById('ai-engine'); if (!sec) return;
  const $ = s => sec.querySelector(s), $$ = s => [...sec.querySelectorAll(s)];
  const RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const CODE = `from luphera.agents import Orchestrator, Agent
from luphera.memory import GraphRAG, LongTermMemory
from luphera.reasoning import CognitiveLoop, Predictor

# Multi-agent orchestration over a shared knowledge graph
graph  = GraphRAG(source="enterprise_kg", hops=3)
memory = LongTermMemory(store="vector+graph", decay=0.02)

agents = [
    Agent("research",   tools=["web", "docs"], memory=memory),
    Agent("analytics",  tools=["sql", "pandas"], graph=graph),
    Agent("prediction", model=Predictor(horizon="2Q")),
    Agent("strategy",   reasoning=CognitiveLoop(depth=4)),
    Agent("validation", checks=["facts", "risk", "policy"]),
]

engine = Orchestrator(agents, planner="hierarchical")

@engine.objective
async def autonomous_growth(goal: str):
    plan    = await engine.decompose(goal)          # cognitive reasoning
    context = await graph.retrieve(plan, reason=True)
    results = await engine.run_parallel(plan, context)
    outlook = results["prediction"].forecast(conf=0.92)
    report  = await engine.synthesize(results, outlook)
    memory.remember(goal, report)                   # long-term memory
    return await engine.execute(report, autonomous=True)`;
  const OBJ = 'Analyze business performance, predict future risks and generate a growth strategy.';
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const RX = /(#.*$)|("[^"]*"?)|(@[\w.]+)|\b(from|import|async|def|await|return|for|in|None|True|False)\b|\b(\d+(?:\.\d+)?)\b|\b(str)\b|\b([A-Za-z_]\w*)(?=\()/g;
  const hl = line => esc(line).replace(RX, (m, c, s, d, k, n, b, f) =>
    c ? `<span class="tk-c">${c}</span>` : s ? `<span class="tk-s">${s}</span>` : d ? `<span class="tk-d">${d}</span>` : k ? `<span class="tk-k">${k}</span>` : n ? `<span class="tk-n">${n}</span>` : b ? `<span class="tk-b">${b}</span>` : `<span class="tk-f">${f}</span>`);
  const code = $('.ed-code code'), gut = $('.ed-gut'), lines = CODE.split('\n');
  let active = -1;
  const render = n => {
    const txt = CODE.slice(0, n).split('\n'), last = txt.length - 1;
    code.innerHTML = txt.map((l, i) => { const h = hl(l) + (i === last ? '<span class="cur-b"></span>' : ''); return i === active ? `<span class="hl">${h}</span>` : h; }).join('\n');
    gut.textContent = lines.map((_, i) => i + 1).join('\n');
  };
  const meta = k => $(`[data-k=${k}]`), st = $('.ed-st'), dot = $('.t-ok');
  const objT = $('.obj-t'), orc = $('.orc'), orcS = $('.orc-s'), ags = $$('.ag'), kpis = $$('.kpi');

  /* connection lines from orchestrator to each agent (recomputed on resize) */
  const svg = $('.net-svg'), NS = 'http://www.w3.org/2000/svg';
  svg.innerHTML = '<defs><linearGradient id="eg" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#7c3aed"/><stop offset="1" stop-color="#e879f9"/></linearGradient></defs>';
  const paths = ags.map(() => { const p = document.createElementNS(NS, 'path'); svg.append(p); return p; });
  const pulses = ags.map(() => { const c = document.createElementNS(NS, 'circle'); c.setAttribute('r', 2.6); c.style.opacity = 0; svg.append(c); return c; });
  const layout = () => {
    const box = $('.net').getBoundingClientRect(), o = orc.getBoundingClientRect();
    const ox = o.left + o.width / 2 - box.left, oy = o.bottom - box.top;
    ags.forEach((a, i) => {
      const r = a.getBoundingClientRect(), ax = r.left + r.width / 2 - box.left, ay = r.top - box.top, my = (oy + ay) / 2;
      paths[i].setAttribute('d', `M${ox},${oy} C${ox},${my} ${ax},${my} ${ax},${ay}`);
      const L = paths[i].getTotalLength(); paths[i].style.strokeDasharray = L; paths[i].style.strokeDashoffset = paths[i].classList.contains('act') ? 0 : L;
    });
  };
  addEventListener('resize', layout); layout();

  const finalState = () => {
    active = -1; render(CODE.length); objT.textContent = OBJ; orc.classList.add('on'); orcS.textContent = 'Plan executed · 5/5 agents';
    ags.forEach(a => { a.className = 'ag done'; $('.ag-bar i', a); a.querySelector('.ag-bar i').style.width = '100%'; a.querySelector('small').textContent = 'Complete ✓'; });
    paths.forEach(p => { p.classList.add('act'); p.style.strokeDashoffset = 0; });
    kpis.forEach(k => k.classList.add('on')); $$('[data-c]').forEach(e => e.textContent = e.dataset.c);
    st.textContent = 'Report delivered in 4.8s'; dot.className = 't-ok done'; meta('ag').textContent = 5; meta('gn').textContent = '12,480'; meta('mem').textContent = 'on';
  };
  const reset = () => {
    active = -1; render(0); objT.textContent = ''; orc.classList.remove('on'); orcS.textContent = 'Waiting for objective';
    ags.forEach(a => { a.className = 'ag'; a.querySelector('.ag-bar i').style.width = 0; a.querySelector('small').textContent = 'Standby'; });
    paths.forEach(p => p.classList.remove('act')); layout(); kpis.forEach(k => k.classList.remove('on')); $$('[data-c]').forEach(e => e.textContent = 0);
    st.textContent = 'Booting engine…'; dot.className = 't-ok run'; meta('ag').textContent = 0; meta('gn').textContent = 0; meta('mem').textContent = 'off';
  };
  if (RM || !window.gsap) { finalState(); $('.obj-run').hidden = true; return; }

  let tl, ctl; const MOB = () => innerWidth <= 1060;   // stacked layout: editor above dashboard
  const build = () => {
    tl && tl.kill(); ctl && ctl.kill(); reset();
    tl = gsap.timeline();
    const c = { n: 0 }, o = { n: 0 }, g = { n: 0 };
    ctl = gsap.to(c, { n: CODE.length, duration: 7, ease: 'none', onUpdate: () => { const n = Math.round(c.n); active = CODE.slice(0, n).split('\n').length - 1; render(n); }, onComplete: () => { active = -1; render(CODE.length); } });
    if (MOB() && !edVis) ctl.pause();   // on phones/tablets the code types when the editor itself is on screen
    if (MOB() && !dashVis) tl.pause();  // ...and the agents run when the dashboard is on screen
    tl
      .to(o, { n: OBJ.length, duration: 2.2, ease: 'none', onUpdate: () => objT.textContent = OBJ.slice(0, Math.round(o.n)) }, 0.4)
      .call(() => { orc.classList.add('on'); orcS.textContent = 'Decomposing objective…'; st.textContent = 'Orchestrator online · planning'; meta('mem').textContent = 'on'; }, null, 2.8)
      .to(g, { n: 12480, duration: 3, ease: 'power2.out', onUpdate: () => meta('gn').textContent = Math.round(g.n).toLocaleString('en-IN') }, 2.8);
    ags.forEach((a, i) => {
      const at = 3.3 + i * .75, p = paths[i], pu = pulses[i], L = p.getTotalLength(), sm = a.querySelector('small');
      tl.call(() => { p.classList.add('act'); a.classList.add('run'); sm.textContent = sm.dataset.s; orcS.textContent = `Dispatching → ${a.querySelector('b').textContent}`; }, null, at)
        .to(p, { strokeDashoffset: 0, duration: .6, ease: 'power2.inOut' }, at)
        .to({ t: 0 }, { t: 1, duration: 1.1, repeat: 2, ease: 'none', onStart: () => pu.style.opacity = 1, onUpdate() { const pt = p.getPointAtLength(this.targets()[0].t * L); pu.setAttribute('cx', pt.x); pu.setAttribute('cy', pt.y); }, onComplete: () => pu.style.opacity = 0 }, at + .3)
        .to(a.querySelector('.ag-bar i'), { width: '100%', duration: 2.4 + i * .2, ease: 'power1.inOut' }, at + .2)
        .call(() => { a.classList.replace('run', 'done'); sm.textContent = 'Complete ✓'; meta('ag').textContent = i + 1; }, null, at + 2.6 + i * .2);
    });
    tl.call(() => { orcS.textContent = 'Synthesizing intelligence report'; st.textContent = 'Executing autonomous workflow'; }, null, 7.6);
    kpis.forEach((k, i) => tl.call(() => k.classList.add('on'), null, 8 + i * .25));
    $$('[data-c]').forEach(e => { const v = { n: 0 }, end = +e.dataset.c, dp = +(e.dataset.d || 0); tl.to(v, { n: end, duration: 1.4, ease: 'power2.out', onUpdate: () => e.textContent = v.n.toFixed(dp) }, 8.1); });
    tl.call(() => { orcS.textContent = 'Plan executed · 5/5 agents'; st.textContent = 'Report delivered in 4.8s'; dot.className = 't-ok done'; }, null, 9.8);
    // auto-replay: hold the finished report for 5s, then run again (only while the section is on screen)
    tl.call(() => { st.textContent = 'Report delivered · replaying shortly'; }, null, 12)
      .call(() => { if (inView) build(); else pending = true; }, null, 14.8);
  };
  let inView = false, pending = false, edVis = false, dashVis = false;
  new IntersectionObserver(([e]) => { inView = e.isIntersecting; if (inView && pending) { pending = false; build(); } }).observe(sec);
  render(0); gut.textContent = lines.map((_, i) => i + 1).join('\n');
  const go = () => {
    gsap.registerPlugin(ScrollTrigger);
    if (MOB()) {
      // stacked: code types when the editor is reached, agents run when the dashboard is reached
      ScrollTrigger.create({ trigger: '.ed', start: 'top 75%', onEnter: () => { edVis = true; if (!tl) build(); else if (ctl.paused()) ctl.play(); } });
      ScrollTrigger.create({ trigger: '.dash', start: 'top 70%', once: true, onEnter: () => { dashVis = true; if (!tl) build(); tl.play(); } });
    } else ScrollTrigger.create({ trigger: sec, start: 'top 60%', once: true, onEnter: build });
    gsap.fromTo('.ed', { y: 40, opacity: 0 }, { y: 0, opacity: 1, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: sec, start: 'top 75%' } });
    gsap.fromTo('.dash', { y: 70, opacity: 0 }, { y: 0, opacity: 1, duration: 1.1, ease: 'power3.out', delay: .1, scrollTrigger: { trigger: sec, start: 'top 75%' } });
    gsap.to('.dash', { yPercent: -4, ease: 'none', scrollTrigger: { trigger: sec, scrub: true } });   // subtle parallax
    $('.obj-run').addEventListener('click', build);
  };
  window.gsap && window.ScrollTrigger ? go() : addEventListener('load', go);
})();
