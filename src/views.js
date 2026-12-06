// Shared layouts for the bookshelf, editor, private reader and offline keepsake.
function titleType(title) {
  const words = title.trim().split(/\s+/);
  const ending = words.pop();
  return (words.length ? h(words.join(' ')) + ' ' : '') + '<em>' + h(ending) + '</em>';
}

function countLabel(n, singular) {
  return n + ' ' + (n === 1 ? singular : singular === 'story' ? 'stories' : singular + 's');
}

function coverBook(i) {
  const image = pic(i.stories.find(s => s.photo));
  return '<div class="cover-stage" aria-hidden="true"><div class="book-shadow"></div>' +
    '<div class="cover-book"><div class="cover-month">' + h(display(i.month)) + '</div>' +
    '<div class="cover-name">Sunday<br><i>Letter</i></div>' +
    '<div class="cover-window">' + (image || '<div class="cover-monogram">SL</div>') + '</div>' +
    '<div class="cover-family">' + h(i.family) + '</div></div></div>';
}

function coverFeature(i) {
  const isSample = i.id === 'sample';
  return '<section class="feature"><div class="feature-copy"><p class="kicker"><span class="dot"></span>' +
    (isSample ? 'Sample edition' : 'Featured edition') + ' <span class="divider">/</span> ' + h(display(i.month)) +
    '</p><h2>' + titleType(i.title) + '</h2><p class="deck">' + h(i.intro || i.family) +
    '</p><div class="feature-meta">' + h(i.family) + '<span>·</span>' + countLabel(i.stories.length, 'story') +
    '</div><button class="dark next" data-open="' + h(i.id) + '">' +
    (isSample ? 'Read sample issue' : 'Open issue') + '</button></div>' + coverBook(i) + '</section>';
}

function sectionHead(title, side='') {
  return '<div class="bar"><h2>' + h(title) + '</h2>' + side + '</div>';
}

function storyTile(s, action) {
  const image = pic(s);
  return '<article class="tile">' + (image ? '<div class="tile-image">' + image + '</div>' : '') +
    '<div class="tile-inner"><span class="byline">' + h(s.author) + '</span><h3>' + h(s.title) +
    '</h3><p>' + h(s.text) + '</p>' + sound(s) + action + '</div></article>';
}

function shelf() {
  const feature = issues[0] || sample;
  let collection;
  if (issues.length) {
    collection = sectionHead('Your editions', '<span class="quiet">'+countLabel(issues.length,'edition')+'</span>') +
      '<div class="grid">' + issues.map(i =>
        '<article class="tile edition">' + (i.stories.some(s=>s.photo) ? '<div class="tile-image">'+pic(i.stories.find(s=>s.photo))+'</div>' : '') + '<div class="tile-inner"><span class="byline">' + h(display(i.month)) +
        '</span><h3>' + h(i.title) + '</h3><p>' + h(i.family) + '</p><button class="text-link" data-open="' +
        h(i.id) + '">Edit edition ↗</button></div></article>').join('') + '</div>';
  } else {
    collection = sectionHead('Inside the sample issue', '<span class="quiet">3 stories</span>') +
      '<div class="grid">' + sample.stories.map(s => storyTile(s, '<button class="text-link" data-jump="' +
        h(s.id) + '">Read story ↗</button>')).join('') + '</div>';
  }
  return '<div class="page-heading"><h1>The bookshelf<span>.</span></h1></div>' + coverFeature(feature) + collection;
}

function editor(i) {
  const cards = i.stories.map((s,n) => storyTile(s,
    '<div class="row"><button data-story="' + h(s.id) + '">Edit story</button>' +
    (n ? '<button class="text-link" data-up="' + h(s.id) + '">Move earlier ↑</button>' : '') + '</div>')).join('');
  return '<section class="editor-head"><p class="kicker">Issue editor <span class="divider">/</span> ' +
    h(display(i.month)) + '</p><h1>' + titleType(i.title) + '</h1><div class="editor-by">' + h(i.family) +
    '</div><div class="row">' + bt('read','Read issue','dark') + bt('meta','Edit cover') + '</div></section>' +
    '<div class="workbench"><section>' + sectionHead('Stories',bt('story','+ Add story','dark')) +
    (cards ? '<div class="story-list">' + cards + '</div>' :
    '<div class="empty"><h3>Start with one memory.</h3><p>Add a photo, a voice recording or a few lines from someone in your family.</p></div>') +
    '</section><aside class="tools-panel"><h2>Issue tools</h2>' + bt('board','AI visual summary','tool') +
    '<p>Arrange family memories into a photo essay.</p>' + bt('guest','Collect a family story','tool') +
    '<p>Invite someone to answer one question.</p>' + bt('publish','Share issue','tool') +
    '<p>Create a private reading link.</p></aside></div>';
}

function pages(i) {
  const cover = pic(i.stories.find(s=>s.photo));
  const stories = i.stories.map(s => '<article id="story-' + h(s.id) + '" class="reader-story">' +
    '<div class="reading-copy"><p class="byline">By ' + h(s.author) + '</p><h2>' + h(s.title) +
    '</h2><p class="prose">' + h(s.text) + '</p>' + sound(s) + '</div>' +
    (pic(s) ? '<figure>'+pic(s)+'</figure>' : '') + '</article>').join('');
  return '<div class="reader-cover"><div><p class="kicker">Sunday Letter <span class="divider">/</span> ' +
    h(display(i.month)) + '</p><h1>' + titleType(i.title) + '</h1><p class="deck">' + h(i.intro) +
    '</p><p class="byline">' + h(i.family) + '</p></div>' + (cover ? '<figure>'+cover+'</figure>' : '') +
    '</div>' + renderBoard(i) + stories;
}

function render() {
  const i = issue();
  if (!i && mode !== 'shelf') mode = 'shelf';
  $('home').setAttribute('aria-current', mode === 'shelf' ? 'page' : 'false');
  if (mode === 'shelf') { $('screen').innerHTML = shelf(); return; }
  if (mode === 'edit') { $('screen').innerHTML = editor(i); return; }
  const sampleIssue = i.id === 'sample';
  const tools = bt(sampleIssue?'new':'edit',sampleIssue?'Make your own issue':'Back to editor') +
    (sampleIssue?bt('sampleboard','Try AI with these stories'):'') +
    bt('export','Download keepsake') + bt('print','Print / PDF');
  $('screen').innerHTML = '<div class="reader-tools row">'+tools+'</div><section class="reader">'+pages(i)+'</section>';
}
