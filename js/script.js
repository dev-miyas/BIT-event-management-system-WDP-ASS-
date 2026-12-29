var STORAGE_KEY = 'bit-cems-data-v1';
var SESSION_KEY = 'bit-cems-session-v1';

function loadData() {
  try {
    var raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      return JSON.parse(raw);
    }
  } catch (e) {}
  var fresh = buildSeedData();
  saveData(fresh);
  return fresh;
}

function saveData(data) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch (e) {}
}

function getCurrentUser(data) {
  var id = localStorage.getItem(SESSION_KEY);
  if (!id) return null;
  for (var i = 0; i < data.users.length; i++) {
    if (data.users[i].id === id) {
      return data.users[i];
    }
  }
  return null;
}

function setCurrentUserId(id) {
  if (id) {
    localStorage.setItem(SESSION_KEY, id);
  } else {
    localStorage.removeItem(SESSION_KEY);
  }
}

function resetDemoData() {
  var fresh = buildSeedData();
  saveData(fresh);
  setCurrentUserId(null);
  showToast('info', 'Demo data reset', 'All accounts and events have been restored.');
  window.location.href = 'login.html';
}

function parseDay(iso) {
  var parts = iso.slice(0, 10).split('-');
  return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
}

function formatDate(iso, includeWeekday) {
  var opts = { day: 'numeric', month: 'short', year: 'numeric' };
  if (includeWeekday !== false) {
    opts.weekday = 'short';
  }
  return parseDay(iso).toLocaleDateString('en-GB', opts);
}

function formatLongDate(iso) {
  return parseDay(iso).toLocaleDateString('en-GB', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric'
  });
}

function formatTime(t) {
  var parts = t.split(':');
  var h = Number(parts[0]);
  var m = parts[1];
  var suffix = h >= 12 ? 'PM' : 'AM';
  var hh = h % 12 === 0 ? 12 : h % 12;
  return hh + ':' + m + ' ' + suffix;
}

function activeRegs(data, eventId) {
  return data.registrations.filter(function (r) {
    return r.eventId === eventId && !r.cancelled;
  });
}

function isPast(ev) {
  return ev.date < TODAY_ISO;
}

function isToday(ev) {
  return ev.date === TODAY_ISO;
}

function lifecycleStatus(ev) {
  if (ev.status === 'approved' && isPast(ev)) {
    return 'completed';
  }
  return ev.status;
}

function publicState(data, ev) {
  if (isPast(ev)) return 'completed';
  if (isToday(ev)) return 'closed';
  if (ev.capacity && activeRegs(data, ev.id).length >= ev.capacity) return 'full';
  return 'open';
}

function publicBadgeHtml(state, floating) {
  var map = {
    open: ['badge-green', 'Registration Open'],
    full: ['badge-amber', 'Registration Full'],
    closed: ['badge-slate', 'Registration Closed'],
    completed: ['badge-sky', 'Event Completed']
  };
  var info = map[state] || map.open;
  var extra = floating ? ' badge-white event-card-badge' : '';
  return '<span class="badge ' + info[0] + extra + '"><span class="badge-dot"></span>' + info[1] + '</span>';
}

function statusBadgeHtml(status) {
  var map = {
    pending: ['badge-amber', 'Pending'],
    approved: ['badge-green', 'Approved'],
    rejected: ['badge-red', 'Rejected'],
    completed: ['badge-sky', 'Completed']
  };
  var info = map[status] || map.pending;
  return '<span class="badge ' + info[0] + '"><span class="badge-dot"></span>' + info[1] + '</span>';
}

function roleBadgeHtml(role) {
  var cls = role === 'admin' ? 'badge-navy' : role === 'organizer' ? 'badge-amber' : 'badge-sky';
  return '<span class="badge ' + cls + '"><span class="badge-dot"></span>' + ROLE_LABELS[role] + '</span>';
}

