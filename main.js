/* ==========================================================================
   星码编程 StarCode — 官网交互脚本
   依赖：仅原生 DOM API，无第三方库
   ========================================================================== */
(function () {
  'use strict';

  var prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* ------------------------------------------------------------------
   * 1. 顶部导航：吸顶状态 / 当前区块高亮 / 移动端菜单
   * ------------------------------------------------------------------ */
  var header = document.querySelector('.site-header');
  var menuToggle = document.getElementById('menuToggle');
  var nav = document.getElementById('nav');
  var navLinks = Array.prototype.slice.call(document.querySelectorAll('.nav-link'));

  function onScroll() {
    if (window.scrollY > 8) {
      header.classList.add('is-scrolled');
    } else {
      header.classList.remove('is-scrolled');
    }
  }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  function closeMenu() {
    nav.classList.remove('is-open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', '打开菜单');
  }

  menuToggle.addEventListener('click', function () {
    var open = nav.classList.toggle('is-open');
    menuToggle.setAttribute('aria-expanded', open ? 'true' : 'false');
    menuToggle.setAttribute('aria-label', open ? '关闭菜单' : '打开菜单');
  });

  navLinks.forEach(function (link) {
    link.addEventListener('click', closeMenu);
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') closeMenu();
  });

  // 当前区块高亮
  var sectionIds = navLinks
    .map(function (l) {
      return l.getAttribute('href').replace('#', '');
    })
    .filter(Boolean);

  if ('IntersectionObserver' in window) {
    var navObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            var id = entry.target.id;
            navLinks.forEach(function (link) {
              link.classList.toggle('is-active', link.getAttribute('href') === '#' + id);
            });
          }
        });
      },
      { rootMargin: '-45% 0px -50% 0px', threshold: 0 }
    );

    sectionIds.forEach(function (id) {
      var el = document.getElementById(id);
      if (el) navObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------
   * 2. 滚动入场动效
   * ------------------------------------------------------------------ */
  var revealEls = Array.prototype.slice.call(document.querySelectorAll('[data-reveal]'));
  if (prefersReducedMotion || !('IntersectionObserver' in window)) {
    revealEls.forEach(function (el) {
      el.classList.add('is-visible');
    });
  } else {
    var revealObserver = new IntersectionObserver(
      function (entries, obs) {
        entries.forEach(function (entry) {
          if (entry.isIntersecting) {
            entry.target.classList.add('is-visible');
            obs.unobserve(entry.target);
          }
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.08 }
    );
    revealEls.forEach(function (el) {
      revealObserver.observe(el);
    });
  }

  /* ------------------------------------------------------------------
   * 3. 课程体系：年龄段切换
   * ------------------------------------------------------------------ */
  var tabs = Array.prototype.slice.call(document.querySelectorAll('.tab'));
  var panels = Array.prototype.slice.call(document.querySelectorAll('.course-panel'));

  function activateTab(age) {
    tabs.forEach(function (tab) {
      var selected = tab.getAttribute('data-age') === age;
      tab.setAttribute('aria-selected', selected ? 'true' : 'false');
      tab.tabIndex = selected ? 0 : -1;
    });
    panels.forEach(function (panel) {
      panel.hidden = panel.id !== 'panel-' + age;
    });
  }

  tabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      activateTab(tab.getAttribute('data-age'));
    });
  });

  // 页脚课程链接：跳转并切换到对应年龄段
  document.querySelectorAll('[data-jump-age]').forEach(function (link) {
    link.addEventListener('click', function () {
      activateTab(link.getAttribute('data-jump-age'));
    });
  });

  /* ------------------------------------------------------------------
   * 4. 价格：计费周期切换
   * ------------------------------------------------------------------ */
  var billSwitch = document.getElementById('billSwitch');
  var amountEls = Array.prototype.slice.call(document.querySelectorAll('.plan-price .amount'));
  var unitEls = Array.prototype.slice.call(document.querySelectorAll('.plan-price .unit'));
  var origEls = Array.prototype.slice.call(document.querySelectorAll('.plan-orig'));

  function setBilling(yearly) {
    billSwitch.setAttribute('aria-checked', yearly ? 'true' : 'false');
    amountEls.forEach(function (el) {
      el.textContent = yearly ? el.getAttribute('data-yearly') : el.getAttribute('data-monthly');
    });
    unitEls.forEach(function (el) {
      el.textContent = yearly ? el.getAttribute('data-unit-yearly') : el.getAttribute('data-unit-monthly');
    });
    origEls.forEach(function (el) {
      el.innerHTML = yearly ? el.getAttribute('data-orig-yearly') : el.getAttribute('data-orig-monthly');
    });
  }

  if (billSwitch) {
    billSwitch.addEventListener('click', function () {
      var yearly = billSwitch.getAttribute('aria-checked') !== 'true';
      setBilling(yearly);
    });
    setBilling(true); // 初始为按年订阅，同步划线价与优惠文案
  }

  /* ------------------------------------------------------------------
   * 5. 家长反馈：横向滚动
   * ------------------------------------------------------------------ */
  var track = document.getElementById('reviewsTrack');
  var revPrev = document.getElementById('revPrev');
  var revNext = document.getElementById('revNext');

  function scrollReviews(dir) {
    if (!track) return;
    var card = track.querySelector('.review-card');
    var step = card ? card.offsetWidth + 20 : 320;
    track.scrollBy({ left: dir * step, behavior: prefersReducedMotion ? 'auto' : 'smooth' });
  }
  if (revPrev) revPrev.addEventListener('click', function () { scrollReviews(-1); });
  if (revNext) revNext.addEventListener('click', function () { scrollReviews(1); });

  /* ------------------------------------------------------------------
   * 6. Hero：图形化编程闯关 Demo
   * ------------------------------------------------------------------ */
  var GRID = 6;
  var DIRS = [
    { dx: 0, dy: -1 }, // 上
    { dx: 1, dy: 0 },  // 右
    { dx: 0, dy: 1 },  // 下
    { dx: -1, dy: 0 }  // 左
  ];
  var ACTION_LABEL = { move: '前进', left: '左转', right: '右转', jump: '跳跃' };
  var ACTION_CLASS = { move: 'block--move', left: 'block--turn', right: 'block--turn', jump: 'block--jump' };
  var MAX_BLOCKS = 14;

  var stage = document.getElementById('pgStage');
  var robotEl = document.getElementById('pgRobot');
  var scriptEl = document.getElementById('pgScript');
  var statusEl = document.getElementById('pgStatus');
  var levelEl = document.getElementById('pgLevel');
  var runBtn = document.getElementById('pgRun');
  var resetBtn = document.getElementById('pgReset');

  var STAR_SVG =
    '<svg viewBox="0 0 24 24" width="62%" height="62%" fill="#ffc53d"><path d="M12 2l2.9 6.3 6.6.8-4.9 4.6 1.3 6.6L12 17.1 6.1 20.3l1.3-6.6L2.5 9.1l6.6-.8L12 2z"/></svg>';
  var ROCK_SVG =
    '<svg viewBox="0 0 24 24" width="60%" height="60%" fill="#94a3b8"><path d="M5 19l-2-6 5-7h7l6 6-1 7H5z"/><path d="M8 19l2-5 4 2 3-3" stroke="#cbd5e1" stroke-width="1.4" fill="none" stroke-linecap="round"/></svg>';

  var cells = [];
  var level = 1;
  var state = { script: [], running: false, finished: false };
  var map = { rocks: [], star: null, start: { x: 0, y: GRID - 1, dir: 0 } };
  var robot = { x: 0, y: GRID - 1, dir: 0 };

  // 构建网格
  for (var i = 0; i < GRID * GRID; i++) {
    var cell = document.createElement('div');
    cell.className = 'cell';
    stage.appendChild(cell);
    cells.push(cell);
  }
  // 机器人节点放回舞台（构建网格时会被移动到末尾）
  stage.appendChild(robotEl);

  function cellAt(x, y) {
    return cells[y * GRID + x];
  }
  function inBounds(x, y) {
    return x >= 0 && x < GRID && y >= 0 && y < GRID;
  }
  function isRock(x, y) {
    return map.rocks.some(function (r) { return r.x === x && r.y === y; });
  }
  function key(x, y, d) {
    return x + ',' + y + ',' + d;
  }

  // 动作是否可行；返回新位置或 null
  function applyAction(pos, action) {
    var nx = pos.x;
    var ny = pos.y;
    var nd = pos.dir;
    if (action === 'left') nd = (pos.dir + 3) % 4;
    else if (action === 'right') nd = (pos.dir + 1) % 4;
    else if (action === 'move') {
      nx = pos.x + DIRS[pos.dir].dx;
      ny = pos.y + DIRS[pos.dir].dy;
      if (!inBounds(nx, ny) || isRock(nx, ny)) return null;
    } else if (action === 'jump') {
      var mx = pos.x + DIRS[pos.dir].dx;
      var my = pos.y + DIRS[pos.dir].dy;
      nx = pos.x + DIRS[pos.dir].dx * 2;
      ny = pos.y + DIRS[pos.dir].dy * 2;
      if (!inBounds(mx, my) || !inBounds(nx, ny) || isRock(nx, ny)) return null;
    }
    return { x: nx, y: ny, dir: nd };
  }

  // BFS 求最少步数
  function shortestSteps() {
    var start = map.start;
    var queue = [{ pos: start, path: [] }];
    var seen = {};
    seen[key(start.x, start.y, start.dir)] = true;
    while (queue.length) {
      var cur = queue.shift();
      if (cur.pos.x === map.star.x && cur.pos.y === map.star.y) return cur.path;
      ['move', 'left', 'right', 'jump'].forEach(function (a) {
        var np = applyAction(cur.pos, a);
        if (!np) return;
        var k = key(np.x, np.y, np.dir);
        if (seen[k]) return;
        seen[k] = true;
        queue.push({ pos: np, path: cur.path.concat(a) });
      });
    }
    return null;
  }

  function placeRobot(animate) {
    var c = cellAt(robot.x, robot.y);
    if (!c) return;
    if (!animate) robotEl.style.transition = 'none';
    robotEl.style.width = c.offsetWidth + 'px';
    robotEl.style.height = c.offsetHeight + 'px';
    robotEl.style.left = '0px';
    robotEl.style.top = '0px';
    robotEl.style.transform = 'translate(' + c.offsetLeft + 'px,' + c.offsetTop + 'px)';
    robotEl.firstElementChild.style.transform = 'rotate(' + robot.dir * 90 + 'deg)';
    robotEl.firstElementChild.style.transition = 'transform .3s ease';
    if (!animate) {
      void robotEl.offsetWidth; // 强制重排后恢复过渡
      robotEl.style.transition = '';
    }
  }

  function setStatus(text, type) {
    statusEl.textContent = text;
    statusEl.classList.toggle('is-success', type === 'success');
    statusEl.classList.toggle('is-error', type === 'error');
  }

  function generateLevel() {
    var attempts = 0;
    var ok = false;
    while (!ok && attempts < 60) {
      attempts++;
      map.start = { x: 0, y: GRID - 1, dir: 0 };
      map.rocks = [];
      while (map.rocks.length < 2) {
        var r = { x: Math.floor(Math.random() * GRID), y: Math.floor(Math.random() * GRID) };
        if (r.x === map.start.x && r.y === map.start.y) continue;
        if (map.rocks.some(function (q) { return q.x === r.x && q.y === r.y; })) continue;
        map.rocks.push(r);
      }
      map.star = {
        x: Math.floor(Math.random() * GRID),
        y: Math.floor(Math.random() * (GRID - 1))
      };
      if (isRock(map.star.x, map.star.y)) continue;
      if (map.star.x === map.start.x && map.star.y === map.start.y) continue;
      ok = !!shortestSteps();
    }
    if (!ok) {
      // 兜底关卡
      map.rocks = [{ x: 2, y: 2 }, { x: 4, y: 4 }];
      map.star = { x: 4, y: 1 };
    }

    cells.forEach(function (c) {
      c.className = 'cell';
      c.innerHTML = '';
    });
    map.rocks.forEach(function (r) {
      var c = cellAt(r.x, r.y);
      c.classList.add('is-rock');
      c.innerHTML = ROCK_SVG;
    });
    var sc = cellAt(map.star.x, map.star.y);
    sc.classList.add('is-goal');
    sc.innerHTML = STAR_SVG;

    state.script = [];
    state.finished = false;
    robot = { x: map.start.x, y: map.start.y, dir: map.start.dir };
    renderScript();
    placeRobot(false);
    setStatus('把星星收集起来吧！', '');
    runBtn.textContent = '运行';
    levelEl.textContent = '第 ' + level + ' 关';
  }

  function renderScript() {
    scriptEl.innerHTML = '';
    scriptEl.classList.toggle('is-empty', state.script.length === 0);
    state.script.forEach(function (action, idx) {
      var chip = document.createElement('button');
      chip.type = 'button';
      chip.className = 'chip ' + ACTION_CLASS[action];
      chip.setAttribute('data-index', idx);
      chip.setAttribute('aria-label', '移除第 ' + (idx + 1) + ' 块积木：' + ACTION_LABEL[action]);
      chip.innerHTML =
        '<span>' + (idx + 1) + '. ' + ACTION_LABEL[action] + '</span>' +
        '<span class="remove" aria-hidden="true">×</span>';
      chip.addEventListener('click', function () {
        if (state.running) return;
        state.script.splice(idx, 1);
        renderScript();
      });
      scriptEl.appendChild(chip);
    });
  }

  function addBlock(action) {
    if (state.running) return;
    if (state.finished) {
      resetRun();
    }
    if (state.script.length >= MAX_BLOCKS) {
      setStatus('最多 14 块积木，先运行看看效果吧', 'error');
      return;
    }
    state.script.push(action);
    renderScript();
    setStatus('已添加「' + ACTION_LABEL[action] + '」', '');
  }

  function resetRun() {
    state.finished = false;
    robot = { x: map.start.x, y: map.start.y, dir: map.start.dir };
    placeRobot(true);
    Array.prototype.forEach.call(scriptEl.children, function (c) {
      c.classList.remove('is-running');
    });
    setStatus('把星星收集起来吧！', '');
    runBtn.textContent = '运行';
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, prefersReducedMotion ? 60 : ms);
    });
  }

  function runScript() {
    if (state.running) return;
    if (state.finished) {
      level += 1;
      generateLevel();
      return;
    }
    if (state.script.length === 0) {
      setStatus('先点击左侧积木，拼出一段程序', 'error');
      return;
    }

    state.running = true;
    resetRun();
    state.running = true;
    runBtn.disabled = true;
    var optimal = shortestSteps();
    var used = state.script.length;

    var chain = Promise.resolve();
    state.script.forEach(function (action, idx) {
      chain = chain
        .then(function () {
          var chip = scriptEl.children[idx];
          if (chip) chip.classList.add('is-running');
          var np = applyAction(robot, action);
          if (!np) {
            if (action === 'move') setStatus('第 ' + (idx + 1) + ' 步撞墙了，换个方向试试', 'error');
            else setStatus('第 ' + (idx + 1) + ' 步跳不过去，前面被挡住啦', 'error');
            throw new Error('blocked');
          }
          if (action === 'jump') {
            robotEl.classList.add('is-jumping');
            setTimeout(function () { robotEl.classList.remove('is-jumping'); }, 400);
          }
          robot = np;
          placeRobot(true);
          return wait(380);
        })
        .then(function () {
          if (robot.x === map.star.x && robot.y === map.star.y) {
            var msg = '通关！用了 ' + used + ' 步';
            if (optimal) msg += '，最少只需 ' + optimal.length + ' 步';
            setStatus(msg, 'success');
            state.finished = true;
            throw new Error('win');
          }
        });
    });

    chain
      .catch(function () { /* 提前结束 */ })
      .then(function () {
        Array.prototype.forEach.call(scriptEl.children, function (c) {
          c.classList.remove('is-running');
        });
        state.running = false;
        runBtn.disabled = false;
        if (state.finished) {
          runBtn.textContent = '下一关';
        } else if (!statusEl.classList.contains('is-error')) {
          setStatus('程序跑完了，但还没拿到星星，再调整一下', '');
        }
      });
  }

  document.querySelectorAll('.block[data-action]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      addBlock(btn.getAttribute('data-action'));
    });
  });
  if (runBtn) runBtn.addEventListener('click', runScript);
  if (resetBtn) {
    resetBtn.addEventListener('click', function () {
      if (state.running) return;
      state.script = [];
      resetRun();
      renderScript();
    });
  }
  window.addEventListener('resize', function () { placeRobot(false); });

  generateLevel();

  /* ------------------------------------------------------------------
   * 7. 学员作品：在线试玩弹窗
   * ------------------------------------------------------------------ */
  var modal = document.getElementById('workModal');
  var modalTitle = document.getElementById('modalTitle');
  var modalBody = document.getElementById('modalBody');
  var modalFoot = document.getElementById('modalFoot');
  var modalClose = document.getElementById('modalClose');
  var cleanup = null;
  var lastFocus = null;

  function openModal(title, footText) {
    modalTitle.textContent = title;
    modalFoot.textContent = footText || '';
    modal.classList.add('is-open');
    modal.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
    modalClose.focus();
  }

  function closeModal() {
    if (typeof cleanup === 'function') {
      cleanup();
      cleanup = null;
    }
    modal.classList.remove('is-open');
    modal.setAttribute('aria-hidden', 'true');
    modalBody.innerHTML = '';
    document.body.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') lastFocus.focus();
  }

  modalClose.addEventListener('click', closeModal);
  modal.addEventListener('click', function (e) {
    if (e.target === modal) closeModal();
  });
  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && modal.classList.contains('is-open')) closeModal();
  });

  /* ---- 作品 1：接星星 ---- */
  function mountCatch() {
    modalBody.innerHTML =
      '<canvas class="stage-canvas" id="catchCanvas" width="640" height="360"></canvas>' +
      '<div class="game-hud"><span>得分 <strong id="catchScore">0</strong></span>' +
      '<span>时间 <strong id="catchTime">30</strong> 秒</span>' +
      '<span>漏接 <strong id="catchMiss">0</strong></span>' +
      '<span class="hud-spacer"></span>' +
      '<button class="btn btn-primary btn-sm" id="catchStart" type="button">开始游戏</button></div>' +
      '<div class="pad"><button type="button" data-dir="-1" aria-label="向左">◀</button>' +
      '<button type="button" data-dir="1" aria-label="向右">▶</button></div>';

    var canvas = document.getElementById('catchCanvas');
    var ctx = canvas.getContext('2d');
    var scoreEl = document.getElementById('catchScore');
    var timeEl = document.getElementById('catchTime');
    var missEl = document.getElementById('catchMiss');
    var startBtn = document.getElementById('catchStart');

    var W = canvas.width;
    var H = canvas.height;
    var basket = { x: W / 2, w: 86, h: 16 };
    var stars = [];
    var score = 0;
    var miss = 0;
    var timeLeft = 30;
    var playing = false;
    var raf = null;
    var lastTs = 0;
    var spawnTimer = 0;
    var dir = 0;

    function reset() {
      stars = [];
      score = 0;
      miss = 0;
      timeLeft = 30;
      scoreEl.textContent = '0';
      missEl.textContent = '0';
      timeEl.textContent = '30';
    }

    function draw() {
      var grad = ctx.createLinearGradient(0, 0, 0, H);
      grad.addColorStop(0, '#1e1b4b');
      grad.addColorStop(1, '#4338ca');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      // 背景小星点
      ctx.fillStyle = 'rgba(255,255,255,0.5)';
      for (var i = 0; i < 24; i++) {
        ctx.fillRect((i * 97) % W, (i * 53) % (H - 60), 2, 2);
      }

      // 星星
      stars.forEach(function (s) {
        ctx.save();
        ctx.translate(s.x, s.y);
        ctx.fillStyle = s.gold ? '#ffc53d' : '#ffd43b';
        ctx.beginPath();
        for (var p = 0; p < 10; p++) {
          var r = p % 2 === 0 ? s.r : s.r * 0.45;
          var ang = (Math.PI / 5) * p - Math.PI / 2;
          ctx.lineTo(Math.cos(ang) * r, Math.sin(ang) * r);
        }
        ctx.closePath();
        ctx.fill();
        ctx.restore();
      });

      // 篮子
      ctx.fillStyle = '#ff8a3d';
      ctx.beginPath();
      ctx.moveTo(basket.x - basket.w / 2, H - 42);
      ctx.lineTo(basket.x + basket.w / 2, H - 42);
      ctx.lineTo(basket.x + basket.w / 2 - 10, H - 22);
      ctx.lineTo(basket.x - basket.w / 2 + 10, H - 22);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#ffa94d';
      ctx.fillRect(basket.x - basket.w / 2 - 4, H - 48, basket.w + 8, 8);

      if (!playing) {
        ctx.fillStyle = 'rgba(15,23,42,0.55)';
        ctx.fillRect(0, 0, W, H);
        ctx.fillStyle = '#fff';
        ctx.textAlign = 'center';
        ctx.font = 'bold 26px sans-serif';
        ctx.fillText(score === 0 && timeLeft === 30 ? '点击「开始游戏」' : '时间到！得分 ' + score, W / 2, H / 2);
        ctx.font = '15px sans-serif';
        ctx.fillStyle = 'rgba(255,255,255,0.8)';
        ctx.fillText('用方向键 ← → 或鼠标移动篮子', W / 2, H / 2 + 30);
      }
    }

    function step(ts) {
      if (!playing) return;
      if (!lastTs) lastTs = ts;
      var dt = Math.min(48, ts - lastTs);
      lastTs = ts;

      timeLeft -= dt / 1000;
      if (timeLeft <= 0) {
        timeLeft = 0;
        playing = false;
        timeEl.textContent = '0';
        startBtn.textContent = '再玩一次';
        draw();
        return;
      }
      timeEl.textContent = String(Math.ceil(timeLeft));

      basket.x += dir * 0.38 * dt;
      basket.x = Math.max(basket.w / 2 + 8, Math.min(W - basket.w / 2 - 8, basket.x));

      spawnTimer -= dt;
      if (spawnTimer <= 0) {
        spawnTimer = 520 + Math.random() * 380;
        stars.push({
          x: 24 + Math.random() * (W - 48),
          y: -14,
          r: 9 + Math.random() * 5,
          vy: 0.13 + Math.random() * 0.1,
          gold: Math.random() < 0.25
        });
      }

      for (var i = stars.length - 1; i >= 0; i--) {
        var s = stars[i];
        s.y += s.vy * dt;
        var hitY = H - 48;
        if (s.y >= hitY - s.r && s.y <= hitY + 14) {
          if (Math.abs(s.x - basket.x) <= basket.w / 2 + 8) {
            score += s.gold ? 3 : 1;
            scoreEl.textContent = String(score);
            stars.splice(i, 1);
            continue;
          }
        }
        if (s.y > H + 12) {
          miss += 1;
          missEl.textContent = String(miss);
          stars.splice(i, 1);
        }
      }

      draw();
      raf = requestAnimationFrame(step);
    }

    function start() {
      reset();
      playing = true;
      lastTs = 0;
      spawnTimer = 0;
      startBtn.textContent = '游戏中…';
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(step);
    }

    function onKey(e) {
      if (e.key === 'ArrowLeft') { dir = -1; e.preventDefault(); }
      else if (e.key === 'ArrowRight') { dir = 1; e.preventDefault(); }
    }
    function onKeyUp(e) {
      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') dir = 0;
    }
    function onMove(e) {
      var rect = canvas.getBoundingClientRect();
      var clientX = e.touches ? e.touches[0].clientX : e.clientX;
      var ratio = (clientX - rect.left) / rect.width;
      basket.x = Math.max(basket.w / 2 + 8, Math.min(W - basket.w / 2 - 8, ratio * W));
    }

    startBtn.addEventListener('click', start);
    window.addEventListener('keydown', onKey);
    window.addEventListener('keyup', onKeyUp);
    canvas.addEventListener('mousemove', onMove);
    canvas.addEventListener('touchmove', onMove, { passive: true });
    modalBody.querySelectorAll('.pad button').forEach(function (b) {
      var d = Number(b.getAttribute('data-dir'));
      b.addEventListener('pointerdown', function () { dir = d; });
      b.addEventListener('pointerup', function () { dir = 0; });
      b.addEventListener('pointerleave', function () { dir = 0; });
    });

    draw();
    cleanup = function () {
      playing = false;
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('keyup', onKeyUp);
    };
  }

  /* ---- 作品 2：彩虹像素画板 ---- */
  function mountPaint() {
    modalBody.innerHTML =
      '<canvas class="stage-canvas" id="paintCanvas" width="640" height="360" style="background:#fff;cursor:crosshair"></canvas>' +
      '<div class="paint-tools" id="paintTools"></div>';

    var canvas = document.getElementById('paintCanvas');
    var ctx = canvas.getContext('2d');
    var tools = document.getElementById('paintTools');
    var colors = ['#ff6b6b', '#ffa94d', '#ffd43b', '#51cf66', '#4dabf7', '#9775fa', '#f06595', '#0f172a'];
    var current = colors[0];
    var drawing = false;
    var CELL = 20;
    var cols = canvas.width / CELL;
    var rows = canvas.height / CELL;

    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    colors.forEach(function (c) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'swatch';
      b.style.background = c;
      b.setAttribute('aria-label', '颜色 ' + c);
      b.setAttribute('aria-pressed', c === current ? 'true' : 'false');
      b.addEventListener('click', function () {
        current = c;
        tools.querySelectorAll('.swatch').forEach(function (s) {
          s.setAttribute('aria-pressed', s === b ? 'true' : 'false');
        });
      });
      tools.appendChild(b);
    });

    var clearBtn = document.createElement('button');
    clearBtn.type = 'button';
    clearBtn.className = 'btn btn-ghost btn-sm';
    clearBtn.textContent = '清空画布';
    clearBtn.addEventListener('click', function () {
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    });
    tools.appendChild(clearBtn);

    function paint(e) {
      if (!drawing) return;
      var rect = canvas.getBoundingClientRect();
      var cx = e.touches ? e.touches[0].clientX : e.clientX;
      var cy = e.touches ? e.touches[0].clientY : e.clientY;
      var gx = Math.floor(((cx - rect.left) / rect.width) * cols);
      var gy = Math.floor(((cy - rect.top) / rect.height) * rows);
      if (gx < 0 || gy < 0 || gx >= cols || gy >= rows) return;
      ctx.fillStyle = current;
      ctx.fillRect(gx * CELL, gy * CELL, CELL, CELL);
    }

    function startDraw(e) { drawing = true; paint(e); }
    function endDraw() { drawing = false; }

    canvas.addEventListener('mousedown', startDraw);
    canvas.addEventListener('mousemove', paint);
    window.addEventListener('mouseup', endDraw);
    canvas.addEventListener('touchstart', startDraw, { passive: true });
    canvas.addEventListener('touchmove', paint, { passive: true });
    window.addEventListener('touchend', endDraw);

    cleanup = function () {
      window.removeEventListener('mouseup', endDraw);
      window.removeEventListener('touchend', endDraw);
    };
  }

  /* ---- 作品 3：水果钢琴 ---- */
  function mountMusic() {
    var notes = [
      { name: 'Do', freq: 261.63, color: '#ff6b6b' },
      { name: 'Re', freq: 293.66, color: '#ffa94d' },
      { name: 'Mi', freq: 329.63, color: '#f59f00' },
      { name: 'Fa', freq: 349.23, color: '#51cf66' },
      { name: 'Sol', freq: 392.0, color: '#4dabf7' },
      { name: 'La', freq: 440.0, color: '#9775fa' },
      { name: 'Si', freq: 493.88, color: '#f06595' },
      { name: 'Do+', freq: 523.25, color: '#20c997' }
    ];

    modalBody.innerHTML = '<div class="music-grid" id="musicGrid"></div>';
    var grid = document.getElementById('musicGrid');
    var audioCtx = null;
    var keys = [];

    function play(note, btn) {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      if (!audioCtx) audioCtx = new AC();
      if (audioCtx.state === 'suspended') audioCtx.resume();

      var osc = audioCtx.createOscillator();
      var gain = audioCtx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = note.freq;
      var now = audioCtx.currentTime;
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(0.32, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.7);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(now);
      osc.stop(now + 0.75);

      btn.classList.add('is-active');
      setTimeout(function () { btn.classList.remove('is-active'); }, 160);
    }

    notes.forEach(function (n, idx) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'music-key';
      b.style.background = n.color;
      b.textContent = n.name;
      b.setAttribute('aria-label', '琴键 ' + n.name);
      b.addEventListener('click', function () { play(n, b); });
      grid.appendChild(b);
      keys.push(b);
    });

    function onKey(e) {
      var n = Number(e.key);
      if (n >= 1 && n <= 8) play(notes[n - 1], keys[n - 1]);
    }
    window.addEventListener('keydown', onKey);

    cleanup = function () {
      window.removeEventListener('keydown', onKey);
      if (audioCtx) {
        audioCtx.close();
        audioCtx = null;
      }
    };
  }

  var WORKS = {
    catch: {
      title: '接星星大作战',
      foot: '演示用简化版本，学员作品使用 Pygame 实现并打包为可执行文件。',
      mount: mountCatch
    },
    paint: {
      title: '彩虹像素画板',
      foot: '演示用简化版本，学员作品支持保存图片与分享链接。',
      mount: mountPaint
    },
    music: {
      title: '水果钢琴',
      foot: '演示用简化版本，学员作品支持录音与旋律播放。也可按键盘数字键 1–8 演奏。',
      mount: mountMusic
    }
  };

  document.querySelectorAll('[data-play]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var key = btn.getAttribute('data-play');
      var work = WORKS[key];
      if (!work) return;
      lastFocus = btn;
      openModal(work.title, work.foot);
      work.mount();
    });
  });

  /* ------------------------------------------------------------------
   * 8. 试听表单：校验 + 本地暂存
   * ------------------------------------------------------------------ */
  var form = document.getElementById('trialForm');
  var formSuccess = document.getElementById('formSuccess');
  var successText = document.getElementById('successText');
  var formAgain = document.getElementById('formAgain');
  var courseSelect = document.getElementById('courseName');

  // 课程卡片按钮：预选意向课程
  document.querySelectorAll('[data-course]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      var name = btn.getAttribute('data-course');
      if (!courseSelect) return;
      var found = Array.prototype.some.call(courseSelect.options, function (o) {
        return o.value === name;
      });
      if (!found) {
        var opt = document.createElement('option');
        opt.value = name;
        opt.textContent = name;
        courseSelect.appendChild(opt);
      }
      courseSelect.value = name;
    });
  });

  function setError(field, message) {
    var err = form.querySelector('[data-error-for="' + field.name + '"]');
    if (err) err.textContent = message || '';
    field.setAttribute('aria-invalid', message ? 'true' : 'false');
  }

  function validateField(field) {
    var v = (field.value || '').trim();
    if (field.name === 'parentName') {
      if (v.length < 2) return '请填写家长姓名';
    } else if (field.name === 'phone') {
      if (!/^1[3-9]\d{9}$/.test(v)) return '请填写 11 位手机号码';
    } else if (field.name === 'childAge') {
      if (!v) return '请选择孩子年龄';
    }
    return '';
  }

  ['parentName', 'phone', 'childAge'].forEach(function (id) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener('blur', function () {
      setError(el, validateField(el));
    });
    el.addEventListener('input', function () {
      if (el.getAttribute('aria-invalid') === 'true') setError(el, validateField(el));
    });
  });

  if (form) {
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var fields = ['parentName', 'phone', 'childAge'].map(function (id) {
        return document.getElementById(id);
      });
      var firstBad = null;
      fields.forEach(function (f) {
        var msg = validateField(f);
        setError(f, msg);
        if (msg && !firstBad) firstBad = f;
      });
      if (firstBad) {
        firstBad.focus();
        return;
      }

      var record = {
        parentName: document.getElementById('parentName').value.trim(),
        phone: document.getElementById('phone').value.trim(),
        childAge: document.getElementById('childAge').value,
        courseName: courseSelect ? courseSelect.value : '',
        preferredTime: document.getElementById('preferredTime').value.trim(),
        submittedAt: new Date().toISOString()
      };

      try {
        var list = JSON.parse(localStorage.getItem('starcode_trials') || '[]');
        list.push(record);
        localStorage.setItem('starcode_trials', JSON.stringify(list));
      } catch (err) {
        /* 隐私模式下 localStorage 可能不可用，忽略 */
      }

      successText.textContent =
        '已收到 ' + record.parentName + ' 的预约（' + record.courseName + '）。课程顾问将在 1 个工作日内与您联系。';
      form.style.display = 'none';
      formSuccess.classList.add('is-visible');
    });
  }

  if (formAgain) {
    formAgain.addEventListener('click', function () {
      form.reset();
      form.style.display = '';
      formSuccess.classList.remove('is-visible');
      document.getElementById('parentName').focus();
    });
  }
})();
