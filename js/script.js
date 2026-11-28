$(function () {
  const $window = $(window);

  /* =========================================
     1. スムーススクロール（アイテム一覧 & サイドナビ）
  ========================================= */
  $('a[href^="#collection"]').on('click', function (e) {
    e.preventDefault();
    const targetId = $(this).attr('href');
    const $target = $(targetId);
    if ($target.length) {
      const position = $target.offset().top;
      $('html, body').animate({ scrollTop: position }, 700, 'swing');
    }
  });

  /* =========================================
     2. スクロール連動アニメーションまとめ
  ========================================= */
  const $fadeTargets = $('.js-fade-up');
  const $dotsWrap = $('.scroll-dots');
  const $dotsLine = $('.scroll-dots__line');
  const $zoomBanner = $('.js-scroll-zoom');
  const $zoomImg = $zoomBanner.find('img');
  const $collectionsWrapper = $('.collections-wrapper');
  const $sideNav = $('.side-nav');
  const $sideLinks = $('.side-nav__link');
  const $sections = $('.collection');

  function onScroll() {
    const scrollTop = $window.scrollTop();
    const winHeight = $window.height();

    // --- A. 下から上にふわっと表示 ---
    $fadeTargets.each(function () {
      const $el = $(this);
      const elemTop = $el.offset().top;
      if (scrollTop + winHeight * 0.85 > elemTop) {
        $el.addClass('is-shown');
      }
    });

    // --- B. アイテム一覧下のベージュの点線（上から下に表示 → 上から下に非表示） ---
    if ($dotsWrap.length) {
      const dotsTop = $dotsWrap.offset().top;
      const dotsHeight = $dotsWrap.outerHeight();
      // 画面の75%位置に入ったら描画開始、画面の20%位置を過ぎたら上から消え始める
      const enterStart = dotsTop - winHeight * 0.75;
      const enterEnd = dotsTop + dotsHeight - winHeight * 0.55;
      const exitStart = dotsTop - winHeight * 0.25;
      const exitEnd = dotsTop + dotsHeight - winHeight * 0.1;

      if (scrollTop < enterStart) {
        // まだ到達していない（完全に隠す）
        $dotsLine.css('clip-path', 'inset(0 0 100% 0)');
      } else if (scrollTop >= enterStart && scrollTop <= enterEnd) {
        // 上から下に表示（bottomのinsetを100%→0%へ）
        const progress = (scrollTop - enterStart) / (enterEnd - enterStart);
        const bottomInset = Math.max(0, Math.min(100, (1 - progress) * 100));
        $dotsLine.css('clip-path', `inset(0 0 ${bottomInset}% 0)`);
      } else if (scrollTop > enterEnd && scrollTop < exitStart) {
        // 全表示状態
        $dotsLine.css('clip-path', 'inset(0 0 0% 0)');
      } else if (scrollTop >= exitStart && scrollTop <= exitEnd) {
        // 領域外へ抜ける際、上から下に非表示（topのinsetを0%→100%へ）
        const progress = (scrollTop - exitStart) / (exitEnd - exitStart);
        const topInset = Math.max(0, Math.min(100, progress * 100));
        $dotsLine.css('clip-path', `inset(${topInset}% 0 0 0)`);
      } else {
        // 完全に通過後
        $dotsLine.css('clip-path', 'inset(100% 0 0 0)');
      }
    }

    // --- C. Collection 05 上部の横長画像スクロール拡大 ---
    if ($zoomBanner.length) {
      const bannerTop = $zoomBanner.offset().top;
      const bannerHeight = $zoomBanner.outerHeight();
      const start = bannerTop - winHeight;
      const end = bannerTop + bannerHeight;

      if (scrollTop >= start && scrollTop <= end) {
        const progress = (scrollTop - start) / (end - start);
        // 1.0倍 〜 1.5倍の間で滑らかに拡大・縮小
        const scale = 1 + progress * 0.5;
        $zoomImg.css('transform', `scale(${scale.toFixed(4)})`);
      }
    }

    // --- D. PC版 右サイドナビの表示制御 & 現在地ハイライト ---
    if ($collectionsWrapper.length && $sideNav.length) {
      const wrapTop = $collectionsWrapper.offset().top;
      const wrapBottom = wrapTop + $collectionsWrapper.outerHeight();
      const triggerPoint = scrollTop + winHeight * 0.45;

      // Collection 01〜05の領域内にいる間だけ表示
      if (triggerPoint >= wrapTop && triggerPoint <= wrapBottom) {
        $sideNav.addClass('is-visible');
      } else {
        $sideNav.removeClass('is-visible');
      }

      // 現在表示中のセクションを判定して赤字＆アンダーライン付与
      let currentId = '';
      $sections.each(function () {
        const $sec = $(this);
        const secTop = $sec.offset().top - winHeight * 0.4;
        if (scrollTop >= secTop) {
          currentId = $sec.attr('id');
        }
      });

      $sideLinks.removeClass('is-active');
      if (currentId) {
        $sideLinks.filter(`[data-target="${currentId}"]`).addClass('is-active');
      }
    }
  }

  // 初回実行およびスクロール・リサイズ時に実行
  onScroll();
  $window.on('scroll resize', onScroll);
});