function esc(str) {
  return String(str === undefined || str === null ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function getInitials(name) {
  var parts = name.trim().split(/\s+/);
  var out = '';
  for (var i = 0; i < parts.length && i < 2; i++) {
    out += parts[i].charAt(0).toUpperCase();
  }
  return out;
}

function getQueryParam(name) {
  var params = new URLSearchParams(window.location.search);
  return params.get(name);
}

function getPublishedEvents(data) {
  var published = data.events.filter(function (e) {
    return e.status === 'approved';
  });
  var upcoming = published
    .filter(function (e) {
      return e.date >= TODAY_ISO;
    })
    .sort(function (a, b) {
      return a.date.localeCompare(b.date) || a.start.localeCompare(b.start);
    });
  var past = published
    .filter(function (e) {
      return e.date < TODAY_ISO;
    })
    .sort(function (a, b) {
      return b.date.localeCompare(a.date);
    });
  return { upcoming: upcoming, past: past };
}

function findEvent(data, id) {
  for (var i = 0; i < data.events.length; i++) {
    if (data.events[i].id === id) return data.events[i];
  }
  return null;
}

function findUser(data, id) {
  for (var i = 0; i < data.users.length; i++) {
    if (data.users[i].id === id) return data.users[i];
  }
  return null;
}

function buildEventCard(data, ev, linkHref, showTime) {
  var st = ev.status === 'approved' ? publicState(data, ev) : null;
  var past = st === 'completed';
  var badge = st ? publicBadgeHtml(st, true) : '';
  var timeRow = showTime
    ? '<li><span>Time: ' + formatTime(ev.start) + ' - ' + formatTime(ev.end) + '</span></li>'
    : '';
  return (
    '<article class="event-card">' +
      '<a href="' + esc(linkHref) + '" class="event-card-image' + (past ? ' past' : '') + '">' +
        '<img src="' + esc(ev.image) + '" alt="' + esc(ev.title) + '">' +
        badge +
      '</a>' +
      '<div class="event-card-body">' +
        '<p class="event-card-org">' + esc(ev.organizingBody) + '</p>' +
        '<h3 class="event-card-title"><a href="' + esc(linkHref) + '">' + esc(ev.title) + '</a></h3>' +
        '<ul class="event-meta">' +
          '<li><span>' + formatDate(ev.date) + '</span></li>' +
          timeRow +
          '<li><span>' + esc(ev.venue) + '</span></li>' +
        '</ul>' +
        '<p class="event-card-desc">' + esc(ev.description) + '</p>' +
        '<div class="event-card-footer">' +
          '<a href="' + esc(linkHref) + '" class="btn btn-sm btn-full ' + (past ? 'btn-outline' : 'btn-secondary') + '">View Details</a>' +
        '</div>' +
      '</div>' +
    '</article>'
  );
}

function ensureToastBox() {
  var box = document.getElementById('toast-container');
  if (!box) {
    box = document.createElement('div');
    box.id = 'toast-container';
    box.className = 'toast-container';
    document.body.appendChild(box);
  }
  return box;
}

function showToast(tone, title, text) {
  var box = ensureToastBox();
  var el = document.createElement('div');
  el.className = 'toast ' + (tone || 'info');
  el.innerHTML =
    '<div>' +
      '<p class="toast-title">' + esc(title) + '</p>' +
      (text ? '<p class="toast-text">' + esc(text) + '</p>' : '') +
    '</div>' +
    '<button type="button" class="toast-close" aria-label="Dismiss">&times;</button>';
  el.querySelector('.toast-close').onclick = function () {
    el.remove();
  };
  box.appendChild(el);
  setTimeout(function () {
    if (el.parentNode) el.remove();
  }, 4500);
}

function openModal(id) {
  var el = document.getElementById(id);
  if (el) {
    el.classList.add('open');
    document.body.style.overflow = 'hidden';
  }
}

function closeModal(id) {
  var el = document.getElementById(id);
  if (el) {
    el.classList.remove('open');
    document.body.style.overflow = '';
  }
}

function setupModalOverlays() {
  var overlays = document.querySelectorAll('.modal-overlay');
  for (var i = 0; i < overlays.length; i++) {
    overlays[i].addEventListener('click', function (e) {
      if (e.target === this) {
        this.classList.remove('open');
        document.body.style.overflow = '';
      }
    });
  }
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') {
      var open = document.querySelectorAll('.modal-overlay.open');
      for (var j = 0; j < open.length; j++) {
        open[j].classList.remove('open');
      }
      document.body.style.overflow = '';
    }
  });
}

function setupPublicHeader() {
  var toggle = document.getElementById('menu-toggle');
  var mobileNav = document.getElementById('mobile-nav');
  if (toggle && mobileNav) {
    toggle.addEventListener('click', function () {
      var isOpen = mobileNav.classList.toggle('open');
      toggle.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
    });
  }

  var data = loadData();
  var user = getCurrentUser(data);
  var accountLinks = document.querySelectorAll('[data-account-btn]');
  for (var i = 0; i < accountLinks.length; i++) {
    if (user) {
      accountLinks[i].href = DASHBOARD_PAGES[user.role];
      accountLinks[i].textContent = 'My Dashboard';
    } else {
      accountLinks[i].href = 'login.html';
      accountLinks[i].textContent = 'Login';
    }
  }
}

