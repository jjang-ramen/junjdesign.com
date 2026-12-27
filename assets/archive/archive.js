(() => {
  const list = document.getElementById('archive-entries');
  const tools = document.querySelector('.ar-tools');
  if (!list || !tools) return;
  const items = [...list.querySelectorAll('.ar-piece')];
  const filters = [...tools.querySelectorAll('[data-kind]')];
  const views = [...tools.querySelectorAll('[data-view]')];
  const status = tools.querySelector('output');
  const read = () => {
    const url = new URL(location.href);
    const kind = url.searchParams.get('medium');
    return {
      medium: filters.some(b => b.dataset.kind === kind) ? kind : 'all',
      view: url.searchParams.get('view') === 'list' ? 'list' : 'grid'
    };
  };
  function show({medium, view}, write) {
    const target = items.find(item => '#' + item.id === location.hash);
    const matches = item => medium === 'all' || item.dataset.group.split(' ').includes(medium);
    if (!write && target && !matches(target)) medium = 'all';
    items.forEach(item => {item.hidden = !matches(item);});
    const total = items.filter(item => !item.hidden).length;
    status.textContent = total + (total === 1 ? ' project' : ' projects');
    filters.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.kind === medium)));
    views.forEach(b => b.setAttribute('aria-pressed', String(b.dataset.view === view)));
    list.classList.toggle('ar-list',view === 'list');
    list.classList.toggle('ar-filtered',medium !== 'all');
    if (write) {
      const url = new URL(location.href);
      if (target) url.hash = '';
      if (medium === 'all') url.searchParams.delete('medium');
      else url.searchParams.set('medium',medium);
      if (view === 'grid') url.searchParams.delete('view');
      else url.searchParams.set('view',view);
      history.replaceState(history.state,'',url);
    }
  }
  filters.forEach(b => b.addEventListener('click',() => show({...read(), medium:b.dataset.kind},true)));
  views.forEach(b => b.addEventListener('click',() => show({...read(), view:b.dataset.view},true)));
  window.addEventListener('popstate',() => show(read(),false));
  window.addEventListener('pageshow',() => show(read(),false));
  show(read(),false);
  tools.hidden = false;
})();
