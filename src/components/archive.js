/**
 * The archive view: projects that left the board, with the items they still
 * hold and a button that puts each one back.
 *
 * Archiving is not deletion, so nothing here is destructive: the only two
 * actions are "restore to the board" and "look inside", and the items keep their
 * ids, their order and their deadlines while they are parked here.
 */

/**
 * How many of a project's items are still open, and how many are overdue. Both
 * numbers are shown per row so an archived project is not a black box: a project
 * parked with three late items is not really "done".
 */
function archiveCounts(project) {
  const open = project.items.filter((item) => !isEntry(item) && !item.done);
  const overdue = open.filter((item) => {
    const state = dueState(item.due);
    return state === 'overdue';
  });
  return { open: open.length, overdue: overdue.length };
}

/**
 * One archived project: name, counts, and a collapsible list of its items.
 *
 * The items start hidden: an archived project is parked, and its rows are
 * context, not something to scan past. The header is the toggle — clicking the
 * name or the caret opens the list; the caret turns to show it is open. The
 * open/closed choice lives in the page (`api.expandedArchive`), so it survives
 * switching tabs and views for the life of the panel, and is not written to
 * the data file: it is a view position, not content.
 *
 * Reordering is off here because drop targets belong to the board: the grip is
 * still drawn so the rows line up with the board's, but it carries no drag
 * handlers.
 *
 * @param {object} project { id, name, items }
 * @param {object} api     page state and transitions
 */
function archivedRow(project, api) {
  const { t } = api;
  const counts = archiveCounts(project);
  const hasItems = project.items.length > 0;
  const open = hasItems && api.expandedArchive[project.id] === true;
  const toggle = () => { if (hasItems) api.toggleArchive(project.id); };
  return h('section', { key: project.id, className: 'tp-group tp-archived' + (open ? ' is-open' : '') },
    // Three columns so the unarchive button lands at the far right edge: counts
    // on the left, the project name centred, the button in the right column.
    h('div', { className: 'tp-group-head tp-archived-head' },
      h('div', { className: 'tp-group-side tp-group-side-left' },
        h('span', { className: 'tp-archived-counts' },
          t('archiveOpenCount').replace('{count}', String(counts.open)),
          counts.overdue
            ? h('span', { className: 'tp-archived-overdue' }, t('archiveOverdueCount').replace('{count}', String(counts.overdue)))
            : null)),
      h('div', { className: 'tp-group-center tp-archived-center' },
        hasItems
          ? h('button', {
              type: 'button',
              className: 'tp-archived-toggle',
              title: t(open ? 'archiveCollapse' : 'archiveExpand'),
              'aria-expanded': open ? 'true' : 'false',
              onClick: toggle,
            }, h('span', { className: 'tp-archived-caret' + (open ? ' is-open' : ''), 'aria-hidden': true }, h(ChevronRightIcon, { size: 12 })),
              h('h2', { className: 'tp-group-title' }, project.name),
              h('span', { className: 'tp-archived-itemcount' }, String(project.items.length)))
          : h('h2', { className: 'tp-group-title' }, project.name)),
      h('div', { className: 'tp-group-side tp-group-side-right' },
        h('button', {
          type: 'button',
          className: 'tp-btn tp-btn-sm',
          title: t('unarchiveHint'),
          onClick: () => api.unarchiveProject(project.id),
        }, h(UnarchiveIcon, { size: 13 }), t('unarchive')))),
    !hasItems
      ? h('div', { className: 'tp-empty' }, h('strong', null, t('archiveEmpty')), t('archiveEmptyHint'))
      : open
        ? h('div', { className: 'tp-group-body' },
            h('ul', { className: 'tp-todos is-mixed' },
              project.items.map((item) => renderRow(item, api, { withKind: true, readOnlyDrag: true }))))
        : null);
}

/**
 * The whole archive page.
 *
 * @param {object} api { t, state, setView, archived }
 */
function renderArchive(api) {
  const { t, setView, archived } = api;

  const groups = archived.map((project) => archivedRow({
    id: project.id,
    name: project.name,
    items: itemsOf(api.state, project.id),
  }, api));

  return h('div', { className: 'tp-content' },
    h('header', { className: 'tp-head tp-head-row' },
      h('div', null,
        h('h1', null, t('archive')),
        h('p', null, t('archiveHint'))),
      h('div', { className: 'tp-head-actions' },
        h('button', {
          type: 'button',
          className: 'tp-btn',
          onClick: () => setView('board'),
        }, t('back')))),
    archived.length === 0
      ? h('div', { className: 'tp-empty' },
          h('strong', null, t('archiveNothing')),
          t('archiveNothingHint'))
      : groups);
}