function requireRole(role) {
  var data = loadData();
  var user = getCurrentUser(data);
  if (!user) {
    sessionStorage.setItem('bit-return-to', window.location.pathname.split('/').pop() + window.location.search);
    window.location.href = 'login.html';
    return null;
  }
  if (user.role !== role) {
    window.location.href = DASHBOARD_PAGES[user.role];
    return null;
  }

  var nameEl = document.getElementById('topbar-user-name');
  var roleEl = document.getElementById('topbar-user-role');
  var avatarEl = document.getElementById('topbar-avatar');
  if (nameEl) nameEl.textContent = user.name;
  if (roleEl) roleEl.textContent = ROLE_LABELS[user.role];
  if (avatarEl) avatarEl.textContent = getInitials(user.name);

  var logoutBtns = document.querySelectorAll('[data-logout]');
  for (var i = 0; i < logoutBtns.length; i++) {
    logoutBtns[i].addEventListener('click', function () {
      setCurrentUserId(null);
      window.location.href = 'login.html';
    });
  }

  var sidebar = document.getElementById('sidebar');
  var backdrop = document.getElementById('sidebar-backdrop');
  var openBtn = document.getElementById('sidebar-open');
  var closeBtn = document.getElementById('sidebar-close');
  if (openBtn && sidebar && backdrop) {
    openBtn.addEventListener('click', function () {
      sidebar.classList.add('open');
      backdrop.classList.add('open');
    });
  }
  if (closeBtn && sidebar && backdrop) {
    closeBtn.addEventListener('click', function () {
      sidebar.classList.remove('open');
      backdrop.classList.remove('open');
    });
  }
  if (backdrop && sidebar) {
    backdrop.addEventListener('click', function () {
      sidebar.classList.remove('open');
      backdrop.classList.remove('open');
    });
  }

  if (role === 'organizer') {
    var pendingMine = data.events.filter(function (e) {
      return e.organizerId === user.id && e.status === 'pending';
    }).length;
    var orgBadge = document.getElementById('org-pending-badge');
    if (orgBadge) {
      orgBadge.textContent = pendingMine;
      orgBadge.classList.toggle('hidden', pendingMine === 0);
    }
  }

  if (role === 'admin') {
    var pendingAll = data.events.filter(function (e) {
      return e.status === 'pending';
    }).length;
    var adminBadge = document.getElementById('admin-pending-badge');
    if (adminBadge) {
      adminBadge.textContent = pendingAll;
      adminBadge.classList.toggle('hidden', pendingAll === 0);
    }
  }

  return { data: data, user: user };
}

