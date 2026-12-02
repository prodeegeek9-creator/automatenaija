/* Comments under a blog post.
 *
 * Comments are the replies in the post's community thread in the app, so
 * members comment where they already have an account, under the community's
 * moderation. This script only shows them: it reads
 * app.automatenaija.com/api/blog-comments (functions/api/blog-comments.js in
 * the app repo) and fills <section id="comments" data-slug="...">.
 *
 * The "Add a comment" link is already in the page's HTML, so commenting works
 * even if this script or the request fails. Comment text is inserted with
 * textContent, never as HTML.
 */
(function () {
  var box = document.getElementById('comments');
  if (!box || !window.fetch) return;
  var slug = box.getAttribute('data-slug');
  var list = box.querySelector('.comment-list');
  var count = box.querySelector('.comment-count');
  if (!slug || !list) return;

  var API = 'https://app.automatenaija.com/api/blog-comments?slug=';

  function el(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function when(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) return '';
    return d.toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', timeZone: 'Africa/Lagos' });
  }

  function avatar(c) {
    var wrap = el('span', 'comment-av', c.initials || (c.author || '?').charAt(0).toUpperCase());
    if (c.avatar && /^https:\/\//.test(c.avatar)) {
      var img = document.createElement('img');
      img.src = c.avatar;
      img.alt = '';
      img.loading = 'lazy';
      img.decoding = 'async';
      img.onerror = function () { img.remove(); };
      wrap.appendChild(img);
    }
    return wrap;
  }

  fetch(API + encodeURIComponent(slug), { credentials: 'omit' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      var comments = d.comments || [];
      if (count) count.textContent = comments.length ? '(' + comments.length + ')' : '';
      list.textContent = '';
      if (!comments.length) {
        list.appendChild(el('p', 'comment-empty', 'No comments yet. Members can start the discussion.'));
        return;
      }
      comments.forEach(function (c) {
        var item = el('article', 'comment');
        var head = el('div', 'comment-head');
        head.appendChild(avatar(c));
        head.appendChild(el('b', null, c.author || 'Member'));
        if (c.team) head.appendChild(el('span', 'comment-team', 'Team'));
        head.appendChild(el('span', 'comment-when', when(c.created_at)));
        item.appendChild(head);
        item.appendChild(el('p', 'comment-body', c.body || ''));
        list.appendChild(item);
      });
    })
    .catch(function () {
      list.textContent = '';
      list.appendChild(el('p', 'comment-empty', 'Comments could not be loaded right now. You can still read and add them in the community.'));
    });
})();
