// Reading controls for the six chapters. The existing router owns all navigation.
window.bibipopReading = function ({detail, feature, chapters, visit}) {
  const phone = matchMedia('(max-width: 800px)');
  const toolbar = detail.querySelector('.toolbar');
  const footer = detail.querySelector('.bottom');
  const next = footer.querySelector('.next');
  const make = (tag, name, text) => {
    const node = document.createElement(tag);
    if (name) node.className = name;
    if (text) node.textContent = text;
    if (tag === 'button') node.type = 'button';
    return node;
  };

  // A short route through the proposal. Free browsing also offers page-by-page navigation.
  const stops = [
    ['brand', 0, 'Meet bibipop!', 'What would a family find inside its first box?'],
    ['subscription', 0, 'Open the Box', 'What makes this a subscription families would keep?'],
    ['strategy', 0, 'GTM Strategy', 'How much would families pay, and how much would each box contribute?'],
    ['strategy', 3, 'Compare Prices', 'How will parents hear about bibipop! for the first time?'],
    ['marketing', 0, 'Meet the Audience', 'See how families can try the product together at the pop-up.'],
    ['village', 0, 'Explore the Village', 'Follow a family through four stops with a Village Passport.'],
    ['village', 4, 'Flip the Passport', 'Take a look at the partnership we considered and why we put it on hold.'],
    ['journey', 0, 'Our Journey', 'How did we fit a whole village into a shopping mall?'],
    ['journey', 1, 'The Village', 'How would Sisterhood pack 500 boxes in a month?'],
    ['journey', 2, 'The Subscription', 'One last note for the professor who made this project possible.'],
    ['journey', 3, 'Thank You!', 'Revisit any of the six chapters on the illustrated map.']
  ];
  const guide = make('div', 'reading-guide');
  const guideCount = make('span', 'reading-step');
  const guideCopy = make('p');
  const previous = make('button', 'reading-prev', '← Back');
  const exit = make('button', 'reading-exit', 'Exit tour');
  const track = make('progress');
  track.max = stops.length;
  track.setAttribute('aria-label','Project tour progress');
  const info = make('div','reading-guide-header');
  info.append(guideCount, track, exit);
  guide.append(info, guideCopy);
  footer.prepend(guide);
  next.before(previous);
  let guided = false, index = 0;
  function go(n) {
    if (n < 0) return;
    const stop = stops[n];
    return stop ? visit(stop[0], stop[1], true) : visit(null);
  }
  previous.onclick = () => go(index - 1);
  exit.onclick = () => {
    guided = false;
    update();
    next.focus({preventScroll:true});
  };
  function update() {
    const key = detail.dataset.chapter;
    const view = Number(detail.dataset.uiView || 0);
    if (!key || !chapters[key]) return;
    index = stops.findIndex(([c,v])=>c===key && v===view);
    const detour=index<0;
    if(detour)index=stops.findIndex(([c])=>c===key);
    updatePager(key,view);
    guide.hidden = !guided;
    previous.hidden = !guided || !index;
    footer.classList.toggle('reading-guided',guided);
    if (guided) {
      guideCount.textContent = detour ? 'Project tour · Exploring' : 'Project tour · '+(index+1)+' of '+stops.length;
      track.value = index + 1;
      guideCopy.textContent = detour ? 'Continue the tour or exit to explore every page in this chapter.' : stops[index][3];
      next.textContent = stops[index+1] ? stops[index+1][2]+' →' : 'Return to Overview ↙';
    } else {
      const following = stops.slice(index+1).find(([c])=>c!==key);
      next.textContent = key==='journey' ? (stops[index+1] ? stops[index+1][2]+' →' : 'Return to Overview ↙') : chapters[following[0]].name+' →';
    }
  }

  // Use the same section definitions as the inline chapter tabs.
  const menu = make('button','reading-menu','Pages');
  menu.setAttribute('aria-haspopup','dialog');
  menu.setAttribute('aria-label','Browse pages in this chapter');
  const sheet = make('dialog','reading-sheet');
  sheet.setAttribute('aria-labelledby','reading-sheet-title');
  sheet.dataset.preserveCase = '';
  const top = make('div','reading-sheet-head');
  const title = make('h2');
  title.id = 'reading-sheet-title';
  const close = make('button','reading-close','Done');
  close.onclick = () => sheet.close();
  top.append(title,close);
  const links = make('nav','reading-links');
  links.setAttribute('aria-label','Pages in this chapter');
  sheet.append(top,links);
  document.body.append(sheet);
  toolbar.append(menu);
  function pageGroups(){
    const groups=feature.querySelector('.bp-section-navigation')?.pageGroups;
    if (groups) return groups;
    const buttons=feature.querySelectorAll('.bp-strategy-sticky-nav button, .journey-scrapbook > .journey-jumps:not(.mc-cal-switch) > button, [data-journey-jump]');
    return [{items:Array.from(buttons,(b,value)=>({
      value, label:b.firstChild.textContent.trim().replace(/^0?\d+\s*\/\s*/,'')
    }))}];
  }
  // Use the same order as the Pages dialog. Village and Box Planning
  // intentionally group pages in a different order from their route numbers.
  const pager=make('nav','reading-pager');
  pager.setAttribute('aria-label','Browse this chapter');
  pager.dataset.preserveCase='';
  pager.hidden=true;
  footer.before(pager);
  function updatePager(key,view){
    // The journey and the short tour already have their own sequential controls.
    pager.hidden=true;
    if(guided || key==='journey')return;
    const pages=pageGroups().flatMap(group=>group.items);
    const at=pages.findIndex(page=>page.value===view);
    if(at<0 || pages.length<2)return;
    const position=make('button','reading-index','Page '+(at+1)+' of '+pages.length);
    position.setAttribute('aria-haspopup','dialog');
    position.setAttribute('aria-label',position.textContent+'. Browse all pages in '+chapters[key].name);
    position.onclick=()=>menu.click();
    pager.replaceChildren(position);
    for(const step of [-1,1]){
      const page=pages[at+step];
      if(!page)continue;
      const link=make('button',step<0?'reading-before':'reading-after');
      link.append(make('span','',step<0?'← Previous page':'Next page →'),make('strong','',page.label));
      link.onclick=()=>visit(key,page.value,false);
      if(step<0)pager.prepend(link);else pager.append(link);
    }
    pager.hidden=false;
  }
  menu.onclick=()=>{
    const key=detail.dataset.chapter;
    title.textContent=chapters[key].name;
    links.replaceChildren();
    for(const group of pageGroups()){
      if(group.label && group.items.length>1)links.append(make('h3','',group.label));
      for(const item of group.items){
        const pick=make('button','reading-page',item.label);
        if(item.value===Number(detail.dataset.uiView))pick.setAttribute('aria-current','page');
        pick.onclick=()=>{
          sheet.close();
          visit(key,item.value,false);
        };
        links.append(pick);
      }
    }
    sheet.showModal();
    const current=links.querySelector('[aria-current]');
    current?.focus({preventScroll:true});
    current?.scrollIntoView({block:'nearest',behavior:'instant'});
  };
  sheet.addEventListener('click',e=>{
    if(e.target!==sheet)return;
    const box=sheet.getBoundingClientRect();
    if(e.clientY<box.top||e.clientY>box.bottom||e.clientX<box.left||e.clientX>box.right)sheet.close();
  });


  // A narrow toolbar keeps one line while the full page selection remains available.
  function labelChapter(){
    const select=toolbar.querySelector('select');
    if(!select)return;
    for(const option of select.options){
      const label=chapters[option.value]?.name;
      if(!label)continue;
      const compact={marketing:'Marketing',village:'Village Launch',subscription:innerWidth<370?'Box':'Subscription Box',strategy:'GTM Strategy'};
      const value=phone.matches && innerWidth < 500 ? compact[option.value]||label : label;
      if(option.textContent!==value)option.textContent=value;
    }
    select.setAttribute('aria-label','Chapter');
  }
  let last=0;
  function onScroll(){
    if(!phone.matches||detail.hidden||sheet.open||detail.inert)return;
    const y=Math.max(0,scrollY),diff=y-last;
    if(Math.abs(diff)<24 && y>100)return;
    last=y;
    // Only pin secondary tabs on an intentional upward scroll.
    detail.classList.toggle('reading-up',diff<0 && y>100 && innerHeight>600);
  }
  window.addEventListener('scroll',onScroll,{passive:true});
  window.addEventListener('resize',()=>{
    if(!phone.matches && sheet.open)sheet.close();
    labelChapter();
  },{passive:true});
  // A single short control replaces the long chapter indexes on small screens.
  // Reuse the Pages dialog and its original section order, including grouped Village pages.
  function updateSectionPicker(){
    const key=detail.dataset.chapter;
    if(key!=='marketing' && key!=='village')return;
    const nav=feature.querySelector(key==='marketing'?'.mc-plan > .journey-jumps':'.village-navigation');
    if(!nav||nav.previousElementSibling?.classList.contains('reading-picker'))return;
    const pages=pageGroups().flatMap(group=>group.items);
    const position=pages.findIndex(page=>page.value===Number(detail.dataset.uiView));
    if(position<0)return;
    const button=make('button','reading-picker');
    button.dataset.preserveCase='';
    button.setAttribute('aria-haspopup','dialog');
    button.append(make('span','reading-position',(position+1)+' / '+pages.length),
                  make('span','reading-current',pages[position].label));
    button.setAttribute('aria-label',pages[position].label+', page '+(position+1)+' of '+pages.length+'. Choose another page');
    button.onclick=()=>menu.click();
    nav.before(button);
  }
  function refresh(){
    updateSectionPicker();
    detail.classList.remove('reading-up');
    last=scrollY;
    labelChapter();
    update();
  }
  new MutationObserver(refresh).observe(detail,{attributes:true,attributeFilter:['data-chapter','data-ui-view']});
  installComparisons();
  return {
    land(){detail.classList.remove("reading-up");last=scrollY;},
    start(){guided=true;go(0);},
    reset(){guided=false;guide.hidden=previous.hidden=true;footer.classList.remove('reading-guided');},
    advance(){if(!guided)return false;go(index+1);return true;}
  };

  function installComparisons(){
    const enhanced=new WeakSet();
    function enhance(){
      if(!phone.matches)return;
      for(const table of feature.querySelectorAll('.village-table-wrap > table, .mc-table-wrap > table')){
        if(enhanced.has(table))continue;
        enhanced.add(table);
        const headers=table.tHead?.rows[0]?.cells;
        if(!headers || headers.length<3 || table.querySelector('a,button,select,input,[rowspan],[colspan]'))continue;
        const rows=Array.from(table.tBodies).flatMap(body=>Array.from(body.rows));
        if(!rows.length || rows.some(r=>r.cells.length!==headers.length))continue;
        buildComparison(table,Array.from(headers),rows);
      }
    }
    // Existing chart and caption formatting runs first, including dynamically inserted tables.
    new MutationObserver(records=>{
      if(records.some(r=>[...r.addedNodes].some(n=>n.nodeType===1&&(n.matches('table')||n.querySelector('table')))))queueMicrotask(enhance);
    }).observe(feature,{childList:true,subtree:true});
    phone.addEventListener('change',enhance);
    enhance();
  }

  function buildComparison(table,headers,rows){
    const wrap=table.parentElement;
    const clean=cell=>{
      const node=cell.cloneNode(true);
      node.querySelectorAll('.bp-chart-note,.launch-table-hint,.bp-value-track,[aria-hidden=true]').forEach(n=>n.remove());
      node.querySelectorAll('br').forEach(n=>n.replaceWith(' '));
      return node.textContent.replace(/\s+/g,' ').trim();
    };
    const heading=headers.map(clean);
    const caption=table.caption ? clean(table.caption) : wrap.getAttribute('aria-label')||'Comparison';
    // The first header becomes the row title in cards. Keep its currency visible.
    const name=heading[0].includes('S$')&&!caption.includes('S$') ? caption+' (S$)' : caption;
    const revenue=wrap.classList.contains('bp-revenue-scenario-table');
    const pricing=wrap.classList.contains('bp-selling-price-table');
    const scenario=revenue||pricing;
    const panel=make('section','reading-cards');
    panel.dataset.preserveCase='';
    panel.setAttribute('aria-label',name);
    const head=make('div','reading-compare-head');
    const switcher=make('button','reading-switch','Full table');
    head.append(make('strong','',name),switcher);
    const list=make('div','reading-rows');
    panel.append(head,list);
    const hint=wrap.previousElementSibling;
    if(hint?.classList.contains('bp-table-swipe'))hint.classList.add('reading-hint');
    wrap.classList.add('reading-original');
    if(!wrap.hasAttribute('tabindex'))wrap.tabIndex=0;
    if(!wrap.hasAttribute('aria-label'))wrap.setAttribute('aria-label',name);
    wrap.setAttribute('role','region');
    switcher.setAttribute('aria-label','Full table · '+name);
    switcher.setAttribute('aria-pressed','false');
    switcher.onclick=()=>{
      const full=wrap.classList.toggle('reading-full');
      list.hidden=full;
      head.querySelector('strong').textContent=full?'Swipe to compare':name;
      switcher.textContent=full?'List view':'Full table';
      switcher.setAttribute('aria-label',switcher.textContent+' · '+name);
      switcher.setAttribute('aria-pressed',String(full));
      if(full)wrap.scrollLeft=0;
    };
    function card(row){
      const part=make('article','reading-row');
      const label=clean(row.cells[0]);
      if(!scenario)part.append(make('strong','reading-row-title',label));
      if(/^(total|listed|budgeted)/i.test(label))part.classList.add('reading-total');
      const values=make('dl');
      for(let i=1;i<row.cells.length;i++){
        const field=make('div');
        const item=make('dd');
        const cell=row.cells[i];
        const rich=cell.querySelector('li,p,h4');
        if(rich){
          for(const node of cell.childNodes)item.append(node.cloneNode(true));
          item.querySelectorAll('[id]').forEach(n=>n.removeAttribute('id'));
        }else item.textContent=clean(cell);
        if(rich || item.textContent.length>32 || heading[i].length>29)field.className='reading-prose';
        if((revenue&&i===5)||(pricing&&i===2))field.classList.add('reading-highlight');
        if(!item.textContent.trim()&&!item.children.length)continue;
        field.append(make('dt','',heading[i]),item);
        values.append(field);
      }
      part.append(values);
      return part;
    }
    if(scenario){
      const picker=make('div','reading-picks');
      picker.setAttribute('role','group');
      picker.setAttribute('aria-label',revenue?'Monthly sales scenario':'Subscription length');
      const summary=make('div','reading-summary');
      summary.setAttribute('aria-live','polite');
      summary.setAttribute('aria-atomic','true');
      list.append(picker,summary);
      function select(row){
        Array.from(picker.children).forEach((b,i)=>b.setAttribute('aria-pressed',String(rows[i]===row)));
        summary.replaceChildren(make('strong','reading-scenario',clean(row.cells[0])),card(row));
      }
      rows.forEach(row=>{
        const button=make('button','',revenue?clean(row.cells[1])+' boxes':clean(row.cells[0]).replace('Starter (1 month)','1 month'));
        button.setAttribute('aria-label',clean(row.cells[0])+(revenue?', '+clean(row.cells[1])+' boxes':''));
        button.onclick=()=>select(row);
        picker.append(button);
      });
      select(rows.find(r=>r.dataset.scenario==='base')||rows[0]);
    }else{
      for(const row of rows)list.append(card(row));
    }
    wrap.before(panel);
  }
};