function renderEventDetailPage(containerId, backHref, backLabel, returnPathPrefix) {
  var container = document.getElementById(containerId);
  if (!container) return;
  var data = loadData();
  var user = getCurrentUser(data);
  var eventId = getQueryParam('id');
  var ev = eventId ? findEvent(data, eventId) : null;

  if (!ev || ev.status !== 'approved') {
    container.innerHTML =
      '<div class="card" style="max-width: 560px; margin: 24px auto;">' +
        '<div class="empty-state">' +
          '<h3>Event not available</h3>' +
          '<p>This event does not exist or has not been published yet. Only approved events are publicly visible.</p>' +
          '<a href="' + backHref + '" class="btn btn-primary mt-3">' + backLabel + '</a>' +
        '</div>' +
      '</div>';
    return;
  }

  var state = publicState(data, ev);
  var regs = activeRegs(data, ev.id);
  var myReg = null;
  if (user) {
    for (var i = 0; i < regs.length; i++) {
      if (regs[i].studentId === user.id) {
        myReg = regs[i];
        break;
      }
    }
  }
  var organizer = findUser(data, ev.organizerId);
  var pct = ev.capacity ? Math.min(100, Math.round((regs.length / ev.capacity) * 100)) : 0;

  var actionHtml = '';
  if (user && user.role !== 'student') {
    actionHtml = '<div class="alert alert-info">Event registration is available to student accounts only.</div>';
  } else if (myReg) {
    var noteText = 'A confirmation has been added to My Registrations.';
    if (state === 'completed') {
      if (myReg.attendance === 'present') noteText = 'Your attendance was recorded as present.';
      else if (myReg.attendance === 'absent') noteText = 'Your attendance was recorded as absent.';
      else noteText = 'This event has been completed.';
    } else if (state === 'closed') {
      noteText = 'This event takes place today. Please arrive on time.';
    }
    actionHtml =
      '<div class="alert alert-success">' +
        '<div><p class="alert-title">You are registered</p><p>' + noteText + '</p></div>' +
      '</div>' +
      (ev.date > TODAY_ISO ? '<button type="button" class="btn btn-outline btn-full mt-2" id="cancel-reg-btn">Cancel Registration</button>' : '') +
      '<a href="student-registrations.html" class="btn btn-ghost btn-full mt-1">View My Registrations</a>';
  } else if (state === 'open') {
    actionHtml =
      '<button type="button" class="btn btn-primary btn-lg btn-full" id="register-ev-btn">' +
        (user ? 'Register for this Event' : 'Log in to Register') +
      '</button>' +
      (!user ? '<p class="text-xs text-muted text-center mt-1">You will be asked to log in with your student account.</p>' : '');
  } else {
    var btnText = state === 'full' ? 'Registration Full' : state === 'completed' ? 'Event Completed' : 'Registration Closed';
    var msgMap = {
      full: 'All places for this event have been taken. Registration is closed because the maximum capacity has been reached.',
      closed: 'Registration closed on the day of the event.',
      completed: 'This event has already taken place. Registration is closed.'
    };
    actionHtml =
      '<button type="button" class="btn btn-primary btn-lg btn-full" disabled>' + btnText + '</button>' +
      '<p class="text-small text-muted text-center mt-2">' + msgMap[state] + '</p>';
  }

  var capacityHtml = ev.capacity
    ? '<div class="mt-3">' +
        '<div class="flex-between text-xs text-muted"><span>' + regs.length + ' of ' + ev.capacity + ' places taken</span><span>' + Math.max(0, ev.capacity - regs.length) + ' left</span></div>' +
        '<div class="progress-track"><div class="progress-fill' + (pct >= 100 ? ' full' : '') + '" style="width:' + pct + '%;"></div></div>' +
      '</div>'
    : '<p class="text-xs text-muted mt-3">No maximum capacity for this event.</p>';

  var capMeta = ev.capacity
    ? '<div class="detail-meta-box"><div><p class="detail-meta-label">Capacity</p><p class="detail-meta-value">' + ev.capacity + ' participants</p></div></div>'
    : '';

  container.innerHTML =
    '<a href="' + backHref + '" class="inline-flex-gap text-small" style="font-weight: 600; color: #08387f;">&larr; ' + backLabel + '</a>' +
    '<div class="detail-banner"><img src="' + esc(ev.image) + '" alt="' + esc(ev.title) + '"' + (isPast(ev) ? ' style="opacity:0.85;"' : '') + '></div>' +
    '<div class="detail-grid">' +
      '<div>' +
        '<div class="inline-flex-gap" style="flex-wrap: wrap;">' +
          publicBadgeHtml(state, false) +
          '<span class="text-small" style="font-weight: 600; color: #2f8fdb;">' + esc(ev.organizingBody) + '</span>' +
        '</div>' +
        '<h1 class="detail-title">' + esc(ev.title) + '</h1>' +
        '<h2 class="detail-subhead">About this event</h2>' +
        '<p class="detail-description">' + esc(ev.description) + '</p>' +
        '<div class="detail-meta-grid">' +
          '<div class="detail-meta-box"><div><p class="detail-meta-label">Date</p><p class="detail-meta-value">' + formatLongDate(ev.date) + '</p></div></div>' +
          '<div class="detail-meta-box"><div><p class="detail-meta-label">Time</p><p class="detail-meta-value">' + formatTime(ev.start) + ' - ' + formatTime(ev.end) + '</p></div></div>' +
          '<div class="detail-meta-box"><div><p class="detail-meta-label">Venue</p><p class="detail-meta-value">' + esc(ev.venue) + '</p></div></div>' +
          '<div class="detail-meta-box"><div><p class="detail-meta-label">Organizer</p><p class="detail-meta-value">' + esc(ev.organizingBody) + '</p></div></div>' +
          capMeta +
        '</div>' +
        (organizer ? '<p class="text-small text-muted mt-4">Submitted by ' + esc(organizer.name) + ', ' + esc(organizer.department) + '. Reviewed and approved by the BiT administration.</p>' : '') +
      '</div>' +
      '<aside class="detail-aside">' +
        '<div class="card"><div class="card-body">' +
          '<p class="detail-meta-label">Registration</p>' +
          '<div class="flex-between mt-2">' + publicBadgeHtml(state, false) + '<span class="text-small text-muted">' + regs.length + ' registered</span></div>' +
          capacityHtml +
          '<div class="mt-3" style="padding-top: 14px; border-top: 1px solid #f1f5f9; font-size: 14px; color: #334155;">' +
            '<p>' + formatDate(ev.date) + '</p>' +
            '<p class="mt-1">' + formatTime(ev.start) + ' - ' + formatTime(ev.end) + '</p>' +
          '</div>' +
          '<div class="mt-3">' + actionHtml + '</div>' +
        '</div></div>' +
      '</aside>' +
    '</div>' +
    '<div class="modal-overlay" id="cancel-modal">' +
      '<div class="modal">' +
        '<div class="modal-header"><h2>Cancel registration?</h2><button type="button" class="modal-close" onclick="closeModal(\'cancel-modal\')">&times;</button></div>' +
        '<div class="modal-body"><p>Your place for <strong>' + esc(ev.title) + '</strong> on ' + formatDate(ev.date) + ' will be released for other students. You can register again while registration remains open.</p></div>' +
        '<div class="modal-footer">' +
          '<button type="button" class="btn btn-outline" onclick="closeModal(\'cancel-modal\')">Keep Registration</button>' +
          '<button type="button" class="btn btn-danger" id="confirm-cancel-btn">Cancel Registration</button>' +
        '</div>' +
      '</div>' +
    '</div>';

  setupModalOverlays();

  var regBtn = document.getElementById('register-ev-btn');
  if (regBtn) {
    regBtn.addEventListener('click', function () {
      if (!user) {
        sessionStorage.setItem('bit-return-to', returnPathPrefix + '?id=' + ev.id);
        window.location.href = 'login.html';
        return;
      }
      var freshData = loadData();
      var currentEv = findEvent(freshData, ev.id);
      if (publicState(freshData, currentEv) !== 'open') {
        showToast('error', 'Registration failed', 'Registration for this event is no longer available.');
        return;
      }
      var existing = null;
      for (var k = 0; k < freshData.registrations.length; k++) {
        var r = freshData.registrations[k];
        if (r.eventId === ev.id && r.studentId === user.id) {
          existing = r;
          break;
        }
      }
      if (existing) {
        existing.cancelled = false;
        delete existing.cancelledAt;
        existing.registeredAt = new Date().toISOString();
      } else {
        freshData.registrations.push({
          id: 'r-' + Date.now(),
          eventId: ev.id,
          studentId: user.id,
          registeredAt: new Date().toISOString(),
          cancelled: false
        });
      }
      saveData(freshData);
      showToast('success', 'Registration confirmed', 'You are registered for ' + ev.title + '.');
      renderEventDetailPage(containerId, backHref, backLabel, returnPathPrefix);
    });
  }

  var cancelBtn = document.getElementById('cancel-reg-btn');
  if (cancelBtn) {
    cancelBtn.addEventListener('click', function () {
      openModal('cancel-modal');
    });
  }

  var confirmCancel = document.getElementById('confirm-cancel-btn');
  if (confirmCancel && myReg) {
    confirmCancel.addEventListener('click', function () {
      var freshData = loadData();
      for (var m = 0; m < freshData.registrations.length; m++) {
        if (freshData.registrations[m].id === myReg.id) {
          freshData.registrations[m].cancelled = true;
          freshData.registrations[m].cancelledAt = new Date().toISOString();
          break;
        }
      }
      saveData(freshData);
      closeModal('cancel-modal');
      showToast('success', 'Registration cancelled', 'Your place for ' + ev.title + ' has been released.');
      renderEventDetailPage(containerId, backHref, backLabel, returnPathPrefix);
    });
  }
}

function setupPasswordToggles() {
  var btns = document.querySelectorAll('.password-toggle');
  for (var i = 0; i < btns.length; i++) {
    btns[i].addEventListener('click', function () {
      var target = document.getElementById(this.getAttribute('data-target'));
      if (!target) return;
      if (target.type === 'password') {
        target.type = 'text';
        this.textContent = 'Hide';
      } else {
        target.type = 'password';
        this.textContent = 'Show';
      }
    });
  }
}

document.addEventListener('DOMContentLoaded', function () {
  var yearEls = document.querySelectorAll('[data-year]');
  var year = String(new Date().getFullYear());
  for (var i = 0; i < yearEls.length; i++) {
    yearEls[i].textContent = year;
  }
  setupPublicHeader();
  setupModalOverlays();
  setupPasswordToggles();
});
