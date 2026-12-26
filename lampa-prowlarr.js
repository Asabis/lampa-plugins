(function () {
    'use strict';

    var app = window.Lampa;
    if (!app || !app.Listener || !app.Parser) return;
    var home = 'http://192.168.0.36';
    var homeApp = home + ':8790';
    var service = home + ':8787/lampa-search/';

    var standalone = !!window.asabisHome;
    if (window.lampaHomeProwlarr) return;
    window.lampaHomeProwlarr = true;

    function isSearchEndpoint(url) {
        var path = url.split('?')[0];
        if (!/\/api\/v1\/search$/.test(path)) return false;
        return ['prowlarr_url', 'prowlarr_url_two'].some(function (key) {
            var base = app.Storage.field(key);
            return base && app.Utils.buildUrl(app.Utils.checkEmptyUrl(base), '/api/v1/search', []) === path;
        });
    }

    function homeEndpoint(value, port) {
        var host = String(value || '').trim().toLowerCase().replace(/^https?:\/\//, '').replace(/\/+$/, '');
        return host === '192.168.0.36:' + port || host === 'mediaasabis:' + port || host === 'mediaasabis.local:' + port;
    }

    function atHome() {
        if (app.Storage.field('parser_torrent_type') !== 'prowlarr') return false;
        var use = app.Storage.field('parser_use_link') || 'one';
        var base = app.Storage.field(use === 'two' ? 'prowlarr_url_two' : 'prowlarr_url');
        return use !== 'both' && homeEndpoint(base, 9696);
    }
    function homeButtons() {
        if (standalone) return true;
        return app.Storage.field('parser_use') && (atHome() ||
            (app.Torserver && app.Torserver.url && homeEndpoint(app.Torserver.url(), 8090)));
    }

    // The local page paints before the core loads. An installed plugin can
    // only take over a welcome screen that is still visible when it runs.
    function welcomeScreen() {
        if (typeof document === 'undefined' || !document.querySelector || window.appready || window.show_app) return;
        var welcome = document.querySelector('.welcome');
        if (!welcome) return;
        if (!standalone) {
            if (!homeButtons() || app.Storage.field('asabis_style') === 'stock') return;
            welcome.innerHTML = "<style>\nbody .welcome.as-welcome{position:fixed;left:0;right:0;top:0;bottom:0;z-index:102;background:#070a10;color:#fff;overflow:hidden;text-align:center;font:500 1.4vw/1.35 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif}\n.as-welcome .as-sky{position:absolute;left:0;top:0;width:100%;height:100%}\n.as-welcome .as-wordmark{display:flex;align-items:center;justify-content:center;position:absolute;top:43.5%;left:0;right:0;transform:translateY(-50%);font:800 5.1vw/1 Arial,sans-serif;letter-spacing:.155em;padding-left:.155em;text-shadow:0 .25em .7em #070a1055}\n.as-welcome .as-wordmark svg{width:7.1vw;height:6.14vw;margin-right:1.55vw;display:block}\n.as-welcome .as-boot-info{position:absolute;top:78.5%;left:0;right:0}\n.as-welcome .as-rail{width:17vw;height:.25vw;min-height:2px;border-radius:4px;overflow:hidden;background:rgba(255,255,255,.16);margin:0 auto 1.5vw}\n.as-welcome .as-rail:before{content:\"\";display:block;width:45%;height:100%;border-radius:4px;background:linear-gradient(90deg,#ff5432,#ffba74);animation:as-travel 1.5s ease-in-out infinite alternate}\n@keyframes as-travel{from{transform:translateX(0)}to{transform:translateX(123%)}}\n@media(prefers-reduced-motion:reduce){.as-welcome .as-rail:before{animation:none;width:100%}}\n.as-welcome .as-phase{color:#d8dfeb;letter-spacing:.01em}\n.as-welcome .as-fail,.as-welcome.as-boot-error .as-phase,.as-welcome.as-boot-error .as-rail,.lp-step,.lp-status{display:none}\n.as-welcome.as-boot-error .as-fail{display:block}\n.as-welcome.as-boot-error .as-boot-info{top:72%}\n.as-welcome .as-retry{display:inline-block;background:#ff6538;color:#fff;text-decoration:none;border-radius:3em;font-weight:650;margin-top:1.4vw;padding:.65em 1.7em}\n.as-welcome .as-retry:focus{outline:0;box-shadow:0 0 0 .22vw #070a10,0 0 0 .4vw #fff}\n</style>\n<svg class=\"as-sky\" viewBox=\"0 0 1600 900\" preserveAspectRatio=\"xMidYMid slice\" aria-hidden=\"true\">\n  <defs>\n    <linearGradient id=\"ab-night\" x2=\"0\" y2=\"1\"><stop stop-color=\"#070b15\"/><stop offset=\".44\" stop-color=\"#152339\"/><stop offset=\".67\" stop-color=\"#42506a\"/><stop offset=\"1\" stop-color=\"#080c14\"/></linearGradient>\n    <radialGradient id=\"ab-light\"><stop stop-color=\"#ffd79b\"/><stop offset=\".12\" stop-color=\"#ff945e\"/><stop offset=\".34\" stop-color=\"#df6247\" stop-opacity=\".75\"/><stop offset=\".7\" stop-color=\"#a44d57\" stop-opacity=\".32\"/><stop offset=\"1\" stop-color=\"#833d59\" stop-opacity=\"0\"/></radialGradient>\n    <linearGradient id=\"ab-lake\" x2=\"0\" y2=\"1\"><stop stop-color=\"#182335\"/><stop offset=\".47\" stop-color=\"#0a111c\"/><stop offset=\"1\" stop-color=\"#06090f\"/></linearGradient>\n    <linearGradient id=\"ab-ember\"><stop stop-color=\"#fc885d\" stop-opacity=\"0\"/><stop offset=\".5\" stop-color=\"#ffba78\"/><stop offset=\"1\" stop-color=\"#ff7449\" stop-opacity=\"0\"/></linearGradient>\n  </defs>\n  <path fill=\"url(#ab-night)\" d=\"M0 0h1600v900H0z\"/>\n  <ellipse cx=\"800\" cy=\"610\" rx=\"830\" ry=\"332\" fill=\"url(#ab-light)\"/>\n  <g fill=\"#e1edff\" opacity=\".55\">\n    <circle cx=\"390\" cy=\"192\" r=\"1.3\"/><circle cx=\"281\" cy=\"346\" r=\".9\"/><circle cx=\"577\" cy=\"98\" r=\"1\"/>\n    <circle cx=\"993\" cy=\"216\" r=\".9\"/><circle cx=\"1290\" cy=\"182\" r=\"1.4\"/><circle cx=\"1134\" cy=\"289\" r=\"1\"/>\n    <circle cx=\"725\" cy=\"267\" r=\"1.1\"/><circle cx=\"1478\" cy=\"320\" r=\".9\"/><circle cx=\"1077\" cy=\"86\" r=\".9\"/>\n    <circle cx=\"188\" cy=\"197\" r=\"1\"/><circle cx=\"525\" cy=\"282\" r=\".8\"/><circle cx=\"799\" cy=\"152\" r=\".9\"/>\n  </g>\n  <path fill=\"#40394d\" opacity=\".58\" d=\"M0 477 238 488 328 523 380 520 509 558 570 551 680 584 713 582 780 609 888 586 913 588 1010 559 1060 562 1164 533 1206 538 1360 480 1600 439V627H0Z\"/>\n  <path fill=\"#252839\" d=\"M0 410 114 429 212 472 262 469 376 524 451 540 497 565 557 572 662 602 760 612 847 611 965 591 1071 582 1193 539 1278 529 1389 473 1488 460 1600 408V626H0Z\"/>\n  <path fill=\"url(#ab-lake)\" d=\"M0 612h1600v288H0z\"/>\n  <path fill=\"url(#ab-ember)\" d=\"M523 611h554v3H523zM663 619h240v1H663zM727 625h197v1H727zM704 637h129v1H704z\" opacity=\".6\"/>\n  <path fill=\"#0b121e\" d=\"M0 445 88 481 194 497 311 557 387 569 448 590 540 604 637 622 251 639 0 644ZM1600 453 1507 463 1388 514 1318 521 1198 580 1132 590 1014 616 961 620 1119 627 1600 652Z\"/>\n  <path fill=\"#070c14\" d=\"M0 537 113 558 194 592 315 617 411 644 476 651 0 685ZM1600 526 1458 588 1392 590 1289 622 1220 633 1100 650 1600 694Z\"/>\n</svg>\n<div class=\"as-wordmark\">\n  <svg viewBox=\"0 0 40 34\" aria-hidden=\"true\">\n    <defs><linearGradient id=\"ab-flame\" x2=\"0.4\" y2=\"1\"><stop stop-color=\"#ffb05f\"/><stop offset=\".65\" stop-color=\"#ff7040\"/><stop offset=\"1\" stop-color=\"#ff4f2e\"/></linearGradient></defs>\n    <path fill=\"url(#ab-flame)\" d=\"M1 32 17.4 3q2.6-4.6 5.2 0L39 32h-9.6L20 14.8 10.6 32Z\"/>\n    <path fill=\"#ff6538\" d=\"M15.2 32H24.8L20 23Z\"/>\n  </svg>ASABIS\n</div>\n<div class=\"as-boot-info\" role=\"status\">\n  <div class=\"as-rail\"></div>\n  <div class=\"as-phase\">Открываем кинотеатр…</div>\n  <div class=\"as-fail\">Не удалось запустить Asabis. Проверьте подключение к серверу.<br><a class=\"as-retry\" href=\"\">Повторить</a></div>\n</div>";
            welcome.classList.add('as-welcome');
        }
        var label = welcome.querySelector('.as-phase');
        if (!label) return;
        var status = document.querySelector('.lp-status'), observer;
        var phases = {
            'Loading language': 'Загружаем язык…',
            'Open cache database': 'Открываем медиатеку…',
            'Storage load reserve': 'Читаем настройки…',
            'Mirrors initialization': 'Подключаемся к каталогу…',
            'Proxy initialization': 'Настраиваем подключение…',
            'Account initialization': 'Загружаем профиль…',
            'Loading plugins': 'Открываем кинотеатр…'
        };
        function update() {
            var title = phases[status.textContent];
            if (title) label.textContent = title;
        }
        if (status && window.MutationObserver) {
            observer = new window.MutationObserver(update);
            observer.observe(status, {childList:true});
            update();
        }
        var slow = window.setTimeout(function () {
            label.textContent = 'Запуск занимает больше времени. Ждём ответа…';
        }, 8000);
        app.Listener.follow('app', function (e) {
            if (e.type !== 'ready') return;
            if (observer) observer.disconnect();
            window.clearTimeout(slow);
            label.textContent = 'Открываем кинотеатр…';
        });
    }
    welcomeScreen();

    function setting(name, title, values, description) {
        if (!app.SettingsApi || !app.SettingsApi.addParam) return;
        app.SettingsApi.addParam({
            component: 'parser', param: { name: name, type: 'select', default: 'auto', values: values },
            field: { name: title, description: description }
        });
    }
    setting('home_prowlarr_screen', 'Качество для просмотра', {
        auto: 'Full HD и 2K', hd: 'Только Full HD'
    }, 'Выбор для кнопки «Смотреть». Другие разрешения доступны вручную.');
    setting('home_prowlarr_sound', 'Аудиосистема', {
        auto: 'Телевизор', receiver: 'Ресивер с DTS и TrueHD'
    }, 'Без ресивера предпочтение отдаётся обычным звуковым дорожкам.');

    function capabilities() {
        var api = window.webapis || {};
        var caps = { hdr: false, hevc: false, av1: false, uhd: false };
        try { caps.uhd = !!api.productinfo.isUdPanelSupported(); } catch (ignore) {}
        try { caps.hdr = !!api.avinfo.isHdrTvSupport(); } catch (ignore) {}
        try {
            var video = window.document.createElement('video');
            caps.hevc = !!video.canPlayType('video/mp4; codecs="hvc1.1.6.L120.B0"');
            caps.av1 = !!video.canPlayType('video/mp4; codecs="av01.0.08M.08"');
        } catch (ignore) {}
        return caps;
    }
    var device = capabilities();
    var studios = [
        ['Time Media Group', /\btime[ ._-]+media[ ._-]+group\b/i],
        ['LostFilm', /lost[ ._-]?film/i], ['HDRezka', /hdrezka/i], ['Кубик в Кубе', /кубик в кубе|\bkubik\b/i],
        ['NewStudio', /newstudio/i], ['AlexFilm', /alexfilm/i], ['BaibaKo', /baibako/i],
        ['AniLibria', /anilibria/i], ['AniDub', /anidub/i], ['Green Tea', /green[ ._-]?tea/i],
        ['Невафильм', /невафильм/i], ['Red Head Sound', /red head sound/i], ['LE-Production', /le-production/i],
        ['Jaskier', /\bjaskier\b/i], ['Кравец', /кравец|kravets|kravec/i], ['Амедиа', /amedia|амедиа/i], ['TVShows', /\btvshows\b/i],
        ['Дубляж', /\bdub(?:bed)?\b|дубляж|дублирован|\|\s*[dд](?=$|[ ,+|/-])/i]
    ];
    function voices(title) {
        return studios.filter(function (pair) { return pair[1].test(title); }).map(function (pair) { return pair[0]; });
    }

    function resolution(title) {
        title = title.replace(/_/g, ' ');
        if (/\b(?:2160[pi]?\d*|4[kк]|uhd|8[kк]|4320p|3840[xх×]\d+)(?![a-zа-я0-9])/i.test(title)) return 2160;
        if (/\b(?:1440[pi]?|2[kк]|qhd|2560[xх×]1440)(?![a-zа-я0-9])/i.test(title)) return 1440;
        if (/\b(?:1080[pi]?|fhd|(?:1920|2048)x1080)\b/i.test(title)) return 1080;
        if (/\b(?:720[pi]?|1280x720)\b/i.test(title)) return 720;
        return 0;
    }
    function limits(title, pixels, screen, receiver) {
        var risk = [];
        if (/\b(?:camrip|hdcam|telesync|tsrip|sample|trailer)\b|трейлер|анонс/i.test(title)) risk.push('проверить видео');
        if (pixels > 1440 || (pixels === 1440 && screen === 'hd')) risk.push('выше лимита');
        if (/\b(?:dolby[ .-]?vision|dovi|dv)\b/i.test(title) && !/\bhdr/i.test(title)) risk.push('Dolby Vision');
        if (!device.hdr && /\bhdr/i.test(title)) risk.push('HDR');
        if (!device.av1 && /\bav1\b/i.test(title)) risk.push('AV1');
        if (!device.hevc && /\b(?:hevc|[xh].?265)\b/i.test(title)) risk.push('HEVC');
        if (!receiver &&
            /\b(?:dts|true[ .-]?hd)\b/i.test(title) && !/\b(?:e?ac-?3|aac|ddp?)\b/i.test(title)) risk.push('звук');
        return risk;
    }

    function profileKey() {
        var account = app.Account && app.Account.Permit && app.Account.Permit.account;
        if (!account && app.Storage.get) account = app.Storage.get('account_user', '{}');
        return String(account && account.profile && account.profile.id || 'local');
    }
    function historyFor(params) {
        var movie = params.movie || {};
        var profile = profileKey();
        var key = 'home_watch_v1_' + profile;
        var saved = app.Storage.get ? app.Storage.get(key, '{}') : {};
        var series = movie.original_name && movie.id ? 'tv_' + movie.id : '';
        var history = { key: key, profile: profile, series: series, saved: saved || {} };
        history.favorite = series && history.saved[series] || '';
        return history;
    }
    function remember(history, key, value) {
        if (!key || !app.Storage.set || history.profile !== profileKey()) return;
        var saved = app.Storage.get(history.key, '{}') || {};
        delete saved[key];
        if (value) saved[key] = value;
        var keys = Object.keys(saved);
        while (keys.length > 180) delete saved[keys.shift()];
        app.Storage.set(history.key, saved, true);
        history.saved = saved;
        if (key === history.series) history.favorite = value;
    }
    function releaseKey(item) {
        return 'r_' + app.Utils.hash([item.Tracker, item.Title, item.Size].join('|'));
    }
    function searchTitle(title) {
        // Russian catalogues append a grammatical ending to years. Trackers often omit it.
        return String(title || '').replace(/\b((?:19|20)\d{2})[-‑–]й(?=$|[\s.,:/)])/gi, '$1');
    }
    function matchesCard(item, movie) {
        if (/\b(?:trailer|sample|behind the scenes|soundtrack|bonus)\b|трейлер|саундтрек|дополнительные материалы/i.test(item.Title)) return false;
        function clean(t) { return searchTitle(t).toLowerCase().replace(/ё/g, 'е').replace(/[^a-zа-я0-9\u3040-\u30ff\u3400-\u9fff\uac00-\ud7af]+/g,' ').trim(); }
        var title = ' ' + clean(item.Title) + ' ';
        return [movie.title, movie.name, movie.original_title, movie.original_name].some(function (name) {
            var part = name && clean(name);
            if (!part) return false;
            var pos = title.indexOf(' ' + part + ' ');
            if (pos < 0) return false;
            var rest = title.slice(pos + part.length + 2);
            return !/^([2-9]|ii|iii|iv|v|vi|vii|viii|ix|x) (?!сезон|season)/.test(rest);
        });
    }
    function rankResults(data, params, hasAudio) {
        var history = historyFor(params);
        var movie = params.movie || {};
        var series = !!movie.original_name;
        var screen = app.Storage.field('home_prowlarr_screen');
        var receiver = app.Storage.field('home_prowlarr_sound') === 'receiver';
        data.Results.forEach(function (item) {
            var title = item.Title || '';
            var pixels = resolution(title);
            var risk = limits(title, pixels, screen, receiver);
            var studio = voices(title);
            var preferred = !!history.favorite && studio.indexOf(history.favorite) >= 0;
            var partial = series && partialEpisodes(title);
            var soundKnown = hasAudio && (!params.homeUnfiltered || audioRank(item, movie) === 2);
            var previous = history.saved[releaseKey(item)];
            var failed = previous && previous.failed && Date.now() - previous.failed < 1800000;
            var recorded = previous && previous.ms && Date.now() - previous.at < 604800000;
            var speed = Math.min(25, Math.round(Math.log(1 + Number(item.Seeders || 0)) * 5));
            if (recorded) speed = Math.min(25, Math.max(0, speed + (previous.ms < 10000 ? 5 : -4) +
                (previous.bps > 3000000 ? 3 : previous.bps && previous.bps < 500000 ? -4 : 0)));
            var sound = !soundKnown ? 0 : preferred || movie.original_language === 'ru' ? 35 :
                history.favorite ? 18 : studio.length ? 34 : 28;
            var quality = pixels === 1080 ? 15 : pixels === 1440 ? (device.uhd ? 15 : 14) : pixels === 720 ? 7 : 3;
            var pack = !series || !partial ? 10 : 0;
            var compatible = risk.length ? 0 : 15;
            var safe = soundKnown && item.Seeders > 0 && !risk.length && !failed && !partial && (pixels === 1080 || pixels === 1440);
            var labels = studio.slice();
            audioLabel(title).split(' · ').forEach(function (name) {
                if (name && labels.indexOf(name) < 0) labels.push(name);
            });
            item.homeAudio = soundKnown ? labels.join(' · ') || 'Русский' : 'Язык не подтверждён';
            item.homePartial = partial || '';
            item.homePick = {
                score: sound + speed + quality + compatible + pack, speed: speed, quality: quality, pixels: pixels,
                risk: risk, voices: studio, preferred: preferred, failed: !!failed, safe: !!safe,
                auto: !!safe && !params.homeUnfiltered && (!series || !!params.homeSeason || movie.number_of_seasons === 1) &&
                    matchesCard(item, movie) && (!history.favorite || preferred)
            };
        });
        data.Results.sort(byRating);
        return history;
    }
    function byRating(a, b) {
        var x = a.homePick, y = b.homePick;
        return Number(x.failed) - Number(y.failed) || Number(!!a.homePartial) - Number(!!b.homePartial) ||
            Number(y.safe) - Number(x.safe) || Number(y.preferred) - Number(x.preferred) ||
            y.score - x.score || bySeeds(a,b);
    }
    function canOffer(item) {
        return !item.homePick.failed && !item.homePartial && item.homePick.pixels <= 1440;
    }
    function bestFive(items) {
        var picks = [];
        function take(label, candidates) {
            var pick = candidates.filter(function (item) { return picks.indexOf(item) < 0; })[0];
            if (pick && picks.length < 5) {
                pick.homePick.label = label;
                picks.push(pick);
            }
        }
        var pool = items.filter(function (item) { return item.homePick.safe; });
        if (!pool.length) pool = items.filter(canOffer);
        take('Рекомендуем', pool.filter(function (item) { return item.homePick.auto; }));
        take('Качество', pool.slice().sort(function (a,b) { return b.homePick.quality - a.homePick.quality || byRating(a,b); }));
        take('Быстрый старт', pool.slice().sort(function (a,b) { return b.homePick.speed - a.homePick.speed || bySeeds(a,b); }));
        take('Другой перевод', pool.filter(function (item) {
            return item.homePick.voices.some(function (voice) {
                return !picks.some(function (p) { return p.homePick.voices.indexOf(voice) >= 0; });
            });
        }));
        take('Другой трекер', pool.filter(function (item) {
            return !picks.some(function (p) { return p.Tracker === item.Tracker; });
        }));
        pool.forEach(function (item) { if (picks.length < 5) take('Ещё вариант', [item]); });
        return picks;
    }

    // Lampa emits this event before mapping the JSON to its torrent cards.
    app.Listener.follow('request_secuses', function (event) {
        progress(event);
        if (!event.params || typeof event.params.url !== 'string') return;
        // A small video can be completely buffered below TorrServer's fixed target.
        var stats = event.data;
        if (stats && stats.torrent_size > 0 && stats.preload_size > stats.torrent_size &&
            stats.preloaded_bytes >= stats.torrent_size && app.Torserver && atHome() &&
            event.params.url.indexOf(app.Torserver.url() + '/stream/') === 0 &&
            /&stat(?:&|$)/.test(event.params.url)) stats.preload_size = stats.torrent_size;
        if (!Array.isArray(event.data)) return;
        if (!isSearchEndpoint(event.params.url) || app.Storage.field('parser_torrent_type') !== 'prowlarr') return;
        var base = event.params.url.split('?')[0].replace(/\/api\/v1\/search$/, '');
        event.data.forEach(function (row) {
            if (!row || row.protocol !== 'torrent' || row.downloadUrl || typeof row.magnetUrl !== 'string') return;
            var link = row.magnetUrl;
            var magnet = /^magnet:\?([^#]*&)?xt=urn:(?:btih:(?:[a-f0-9]{40}|[a-z2-7]{32})|btmh:1220[a-f0-9]{64})(?:&|$)/i.test(link);
            var ownDownload = /^\d+$/.test(row.indexerId) &&
                link.split('?')[0] === base + '/' + row.indexerId + '/download';
            if (magnet || ownDownload) row.downloadUrl = link;
        });
    });

    var audioSetting = 'home_prowlarr_audio';
    if (app.SettingsApi && app.SettingsApi.addParam) app.SettingsApi.addParam({
        component: 'parser',
        param: {
            name: audioSetting, type: 'select', default: 'prefer',
            values: { prefer: 'Предпочитать русский звук', all: 'Все раздачи' }
        },
        field: {
            name: 'Озвучка в Prowlarr',
            description: 'Раздачи с сидами и признаками русского звука. Если таких нет, покажем до 12 вариантов с неподтверждённым языком. «Все раздачи» снимает ограничения.'
        }
    });

    // 2 = audio marker, 1 = local release with unknown sound, 0 = no evidence.
    function audioRank(item, movie) {
        var text = (item.Title || '').toLowerCase();
        var local = item.local || /^(?:bigfangroup|bitru|catorrent|kinozal|megapeer|noname club[l]?|opensharing|rintor\.net|rutor|rutracker(?:\.org)?|torrent-pirat|uztracker)$/i.test(item.Tracker);
        var cyrillic = /[а-яё]{2}/.test(text);
        if (/(?:без|нет)\s+(?:русск[а-яё]*\s+)?(?:звук|озвуч|перевод|дубляж|дорож)|\bno rus(?:sian)? (?:dub|audio)\b|только (?:русские )?субтитры/.test(text)) return 0;

        if (/(?:русск[а-яё]* (?:дубляж|озвуч|звук|дорожк|перевод)|(?:озвучка|перевод|аудио|звук)\s*[:=]\s*русск|\b(?:rus(?:sian)?|ru)[ ._-]+(?:audio|dub(?:bed)?|voiceover)\b|\b(?:dub(?:bed)?|audio)[ ._:=\-]+(?:rus(?:sian)?|ru)\b)/.test(text)) return 2;
        if (/(?:\baudio(?: tracks?)?|аудио(?:дорожки)?|звуковые дорожки)\s*[:=]\s*(?:[a-z]{2,3}\s*[,/+&]\s*)*(?:rus(?:sian)?\b|ru\b|русск)/.test(text)) return 2;
        var subs = /\b(?:rus(?:sian)?|ru)[ ._-]*sub|(?:\bsub\w*|субтитры)\s*[:= ._-]*[[(]?(?:[a-z]{2,3}\s*[,/+&]\s*)*(?:rus|ru\b|рус)|русск[а-яё]* суб/;
        var foreign = /(?:eng(?:lish)?|ukr|jpn)[ ._-]+(?:audio|dub)|(?:audio|звук|аудио)\s*[:=]\s*(?:eng|англ|ukr|jpn)|\b(?:dub|mvo|dvo)\s*[(]?(?:ukr|eng)\b| - (?:ukrainian|english)$/;
        if (foreign.test(text) || /\b(?:eng(?:lish)?|ukr|jpn)[ ._-]+only\b/.test(text) || /(?:украинск|английск)[а-яё]* (?:дубляж|озвуч|звук)|(?:дубляж|озвучка)\s*[:=(]\s*(?:укр|англ)/.test(text)) return 0;
        if (/\b(?:lost[ ._-]?film|hdrezka(?: studio)?|newstudio|alexfilm|baibako|anilibria|anidub|jaskier|amedia|tvshows|kravec|le-production|red head sound)\b|кубик в кубе|амедиа|кравец|невафильм|студия банда|дублированн|многоголос(?:ый|ая)|двухголос(?:ый|ая)/.test(text)) return 2;
        // RuTracker lists both audio and subs. A subtitle language alone says
        // nothing about the sound, but must not hide a separate voice credit.
        if (subs.test(text)) {
            if (!local) return 0;
            var audio = text.split(/\bsub\w*|субтитры|русск[а-яё]* суб/)[0];
            if (/\b(?:dub|[mda]vo)\s*\(\s*rus(?:sian)?\b/.test(audio) ||
                /\b(?:dub|[mda]vo)\s*\+\s*(?:\d+x\s*)?[mda]vo\b/.test(audio) ||
                /\b[mda]vo\s*\(\s*(?:time media group\b|green tea\b|омикрон|сербин|живов|мобильное телевидение)/.test(audio)) return 2;
            return 0;
        }
        if (/\b(?:rus(?:sian)?\s*[+/,]\s*(?:eng|ukr|jpn)|(?:eng|ukr|jpn)\s*[+/,]\s*rus(?:sian)?)\b|\[\s*rus\s+eng\s*\]/.test(text)) return 2;
        // Russian trackers often abbreviate дублированный / многоголосый / двухголосый.
        if (local && (audioLabel(text) || /\bpvo\b|\|\s*(?:\d+x)?[пpаa](?=$|[ ,+|/-])/.test(text))) return 2;
        if (movie && movie.original_language === 'ru' && cyrillic) return 2;
        return cyrillic || local ? 1 : 0;
    }

    function linkKey(item) {
        var link = item.MagnetUri;
        var hash = /^magnet:\?/i.test(link) && link.match(/[?&]xt=(urn:bt(?:ih|mh):[a-z0-9]+)(?:&|$)/i);
        if (hash) return hash[1].toLowerCase();
        // Prowlarr may issue different proxy URLs for the same release in two searches.
        if (item.Tracker && item.Title && item.Size) return JSON.stringify([item.Tracker.replace(/^NoNaMe ClubL$/i, 'NoNaMe Club'), item.Title, item.Size]);
        return link;
    }

    function seasonRange(title) {
        var match = /\bS(\d{1,2})(?:\s*[-–—]\s*S?(\d{1,2}))?(?=E\d|\b)/i.exec(title) ||
            /(?:сезоны?|seasons?)\s*[:#]?\s*(\d{1,2})(?:\s*[-–—]\s*(\d{1,2}))?\b/i.exec(title) ||
            /\b(\d{1,2})(?:\s*[-–—]\s*(\d{1,2}))?\s*(?:сезон|season)/i.exec(title) ||
            /\b(\d{1,2})x\d{2}\b/i.exec(title);
        if (match && (!match[2] || Number(match[1]) <= Number(match[2])))
            return [Number(match[1]), Number(match[2] || match[1])];
    }

    function bySeeds(a, b) {
        return (b.Seeders || 0) - (a.Seeders || 0);
    }

    function audioLabel(title) {
        var labels = [];
        if (/\b(?:\d+x)?dub(?:bed)?\b|дубляж|дублирован|\|\s*(?:\d+x)?[dд](?=$|[ ,+|/-])/i.test(title)) labels.push('Дубляж');
        if (/\b(?:\d+x)?mvo\b|многоголос|[ |,](?:пм|лм)(?=$|[ ,+|/])/i.test(title)) labels.push('Многоголосый');
        if (/\b(?:\d+x)?dvo\b|двух?голос|[ |,](?:пд|лд)(?=$|[ ,+|/])/i.test(title)) labels.push('Двухголосый');
        if (/\b(?:\d+x)?avo\b/i.test(title)) labels.push('Авторский');
        return labels.join(' · ');
    }

    function partialEpisodes(title) {
        var match = /(?:E|[[(]|сери[ия][:\s]+)(\d{1,3})(?:[-–]E?(\d{1,3}))?(?:\s+(?:из|of)\s+|\/)(\d{1,3})\b/i.exec(title);
        if (!match) {
            var single = /\b(?:S\d{1,2}E|\d{1,2}x)(\d{1,3})(?!\d|[-–]E?\d)/i.exec(title);
            return single ? 'Серия ' + Number(single[1]) : '';
        }
        var start = Number(match[1]), end = Number(match[2] || match[1]), total = Number(match[3]);
        if (end > total || (start === 1 && end === total)) return '';
        // "[22 из 22]" describes the pack, while "E22 of 22" is a single episode.
        if (!match[2] && end === total && !/^E/i.test(match[0])) return '';
        return (start === end ? start : start + '–' + end) + ' из ' + total;
    }

    // Lampa parses titles and then sorts the list again. Adapt only this home
    // activity, keeping explicit sorts and the user's watched items intact.
    function prepareList(params, data) {
        var component = params.activity && params.activity.component;
        if (!component || typeof component.sortResults !== 'function') return;
        var series = params.movie && params.movie.original_name;
        var nativeSort = component.sortResults;
        var prepared;
        component.sortResults = function (mode) {
            if (prepared !== data.Results) {
                prepared = data.Results;
                data.Results.forEach(function (item) {
                    if (!series) return;
                    var span = seasonRange(item.Title);
                    if (span && item.general) {
                        item.general.season = span[0] === span[1] ? span[0] : span.join('-');
                        item.general.seasons = [];
                        for (var i = span[0]; i <= span[1]; i++) item.general.seasons.push(i);
                    }
                });
            }
            if (mode !== 'popular' || !this.sortWithViewed) return nativeSort.call(this, mode);
            data.Results.sort(byRating);
            this.sortWithViewed();
        };
    }

    app.Listener.follow('torrent', function (event) {
        if (event.type !== 'render' || !event.element || !event.item) return;
        if (event.item[0] && event.element.homePick) event.item[0].homeRelease = releaseKey(event.element);
        var pick = event.element.homePick;
        var audio = event.element.homeAudio;
        var partial = event.element.homePartial;
        if (!audio && !partial) return;
        var tags = event.item.find('.torrent-item__ffprobe').removeClass('hide');
        // Only fixed labels and episode numbers, never raw title text.
        if (audio) tags.prepend('<div class="m-audio">' + audio + '</div>');
        if (pick && pick.preferred) tags.prepend('<div class="m-audio">Моя озвучка</div>');
        if (pick && pick.failed) tags.prepend('<div class="m-general">Ошибка запуска</div>');
        if (partial) tags.prepend('<div class="m-general"><div>' + partial + '</div></div>');
    });

    function chooseResults(rows, params, all, season) {
        var movie = params.movie;
        var series = movie && movie.original_name;
        var year = movie && parseInt(series ? movie.first_air_date : movie.release_date, 10);
        var numbered = !all && !params.global && !params.from_search && !params.clarification &&
            movie && searchTitle(movie.title || movie.name) !== (movie.title || movie.name || '');
        var byLink = Object.create(null);
        var ranked = [[], [], []];
        rows.forEach(function (item) {
            if (!item || !item.MagnetUri || (!all && !(item.Seeders > 0))) return;
            if (numbered && !matchesCard(item, movie)) return;
            if (season) {
                var range = seasonRange(item.Title);
                if (range ? season < range[0] || season > range[1] :
                    !(season === 1 && movie.number_of_seasons === 1)) return;
            }
            if (!all && year && !params.clarification && !params.global && !params.from_search) {
                // A season may be much newer than the premiere, but cannot predate it.
                var date = /\b((?:19|20)\d{2})(?=[),\]]|\s+(?:DVO|MVO|DUB|BDRip|WEB-?DL)\b)/i.exec(item.Title);
                if (date && (Number(date[1]) < year - 1 || (!series && Number(date[1]) > year + 1))) return;
            }
            var rank = all ? 2 : audioRank(item, movie);
            if (!rank) return;
            var key = linkKey(item);
            var prev = byLink[key];
            if (!prev || rank > prev.rank || (rank === prev.rank && (item.Seeders || 0) > (prev.item.Seeders || 0))) {
                byLink[key] = { item: item, rank: rank };
            }
        });
        Object.keys(byLink).forEach(function (key) {
            var entry = byLink[key];
            ranked[entry.rank].push(entry.item);
        });
        var selected = ranked[2].length ? ranked[2] : ranked[1];
        selected.sort(bySeeds);
        return { audio: ranked[2].length, results: ranked[2].length ? selected : selected.slice(0, 12) };
    }

    function withTitle(params, title) {
        var next = {};
        Object.keys(params).forEach(function (key) { next[key] = params[key]; });
        next.search = title;
        return next;
    }

    function queries(params) {
        var list = [params];
        if (!params.movie || params.from_search || params.clarification || params.global) return list;
        function season(title) {
            return (title.match(/\sS\d+(?:E\d+)?$/i) || [''])[0].toLowerCase();
        }
        var primary = params.search || '';
        var alternate = primary === params.search_one ? params.search_two :
            (primary === params.search_two ? params.search_one : '');
        if (alternate && primary.trim() && alternate.trim().toLowerCase() !== primary.trim().toLowerCase() &&
            season(alternate) === season(primary)) {
            list.push(withTitle(params, alternate));
        }
        if (list.length === 2 && !/[а-яё]/i.test(primary) && /[а-яё]/i.test(alternate)) list.reverse();
        if (list.length === 2 && /[а-яё]/i.test(list[0].search) &&
            !/[a-zа-яё]/i.test(list[1].search.replace(/\sS\d+(?:E\d+)?$/i, '')) &&
            /\b(?:19|20)\d{2}\b/.test(list[1].search)) list.pop();
        if (primary === params.search_one || primary === params.search_two)
            list = list.map(function (p) { return withTitle(p, searchTitle(p.search)); });
        return list;
    }

    var originalGet = app.Parser.get;
    var originalClear = app.Parser.clear;
    var active = [];
    var unavailableUntil = 0;
    var contexts = typeof WeakMap === 'function' ? new WeakMap() : null;

    function stopSearch(job) {
        var index = active.indexOf(job);
        if (index < 0) return;
        active.splice(index, 1);
        job.stopped = true;
        if (job.timer) window.clearTimeout(job.timer);
        if (job.xhr) job.xhr.abort();
        if (job.loading) app.Loading.stop();
    }
    app.Parser.clear = function () {
        active.slice().forEach(stopSearch);
        if (originalClear) return originalClear.apply(this, arguments);
    };

    function unpack(items) {
        var viewed = Object.create(null);
        app.Storage.cache('torrents_view', 5000, []).forEach(function (hash) { viewed[hash] = true; });
        var now = Date.now();
        return items.filter(function (item) {
            if (!item || typeof item.Title !== 'string') return false;
            if (/^[\w-]{24}$/.test(item.ticket || '')) item.MagnetUri = service + 'file/' + item.ticket;
            else if (/^(?:[0-9a-f]{40}|[a-z2-7]{32})$/i.test(item.btih || '')) item.MagnetUri = 'magnet:?xt=urn:btih:' + item.btih;
            else return false;
            item.hash = app.Utils.hash(item.Title);
            item.viewed = !!viewed[item.hash];
            item.PublisTime = item.PublishDate = app.Utils.strToTime(item.PublishDate);
            item.checked_at = now;
            item.source_rank = 0;
            return true;
        });
    }
    function notify(text) { if (app.Noty) app.Noty.show(text); }

    // The public HTTP site may have no browser permission to access LAN
    // resources. Transfer only a card ID and a season, never account state.
    var location = window.location || {};
    var resume = location.host === '192.168.0.36:8790' &&
        /[?&]home_list=(\d{1,2})(?:&|$)/.exec(location.search || '');
    var resumeId = resume && /[?&]card=(\d+)(?:&|$)/.exec(location.search);
    function homeCard(params, season) {
        var movie = params.movie;
        if (!movie || !/^\d+$/.test(movie.id) || !app.Select || !app.Controller ||
            !/^(?:www\.)?lampa\.(?:mx|ms|cc|su|tv)$/i.test(location.hostname || '') ||
            params.from_search || params.global || params.clarification) return '';
        var source = movie.source || (params.card && params.card.source) || 'tmdb';
        if (!/^(?:tmdb|cub|kp)$/.test(source)) return '';
        return homeApp + '/?card=' + movie.id + '&media=' + (movie.original_name ? 'tv' : 'movie') +
            '&source=' + source + '&home_list=' + season + (params.homeEpisode ? '&episode=' + params.homeEpisode : '');
    }
    function offerHome(url) {
        app.Select.show({
            title: 'Сайт не подключился к домашнему поиску',
            items: [
                { title: 'Открыть в домашней Lampa', subtitle: 'Та же карточка и выбор раздачи в домашней сети', open: true },
                { title: 'Остаться здесь' }
            ],
            onBack: back,
            onSelect: function (choice) {
                if (choice.open) window.location.assign(url);
                else back();
            }
        });
    }

    function search(params, complete, error, auto) {
        var job = {};
        active.push(job);
        var all = !!params.homeAll || (!params.homeQuick && !params.homeRussian && app.Storage.field(audioSetting) === 'all');
        params.homeUnfiltered = all;
        var titles = queries(params);
        var season = 0;
        if (params.movie && (params.homeEpisode || (params.movie.original_name && params.movie.number_of_seasons)) &&
            !params.from_search && !params.clarification && !params.global &&
            (params.search === params.search_one || params.search === params.search_two)) {
            var suffix = /\sS(\d{1,2})$/i.exec(params.search);
            if (suffix) season = Number(suffix[1]);
        }
        if (season) titles = titles.map(function (q) {
            return withTitle(q, q.search.replace(/\sS\d+$/i, ''));
        });
        params.homeSeason = season;
        var batches = [], waiting = [];
        var term = 0;
        var started = Date.now();
        var firstError;
        var succeeded = false;
        var page = params.activity && params.activity.component;
        var liveMenu = params.homeQuick && !auto && app.Select && app.Select.hide && app.Select.opened;
        var liveList = !params.homeQuick && page && page.reset && page.render && page.sortResults;
        var view = {}, shown;

        function present(response, history, audio, pending, moreComing) {
            if (job.stopped) return;
            if (!moreComing) stopSearch(job);
            else if (job.loading) {
                app.Loading.stop();
                job.loading = false;
            }
            if (!succeeded) return error(firstError || 'Поиск недоступен');
            if (!audio && !params.homeQuick && !moreComing) {
                notify(response.Results.length ? 'Язык озвучки не подтверждён' :
                    'Нет раздач с русским звуком и сидами. В настройках парсера можно выбрать «Все раздачи».');
            }
            if (all) response.Results.sort(bySeeds);
            var signature = response.Results.map(function (r) { return releaseKey(r) + ':' + r.Seeders; }).join('|');
            if (shown === signature) return;
            // Lampa parses titles on delivery, but appends rows on every build.
            var focus, pages = 1;
            if (shown && liveList) {
                var current = page.render().find('.torrent-item.focus')[0];
                focus = current && current.homeRelease;
                pages = page.next ? params.page || 1 : 1;
                params.page = 1;
                page.reset();
            }
            if (shown && liveMenu) app.Select.hide();
            view.Results = response.Results;
            if (!shown && !all) prepareList(params, view);
            shown = signature;
            var ctx = { params: params, history: history, rows: view.Results, pending: pending && !moreComing, audio: audio, job: job };
            if (contexts) view.Results.forEach(function (item) { contexts.set(item, ctx); });
            complete(view, ctx);
            for (var i = 1; i < pages; i++) page.next();
            if (focus) {
                var node = page.render().find('.torrent-item').filter(function () { return this.homeRelease === focus; })[0];
                if (node) app.Controller.collectionFocus(node, page.render());
            }
        }

        function receive(items, pending, more) {
            if (job.stopped) return;
            if (shown && liveMenu && (!app.Select.opened() || (job.node && job.node.isConnected === false))) return stopSearch(job);
            if (shown && liveList) {
                if (params.activity.is_started === false) return stopSearch(job);
                // Rebuilding toggles the content controller. Leave open filters alone.
                if (app.Controller.enabled && app.Controller.enabled().name !== 'content') {
                    if (Date.now() - started > 20000) return stopSearch(job);
                    job.timer = window.setTimeout(function () { receive(items, pending, more); }, 250);
                    return;
                }
            }
            if (items) {
                succeeded = true;
                // more=1 returns a full snapshot for one title, not a delta.
                batches[term] = items;
            }
            var chosen = chooseResults([].concat.apply([], batches), params, all, season);
            var response = { Results: chosen.results };
            var history = rankResults(response, params, chosen.audio);
            var mightImprove = !chosen.audio || (!all && (params.homeQuick || (season && history.favorite)) &&
                !chosen.results.some(function (item) { return item.homePick.auto; }));
            var elapsed = Date.now() - started;
            var emptyTop = params.homeQuick && !chosen.results.some(canOffer);
            var wait = pending && !more && (mightImprove || all) && elapsed < 5000;
            var alternate = term + 1 < titles.length && !batches[term + 1] &&
                (!chosen.audio || emptyTop || (history.favorite && mightImprove)) && elapsed < 6500;
            // Autoplay and one-shot callers must still get exactly one completion.
            if (liveList || liveMenu) {
                if (pending > 0) waiting.push(term);
                var nextTitle = alternate && !wait;
                var again = nextTitle || (waiting.length > 0 && elapsed < 16000);
                if (!again || (chosen.results.length && !emptyTop)) {
                    present(response, history, chosen.audio, pending, again);
                }
                if (!again || job.stopped) return;
                if (nextTitle) {
                    term++;
                    return request(false);
                }
                term = waiting.shift();
                if (more) job.timer = window.setTimeout(function () { request(true); }, 250);
                else request(true);
                return;
            }
            // Only cut the wait short if the menu can actually show a release.
            if (job.timer) window.clearTimeout(job.timer);
            if (params.homeQuick && (wait || alternate) && !emptyTop) {
                if (elapsed >= 2600) return present(response, history, chosen.audio, true);
                job.timer = window.setTimeout(function () {
                    present(response, history, chosen.audio, true);
                }, 2600 - elapsed);
            }
            if (wait) return request(true);
            if (alternate) {
                term++;
                return request(false);
            }
            present(response, history, chosen.audio, pending);
        }
        function disconnected() {
            if (job.stopped) return;
            var url = !succeeded && homeCard(params, season);
            if (!url) return fallback();
            stopSearch(job);
            if (!params.homeQuick) error('Нет соединения с домашним сервером');
            offerHome(url);
        }
        function fallback() {
            if (job.stopped) return;
            if (shown) return stopSearch(job);
            unavailableUntil = Date.now() + 30000;
            if (succeeded) return receive(null, false, true);
            if (!atHome()) {
                stopSearch(job);
                return error('Домашний поиск недоступен');
            }
            originalGet.call(app.Parser, titles[term], function (data) {
                receive(data && data.Results, false, true);
            }, function (reason) {
                firstError = reason;
                receive(null, false, true);
            });
        }
        function request(more) {
            if (job.stopped) return;
            if (!window.XMLHttpRequest || Date.now() < unavailableUntil) return fallback();
            var kind = params.from_search || params.global ? 'any' :
                params.movie && params.movie.original_name ? 'tv' : 'movie';
            var xhr = job.xhr = new window.XMLHttpRequest();
            var url = service + 'search?q=' + encodeURIComponent(titles[term].search) +
                '&kind=' + kind + '&scope=' + (all ? 'all' : 'ru') + (more ? '&more=1' : '');
            xhr.onload = function () {
                if (job.stopped) return;
                job.xhr = null;
                if (!xhr.status) return disconnected();
                var data;
                try { data = JSON.parse(xhr.responseText); } catch (ignore) {}
                if (xhr.status !== 200 || !data || !Array.isArray(data.items)) return fallback();
                receive(unpack(data.items), data.pending, more);
            };
            xhr.onerror = disconnected;
            xhr.ontimeout = fallback;
            try {
                xhr.open('GET', url, true);
                xhr.timeout = more ? 7500 : 5500;
                xhr.setRequestHeader('X-Lampa-Search', '1');
                xhr.send();
            } catch (ignore) { disconnected(); }
        }
        if (params.homeQuick && app.Loading) {
            job.loading = true;
            app.Loading.start(function () { stopSearch(job); }, 'Ищем раздачи с русским звуком…');
        }
        request(false);
    }

    app.Parser.get = function (params, complete, error) {
        if (!params || !params.search || (!atHome() && !((params.homeRussian || params.homeAll) && homeButtons())))
            return originalGet.apply(this, arguments);
        search(params, complete, error);
    };

    function back() { app.Controller.toggle('content'); }
    function display(text) {
        return String(text || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
            .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
    }
    function describe(item, label) {
        var pick = item.homePick;
        // Search reports the whole release. Individual sizes arrive in the file picker.
        var bytes = Number(item.Size);
        var size = bytes > 0 && isFinite(bytes) ? copySize(bytes).replace(' ', '\u00a0') : 'Размер неизвестен';
        return [size, label, item.homeAudio, pick.pixels ? pick.pixels + 'p' : '', item.Tracker, item.Seeders + ' сид.',
            pick.risk.join(', '), item.homePartial].filter(Boolean).map(display).join(' · ');
    }
    function play(item, ctx, instant) {
        item.title = item.Title;
        item.poster = ctx.params.movie.img;
        ctx.instant = instant;
        if (contexts) contexts.set(item, ctx);
        app.Torrent.start(item, ctx.params.movie);
    }
    function manual(ctx, all) {
        var params = withTitle(ctx.params, ctx.params.search);
        params.homeAll = all;
        params.homeRussian = !all;
        delete params.homeQuick;
        app.Activity.push(params);
    }
    function chooseVoice(ctx) {
        var found = [];
        ctx.rows.forEach(function (r) {
            r.homePick.voices.forEach(function (name) {
                if (found.indexOf(name) < 0) found.push(name);
            });
        });
        var items = [{ title: 'Любая русская озвучка', voice: '' }];
        found.forEach(function (name) { items.push({ title: name, voice: name }); });
        app.Select.show({
            title: 'Озвучка для этого сериала', items: items,
            onBack: function () { menu(ctx); },
            onSelect: function (choice) {
                remember(ctx.history, ctx.history.series, choice.voice);
                rankResults({ Results: ctx.rows }, ctx.params, ctx.audio);
                menu(ctx);
            }
        });
    }
    function menu(ctx) {
        var favorite = ctx.history.favorite;
        var missing = favorite && !ctx.rows.some(function (r) { return r.homePick.preferred && r.homePick.safe; });
        var items = bestFive(ctx.rows).map(function (r) {
            return { title: describe(r, r.homePick.label), subtitle: display(r.Title), release: r };
        });
        if (ctx.pending) items.push({ title: 'Обновить Топ-5', refresh: true });
        if (ctx.history.series) items.push({ title: 'Озвучка · ' + display(favorite || 'Авто'), voice: true });
        items.push({ title: 'Все с русским звуком', subtitle: ctx.pending ? 'Обновить список с остальных трекеров' : '' });
        items.push({ title: 'Все раздачи', subtitle: 'Любой язык, качество и число сидов', all: true });
        function choiceKey(item) { return item.release ? releaseKey(item.release) : item.title; }
        if (ctx.job.focus) items.forEach(function (item) {
            if (choiceKey(item) === ctx.job.focus) item.selected = true;
        });
        app.Select.show({
            title: ctx.params.homeDownload ? 'Скачать на сервер · Выберите раздачу' :
                missing ? 'Не найдена озвучка ' + display(favorite) :
                !ctx.rows.some(canOffer) ? 'Подходящих раздач пока нет' : 'Выбор раздачи',
            items: items, onBack: function () { stopSearch(ctx.job); back(); },
            onFocus: function (choice, node) {
                ctx.job.node = node;
                ctx.job.focus = choiceKey(choice);
            },
            onSelect: function (choice) {
                stopSearch(ctx.job);
                if (choice.voice) return chooseVoice(ctx);
                back();
                if (choice.refresh) return quick(ctx.params.movie, ctx.params.homeSeason, false, ctx.params.homeDownload, ctx.params.homeEpisode);
                // "Watch" can still ask for a release. Only an explicit Top 5
                // movie selection should wait on a single file for Download.
                if (choice.release) return play(choice.release, ctx, ctx.watch || !movieId(ctx.params.movie));
                manual(ctx, !!choice.all);
            }
        });
    }
    function quick(movie, season, auto, download, episode) {
        if (!homeButtons()) return back();
        if (movie.original_name && movie.number_of_seasons > 1 && !season && !(download && season === 0)) {
            var seasons = [];
            if (download) seasons.push({title:'Все сезоны в одной раздаче',season:0});
            for (var i = 1; i <= Math.min(movie.number_of_seasons, 200); i++) {
                seasons.push({ title: 'Сезон ' + i, season: i });
            }
            return app.Select.show({ title: 'Выберите сезон', items: seasons, onBack: back,
                onSelect: function (row) { back(); quick(movie, row.season, auto, download, episode); } });
        }
        var suffix = season ? ' S' + (season < 10 ? '0' : '') + season : '';
        var ru = (movie.title || movie.name || movie.original_title || movie.original_name) + suffix;
        var en = (movie.original_title || movie.original_name || movie.title || movie.name) + suffix;
        var params = { movie: movie, url: '', title: 'Торренты', component: 'torrents', page: 1,
            search: ru, search_one: ru, search_two: en, homeQuick: true };
        if (season && /^[1-9]\d{0,3}$/.test(episode)) params.homeEpisode = Number(episode);
        if (download && catalogId(movie)) {
            params.homeDownload = true;
            params.title = 'Скачать на сервер';
        }
        search(params, function (data, ctx) {
            ctx.watch = !!auto;
            var pick = data.Results.filter(function (row) { return row.homePick.auto; })[0];
            if (auto && pick) return play(pick, ctx, true);
            menu(ctx);
        }, function () { back(); notify('Домашний поиск недоступен'); }, auto);
    }

    // Start only for the selected file. The file list itself can contain extras.
    var movieFiles, saving, refreshMovie, downloadCard, downloadParams, pickerUI;
    function catalogId(movie) {
        if (!movie || !/^[1-9]\d{0,14}$/.test(movie.id)) return '';
        var source = movie.source || 'tmdb';
        return /^(tmdb|cub|kp)$/.test(source) ? source + '-' + movie.id : '';
    }
    function movieId(movie) {
        return movie && (movie.original_name || movie.number_of_seasons || movie.first_air_date ||
            movie.media_type === 'tv') ? '' : catalogId(movie);
    }
    function copyId(file) {
        var id = catalogId(file && file.card);
        if (!id) return '';
        // A leading number in a film filename is not a series.
        if (movieId(file.card)) return file.episode && file.season ? '' : id;
        var season = Number(file.season), episode = Number(file.episode);
        return /^[1-9]\d{0,2}$/.test(season) && /^[1-9]\d{0,3}$/.test(episode) ?
            id + '-s' + season + '-e' + episode : '';
    }

    function movieRequest(id, body, done) {
        var xhr = new window.XMLHttpRequest();
        function unavailable() {
            // Sandboxed TV shells may receive a CORS error instead of the 403.
            var access = !standalone && (xhr.status === 403 || !xhr.status);
            done({ state: 'unavailable', access: access });
        }
        xhr.onload = function () {
            if (xhr.status !== 200) return unavailable();
            var data;
            try { data = JSON.parse(xhr.responseText); } catch (ignore) { return unavailable(); }
            done(data);
        };
        xhr.onerror = xhr.ontimeout = unavailable;
        try {
            xhr.open(body ? 'POST' : 'GET', service + 'movies' + (id ? '/' + id : ''), true);
            xhr.timeout = 6000;
            xhr.setRequestHeader('X-Lampa-Search', '1');
            xhr.send(body ? JSON.stringify(body) : null);
        } catch (ignore) { unavailable(); }
    }

    function saveMovie(file, done) {
        var id = copyId(file);
        if (!id || !app.Torserver || !homeEndpoint(app.Torserver.url(), 8090) ||
            !/^[a-f0-9]{40}$/.test(file.torrent_hash) || !file.id || (!done && (file.episode || !movieId(file.card)))) {
            if (done) done({state:'unavailable'});
            return;
        }
        if (!done && saving && saving.file === file) return;
        saveSelection(id, file, {hash:file.torrent_hash, index:Number(file.id)}, done);
    }
    function saveSelection(id, file, body, done) {
        var task = saving = { file: file, keep: true };
        var series = !movieId(file.card);
        movieRequest(id, body, function (data) {
            task.keep = data.state === 'saving';
            if (data.state === 'space') notify('Недостаточно места для копии на сервере');
            else if (data.state === 'busy') notify('Проверьте очередь и другие версии в «Загрузках»');
            else if (data.state === 'unavailable') notify('Не удалось сохранить на сервере');
            else if (data.state === 'saving') notify(series ? 'Добавлено в «Загрузки» · Хранение 24 часа' : 'Фильм сохраняется на сервере на сутки');
            else if (data.state === 'ready' && done) notify(series ? 'Уже в «Загрузках»' : 'Фильм уже загружен');
            if (refreshMovie && refreshMovie.id === id) refreshMovie();
            if (done) done(data);
        });
    }

    // Keep the original file selector, playlist and OK action intact. Its
    // sibling is a second focus target in Lampa's own modal controller.
    function fileDownload(e) {
        var file = e.element, owner = profileKey(), busy = false;
        if (!pickerUI || !pickerUI.allowed() || !copyId(file) ||
            !selectedFile(file) || !e.item.wrap || !app.Controller.back) return;
        if (e.items.length === 1 && !(watching && watching.ctx.instant) &&
            app.Keypad && app.Keypad.listener && app.Keypad.listener.send) {
            // The core schedules single-file autoplay just after rendering.
            window.setTimeout(function () {
                if (movieFiles === e.items) app.Keypad.listener.send('keydown', {code:0});
            }, 0);
        }
        function save() {
            if (busy || movieFiles !== e.items || owner !== profileKey() || !pickerUI.allowed() ||
                app.Controller.enabled().name !== 'modal') return;
            busy = true;
            button.find('span').text('Сохраняю…');
            saveMovie(file, function (result) {
                if (movieFiles !== e.items || owner !== profileKey()) return;
                busy = false;
                var accepted = result.state === 'saving' || result.state === 'ready';
                button.find('span').text(accepted ? 'В загрузках' : 'Повторить');
                if (accepted && app.Controller.enabled().name === 'modal') app.Controller.back();
            });
        }
        e.item.wrap('<div class="as-file-line"></div>').after(
            '<div class="selector as-file-save" role="button" aria-label="Скачать на сервер">' +
            pickerUI.icon + '<span>Скачать</span></div>');
        var button = e.item.next();
        button.on('hover:enter', save);
        e.item.data('asabisSave', function () {
            if (movieFiles !== e.items || owner !== profileKey()) return;
            app.Controller.toggle('modal');
            save();
        });
    }

    function changeCopy(id, action, version, done) {
        movieRequest(id, {action:action, version:version}, function (data) {
            var result = {stopping:'Загрузка отменена', deleted:'Копия удалена с сервера', queued:'Загрузка продолжится с сохранённого места',
                space:'Недостаточно места на сервере',
                stale:'Копия изменилась. Проверьте её состояние', playing:'Файл сейчас читается. Завершите просмотр'};
            notify(result[data.state] || 'Сервер не подтвердил действие');
            if (data.state === 'stopping' && saving && copyId(saving.file) === id) saving.keep = false;
            if (refreshMovie && refreshMovie.id === id) refreshMovie(false);
            done(data);
        });
    }

    function playerCopy(file, action, version, done) {
        var id = copyId(file);
        if (!id) return;
        if (action === 'save' && !file.homeFile) return saveMovie(file, done);
        if (action === 'cancel' || action === 'delete') return changeCopy(id, action, version, done);
        if (file.homeFile) return done(file.homeCopy);
        movieRequest(id, {action:'status', hash:file.torrent_hash, index:Number(file.id)}, done);
    }

    function copyMenu(movie, id, data, watch, refresh) {
        var ready = data.state === 'ready', savingNow = data.state === 'saving';
        var items = [], info = data.size ? copySize(data.size) : '';
        if (ready) {
            if (data.expires) info += ' · Осталось ' + Math.max(1, Math.ceil((data.expires-Date.now()/1000)/3600)) + ' ч';
            items.push({title:'Смотреть с сервера', subtitle:info, watch:true});
        } else if (savingNow) {
            items.push({title:copySize(data.done) + ' из ' + info, subtitle:'Обновить прогресс', refresh:true});
        } else if (data.state === 'stopping') {
            return notify('Останавливаю загрузку…');
        } else {
            return quick(movie, null, false, true);
        }
        var label = ready ? 'Удалить копию с сервера' : 'Отменить загрузку';
        if (/^[a-f0-9]{32}$/.test(data.version)) items.push({title:label, change:true});
        app.Select.show({
            title:ready ? 'Загружен · 100%' : 'Загружается · ' + Number(data.percent) + '%', items:items,
            onBack:back, onSelect:function (choice) {
                if (choice.watch) { back(); return watch(); }
                if (choice.refresh) { back(); return refresh(true); }
                if (!choice.change) return back();
                app.Select.show({
                    title:label + '?', items:[{title:'Оставить как есть',selected:true},
                        {title:label, subtitle:display(movie.title || movie.name || '') + ' · ' + info, confirm:true}],
                    onBack:back, onSelect:function (item) {
                        back();
                        if (item.confirm) changeCopy(id, ready ? 'delete' : 'cancel', data.version, function () {});
                    }
                });
            }
        });
    }

    if (app.Torserver && app.Torserver.drop) {
        var drop = app.Torserver.drop;
        app.Torserver.drop = function (hash, success) {
            // The server's reader must survive Back. TorrServer closes idle torrents.
            if (saving && saving.keep && hash === saving.file.torrent_hash) {
                if (success) success();
                return;
            }
            return drop.apply(this, arguments);
        };
    }

    function watchCopy(movie, data) {
        var id = data.card || movieId(movie);
        if (!id || data.state !== 'ready' || !validCopy(id, data.file)) return;
        var video = { url: service + 'media/' + data.file, title: movie.name || movie.title, card: movie,
            homeFile:data.file, homeCopy:data };
        var part = /-s(\d+)-e(\d+)$/.exec(id);
        if (part) {
            video.season = Number(part[1]);
            video.episode = Number(part[2]);
            video.first_title = video.title;
        }
        if (copyId(video) !== id) return;
        if (app.Timeline && app.Timeline.link)
            video.timeline = app.Timeline.view(app.Utils.hash('saved-' + id), app.Timeline.link(movie, video.season, video.episode));
        if (app.Favorite) app.Favorite.add('history', movie, 100);
        app.Player.play(video);
        app.Player.playlist([video]);
        app.Player.callback(back);
    }

    function movieButton(movie, row, add) {
        var id = movieId(movie);
        if (!id || !row[0] || !app.Player || !window.XMLHttpRequest) return;
        if (row[0].homeRefresh) {
            refreshMovie = row[0].homeRefresh;
            return;
        }
        var button, timer, request = 0;
        function update(play) {
            var current = ++request;
            window.clearTimeout(timer);
            movieRequest(id, null, function (data) {
                if (current !== request || row[0].isConnected === false) return;
                var ready = data.state === 'ready' && validCopy(id, data.file);
                var loading = data.state === 'saving' || data.state === 'stopping';
                var managed = !!(app.Select.show && contexts && app.Controller.back && app.Controller.enabled);
                if (!ready && !loading && !(managed && (data.state === 'empty' || data.state === 'failed'))) {
                    if (button) button.remove();
                    button = null;
                    if (play || data.state === 'failed') notify('Копия фильма недоступна');
                    return;
                }
                var label = ready ? (managed ? 'Загружен · 100%' : 'С сервера') :
                    data.state === 'saving' ? 'Загрузка ' + Number(data.percent) + '%' :
                    data.state === 'stopping' ? 'Отмена…' : data.state === 'failed' ? 'Повторить загрузку' : 'Скачать';
                if (!button || !button[0].isConnected) {
                    button = row.children('.home-saved').first();
                    if (!button.length) {
                        button = add(label, 'home-saved', '↓', false, function () { update(true); });
                        if (row.find('.focus').length && app.Controller.collectionAppend) app.Controller.collectionAppend(button);
                    }
                }
                button.attr('aria-label', label).find('span').text(label);
                if (button.css) button.css('background-image', loading ?
                    'linear-gradient(to right, #ff673a55 ' + Number(data.percent) + '%, transparent 0)' : '');
                if (loading) timer = window.setTimeout(function () { update(false); }, managed ? 4000 : 10000);
                function watch() {
                    watchCopy(movie, data);
                }
                if (!play) return;
                if (managed) copyMenu(movie,id,data,watch,update);
                else if (ready) watch();
                else notify(label + ' · Можно закрыть карточку');
            });
        }
        update.id = id;
        refreshMovie = row[0].homeRefresh = update;
        update(false);
    }

    app.Listener.follow('activity', function (e) {
        if (e.type !== 'archive' || e.component !== 'full' || !e.object.activity) return;
        var row = e.object.activity.render().find('.full-start-new__buttons, .full-start__buttons').not('.hide')[0];
        if (row && row.homeRefresh) {
            refreshMovie = row.homeRefresh;
            refreshMovie(false);
        }
    });

    // TV layouts can move the native torrent action into a hidden source list.
    // Mount independent buttons on the visible row, with readable icons when collapsed.
    function mountButtons(body, movie) {
        var $ = window.jQuery || window.$;
        if (!$ || !body || !body.find) return;
        var row = body.find('.full-start-new__buttons, .full-start__buttons').not('.hide').first();
        if (!row.length) return;
        var anchor = row.children('.button--book').first();
        function add(name, css, badge, auto, action) {
            if (row.children('.' + css).length) return;
            var node = $('<div class="full-start__button selector ' + css + '" aria-label="' + name + '">' +
                '<svg viewBox="0 0 32 32" width="32" height="32" fill="currentColor">' +
                '<rect x="1" y="4" width="30" height="24" rx="6" fill="none" stroke="currentColor" stroke-width="2"/>' +
                '<text x="16" y="22" text-anchor="middle" font-family="Arial,sans-serif" font-size="16" font-weight="bold">' +
                badge + '</text></svg><span>' + name + '</span></div>');
            node.on('hover:enter', function (event, context) {
                if (action) return action();
                quick(movie, context && context.season, auto);
            });
            if (anchor.length) anchor.before(node);
            else row.append(node);
            return node;
        }
        add('Смотреть · RU', 'home-watch', 'RU', true);
        add('Топ-5', 'home-top', '5', false);
        movieButton(movie, row, add);
    }

    app.Listener.follow('full', function (e) {
        if ((e.type !== 'complite' && e.type !== 'complete') || !homeButtons() || !app.Torrent || !app.Select ||
            (window.lampa_settings && (window.lampa_settings.torrents_use === false || window.lampa_settings.read_only))) return;
        var movie = e.data && e.data.movie || e.object && (e.object.movie || e.object.card);
        if (!movie) return;
        function mount() {
            var activity = e.object && e.object.activity;
            var body = activity && typeof activity.render === 'function' && activity.render() || e.body;
            if (body && !body.find && window.$) body = window.$(body);
            mountButtons(body, movie);
        }
        mount();
        // Some TV extensions rebuild this row after the full-card event.
        window.setTimeout(mount, 300);
        window.setTimeout(mount, 1200);
        if (resumeId && String(movie.id) === resumeId[1]) {
            var season = Number(resume[1]);
            resumeId = null;
            // Let Lampa finish mounting the full card. A link never starts playback.
            window.setTimeout(function () {
                if (app.Activity && app.Activity.active && app.Activity.active() !== e.object) return;
                var match = /[?&]episode=([1-9]\d{0,3})(?:&|$)/.exec(location.search);
                quick(movie, season, false, false, match && match[1]);
            }, 0);
        }
    });

    var watching, buffers = typeof WeakMap === 'function' ? new WeakMap() : null;
    function clearWatch(w) {
        if (!w) return;
        window.clearTimeout(w.timer);
        if (watching === w) watching = null;
    }
    function retry(w) {
        var choice = w.ctx.rows.filter(function (row) {
            var studio = w.voice || w.ctx.history.favorite;
            return row !== w.item && row.homePick.safe && matchesCard(row, w.ctx.params.movie) &&
                (!studio || row.homePick.voices.indexOf(studio) >= 0);
        })[0];
        app.Select.show({
            title: 'Не удалось запустить раздачу',
            items: choice ? [{ title: 'Попробовать другую', subtitle: describe(choice), retry: true },
                { title: 'Выбрать вручную' }] : [{ title: 'Выбрать другую озвучку или раздачу' }],
            onBack: back, onSelect: function (action) {
                if (!action.retry) return menu(w.ctx);
                back();
                play(choice, w.ctx, true);
            }
        });
    }
    function failed(w, decode) {
        if (watching !== w || w.failed || (w.done && !decode)) return;
        w.done = false;
        w.failed = true;
        window.clearTimeout(w.timer);
        w.item.homePick.failed = true;
        w.item.homePick.safe = w.item.homePick.auto = false;
        remember(w.ctx.history, releaseKey(w.item), { failed: Date.now() });
        notify(decode ? 'Не удалось воспроизвести видео. Нажмите «Назад» для выбора другой раздачи.' :
            'Не удалось запустить. Нажмите «Назад» для выбора другой раздачи.');
    }
    function deadline(w, delay) {
        window.clearTimeout(w.timer);
        w.timer = window.setTimeout(function () {
            if (watching !== w || w.done || w.failed || pending || w.slow) return;
            w.slow = true;
            notify(w.entered ? 'Ждём начала воспроизведения…' : w.buffer ?
                'Буфер заполняется медленно. «Назад» — к файлам.' : 'Ждём ответа от раздачи…');
        }, delay);
    }
    if (contexts && app.Torrent && app.Torserver) {
        var start = app.Torrent.start;
        var hash = app.Torserver.hash;
        app.Torrent.start = function (item) {
            clearWatch(watching);
            var ctx = contexts.get(item);
            downloadParams = ctx && ctx.params.homeDownload && ctx.params;
            downloadCard = downloadParams && catalogId(downloadParams.movie);
            if (ctx) stopSearch(ctx.job);
            if (ctx && !downloadCard && (!ctx.params.homeUnfiltered || ctx.params.homeEpisode) && app.Torserver.url()) {
                var studio = item.homePick.voices;
                watching = { ctx: ctx, item: item, start: Date.now(), bytes: 0, bps: 0,
                    voice: item.homePick.preferred ? ctx.history.favorite : studio.length === 1 ? studio[0] : '' };
                deadline(watching, 20000);
            }
            return start.apply(this, arguments);
        };
        app.Torserver.hash = function (object, success, fail) {
            var w = watching;
            if (!w || object.link !== w.item.MagnetUri) return hash.apply(this, arguments);
            return hash.call(this, object, function (data) {
                w.hash = data.hash;
                success(data);
            }, function () {
                failed(w);
                fail.apply(this, arguments);
            });
        };
    }
    function streamRequest(e) {
        var w = watching;
        var url = e.params && e.params.url;
        if (w && w.hash && typeof url === 'string' && url.indexOf(app.Torserver.url() + '/stream/') === 0 &&
            url.indexOf('?link=' + w.hash + '&') >= 0 && /&(preload|stat)\b/.test(url)) return w;
    }
    app.Listener.follow('request_before', function (e) {
        var url = e.params && e.params.url;
        if (!downloadCard && movieFiles && typeof url === 'string' && url.indexOf('&preload') >= 0) {
            saveMovie(movieFiles.filter(function (file) { return file.url === url; })[0]);
        }
        var w = streamRequest(e);
        if (!w) return;
        if (e.params.url.indexOf('&preload') >= 0) {
            w.buffer = Date.now();
            w.bytes = 0;
            w.waiting = w.failed = w.done = w.slow = false;
        }
        if (w.done) return;
        if (!w.bytes && !w.waiting) {
            w.waiting = true;
            deadline(w, 30000);
        }
    });
    function progress(e) {
        var w = streamRequest(e);
        if (!w || w.done || !e.data) return;
        var bytes = Number(e.data.preloaded_bytes || 0);
        w.bps = Number(e.data.download_speed) || w.bps;
        if (bytes > w.bytes) {
            w.bytes = bytes;
            deadline(w, 30000);
        }
    }
    function chooseEpisode(w) {
        if (watching !== w || movieFiles !== w.items || w.entered || w.buffer || w.failed ||
            app.Controller.enabled().name !== 'modal' || profileKey() !== w.ctx.history.profile) return;
        var params = w.ctx.params;
        var matches = w.rendered.filter(function (row) {
            return Number(row.element.season) === params.homeSeason &&
                Number(row.element.episode) === params.homeEpisode;
        });
        if (matches.length === 1) matches[0].item.trigger('hover:enter');
        else notify('Сезон ' + params.homeSeason + ', серия ' + params.homeEpisode +
            ' — выберите файл вручную');
    }
    function episodePicker(e) {
        var files = e.items, file = e.element, params = downloadParams, card = downloadCard;
        var list = e.item.parent(), owner = profileKey(), season = params.homeSeason, episode = params.homeEpisode;
        function valid() {
            return movieFiles === files && downloadCard === card && owner === profileKey() &&
                pickerUI && pickerUI.allowed() && app.Controller.enabled().name === 'modal';
        }
        // File metadata is filled in by the core one row at a time.
        var matched = copyId(file) && catalogId(file.card) === card && selectedFile(file) &&
            (!episode || (Number(file.season) === season && Number(file.episode) === episode));
        if (matched) {
            (params.seriesRows || (params.seriesRows = [])).push(file);
            e.item.on('hover:enter hover:long', function () {
                if (valid()) saveMovie(file, finish);
            });
        } else e.item.removeClass('selector').hide();
        function finish(data) {
            if (valid() && (data.state === 'saving' || data.state === 'ready')) app.Controller.back();
        }
        if (file !== files[files.length - 1]) return;
        var rows = params.seriesRows || [];
        list.find('.torrnet-folder-name').remove();
        // Do not let a single file trigger the core's ten-second autoplay.
        if (files.length === 1 && app.Keypad && app.Keypad.listener) window.setTimeout(function () {
            if (movieFiles === files) app.Keypad.listener.send('keydown', {code:0});
        }, 0);
        if (!rows.length) {
            list.prepend('<div class="selector as-pack-note"></div>');
            list.children().first().text((episode ? 'Эта серия не найдена' : 'Не удалось определить номера серий') +
                ' · Выбрать другую раздачу').on('hover:enter',function () {
                    if (!valid()) return;
                    app.Controller.back();
                    quick(params.movie, season, false, true, episode);
                });
            return;
        }
        if (episode) return;
        function pack(group, title) {
            if (group.length < 2) return;
            var keys = {}, size = 0, hash = group[0].torrent_hash;
            var ambiguous = group.length > 500 || group.some(function (item) {
                var key = copyId(item);
                if (keys[key] || hash !== item.torrent_hash || !(item.length > 0)) return true;
                keys[key] = true;
                size += Number(item.length);
            });
            if (ambiguous) {
                list.prepend('<div class="as-pack-note">Выберите файлы по одному. В подборке несколько версий серии или слишком много файлов.</div>');
                return;
            }
            var summary = 'Серий: ' + group.length + '   ·   ' + copySize(size);
            list.prepend('<div class="selector as-file-pack" role="button">' + pickerUI.icon + '<span></span><strong></strong></div>');
            var button = list.children().first();
            button.find('span').text(title);
            button.find('strong').text(summary);
            button.on('hover:enter', function () {
                if (!valid()) return;
                function close() { if (movieFiles === files) app.Controller.toggle('modal'); }
                app.Select.show({title:title + '?', items:[{title:'Вернуться к файлам',selected:true},
                    {title:'Скачать на сервер',subtitle:summary + ' · На 24 часа',save:true}],
                    onBack:close, onSelect:function (choice) {
                        close();
                        if (!choice.save || !valid()) return;
                        var selection = group.map(function (item) {
                            return [Number(item.season), Number(item.episode), Number(item.id)];
                        });
                        saveSelection(card, group[0], {action:'episodes',hash:hash,files:selection}, finish);
                    }});
            });
        }
        var chosen = season || Number(rows[0].season);
        var same = rows.filter(function (row) { return Number(row.season) === chosen; });
        if (season && !same.length) {
            list.prepend('<div class="as-pack-note">Выбранный сезон не распознан. Проверьте номера серий перед загрузкой.</div>');
            return;
        }
        if (same.length !== rows.length) pack(rows, 'Скачать все сезоны из раздачи');
        if (season || same.length === rows.length) pack(same, 'Скачать сезон ' + chosen);
    }
    app.Listener.follow('torrent_file', function (e) {
        if (e.type === 'list_close') cancelCheck();
        if (e.type === 'list_open') {
            movieFiles = e.items;
            if (downloadParams) downloadParams.seriesRows = [];
            if (samsung && openVideo && !downloadCard) ownPreload();
        }
        if (movieFiles === e.items && e.type === 'render' && pickerUI && pickerUI.allowed() && e.item[0]) {
            if (!downloadCard) fileDownload(e);
            pickerUI.row(e.item[0], e.element, !!downloadCard);
            if (e.items[0] === e.element) {
                // Lampa attaches the list and sets its stock title after render.
                var downloading = !!downloadCard;
                window.setTimeout(function () {
                    if (movieFiles === e.items && pickerUI.allowed())
                        pickerUI.header(e.item[0], e.element, downloading && downloadParams &&
                            !movieId(downloadParams.movie) ? downloadParams.seriesRows.length : e.items.length, downloading);
                }, 0);
            }
        }
        if (e.type === 'onlong' && e.menu && e.item && e.item.data) {
            var action = e.item.data('asabisSave');
            if (typeof action === 'function') e.menu.unshift({title:'Скачать на сервер', subtitle:'Сохранить этот файл на 24 часа', onSelect:action});
        }
        if (downloadCard && e.type === 'render' && movieFiles === e.items && e.item.off) {
            // Replace the file action only in the dedicated download picker.
            // Never preload, play or add this selection to viewing history.
            e.item.off('hover:enter hover:long');
            if (!movieId(downloadParams.movie)) return episodePicker(e);
            var card = downloadCard, files = movieFiles;
            var pick = function () {
                if (movieFiles !== files || downloadCard !== card || app.Controller.enabled().name !== 'modal') return;
                if (copyId(e.element) !== card) return notify('Выберите файл фильма');
                saveMovie(e.element, function () {});
                app.Controller.back();
            };
            e.item.on('hover:enter hover:long', pick);
            if (files.length === 1) window.setTimeout(pick, 100);
            return;
        }
        // Some TV extensions build an &play URL even when preload is on.
        // Let one controller manage the buffer before the Samsung check.
        if (e.type === 'render' && samsung && buffers && openVideo && !downloadCard &&
            (pickerUI || (app.Loading && app.Loading.setProgress)) && selectedFile(e.element) &&
            (/&preload$/.test(e.element.url) || (/&play$/.test(e.element.url) && app.Storage.field('torrserver_preload')))) {
            buffers.set(e.element, e.element.url.replace(/&play$/, '&preload'));
            e.element.url = e.element.url.replace(/&preload$/, '&play');
        }
        if (e.type === 'onenter') {
            // Samsung is still waiting for its first bytes here. A full copy
            // would create a second TorrServer reader during startup.
            if (pending && pending.data === e.element) pending.saveOnPlay = !!movieId(e.element.card);
            else saveMovie(e.element);
        }
        if (e.type === 'list_close') movieFiles = saving = downloadCard = downloadParams = null;
        var w = watching;
        if (!w) return;
        if (e.type === 'list_open') {
            window.clearTimeout(w.timer);
            w.metadata = Date.now() - w.start;
            w.items = e.items;
            w.rendered = [];
            if (!e.items.length) failed(w);
        }
        if (e.type === 'render' && w.items === e.items && w.ctx.params.homeEpisode) {
            w.rendered.push({element:e.element, item:e.item});
            if (w.rendered.length === e.items.length) {
                // Lampa schedules a ten-second autoplay for *any* single file.
                // For an unmatched episode, keep manual OK but cancel that timer.
                if (e.items.length === 1 && (Number(e.element.episode) !== w.ctx.params.homeEpisode ||
                    Number(e.element.season) !== w.ctx.params.homeSeason)) {
                    if (app.Keypad && app.Keypad.listener && app.Keypad.listener.send)
                        window.setTimeout(function () {
                            if (watching === w && movieFiles === e.items) app.Keypad.listener.send('keydown', {code:0});
                        }, 0);
                }
                window.setTimeout(function () { chooseEpisode(w); }, 60);
            }
        } else if (e.type === 'render' && w.items === e.items && w.ctx.instant && e.items.length === 1) {
            window.setTimeout(function () {
                if (watching === w && movieFiles === e.items && profileKey() === w.ctx.history.profile &&
                    app.Controller.enabled().name === 'modal' && !w.buffer && !w.entered && !w.failed)
                    e.item.trigger('hover:enter');
            }, 60);
        }
        if (e.type === 'onenter' && w.items === e.items) {
            w.entered = Date.now();
            w.done = w.failed = w.slow = false;
            if (!pending) deadline(w, 30000);
        }
        if (e.type === 'list_close') {
            clearWatch(w);
            if (w.failed && !w.done) window.setTimeout(function () {
                if (!watching && profileKey() === w.ctx.history.profile) retry(w);
            }, 100);
        }
    });
    // Player.start also fires on playlist changes, including episodes opened
    // outside the quick search. Never substitute a stream from another source.
    var session, pending, prepared, playWithBuffer;
    function withField(key, value, fn, owner, args) {
        var field = app.Storage.field;
        app.Storage.field = function (name) {
            return name === key ? value : field.apply(this, arguments);
        };
        try { return fn.apply(owner, args); }
        finally { app.Storage.field = field; }
    }
    function ownPreload() {
        // Installed plugins can wrap play after Asabis loads. Intercept at
        // list_open, after those wrappers exist. Do not change saved settings.
        var play = app.Player.play;
        if (!play || play === playWithBuffer) return;
        playWithBuffer = app.Player.play = function (data) {
            if (data && ((buffers && buffers.has(data)) || (prepared && prepared.data === data)) && selectedFile(data))
                return withField('torrserver_preload', false, play, this, arguments);
            return play.apply(this, arguments);
        };
    }
    function stopRequests(s) {
        window.clearTimeout(s.poll);
        if (s.warm) s.warm.abort();
        if (s.request) s.request.abort();
        s.request = s.warm = null;
    }
    function cancelCheck() {
        var old = pending;
        pending = prepared = null;
        if (old) {
            stopRequests(old);
            if (old.panel) old.panel.close();
            if (old.loading) app.Loading.stop();
        }
    }
    function endPlayback() {
        cancelCheck();
        var old = session;
        session = null;
        if (old) window.clearTimeout(old.startTimer);
        if (old && old.request) old.request.abort();
    }
    function validCopy(id, name) {
        return id && typeof name === 'string' && name.indexOf(id + '.') === 0 &&
            /^[a-z]+-\d+(?:-s[1-9]\d{0,2}-e[1-9]\d{0,3})?\.[a-f0-9]{32}\.[a-z0-9]+$/.test(name);
    }
    function selectedFile(data) {
        if (!app.Torserver || !app.Torserver.url || !data || data.error || data.url_reserve) return;
        if (validCopy(copyId(data), data.homeFile) && data.url === service + 'media/' + data.homeFile &&
            data.homeCopy && /^[a-f0-9]{32}$/.test(data.homeCopy.version))
            return { data:data, url:data.url, saved:true, position:0, profile:profileKey() };
        var base = app.Torserver.url();
        var url = String(data.url || '');
        var index = Number(data.id);
        if (!homeEndpoint(base, 8090) || url.indexOf(base + '/stream/') !== 0 ||
            !/^[a-f0-9]{40}$/.test(data.torrent_hash) || !(index > 0 && index <= 100000 && index % 1 === 0) ||
            url.indexOf('?link=' + data.torrent_hash + '&index=' + index + '&') < 0) return;
        return { data: data, url: url, index: index, position: 0, profile: profileKey() };
    }
    function askServer(s, player, done) {
        var xhr = s.request = new window.XMLHttpRequest();
        var body = s.saved ? {file:s.data.homeFile, version:s.data.homeCopy.version} :
            { hash: s.data.torrent_hash, index: s.index };
        if (player) body.player = player;
        function finish() {
            if (xhr !== s.request) return;
            s.request = null;
            var result;
            try { if (xhr.status === 200) result = JSON.parse(xhr.responseText); } catch (ignore) {}
            if (result && result.video) s.video = result.video;
            var valid = result && (!player || result.mode === 'transcode') &&
                typeof result.session === 'string' && /^[a-f0-9]{32}$/.test(result.session);
            done(valid ? service + 'playback/' + result.session + '/index.m3u8' : '');
        }
        xhr.onload = xhr.onerror = xhr.ontimeout = finish;
        try {
            xhr.open('POST', service + 'playback', true);
            xhr.timeout = player ? 6000 : 16000;
            xhr.setRequestHeader('X-Lampa-Search', '1');
            xhr.send(JSON.stringify(body));
        } catch (ignore) { finish(); }
    }
    function warmFile(s, url, next) {
        var changed = Date.now(), bytes = 0, first = true, errors = 0;
        function currentFile() {
            if (pending !== s || s.checking) return false;
            if (s.data.url === s.url && s.profile === profileKey()) return true;
            cancelCheck();
            return false;
        }
        function update() {
            if (!currentFile()) return;
            var xhr = s.request = new window.XMLHttpRequest();
            function received() {
                if (!currentFile() || xhr !== s.request) return;
                window.clearTimeout(s.poll);
                s.request = null;
                var res;
                try { if (xhr.status === 200) res = JSON.parse(xhr.responseText); } catch (ignore) {}
                // A failed preload is not a slow torrent. Retry the same URL
                // once, then let the server probe and the player open it.
                if (!res || typeof res !== 'object') {
                    if (++errors >= 2 || xhr.status === 403 || xhr.status === 401) return next();
                    s.poll = window.setTimeout(update, 1000);
                    return;
                }
                first = false;
                errors = 0;
                var value = Number(res.preloaded_bytes) || 0, goal = Number(res.preload_size) || 0;
                if (goal > 0 && res.torrent_size > 0) goal = Math.min(goal, Number(res.torrent_size));
                if (goal > 0 && s.data.length > 0) goal = Math.min(goal, Number(s.data.length));
                if (value > bytes) { bytes = value; changed = Date.now(); }
                if (watching && watching.hash === s.data.torrent_hash) {
                    watching.bytes = bytes;
                    watching.bps = Number(res.download_speed) || watching.bps;
                }
                if ((goal > 0 && value >= goal * 0.95) || (value > 0 && !goal)) return next();
                if (Date.now() - changed >= 90000) {
                    cancelCheck();
                    var files = movieFiles;
                    var close = function () { app.Controller.toggle(files ? 'modal' : 'content'); };
                    app.Select.show({
                        title: bytes ? 'Буфер не пополняется' : 'Раздача не отдаёт данные',
                        items: [{title:'Повторить',retry:true},{title:'Вернуться к файлам'}],
                        onBack: close, onSelect: function (item) {
                            close();
                            if (item.retry && files === movieFiles && s.data.url === s.url && s.profile === profileKey())
                                app.Player.play(s.data);
                        }
                    });
                    return;
                }
                var detail = bytes ? copySize(bytes) + (goal ? ' из ' + copySize(goal) : '') : 'Ждём данные от раздачи…';
                if (res.download_speed > 0) detail += ' · ' + copySize(res.download_speed) + '/с';
                if (s.panel) s.panel.update(bytes, goal, res);
                else if (s.loading && app.Loading.setProgress)
                    app.Loading.setProgress(goal ? Math.min(100, 100 * value / goal) : 0, detail);
                s.poll = window.setTimeout(update, 1000);
            }
            xhr.onload = xhr.ontimeout = xhr.onerror = received;
            try {
                xhr.open('GET', first ? url : url.replace(/&preload$/, '&stat'), true);
                // TorrServer can hold &preload open until its buffer is full.
                // Keep that reader alive while polling &stat independently.
                if (first) s.poll = window.setTimeout(function () {
                    if (!currentFile() || xhr !== s.request) return;
                    s.warm = xhr;
                    first = false;
                    update();
                }, 1000);
                xhr.timeout = first ? 0 : 4500;
                xhr.send();
            } catch (ignore) { received(); }
        }
        update();
    }
    // Pause before Lampa creates a video element. Its ready listeners need
    // the real element synchronously, including on an automatic episode change.
    function checkPlayback(e) {
        // A wrapper may defer create until its own asynchronous dialog closes.
        // beginPlayback consumes this check, even when play has already returned.
        if (prepared && prepared.data === e.data && prepared.url === e.data.url && prepared.profile === profileKey()) return;
        if (pending && pending.data === e.data && pending.url === e.data.url && pending.profile === profileKey())
            return e.abort();
        endPlayback();
        var s = selectedFile(e.data);
        if (!s || typeof e.abort !== 'function' || !app.Player.play) return;
        var buffer = buffers && buffers.get(e.data);
        if (buffer && buffer.replace(/&preload$/, '&play') !== s.url) buffer = null;
        e.abort();
        pending = s;
        if (watching && watching.hash === s.data.torrent_hash) {
            window.clearTimeout(watching.timer);
            watching.buffer = Date.now();
        }
        function cancel() {
            if (pending !== s) return;
            cancelCheck();
            if (watching && watching.hash === s.data.torrent_hash) window.clearTimeout(watching.timer);
            if (s.data.continue_play && app.Player.close) app.Player.close();
        }
        if (buffer && pickerUI && pickerUI.allowed())
            s.panel = pickerUI.buffer(s.data, cancel, function () { preflight(s); });
        if (!s.panel && app.Loading && app.Loading.start && app.Loading.stop) {
            s.loading = true;
            app.Loading.start(cancel, buffer ? 'Буферизация…' : 'Проверяю совместимость с Samsung…', buffer ? {media:s.data} : {});
        }
        if (buffer) warmFile(s, buffer, function () { preflight(s); });
        else preflight(s);
    }
    function preflight(s) {
        if (pending !== s || s.checking) return;
        if (s.data.url !== s.url || s.profile !== profileKey()) return cancelCheck();
        s.checking = true;
        stopRequests(s);
        if (s.panel) s.panel.checking();
        if (s.loading && app.Loading.setText) app.Loading.setText('Проверяю совместимость с Samsung…');
        s.tizen = app.Platform && app.Platform.is && app.Platform.is('tizen') && app.Storage.field &&
            app.Storage.field('player') === 'tizen';
        s.web = s.tizen && !(window.webapis && window.webapis.avplay);
        askServer(s, s.tizen && !s.web ? 'qn85a' : 'qn85a-web', function (url) {
            if (pending !== s) return;
            pending = null;
            if (s.panel) { s.panel.close(); s.panel = null; }
            if (s.loading) app.Loading.stop();
            if (s.data.url !== s.url || s.profile !== profileKey()) return;
            prepared = s;
            s.stream = url;
            app.Player.play(s.data);
        });
    }
    function beginPlayback(data) {
        var s = prepared && prepared.data === data ? prepared : selectedFile(data);
        endPlayback();
        if (!s || s.url !== data.url || s.profile !== profileKey()) return;
        session = s;
        if (watching && watching.hash === data.torrent_hash) {
            session.watch = watching;
            watching.tracks = null;
            watching.done = watching.failed = false;
        }
    }
    function current(s) {
        return session === s && s.data.url === s.url && app.Player.playdata() === s.data && s.profile === profileKey();
    }
    function giveUp(s) {
        if (!current(s) || s.stopped) return;
        s.stopped = true;
        window.clearTimeout(s.startTimer);
        if (s.watch && watching === s.watch) failed(s.watch, true);
        else notify('Совместимый поток недоступен. Выберите другую раздачу.');
    }
    // The Tizen core chooses the engine synchronously inside PlayerVideo.url.
    // Scope the choice to this one open, without writing the user's preferences.
    function openWeb(s, url) {
        if (!s.compatible && !s.attempted && !s.saved) {
            s.startTimer = window.setTimeout(function () {
                if (current(s) && !s.stopped && !s.attempted) recover(s);
            }, 15000);
        }
        return withField('player', 'inner', openVideo, app.PlayerVideo, [url, true]);
    }
    function switchStream(s, url) {
        if (!current(s) || s.switching || s.stopped) return;
        try {
            s.switching = true;
            app.PlayerVideo.destroy(true);
            if (!current(s)) return;
            s.switching = false;
            s.restored = false;
            if (s.web) return openWeb(s, url);
            return openVideo.call(app.PlayerVideo, url, true);
        } catch (ignore) { giveUp(s); }
        finally { s.switching = false; }
    }
    function recover(s, fallback) {
        window.clearTimeout(s.startTimer);
        s.attempted = true;
        if (s.watch) window.clearTimeout(s.watch.timer);
        notify('Переключаю на совместимый поток с сервера…');
        askServer(s, '', function (url) {
            if (!current(s) || s.stopped) return;
            if (!url) return fallback ? switchStream(s, fallback) : giveUp(s);
            s.compatible = true;
            switchStream(s, url);
        });
    }
    function useBrowser(s, rejected) {
        if (!current(s) || s.stopped || s.web || s.switching) return;
        window.clearTimeout(s.startTimer);
        s.web = true;
        if (rejected && !s.compatible) return recover(s, s.source);
        notify('Открываю видео во встроенном плеере…');
        return switchStream(s, s.source);
    }
    var samsung = (app.Platform && app.Platform.is && app.Platform.is('tizen')) ||
        /\bTizen\b/i.test(window.navigator && window.navigator.userAgent);
    var browser = app.Platform && app.Platform.is && app.Platform.is('browser');
    if ((samsung || standalone || browser) && app.Player && app.Player.listener && app.Player.playdata && app.PlayerVideo &&
        app.PlayerVideo.listener && app.PlayerVideo.url && app.PlayerVideo.destroy && window.XMLHttpRequest) {
        // Only Samsung has the QN85A preflight. Desktops open the source
        // directly, and can request the fallback for a verified home file.
        if (samsung) app.Player.listener.follow('create', checkPlayback);
        app.Player.listener.follow('start', beginPlayback);
        app.Player.listener.follow('destroy', endPlayback);
        // Keep the original URL in Lampa's playlist, history and torrent controls.
        var openVideo = app.PlayerVideo.url;
        app.PlayerVideo.url = function (url) {
            var s = session;
            if (!s || !current(s) || (url !== s.url && url !== s.url.replace('&preload', '&play')))
                return openVideo.apply(this, arguments);
            if (s.stream) {
                s.compatible = true;
                s.original = url;
                url = s.stream;
                s.stream = '';
            }
            if (!s.tizen) return s.compatible ? openVideo.call(this, url, true) : openVideo.apply(this, arguments);
            s.source = url;
            if (s.web) return openWeb(s, url);
            // AVPlay can throw before Lampa mounts the player. Its async
            // prepare errors arrive on the object without setting video.error.
            s.startTimer = window.setTimeout(function () { useBrowser(s, false); }, 15000);
            try {
                var result = openVideo.call(this, url, true);
                var media = app.PlayerVideo.video && app.PlayerVideo.video();
                if (media && media.addEventListener) media.addEventListener('error', function () {
                    if (app.PlayerVideo.video() === media) useBrowser(s, true);
                });
                return result;
            } catch (ignore) { return useBrowser(s, false); }
        };
        app.PlayerVideo.listener.follow('destroy', function () {
            if (pending || (session && !session.switching)) endPlayback();
        });
        app.PlayerVideo.listener.follow('loadeddata', function () {
            var s = session;
            if (!s || s.stopped || !current(s)) return;
            window.clearTimeout(s.startTimer);
            if ((!s.compatible && !s.web) || s.restored) return;
            s.restored = true;
            if (s.position > 0 && app.PlayerVideo.to) app.PlayerVideo.to(s.position);
        });
    }
    if (app.PlayerVideo && app.PlayerVideo.listener) {
        var video = app.PlayerVideo.listener;
        video.follow('tracks', function (e) {
            var w = watching;
            if (!w || !w.entered || w.tracks || !e.tracks || !e.tracks.length || w.ctx.params.homeAll) return;
            w.tracks = Array.prototype.slice.call(e.tracks);
            var russian = w.tracks.filter(function (t) {
                return /^(ru|rus|russian)(-|$)/i.test(t.language || t.lang) || /русск/i.test(t.label) ||
                    voices(t.label || '').some(function (name) { return name !== 'Дубляж'; });
            });
            var best = russian.filter(function (t) { return voices(t.label || '').indexOf(w.voice) >= 0; })[0] || russian[0];
            if (!best || best.enabled) return;
            try {
                best.enabled = true;
                if (!best.enabled && !best.onSelect) return;
                w.tracks.forEach(function (t) {
                    if (t !== best) t.enabled = false;
                    t.selected = t === best;
                });
                if (best.onSelect) best.onSelect(best);
            } catch (ignore) { notify('Проверьте звуковую дорожку в плеере'); }
        });
        video.follow('timeupdate', function (e) {
            if (session && session.stopped) return;
            if (session && session.saveOnPlay && e.current > 0 && isFinite(e.current) && current(session)) {
                session.saveOnPlay = false;
                saveMovie(session.data);
            }
            if (session && !session.attempted && e.current > 0 && isFinite(e.current)) {
                window.clearTimeout(session.startTimer);
                session.position = e.current;
                session.original = '';
            }
            var w = watching;
            if (!w || !w.entered || w.done || !(e.current > 0)) return;
            w.done = true;
            w.failed = false;
            window.clearTimeout(w.timer);
            var now = Date.now();
            var history = w.ctx.history;
            var track = (w.tracks || []).filter(function (t) { return t.enabled || t.selected; })[0];
            var studio = track && voices(track.label || '')[0] || w.voice;
            if (studio && history.series && !w.ctx.params.homeAll) remember(history, history.series, studio);
            remember(history, releaseKey(w.item), { at: now, bps: w.bps, ms: (w.metadata || 0) + now - (w.buffer || w.entered) });
        });
        video.follow('error', function (e) {
            if (!e || !e.fatal) return;
            var s = session;
            if (s && current(s)) {
                if (s.switching || s.stopped) return;
                if (s.tizen && !s.web) return useBrowser(s, true);
                if (s.compatible && s.original) {
                    // A preflight decision is advisory. If HLS never started, try the source once.
                    var original = s.original;
                    s.original = '';
                    s.attempted = true;
                    s.compatible = false;
                    return switchStream(s, original);
                }
                if (s.compatible) return giveUp(s);
                if (s.attempted) return s.request ? undefined : giveUp(s);
                var media = app.PlayerVideo.video && app.PlayerVideo.video();
                if ((samsung && !s.saved) || (media && media.error && (media.error.code === 3 || media.error.code === 4)) ||
                    /PLAYER_ERROR_(?:NOT_SUPPORTED_(?:FILE|FORMAT|CODEC)|INVALID_CODEC|DECODE_FAILED)\b/.test(e.error || '') ||
                    (app.Lang && e.error === app.Lang.translate('player_error_one'))) return recover(s);
            }
            if (watching && watching.entered) failed(watching);
        });
    }
    // Let Lampa select the initial Russian track before restoring the user's choice.
    if (openVideo && typeof document !== 'undefined') {
        try {
            // Controls also work on plain video in the dedicated app. Only
            // verified home sessions can access file operations or transcoding.
            var panel;
            app.Player.listener.follow('ready', function (data) {
                panel = standalone && data && !data.iptv && !data.iptv_player && !data.tv &&
                    !data.vast_url && !data.error && typeof data.url === 'string' ?
                    {data:data, simple:true, profile:profileKey()} : null;
            });
            app.Player.listener.follow('destroy', function () { panel = null; });
            installAsabis(app, function () {
                if (session && current(session)) return session;
                return panel && panel.data === app.Player.playdata() && panel.profile === profileKey() ? panel : null;
            }, profileKey, copyId, playerCopy);
        } catch (err) { console.warn('Asabis Player: Lampa controls retained'); }
    }
    if (typeof document !== 'undefined' && app.Component && app.Activity && app.Controller) {
        installCinema(app, {
            standalone: standalone, available: homeButtons, movieId: movieId, catalogId: catalogId, quick: quick, bytes: copySize,
            filePicker: function (ui) { pickerUI = ui; },
            homeDownloads: homeApp + '/?asabis=downloads',
            status: function (id, done) { movieRequest(id, null, done); },
            watch: watchCopy, change: changeCopy,
            deleteSeason: function (series, season, versions, done) {
                movieRequest(series, {action:'delete-season',season:season,versions:versions}, done);
            }
        });
    }

    // Asabis Player · bundled TypeScript for Tizen
function copySize(bytes) {
    if (!(bytes > 0))
        return '0 МБ';
    return bytes < 1073741824 ? Math.ceil(bytes / 1048576) + ' МБ' : (bytes / 1073741824).toFixed(2).replace('.', ',') + ' ГБ';
}
function installAsabis(app, session, profile, copyId, request) {
    var player = app.Player, video = app.PlayerVideo, tv = app.Controller;
    var queue = app.PlayerPlaylist, storage = app.Storage;
    if (!player.render || !player.close || !video.video || !video.playpause || !video.to ||
        !tv || !tv.enabled || !tv.listener || !queue || !queue.get || !queue.position || !queue.listener ||
        !app.PlayerPanel || !storage || !storage.field)
        return;
    var setting = 'asabis_player_mode';
    if (app.SettingsApi && app.SettingsApi.addParam) {
        app.SettingsApi.addParam({ component: 'player',
            param: { name: setting, type: 'select', values: { asabis: 'Asabis Player', stock: 'Стандартный Lampa' }, default: 'asabis' },
            field: { name: 'Панель воспроизведения', description: 'Управление пультом Samsung, клавиатурой и мышью' } });
    }
    var paths = {
        toggle: '<path fill="currentColor" stroke="none" d="M6 4.7Q6 3.1 7.6 4L20 11.1Q21.5 12 20 12.9L7.6 20Q6 20.9 6 19.3Z"/>',
        pause: '<rect x="5.6" y="4" width="4.3" height="16" rx="1" stroke="none" fill="currentColor"/><rect x="14" y="4" width="4.3" height="16" rx="1" stroke="none" fill="currentColor"/>',
        next: '<path fill="currentColor" stroke="none" d="M4.6 4.9Q4.6 3.7 5.8 4.5L16 11.2Q17.3 12 16 12.8L5.8 19.5Q4.6 20.3 4.6 19.1Z"/><path stroke-width="2.6" d="M19.2 5v14"/>',
        rewind: '<path d="M9 1.8 5.7 5.1 9 8.3M6 5a9.2 9.2 0 1 1-2.2 11.7"/>',
        forward: '<path d="m15 1.8 3.3 3.3L15 8.3M18 5a9.2 9.2 0 1 0 2.2 11.7"/>',
        episodes: '<path d="M5 6H2v15h16v-3"/><rect x="6" y="2.8" width="16" height="14.1" rx="2"/><path fill="currentColor" stroke="none" d="M12 6.3v7.2l5.5-3.6Z"/>',
        sound: '<path stroke-width="2.1" d="M2 10v4m4-8v12m4-15v18m4-14v10m4-12v14m4-9v4"/>',
        download: '<path d="M12 2.8v12m-5.3-5.3L12 15l5.3-5.5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
        captions: '<rect x="1.6" y="4" width="20.8" height="16" rx="3"/><path d="M5.5 12h2m3 0h8M5.5 15.6h8m3 0h2"/>',
        preferences: '<path d="M9.6 2h4.8l.6 2.6 2.1 1.2 2.6-.7 2.3 4.1-1.9 2v2.1l1.9 1.9-2.3 4.1-2.6-.7-2.1 1.2-.6 2.2H9.6L9 19.8l-2.1-1.2-2.6.7L2 15.2l1.9-1.9v-2.1L2 9.2l2.3-4.1 2.6.7L9 4.6Z"/><circle cx="12" cy="12.1" r="3.3"/>',
        details: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.15"/>',
        close: '<path d="M6 6l12 12M6 18 18 6"/>', check: '<path stroke-width="2.5" d="m4 12 5 5L20 6"/>'
    };
    function icon(name) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + paths[name] + '</svg>';
    }
    var root = document.createElement('div');
    root.id = 'asabis-player';
    root.setAttribute('lang', 'ru');
    root.innerHTML = '<div class="ap-shade"></div><div class="ap-top"><div class="ap-brand">' +
        '<svg viewBox="0 0 40 34" fill="currentColor" aria-hidden="true"><path d="M0 32 16 3q2.5-4.5 5.2 0L37 32h-9.5L18.6 15 9.2 32Z"/><path d="m14 32 4.6-9 4.7 9Z"/></svg>' +
        'ASABIS</div><div class="ap-clock"></div></div>' +
        '<div class="ap-bottom"><div class="ap-head"><div class="ap-copy"><div class="ap-title"></div>' +
        '<div class="ap-sub"></div></div><div class="ap-tags"></div></div>' +
        '<div class="ap-time"><span class="ap-elapsed"></span>' +
        '<div class="ap-rail" role="slider" aria-label="Перемотка" aria-valuemin="0"><div class="ap-bed">' +
        '<div class="ap-buffer"></div><div class="ap-played"><div class="ap-knob"></div></div></div>' +
        '<div class="ap-bubble"></div></div><span class="ap-duration"></span></div>' +
        '<div class="ap-controls"></div></div><div class="ap-mask"></div>' +
        '<div class="ap-sheet" role="dialog" aria-modal="true"><div class="ap-h"><div class="ap-heading"></div>' +
        '<button class="ap-close" aria-label="Закрыть">' + icon('close') + '</button></div><div class="ap-rows"></div></div>';
    function ui(name) { return root.querySelector('.ap-' + name); }
    var rail = ui('rail'), buttons = ui('controls'), rowsDOM = ui('rows');
    var bar = ui('played'), buffer = ui('buffer'), bubble = ui('bubble'), elapsed = ui('elapsed');
    var style = document.createElement('style');
    style.textContent = ".ap-in-use .player-panel,.ap-in-use .player-info,.ap-in-use .player-video__paused,.ap-in-use .player-footer{display:none!important} .ap-in-use[data-ap-size=\"1\"] .player-video__subtitles{font-size:2.55vw!important} .ap-in-use[data-ap-size=\"2\"] .player-video__subtitles{font-size:3.1vw!important} .ap-in-use[data-ap-color=\"1\"] .player-video__subtitles,.ap-in-use[data-ap-color=\"1\"] .player-video__subtitles *{color:#ffe27c!important} .ap-in-use[data-ap-color=\"2\"] .player-video__subtitles,.ap-in-use[data-ap-color=\"2\"] .player-video__subtitles *{color:#a7eaff!important} .ap-in-use.ap-controls-open .player-video__subtitles:not(.on-top){bottom:33vh!important} #asabis-player{position:absolute;top:0;left:0;width:100%;height:100%;z-index:90;pointer-events:none;color:#fff;overflow:hidden;font:500 1.5vw/1.26 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif;letter-spacing:normal;text-align:left;display:none;box-sizing:border-box;-webkit-user-select:none;user-select:none;-webkit-font-smoothing:antialiased} #asabis-player.ap-mounted{display:block} #asabis-player *{box-sizing:border-box} #asabis-player button{font:inherit;color:inherit;margin:0;padding:0;outline:0;border:0;cursor:pointer;background:none;display:flex;align-items:center;justify-content:center;flex:none;-webkit-tap-highlight-color:transparent} #asabis-player svg{display:block;flex:none;width:2.18vw;height:2.18vw} #asabis-player .ap-top,#asabis-player .ap-bottom,#asabis-player .ap-shade{position:absolute;opacity:0;transition:opacity .22s ease,transform .22s ease} #asabis-player .ap-shade{top:0;left:0;right:0;bottom:0;background:linear-gradient(180deg,rgba(4,8,13,.64),rgba(4,8,13,0) 23%,rgba(4,8,13,0) 39%,rgba(3,8,13,.28) 55%,rgba(3,8,13,.82) 79%,rgba(3,7,12,.98))} #asabis-player .ap-top{left:4.7%;right:4.7%;top:5.5%;display:flex;align-items:center;justify-content:space-between;text-shadow:0 1px 5px #10141b55} #asabis-player .ap-brand{display:flex;align-items:center;font-size:1.55vw;font-weight:800;letter-spacing:.16em} #asabis-player .ap-brand svg{width:2.38vw;height:2.1vw;color:#ff6538;margin-right:.72vw} #asabis-player .ap-clock{font-size:1.7vw;font-variant-numeric:tabular-nums;font-weight:500;letter-spacing:.025em} #asabis-player .ap-bottom{bottom:6%;left:4.7%;right:4.7%;transform:translateY(.6vw)} #asabis-player.ap-visible .ap-shade,#asabis-player.ap-visible .ap-bottom,#asabis-player.ap-visible .ap-top{opacity:1;transform:none} #asabis-player.ap-visible .ap-bottom{pointer-events:auto} #asabis-player .ap-head{display:flex;align-items:flex-end;justify-content:space-between;margin-bottom:1.25vw;text-shadow:0 .12vw .6vw rgba(0,0,0,.4)} #asabis-player .ap-copy{min-width:0;flex:1} #asabis-player .ap-title{font-size:3.68vw;line-height:1.15;font-weight:700;letter-spacing:-.032em;white-space:nowrap;overflow:hidden;text-overflow:ellipsis} #asabis-player .ap-sub{display:flex;align-items:center;color:#e6e8eb;font-size:1.63vw;margin-top:.62vw;line-height:1.25;white-space:pre;letter-spacing:.005em;font-weight:500} #asabis-player .ap-sub:empty{display:none} #asabis-player .ap-tags{display:flex;align-items:center;margin:0 0 .11vw 1.5vw} #asabis-player .ap-tags span{padding:.14vw .47vw;border:.1vw solid rgba(255,255,255,.55);font-size:1.1vw;font-weight:700;color:#fff;border-radius:.32vw;margin-left:.55vw;letter-spacing:.035em;text-shadow:none} #asabis-player .ap-time{height:3.1vw;display:flex;align-items:center;font-size:1.44vw;font-variant-numeric:tabular-nums;letter-spacing:.02em;font-weight:600} #asabis-player .ap-duration{color:#d7dbe0} #asabis-player .ap-rail{position:relative;cursor:pointer;flex:1;margin:0 1.37vw;height:100%;display:flex;align-items:center} #asabis-player .ap-bed{position:relative;width:100%;height:.39vw;background:rgba(222,231,245,.25);border-radius:1vw;transition:height .15s ease} #asabis-player .ap-rail.ap-on .ap-bed{height:.63vw} #asabis-player .ap-played,#asabis-player .ap-buffer{position:absolute;top:0;bottom:0;left:0;border-radius:1vw;width:0} #asabis-player .ap-buffer{background:rgba(248,251,255,.45)} #asabis-player .ap-played{background:#ff6538} #asabis-player .ap-knob{position:absolute;border-radius:50%;right:0;top:50%;transform:translate(50%,-50%);background:#fff;width:1.03vw;height:1.03vw;box-shadow:0 0 0 .19vw #ff6439} #asabis-player .ap-on .ap-knob{width:1.35vw;height:1.35vw;box-shadow:0 0 0 .24vw #ff6538,0 0 0 .72vw rgba(255,101,56,.19)} #asabis-player .ap-bubble{position:absolute;bottom:108%;display:none;background:#fff;color:#0b1521;border-radius:.64vw;transform:translateX(-50%);padding:.55vw 1vw;font-size:1.4vw;white-space:pre;box-shadow:0 .33vw 1vw #0004} #asabis-player .ap-moving .ap-bubble{display:block} #asabis-player .ap-controls{margin-top:1.18vw;display:flex;align-items:center} #asabis-player .ap-btn,#asabis-player .ap-close{position:relative;min-width:4.18vw;height:4.18vw;border-radius:4vw;transition:background .12s,color .12s,transform .12s} #asabis-player .ap-toggle{width:4.36vw;height:4.36vw;background:rgba(255,255,255,.14);margin-right:1.42vw} #asabis-player .ap-toggle svg{width:2.39vw;height:2.39vw} #asabis-player .ap-controls button+button{margin-left:.5vw} #asabis-player .ap-controls .ap-wide{display:flex;padding:0 1.22vw} #asabis-player .ap-wide svg{width:1.98vw;height:1.98vw;margin-right:.78vw} #asabis-player .ap-wide span{font-size:1.48vw;font-weight:600;max-width:18vw;overflow:hidden;white-space:nowrap;text-overflow:ellipsis} #asabis-player .ap-controls .ap-episodes,#asabis-player .ap-controls .ap-download{margin-left:1.55vw} #asabis-player .ap-episodes:before,#asabis-player .ap-download:before{content:\"\";position:absolute;left:-.87vw;width:1px;height:2vw;background:#ffffff4f} #asabis-player .ap-meter{margin:.98vw 0 .45vw;height:.4vw;border-radius:1vw;background:#ffffff30} #asabis-player .ap-meter div{background:#ff6538;border-radius:inherit;height:100%} #asabis-player .ap-download svg{color:#ff774a} #asabis-player .ap-controls .ap-sound{margin-left:auto;background:rgba(245,248,255,.12);padding:0 1.36vw;height:3.8vw;margin-right:.9vw} #asabis-player .ap-sound svg{color:#ff774a;width:1.67vw} #asabis-player .ap-captions.ap-marked:after{content:\"\";width:1vw;height:.18vw;border-radius:.15vw;background:#ff6538;position:absolute;bottom:.4vw;left:50%;margin-left:-.5vw} #asabis-player .ap-rewind span,#asabis-player .ap-forward span{position:absolute;font:bold .87vw/1 Arial,sans-serif;left:0;right:0;text-align:center;top:44%} #asabis-player .ap-rewind svg,#asabis-player .ap-forward svg{width:2.43vw;height:2.43vw} #asabis-player .ap-controls button.ap-focus{background:#fff;color:#0b1017;box-shadow:0 .18vw 1.1vw #0003;transform:scale(1.06)} #asabis-player .ap-controls .ap-toggle.ap-focus{background:#ff6538;color:white;box-shadow:0 0 0 .23vw rgba(255,101,56,.23),0 .25vw 1.8vw rgba(255,77,18,.21)} #asabis-player .ap-mask{display:none;position:absolute;top:0;left:0;bottom:0;right:0;background:linear-gradient(to right,#02080f32,rgba(2,7,15,.70));pointer-events:auto} #asabis-player.ap-has-sheet .ap-mask{display:block} #asabis-player .ap-sheet{display:none;position:absolute;top:50%;right:4.7%;width:35vw;transform:translateY(-50%);border-radius:1.56vw;border:1px solid #ffffff24;background:rgba(16,23,32,.98);pointer-events:auto;padding:1.4vw;box-shadow:0 1vw 5vw #0005} #asabis-player.ap-has-sheet .ap-sheet{display:block} #asabis-player.ap-has-sheet .ap-bottom{opacity:.42} #asabis-player .ap-h{display:flex;align-items:center;justify-content:space-between;margin:.15vw .3vw 1vw 1vw} #asabis-player .ap-heading{font-size:2.05vw;letter-spacing:-.02em;font-weight:700} #asabis-player .ap-close{min-width:3vw;height:3vw;background:#ffffff0d} #asabis-player .ap-close svg{width:1.64vw;height:1.64vw} #asabis-player .ap-rows{position:relative;max-height:37vw;overflow:auto;scrollbar-width:none} #asabis-player .ap-rows::-webkit-scrollbar{display:none} #asabis-player .ap-row{position:relative;display:block;width:100%;text-align:left;padding:1.02vw 3.65vw 1.02vw 1.17vw;min-height:4.15vw;border-radius:.86vw} #asabis-player .ap-row+.ap-row{margin-top:.22vw} #asabis-player .ap-row strong,#asabis-player .ap-row span{display:block;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;font-size:1.5vw;font-weight:600} #asabis-player .ap-row span{color:#b4bfce;font-size:1.24vw;font-weight:500;margin-top:.28vw;white-space:normal;overflow-wrap:anywhere} #asabis-player .ap-row svg{position:absolute;right:1.1vw;top:50%;margin-top:-1vw;width:2vw;height:2vw;color:#ff6433} #asabis-player .ap-row.ap-focus{background:white;color:#101822} #asabis-player .ap-row.ap-focus span{color:#465360} #asabis-player .ap-row.ap-focus svg{color:#e94112} @media (hover:hover){#asabis-player .ap-btn:hover,#asabis-player .ap-close:hover,#asabis-player .ap-row:not(:disabled):hover{background:#ffffff26}#asabis-player .ap-row.ap-focus:hover{background:#fff}}";
    var names = { sound: 'Озвучка', captions: 'Субтитры', episodes: 'Серии', preferences: 'Настройки',
        details: 'О видео', download: 'Копия на сервере', confirm: 'Подтверждение' };
    var speedSteps = [5, 10, 15, 30];
    var fontSizes = ['Обычный', 'Крупный', 'Очень крупный'];
    var fontColors = ['Белый', 'Жёлтый', 'Голубой'];
    var host = null, current = null;
    var controls = [], rows = [], tracks = [], subs = [];
    var controller = null, saved = {}, attached = {};
    var sheet = null, focus = 0, row = 0, target = -1, position = 0, duration = 0;
    var visible = false, paused = false, seeking = false, active = false, loaded = false;
    var lastStep = 0, repeats = 0, idleTimer = 0, seekTimer = 0, lastDir = 0;
    var width = 0, height = 0, trackIndex = -1, subIndex = -1, remembered = '', key = '';
    var step = 10, size = 0, color = 0;
    var copy = null, copyTimer = 0, revision = 0, confirm = null;
    function later(fn, delay) { return window.setTimeout(fn, delay); }
    function time(seconds) {
        var s = Math.floor(Math.max(0, seconds)), h = Math.floor(s / 3600), m = Math.floor(s % 3600 / 60);
        return (h ? h + ':' : '') + (m < 10 ? '0' : '') + m + ':' + (s % 60 < 10 ? '0' : '') + s % 60;
    }
    function bound(val, max) { return Math.min(Math.max(0, val), Math.max(0, max)); }
    function read(pref) { return String(storage.get('asabis_' + profile() + '_' + pref, '') || ''); }
    function save(pref, value) { storage.set('asabis_' + profile() + '_' + pref, value); }
    function device() {
        try {
            return video.video();
        }
        catch (_) {
            return undefined;
        }
    }
    function episode(item) {
        return [item.season ? 'Сезон ' + item.season : '', item.episode ? 'Серия ' + item.episode : ''].filter(Boolean).join('   ·   ');
    }
    function sourceStream() {
        if (current && current.video)
            return current.video;
        var data = current && current.data.ffprobe;
        var list = data && (Array.isArray(data) ? data : data.streams);
        return list && Array.isArray(list) ? list.filter(function (i) { return i.codec_type === 'video'; })[0] || {} : {};
    }
    function language(track) {
        var code = String(track.language || track.lang || (track.extra && (track.extra.language || track.extra.track_lang)) || '').toLowerCase().split(/[-_]/)[0];
        var languages = { rus: 'Русский', ru: 'Русский', eng: 'Английский', en: 'Английский', fr: 'Французский', fra: 'Французский', de: 'Немецкий', deu: 'Немецкий', uk: 'Украинский', ukr: 'Украинский', jpn: 'Японский', ja: 'Японский', es: 'Испанский', spa: 'Испанский', kor: 'Корейский', ko: 'Корейский', und: '' };
        return languages[code] === undefined ? code.toUpperCase() : languages[code];
    }
    function trackInfo(t, n, cc) {
        if (cc === void 0) { cc = false; }
        var tr = current && !current.compatible && current.data.translate;
        var translated = tr && (cc ? tr.subs : tr.tracks);
        var source = translated && translated[n];
        var lang = (source && language(source)) || language(t);
        var label = String((source && source.label) || t.label || (t.extra && t.extra.title) || '').trim();
        var ch = t.extra && Number(t.extra.channels);
        var suffix = ch === 6 ? '5.1' : ch === 8 ? '7.1' : ch === 2 ? 'Стерео' : '';
        var codec = String(t.extra && t.extra.fourCC || '').toUpperCase();
        return { name: label || lang || (cc ? 'Субтитры ' : 'Дорожка ') + (n + 1),
            detail: [label && lang !== label ? lang : '', codec, suffix].filter(Boolean).join(' · '),
            signature: label ? lang + '|' + label : lang };
    }
    function videoTags() {
        var meta = sourceStream(), tags = [];
        var converted = current && current.compatible;
        var h = height || (!converted && meta.height) || 0;
        var w = width || (!converted && meta.width) || 0;
        if (converted)
            tags.push('HLS');
        if (w >= 3800 || h >= 2160)
            tags.push('4K');
        else if (w >= 1900 || h >= 1080)
            tags.push('1080p');
        else if (w >= 1260 || h >= 720)
            tags.push('HD');
        else if (h > 0)
            tags.push(h + 'p');
        if (!converted && (meta.color_transfer === 'smpte2084' || meta.color_transfer === 'arib-std-b67'))
            tags.push('HDR');
        var t = tracks[trackIndex];
        if (t && t.extra && Number(t.extra.channels) === 6)
            tags.push('5.1');
        return tags;
    }
    function refreshTags() {
        var box = ui('tags');
        box.textContent = '';
        videoTags().forEach(function (name) { var tag = document.createElement('span'); tag.textContent = name; box.appendChild(tag); });
    }
    function refreshClock() {
        var d = new Date();
        ui('clock').textContent = (d.getHours() < 10 ? '0' : '') + d.getHours() + ':' + ('0' + d.getMinutes()).slice(-2);
    }
    function refreshTime() {
        var spot = target < 0 ? position : target;
        var pct = duration ? bound(spot / duration * 100, 100) : 0;
        elapsed.textContent = time(spot);
        ui('duration').textContent = duration ? time(duration) : '–:––';
        bar.style.width = pct + '%';
        rail.setAttribute('aria-valuenow', String(Math.round(spot)));
        rail.setAttribute('aria-valuemax', String(Math.round(duration)));
        if (target >= 0) {
            bubble.textContent = time(spot) + '   ' + (spot < position ? '−' : '+') + Math.round(Math.abs(spot - position)) + ' с';
            bubble.style.left = Math.max(9, Math.min(91, pct)) + '%';
        }
        rail.classList.toggle('ap-moving', target >= 0);
        rail.classList.toggle('ap-on', seeking);
    }
    function updatePlay() {
        var b = buttons.firstElementChild;
        if (!b)
            return;
        b.innerHTML = icon(paused ? 'toggle' : 'pause');
        b.setAttribute('aria-label', paused ? 'Продолжить' : 'Пауза');
    }
    function highlight() {
        for (var i = 0; i < buttons.children.length; i++) {
            var b = buttons.children[i];
            b.classList.toggle('ap-focus', !sheet && !seeking && focus === i);
            b.classList.toggle('ap-marked', controls[i].key === 'captions' && subIndex >= 0);
        }
        rail.classList.toggle('ap-on', seeking && !sheet);
    }
    function makeControls() {
        var old = controls[focus] && controls[focus].key;
        controls = [{ key: 'toggle', label: 'Пауза' }, { key: 'rewind', label: 'Назад' }, { key: 'forward', label: 'Вперёд' }];
        var list = queue.get() || [];
        if (list.length > 1 && (!copy || (current === null || current === void 0 ? void 0 : current.data.episode))) {
            if (queue.position() + 1 < list.length)
                controls.push({ key: 'next', label: 'Далее' });
            controls.push({ key: 'episodes', label: current && current.data.episode ? 'Серии' : 'Плейлист', large: true });
        }
        if (copy)
            controls.push({ key: 'download', label: copyLabel(copy), large: true });
        var audio = 'Озвучка';
        if (tracks[trackIndex])
            audio = trackInfo(tracks[trackIndex], trackIndex).name;
        else if (current && current.compatible)
            audio = 'Звук AAC';
        controls.push({ key: 'sound', label: audio, large: true }, { key: 'captions', label: 'Субтитры' }, { key: 'preferences', label: 'Настройки' });
        buttons.textContent = '';
        focus = 0;
        controls.forEach(function (c, i) {
            var b = document.createElement('button');
            b.className = 'ap-btn ap-' + c.key + (c.large ? ' ap-wide' : '');
            b.setAttribute('aria-label', c.label);
            b.setAttribute('type', 'button');
            b.innerHTML = icon(c.key === 'download' && copy && copy.state === 'ready' ? 'check' : c.key);
            if (c.large || c.key === 'rewind' || c.key === 'forward') {
                var span = document.createElement('span');
                span.textContent = c.large ? c.label : String(step);
                b.appendChild(span);
            }
            b.onclick = function (e) { e.stopPropagation(); focus = i; seeking = false; choose(c.key); };
            buttons.appendChild(b);
            if (old === c.key)
                focus = i;
        });
        updatePlay();
        highlight();
        refreshTags();
    }
    function copyLabel(c) {
        switch (c.state) {
            case 'saving': return 'Загрузка · ' + (c.percent || 0) + '%';
            case 'queued': return 'В очереди';
            case 'paused': return 'Продолжить';
            case 'ready': return 'Загружен · 100%';
            case 'busy': return 'Другая версия';
            case 'unavailable': return 'Нет связи';
            case 'pending': return 'Обновляю…';
            case 'stopping': return 'Отмена…';
            case 'failed':
            case 'space': return 'Повторить';
            default: return 'Скачать';
        }
    }
    function paintCopy(status) {
        var keep = copy && copy.version === status.version && copy.state === status.state;
        copy = status;
        if (!current)
            return;
        var progress = status.state === 'saving' && status.size;
        ui('sub').textContent = episode(current.data) || (progress ? copySize(status.done || 0) + ' из ' + copySize(status.size || 0) + ' на сервере' :
            status.state === 'ready' ? 'На сервере' + (status.size ? '   ·   ' + copySize(status.size) : '') : '');
        makeControls();
        if (sheet === 'download')
            openSheet('download', keep ? row : undefined);
    }
    function updateCopy(action, version) {
        if (action === void 0) { action = 'status'; }
        if (version === void 0) { version = ''; }
        var s = current, seq = ++revision;
        if (!s)
            return;
        window.clearTimeout(copyTimer);
        if (action !== 'status') {
            confirm = null;
            sheet = 'download';
            paintCopy({ state: 'pending' });
        }
        request(s.data, action, version, function (result) {
            if (current !== s || session() !== s || revision !== seq)
                return;
            if (action !== 'status' && result.state !== 'space' && result.state !== 'unavailable') {
                updateCopy();
                return;
            }
            paintCopy(result);
            if (['saving', 'queued', 'stopping', 'busy'].indexOf(result.state) >= 0) {
                copyTimer = later(function () { return updateCopy(); }, result.state === 'stopping' ? 1000 : 4000);
            }
        });
    }
    function copyRows() {
        var c = copy || { state: 'unavailable' };
        if (sheet === 'confirm' && confirm) {
            var choice_1 = confirm, remove_1 = choice_1.state === 'ready';
            return [{ name: remove_1 ? 'Удалить копию с сервера?' : 'Остановить загрузку?',
                    detail: remove_1 ? 'На сервере освободится ' + copySize(choice_1.size || 0) : 'Недокачанная часть будет удалена' },
                { name: 'Оставить как есть', action: function () { return openSheet('download'); } },
                { name: remove_1 ? 'Удалить с сервера' : 'Отменить загрузку', action: function () { return updateCopy(remove_1 ? 'delete' : 'cancel', choice_1.version); } }];
        }
        var ready = c.state === 'ready';
        if (ready || c.state === 'saving' || c.state === 'queued') {
            var total = copySize(c.size || 0);
            var left = c.expires ? Math.max(1, Math.ceil((c.expires - Date.now() / 1000) / 3600)) : 0;
            var detail = ready ? total + (left ? ' · Осталось ' + left + ' ч' : '') : copySize(c.done || 0) + ' из ' + total;
            var items = [{ name: copyLabel(c), detail: detail, percent: ready ? 100 : c.percent || 0 },
                { name: 'Вернуться к просмотру', action: closeSheet }];
            if (current && current.saved)
                items.push({ name: 'Воспроизведение с сервера', detail: 'Удалить копию можно в «Загрузках» после просмотра' });
            else if (c.version)
                items.push({ name: ready ? 'Удалить с сервера' : 'Отменить загрузку',
                    action: function () { confirm = c; openSheet('confirm'); } });
            return items;
        }
        if (c.state === 'busy')
            return [{ name: 'Загружается другая версия', detail: 'Управление доступно в «Загрузках»' },
                { name: 'Закрыть', action: closeSheet }];
        if (c.state === 'pending' || c.state === 'stopping')
            return [{ name: copyLabel(c) }, { name: 'Закрыть', action: closeSheet }];
        if (c.state === 'unavailable')
            return [{ name: 'Проверить ещё раз', detail: 'Нет ответа от домашнего сервера', action: function () { return updateCopy(); } }];
        return [{ name: c.state === 'empty' ? 'Скачать на сервер' : c.state === 'paused' ? 'Продолжить загрузку' : 'Повторить загрузку',
                detail: c.state === 'space' ? 'Недостаточно места на сервере' : 'Сохранить этот файл на 24 часа', action: function () { return updateCopy('save'); } }];
    }
    function arm() {
        window.clearTimeout(idleTimer);
        if (visible && !paused && !sheet && target < 0)
            idleTimer = later(hide, 4600);
    }
    function show(reset) {
        if (reset === void 0) { reset = false; }
        if (!active)
            return;
        if (!visible || reset) {
            focus = 0;
            seeking = false;
        }
        visible = true;
        root.classList.add('ap-visible');
        if (host)
            host.classList.add('ap-controls-open');
        highlight();
        refreshTime();
        refreshClock();
        arm();
    }
    function hide() {
        visible = false;
        seeking = false;
        root.classList.remove('ap-visible');
        if (host)
            host.classList.remove('ap-controls-open');
        window.clearTimeout(idleTimer);
    }
    function clearSeek() {
        window.clearTimeout(seekTimer);
        target = -1;
        repeats = 0;
        lastStep = 0;
        refreshTime();
    }
    function commitSeek() {
        if (target < 0 || !current || !active)
            return;
        var to = target, el = device();
        clearSeek();
        position = to;
        if (paused && el)
            el.currentTime = to;
        else
            video.to(to);
        refreshTime();
        arm();
    }
    function skip(direction) {
        if (!duration || !loaded)
            return;
        var now = Date.now();
        repeats = now - lastStep < 430 && direction === lastDir ? repeats + 1 : 0;
        lastDir = direction;
        lastStep = now;
        var delta = step * (repeats > 8 ? 6 : repeats > 3 ? 3 : 1);
        target = bound((target < 0 ? position : target) + direction * delta, duration - 1);
        show();
        seeking = true;
        highlight();
        refreshTime();
        window.clearTimeout(seekTimer);
        seekTimer = later(commitSeek, 410);
    }
    function safeChoose(t, n, cc) {
        var list = cc ? subs : tracks;
        if (!cc && !list[n])
            return;
        try {
            list.forEach(function (v, i) {
                if (cc)
                    v.mode = n === i ? 'showing' : 'disabled';
                else if (i !== n)
                    v.enabled = false;
                v.selected = i === n;
            });
            if (cc) {
                if (video.subsview)
                    video.subsview(n >= 0);
                subIndex = n;
            }
            else {
                t.enabled = true;
                trackIndex = n;
            }
            if (n >= 0 && t.onSelect)
                t.onSelect(t);
            if (!cc && key && tracks.length > 1) {
                remembered = trackInfo(t, n).signature;
                if (remembered && tracks.filter(function (item, i) { return trackInfo(item, i).signature === remembered; }).length === 1)
                    save(key, remembered.slice(0, 160));
            }
        }
        catch (_) {
            nativeControls();
            return;
        }
        makeControls();
        closeSheet();
    }
    function restoreTrack(items) {
        tracks = items;
        trackIndex = tracks.findIndex(function (t) { return !!t.selected || !!t.enabled; });
        if (trackIndex < 0 && tracks.length)
            trackIndex = 0;
        if (key && remembered && tracks.length > 1 && current && !current.compatible) {
            var matches = tracks.filter(function (t, i) { return trackInfo(t, i).signature === remembered; });
            if (matches.length === 1 && tracks.indexOf(matches[0]) !== trackIndex) {
                safeChoose(matches[0], tracks.indexOf(matches[0]), false);
            }
        }
        makeControls();
        if (sheet === 'sound')
            openSheet('sound');
    }
    function subStyle() {
        if (!host)
            return;
        host.setAttribute('data-ap-size', String(size));
        host.setAttribute('data-ap-color', String(color));
    }
    function closeSheet() {
        sheet = null;
        rows = [];
        rowsDOM.textContent = '';
        root.classList.remove('ap-has-sheet');
        highlight();
        arm();
    }
    function selectEpisode(index) {
        var playlist = queue.get();
        if (!playlist || !playlist[index] || index === queue.position()) {
            closeSheet();
            return;
        }
        closeSheet();
        queue.listener.send('select', { playlist: playlist, position: index, item: playlist[index] });
    }
    function details() {
        var converted = current && current.compatible;
        var meta = sourceStream(), t = tracks[trackIndex];
        var codec = converted ? 'H.264' : String(meta.codec_name || '').toUpperCase();
        var audio = converted ? 'AAC' : t && t.extra && t.extra.fourCC;
        var w = width || (!converted && meta.width), h = height || (!converted && meta.height);
        var res = w && h ? w + ' × ' + h : '';
        var entries = [{ name: 'Воспроизведение', detail: converted ? 'Через сервер · HLS' :
                    current && current.saved ? 'Сохранённый файл' : current && current.simple ? 'Напрямую' : 'Напрямую · TorrServer' }];
        if (codec || res)
            entries.push({ name: 'Видео', detail: [codec, res].filter(Boolean).join(' · ') });
        if (audio || t)
            entries.push({ name: 'Звук', detail: [t && trackInfo(t, trackIndex).name, audio].filter(Boolean).join(' · ') });
        var el = device(), ranges = el && el.buffered;
        if (ranges && ranges.length) {
            for (var i = 0; i < ranges.length; i++)
                if (ranges.start(i) <= position && ranges.end(i) >= position) {
                    entries.push({ name: 'В буфере', detail: Math.floor(ranges.end(i) - position) + ' с' });
                    break;
                }
        }
        entries.push({ name: 'Закрыть', action: closeSheet });
        return entries;
    }
    function afterChoice(change) {
        change();
        if (sheet)
            openSheet(sheet, row);
    }
    function sheetItems(which) {
        if (which === 'download' || which === 'confirm')
            return copyRows();
        if (which === 'details')
            return details();
        if (which === 'episodes')
            return (queue.get() || []).map(function (item, i) { return ({
                name: episode(item) || item.title || 'Видео ' + (i + 1),
                detail: item.episode && item.title && item.title !== item.first_title && !/\.\w{2,4}$/i.test(item.title) ? item.title : '',
                checked: i === queue.position(), action: function () { return selectEpisode(i); }
            }); });
        if (which === 'sound') {
            if (!tracks.length || current && current.compatible)
                return [{
                        name: current && current.compatible ? 'Совместимый поток' : 'Дорожки не переданы',
                        detail: current && current.compatible ? 'Сервер выбирает одну дорожку с приоритетом русского языка' : 'Открыть штатное меню Lampa',
                        action: current && current.compatible ? closeSheet : nativeControls
                    }];
            return tracks.map(function (t, i) {
                var info = trackInfo(t, i);
                return { name: info.name, detail: info.detail || 'Дорожка ' + (i + 1), checked: i === trackIndex, action: function () { return safeChoose(t, i, false); } };
            });
        }
        if (which === 'captions') {
            var options_1 = [{ name: 'Выключены', checked: subIndex < 0, action: function () { return safeChoose({}, -1, true); } }];
            subs.forEach(function (t, i) {
                var info = trackInfo(t, i, true);
                options_1.push({ name: info.name, detail: info.detail || 'Субтитры ' + (i + 1), checked: subIndex === i, action: function () { return safeChoose(t, i, true); } });
            });
            if (!subs.length)
                options_1.push({ name: 'Нет встроенных субтитров', detail: 'Открыть штатное меню Lampa', action: nativeControls });
            else
                options_1.push({ name: 'Размер текста', detail: fontSizes[size], action: function () { return afterChoice(function () {
                        size = (size + 1) % fontSizes.length;
                        save('size', String(size));
                        subStyle();
                    }); } }, { name: 'Цвет текста', detail: fontColors[color], action: function () { return afterChoice(function () {
                        color = (color + 1) % fontColors.length;
                        save('color', String(color));
                        subStyle();
                    }); } });
            return options_1;
        }
        var options = [
            { name: 'Шаг перемотки', detail: step + ' секунд', action: function () { return afterChoice(function () {
                    step = speedSteps[(speedSteps.indexOf(step) + 1) % speedSteps.length];
                    save('step', String(step));
                    makeControls();
                }); } },
            { name: 'Следующая серия', detail: storage.field('playlist_next') ? 'Автоматически' : 'Вручную', action: function () { return afterChoice(function () {
                    storage.set('playlist_next', !storage.field('playlist_next'));
                }); } },
            { name: 'О видео', detail: 'Формат и способ воспроизведения', action: function () { return openSheet('details'); } },
            { name: 'Панель Lampa', detail: 'Вернуть до конца просмотра', action: nativeControls }
        ];
        if (copy && !(current === null || current === void 0 ? void 0 : current.data.episode) && (queue.get() || []).length > 1)
            options.splice(3, 0, { name: 'Файлы раздачи', action: function () { return openSheet('episodes'); } });
        return options;
    }
    function highlightRow() {
        for (var i = 0; i < rowsDOM.children.length; i++)
            rowsDOM.children[i].classList.toggle('ap-focus', i === row);
        var item = rowsDOM.children[row];
        if (item) {
            if (item.offsetTop < rowsDOM.scrollTop)
                rowsDOM.scrollTop = item.offsetTop;
            else if (item.offsetTop + item.offsetHeight > rowsDOM.scrollTop + rowsDOM.clientHeight)
                rowsDOM.scrollTop = item.offsetTop + item.offsetHeight - rowsDOM.clientHeight;
        }
    }
    function openSheet(which, at) {
        if (which !== 'confirm')
            confirm = null;
        clearSeek();
        seeking = false;
        sheet = which;
        show();
        var header = ui('heading');
        header.textContent = which === 'episodes' && current && !current.data.episode ? 'Плейлист' : names[which];
        rows = sheetItems(which);
        var selected = rows.findIndex(function (r) { return !!r.checked; });
        row = bound(at !== undefined ? at : selected < 0 ? rows.findIndex(function (r) { return !!r.action; }) : selected, rows.length - 1);
        rowsDOM.textContent = '';
        rows.forEach(function (entry, index) {
            var button = document.createElement('button');
            button.className = 'ap-row';
            var title = document.createElement('strong');
            title.textContent = entry.name;
            button.appendChild(title);
            if (entry.detail) {
                var extra = document.createElement('span');
                extra.textContent = entry.detail;
                button.appendChild(extra);
            }
            if (entry.percent !== undefined) {
                var meter = document.createElement('div'), fill = document.createElement('div');
                meter.className = 'ap-meter';
                fill.style.width = bound(entry.percent, 100) + '%';
                meter.appendChild(fill);
                button.appendChild(meter);
            }
            if (entry.checked)
                button.insertAdjacentHTML('beforeend', icon('check'));
            if (!entry.action)
                button.disabled = true;
            button.onclick = function (e) { e.stopPropagation(); row = index; if (entry.action)
                entry.action(); };
            rowsDOM.appendChild(button);
        });
        root.classList.add('ap-has-sheet');
        highlightRow();
    }
    function choose(action) {
        if (!active)
            return;
        if (action === 'rewind' || action === 'forward') {
            skip(action === 'rewind' ? -1 : 1);
            return;
        }
        if (action === 'next') {
            clearSeek();
            queue.next();
            return;
        }
        if (action === 'toggle') {
            video.playpause();
            show();
            return;
        }
        openSheet(action);
    }
    function horizontal(dir) {
        if (sheet) {
            if (dir < 0)
                back();
            return;
        }
        if (!visible || seeking || target >= 0) {
            skip(dir);
            return;
        }
        focus = bound(focus + dir, controls.length - 1);
        highlight();
        arm();
    }
    function vertical(dir) {
        if (sheet) {
            var i = row;
            do {
                i += dir;
            } while (rows[i] && !rows[i].action);
            if (rows[i]) {
                row = i;
                highlightRow();
            }
            return;
        }
        if (!visible) {
            show(true);
            return;
        }
        if (target >= 0)
            commitSeek();
        seeking = dir < 0;
        highlight();
        arm();
    }
    function ok() {
        if (sheet) {
            var item = rows[row];
            if (item && item.action)
                item.action();
            return;
        }
        if (target >= 0) {
            commitSeek();
            return;
        }
        if (!visible || seeking)
            choose('toggle');
        else if (controls[focus])
            choose(controls[focus].key);
    }
    function back() {
        if (sheet === 'confirm') {
            openSheet('download');
            return;
        }
        if (sheet === 'details') {
            openSheet('preferences', 2);
            return;
        }
        if (sheet) {
            closeSheet();
            return;
        }
        if (target >= 0) {
            clearSeek();
            arm();
            return;
        }
        if (visible) {
            hide();
            return;
        }
        player.close();
    }
    var keys = {
        left: function () { return horizontal(-1); }, right: function () { return horizontal(1); }, up: function () { return vertical(-1); }, down: function () { return vertical(1); },
        enter: ok, back: back, stop: function () { return player.close(); }, playpause: function () { return choose('toggle'); },
        rewindForward: function () { return skip(1); }, rewindBack: function () { return skip(-1); }, play: function () { video.play(); show(); },
        pause: function () { video.pause(); show(); }, long: function () { return openSheet('sound'); }, info: function () { return openSheet('details'); }
    };
    function release() {
        if (controller) {
            var c_1 = controller;
            Object.keys(attached).forEach(function (k) {
                if (c_1[k] !== attached[k])
                    return;
                if (saved[k] === undefined)
                    delete c_1[k];
                else
                    c_1[k] = saved[k];
            });
        }
        controller = null;
        saved = {};
        attached = {};
        active = false;
        clearSeek();
        closeSheet();
        hide();
        if (host)
            host.classList.remove('ap-in-use');
        root.classList.remove('ap-mounted');
    }
    function close() {
        window.clearTimeout(copyTimer);
        revision++;
        copy = confirm = null;
        release();
        if (host) {
            host.removeAttribute('data-ap-size');
            host.removeAttribute('data-ap-color');
            host.removeEventListener('mousemove', mouse);
        }
        if (root.parentNode)
            root.parentNode.removeChild(root);
        host = null;
        current = null;
        tracks = [];
        subs = [];
        loaded = false;
        trackIndex = subIndex = -1;
    }
    function nativeControls() {
        close();
        if (app.PlayerPanel.toggle)
            app.PlayerPanel.toggle();
    }
    function bindRemote() {
        if (!current || !host)
            return;
        var state = tv.enabled();
        if (!state || state.name !== 'player' || !state.controller || !state.controller.back || session() !== current) {
            if (active)
                release();
            return;
        }
        if (active && state.controller === controller)
            return;
        if (controller)
            release();
        var c = controller = state.controller;
        try {
            Object.keys(keys).forEach(function (k) {
                saved[k] = c[k];
                attached[k] = function () { try {
                    keys[k]();
                }
                catch (_) {
                    close();
                } };
                c[k] = attached[k];
            });
            active = true;
            host.classList.add('ap-in-use');
            root.classList.add('ap-mounted');
            show(true);
        }
        catch (_) {
            close();
        }
    }
    function mouse() { if (active && !sheet)
        show(); }
    function start(data) {
        close();
        var s = session();
        if (!s || s.stopped || s.data !== data || storage.field(setting) === 'stock')
            return;
        var element = player.render();
        if (!element || !element[0] || !element[0].appendChild)
            return;
        current = s;
        host = element[0];
        var card = data.card || {};
        var name = card.name || card.title || data.first_title || data.title || 'Видео';
        ui('title').textContent = name;
        var part = episode(data);
        ui('sub').textContent = part;
        key = part && card.id ? 'voice_' + (card.source || 'tmdb') + '_' + card.id : '';
        remembered = key ? read(key) : '';
        step = Number(read('step'));
        if (speedSteps.indexOf(step) < 0)
            step = 10;
        size = bound(Math.floor(+read('size') || 0), 2);
        color = bound(Math.floor(+read('color') || 0), 2);
        position = duration = width = height = 0;
        target = -1;
        paused = false;
        buffer.style.width = '0';
        if (!style.parentNode)
            document.head.appendChild(style);
        host.appendChild(root);
        host.addEventListener('mousemove', mouse);
        subStyle();
        makeControls();
        bindRemote();
        if (!s.simple && copyId(data))
            updateCopy();
    }
    function updateClock(e) {
        if (!current)
            return;
        if (e.duration && isFinite(e.duration))
            duration = e.duration;
        if (e.current !== undefined && isFinite(e.current))
            position = e.current;
        if (duration > 0)
            loaded = true;
        if (visible)
            refreshTime();
    }
    function sizeEvent(e) {
        if (!current || !e.width || !e.height || (width === e.width && height === e.height))
            return;
        width = e.width;
        height = e.height;
        refreshTags();
    }
    function resetStream() {
        if (!current)
            return;
        tracks = [];
        subs = [];
        trackIndex = subIndex = -1;
        width = height = 0;
        loaded = false;
        buffer.style.width = '0';
        clearSeek();
        closeSheet();
        makeControls();
    }
    function listen(name, handler) {
        video.listener.follow(name, function (e) {
            if (!current)
                return;
            try {
                handler(e || {});
            }
            catch (_) {
                close();
            }
        });
    }
    ui('close').onclick = back;
    ui('mask').onclick = closeSheet;
    rail.onclick = function (e) {
        var rect = rail.getBoundingClientRect();
        if (!loaded || !active || !duration || !rect.width)
            return;
        target = bound((e.clientX - rect.left) * duration / rect.width, duration - 1);
        seeking = true;
        commitSeek();
        show();
    };
    tv.listener.follow('toggle', function () { try {
        bindRemote();
    }
    catch (_) {
        close();
    } });
    player.listener.follow('ready', function (data) { try {
        start(data);
    }
    catch (_) {
        close();
    } });
    player.listener.follow('destroy', close);
    queue.listener.follow('set', function () { if (current)
        makeControls(); });
    listen('destroy', resetStream);
    listen('timeupdate', updateClock);
    listen('videosize', sizeEvent);
    listen('loadeddata', function (e) {
        updateClock(e);
        var v = device();
        if (v) {
            paused = v.paused;
            sizeEvent({ width: v.videoWidth, height: v.videoHeight });
        }
        makeControls();
        arm();
    });
    listen('progress', function (e) {
        if (!e.down || !duration)
            return;
        var v = device(), ranges = v && v.buffered;
        if (ranges && ranges.length) {
            for (var i = 0; i < ranges.length; i++)
                if (ranges.start(i) <= position && ranges.end(i) >= position)
                    buffer.style.width = bound(100 * ranges.end(i) / duration, 100) + '%';
        }
    });
    listen('play', function () { paused = false; updatePlay(); arm(); });
    listen('pause', function () { paused = true; updatePlay(); show(); });
    listen('tracks', function (e) { return restoreTrack(Array.prototype.slice.call(e.tracks || [])); });
    listen('subs', function (e) {
        subs = Array.prototype.slice.call(e.subs || []).filter(function (t) { return t.index !== -1; });
        subIndex = subs.findIndex(function (t) { return !!t.selected || t.mode === 'showing'; });
        highlight();
        if (sheet === 'captions')
            openSheet('captions');
    });
    listen('error', function (e) { if (e.fatal && current && current.stopped)
        close(); });
}
var __assign = (this && this.__assign) || function () {
    __assign = Object.assign || function(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
            s = arguments[i];
            for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p))
                t[p] = s[p];
        }
        return t;
    };
    return __assign.apply(this, arguments);
};
function installCinema(app, api) {
    var _a;
    var ctl = app.Controller, activity = app.Activity;
    if (!ctl.listener || !ctl.add || !app.Component.add || !activity.active || !app.Favorite || !app.Api)
        return;
    var icons = {
        play: '<path fill="currentColor" stroke="none" d="M5 4.2Q5 2 7 3.2l14 7.6q2 1.2 0 2.4L7 20.8Q5 22 5 19.8Z"/>',
        info: '<circle cx="12" cy="12" r="9.5"/><path d="M12 11v5m0-9v.15"/>',
        book: '<path d="M5 20.3V5a2 2 0 012-2h10a2 2 0 012 2v15.3q0 1.1-.9.5L12 16.4l-6.1 4.4q-.9.6-.9-.5Z"/>',
        search: '<circle cx="10.6" cy="10.6" r="7.5"/><path d="m16 16 5.2 5.2"/>',
        menu: '<path d="M3 5.5h18M3 12h18M3 18.5h18"/>',
        tools: '<path d="M9.6 3.2l.5-1.1h3.8l.6 2 2.8 1.6 2-.4 2 3.4-1.5 1.6v3.4l1.5 1.6-2 3.4-2-.4-2.8 1.6-.6 2h-3.8l-.6-2-2.8-1.6-2 .4-2-3.4 1.5-1.6v-3.4L2.7 8.7l2-3.4 2 .4 2.8-1.6Z"/><circle cx="12" cy="12" r="3.5"/>',
        main: '<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-7H9v7H4a1 1 0 0 1-1-1Z"/>',
        movie: '<rect x="2.5" y="4" width="19" height="16" rx="2"/><path d="M3 10h18M10 4l-4 6m11-6-4 6"/>',
        tv: '<rect x="2" y="4" width="20" height="14" rx="2.5"/><path d="M8 21h8M10 8l5 3-5 3Z"/>',
        server: '<rect x="3" y="3" width="18" height="7.5" rx="2"/><rect x="3" y="13.5" width="18" height="7.5" rx="2"/><path d="M7 6.8h.1M7 17.2h.1"/>',
        profile: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>',
        star: '<path fill="currentColor" stroke="none" d="m12 1 3.1 6.8 7.7.9-5.7 5.2 1.6 7.7-6.7-3.8-6.7 3.8 1.6-7.7-5.7-5.2 7.7-.9Z"/>',
        download: '<path d="M12 2.8v12m-5.3-5.3L12 15l5.3-5.5M3 15v4a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-4"/>',
        trash: '<path d="M3 6h18M9 6V3h6v3m-10 0 1 14q0 1 1 1h10q1 0 1-1l1-14M10 10v7m4-7v7"/>',
        stop: '<path d="m6 6 12 12M6 18 18 6"/>',
        check: '<path stroke-width="2.4" d="m4 12 5 5L20 6"/>',
        more: '<g stroke-width="3.8"><path d="M5 12h0m7 0h0m7 0h0"/></g>',
        back: '<path d="m14.7 5-7 7 7 7"/>', next: '<path d="m9 5 7 7-7 7"/>',
        list: '<path d="M8 5h13M8 12h13M8 19h13M3 5h.3M3 12h.3M3 19h.3"/>',
        refresh: '<path d="M4 10a8.3 8.3 0 1 1 .6 6M4 4v6h6"/>',
        clock: '<circle cx="12" cy="12" r="9.5"/><path d="M12 6v6l4 2.5"/>'
    };
    function svg(name) {
        return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' + icons[name] + '</svg>';
    }
    function box(parent, cls, content, tag) {
        if (content === void 0) { content = ''; }
        if (tag === void 0) { tag = 'div'; }
        var node = document.createElement(tag);
        node.className = 'as-' + cls;
        if (content)
            node.textContent = content;
        parent.appendChild(node);
        return node;
    }
    function glyph(parent, name) { parent.insertAdjacentHTML('beforeend', svg(name)); }
    function brand(parent) {
        var logo = box(parent, 'logo');
        logo.innerHTML = '<svg viewBox="0 0 40 34" fill="currentColor"><path d="M0 32 16 3q2.5-4.5 5.2 0L37 32h-9.5L18.6 15 9.2 32Z"/><path d="m14 32 4.6-9 4.7 9Z"/></svg>ASABIS';
    }
    function label(card) { return card.title || card.name || card.original_name || card.original_title || 'Без названия'; }
    function tv(card) { return !!(card.original_name || card.number_of_seasons || card.first_air_date || card.media_type === 'tv'); }
    function valid(card) {
        return !!(card && card.id && !card.blocked && !card.adult && (card.name || card.title) &&
            (!card.media_type || card.media_type === 'movie' || card.media_type === 'tv'));
    }
    function year(m) { return (m.release_date || m.first_air_date || '').slice(0, 4); }
    function duration(n) {
        return (n >= 60 ? Math.floor(n / 60) + ' ч ' : '') + (n % 60 ? n % 60 + ' мин' : '').trim();
    }
    function plural(n, one, two, many) {
        return n + ' ' + (n % 100 >= 11 && n % 100 <= 14 ? many : n % 10 === 1 ? one : n % 10 >= 2 && n % 10 <= 4 ? two : many);
    }
    function percent(c) { return c.state === 'ready' ? 100 : Math.min(99, Math.max(0, Math.floor(c.percent || 0))); }
    function latestEpisodes() {
        var _a;
        var found = Object.create(null);
        if (((_a = app.Timeline) === null || _a === void 0 ? void 0 : _a.filename) && app.Storage.get) {
            var list_1 = app.Storage.get(app.Timeline.filename(), {}) || {};
            Object.keys(list_1).forEach(function (key) {
                var e = list_1[key];
                if ((e === null || e === void 0 ? void 0 : e.card) && e.season && e.episode && e.percent && (!found[e.card] ||
                    (e.updated || 0) > (found[e.card].updated || 0)))
                    found[e.card] = e;
            });
        }
        return found;
    }
    function getProgress(m, episodes) {
        var _a, _b;
        try {
            if (tv(m) && episodes && ((_a = app.Timeline) === null || _a === void 0 ? void 0 : _a.link)) {
                var id = (_b = app.Timeline.link(m, 1, 1)) === null || _b === void 0 ? void 0 : _b.card;
                if (id && episodes[id])
                    return episodes[id];
            }
            var p = app.Timeline && app.Timeline.watched(m, true);
            if (Array.isArray(p)) {
                var last = p[p.length - 1];
                return last ? __assign(__assign({}, last.view), { episode: last.ep, season: 1 }) : {};
            }
            return p || {};
        }
        catch (_) {
            return {};
        }
    }
    function image(node, m, large) {
        if (large === void 0) { large = false; }
        var src = m.backdrop_path || m.poster_path;
        var url = src ? app.Api.img(src, large ? 'w1280' : 'w500') : m.background_image || m.img;
        if (!url || !/^(?:https?:\/\/|\/|\.\.?\/|data:image\/(?:jpeg|png|webp);base64,)/i.test(url))
            return;
        node.style.backgroundImage = 'url("' + url.replace(/["\\\n\r]/g, encodeURIComponent) + '")';
    }
    function profile() { var _a, _b; var p = (_b = (_a = app.Account) === null || _a === void 0 ? void 0 : _a.Permit) === null || _b === void 0 ? void 0 : _b.profile; return String((p === null || p === void 0 ? void 0 : p.id) || 'local'); }
    function allowed() {
        var _a, _b;
        var config = window.lampa_settings;
        return !!(api.available() && !((_b = (_a = app.Account) === null || _a === void 0 ? void 0 : _a.Permit) === null || _b === void 0 ? void 0 : _b.child) && (config === null || config === void 0 ? void 0 : config.torrents_use) !== false &&
            !(config === null || config === void 0 ? void 0 : config.read_only) && !(config === null || config === void 0 ? void 0 : config.iptv) && app.Storage.field('asabis_style') !== 'stock');
    }
    function notify(s) { if (app.Noty)
        app.Noty.show(s); }
    function headAction(name) {
        var _a, _b;
        var node = (_b = (_a = app.Head) === null || _a === void 0 ? void 0 : _a.render(true)) === null || _b === void 0 ? void 0 : _b.querySelector('.open--' + name);
        if (node)
            node.dispatchEvent(new Event('hover:enter'));
        else
            notify('Раздел ещё не загружен. Повторите через несколько секунд.');
    }
    function settings() { headAction('settings'); }
    function search() { var _a; (_a = app.Search) === null || _a === void 0 ? void 0 : _a.open({}); }
    function menuItem(action) {
        return document.querySelector('.menu__item[data-action="' + action + '"]');
    }
    function menu() {
        var _a, _b;
        if (!allowed() || ctl.enabled().name === 'asabis_side')
            return;
        var layer = box(document.body, 'drawer'), panel = box(layer, 'side', '', 'nav');
        panel.setAttribute('aria-label', 'Меню Asabis');
        brand(panel);
        var entries = [];
        var index = 0;
        var close = function () { return ctl.toggle('content'); };
        function focus(i) {
            entries[index].node.classList.remove('as-on');
            index = Math.min(entries.length - 1, Math.max(0, i));
            var node = entries[index].node;
            node.classList.add('as-on');
            if (node.offsetTop < panel.scrollTop)
                panel.scrollTop = node.offsetTop;
            if (node.offsetTop + node.offsetHeight > panel.clientHeight + panel.scrollTop)
                panel.scrollTop = node.offsetTop + node.offsetHeight - panel.clientHeight;
        }
        function enter() {
            if (ctl.enabled().name !== 'asabis_side')
                return;
            close();
            if (allowed())
                entries[index].run();
        }
        function add(key, title, icon, run) {
            var node = box(panel, 'side-row', '', 'button');
            node.type = 'button';
            node.dataset.key = 'side-' + key;
            glyph(node, icon);
            box(node, 'caption', title, 'span');
            var i = entries.length;
            if ((visible === null || visible === void 0 ? void 0 : visible.kind) === key) {
                index = i;
                node.setAttribute('aria-current', 'page');
            }
            entries.push({ key: key, node: node, run: run });
            node.onclick = function () { focus(i); enter(); };
        }
        if (app.Search)
            add('search', 'Поиск', 'search', search);
        tabs.forEach(function (_a) {
            var key = _a[0], name = _a[1];
            return add(key, name, key === 'downloads' ? 'download' : key, function () {
                if ((visible === null || visible === void 0 ? void 0 : visible.kind) !== key)
                    visit(key);
            });
        });
        add('history', 'История просмотра', 'clock', function () {
            var node = menuItem('history');
            if (node)
                node.dispatchEvent(new Event('hover:enter'));
            else
                activity.push({ component: 'favorite', type: 'history', title: 'История просмотра', url: '', page: 1 });
        });
        var extra = ['catalog', 'filter', 'relise', 'cartoon', 'anime', 'myperson', 'feed', 'subscribes', 'timetable', 'mytorrents']
            .map(function (key) { var _a, _b; return ({ key: key, title: ((_b = (_a = menuItem(key)) === null || _a === void 0 ? void 0 : _a.textContent) === null || _b === void 0 ? void 0 : _b.trim()) || '' }); }).filter(function (item) { return item.title; });
        if (extra.length)
            add('more', 'Ещё разделы', 'more', function () { return app.Select.show({
                title: 'Разделы', items: extra, onBack: menu, onSelect: function (item) {
                    var _a;
                    close();
                    var entry = extra.find(function (row) { return row.title === item.title; });
                    if (entry)
                        (_a = menuItem(entry.key)) === null || _a === void 0 ? void 0 : _a.dispatchEvent(new Event('hover:enter'));
                }
            }); });
        box(panel, 'side-rule');
        if ((_b = (_a = app.Head) === null || _a === void 0 ? void 0 : _a.render(true)) === null || _b === void 0 ? void 0 : _b.querySelector('.open--profile:not(.hide)'))
            add('profile', 'Профиль', 'profile', function () { return headAction('profile'); });
        add('settings', 'Настройки', 'tools', settings);
        layer.onclick = function (e) { if (e.target === layer)
            close(); };
        ctl.add('asabis_side', { invisible: true, toggle: function () { return focus(index); }, gone: function () { return layer.remove(); },
            up: function () { return focus(index - 1); }, down: function () { return focus(index + 1); }, left: close, right: close, back: close, enter: enter });
        ctl.toggle('asabis_side');
    }
    var style = document.createElement('style');
    style.textContent = "/* One TV viewport, kept below Lampa's own menus, player and system dialogs. */ .as-cinema{position:fixed;left:0;top:0;width:100vw;height:100vh;overflow:hidden;z-index:16;background:#070a10;color:#f8f9fb;text-align:left;font:500 1.45vw/1.26 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif;letter-spacing:normal;-webkit-font-smoothing:antialiased;-webkit-user-select:none;user-select:none;box-sizing:border-box} .as-cinema[hidden],.menu--open .as-cinema,.settings--open .as-cinema,.search--open .as-cinema{display:none!important} .as-cinema *{box-sizing:border-box} .as-cinema h1,.as-cinema h2{padding:0;margin:0;font:inherit;color:inherit} .as-cinema button{display:flex;position:relative;align-items:center;justify-content:center;flex:none;margin:0;outline:0;border:0;background:none;color:inherit;cursor:pointer;font:inherit;white-space:nowrap;line-height:1.2;padding:0;text-align:left;transition:background .12s,color .12s,transform .15s,box-shadow .12s} .as-cinema svg{width:1.89vw;height:1.89vw;display:block;flex:none} .as-cinema .as-nav{position:absolute;z-index:3;top:0;left:0;width:100%;height:7.7vw;padding:0 4.65vw;display:flex;align-items:center;background:linear-gradient(180deg,#05080ecf,#05080e00)} .as-cinema.as-scrolled .as-nav,.as-cinema.as-downloads-view .as-nav,.as-cinema.as-book-view .as-nav{background:linear-gradient(180deg,#080b11 0%,#080b11 82%,#080b1100)} .as-cinema .as-logo{display:flex;align-items:center;font-size:1.56vw;font-weight:800;letter-spacing:.16em;margin-right:5.25vw} .as-cinema .as-logo svg{color:#ff6538;width:2.38vw;height:2.1vw;margin-right:.72vw} .as-cinema .as-tab,.as-cinema .as-nav-back{height:3.38vw;padding:0 1.19vw;font-size:1.4vw;font-weight:550;letter-spacing:-.02em;color:#d4d7de;border-radius:2vw;text-shadow:0 .1vw .5vw #0005} .as-cinema .as-current{color:white;font-weight:700} .as-cinema .as-tab.as-current:after{content:\"\";position:absolute;left:1.22vw;right:1.22vw;bottom:0;height:.24vw;border-radius:2vw;background:#ff6538} .as-cinema .as-nav-back{padding:0 .8vw 0 .45vw;margin-right:.95vw} .as-cinema .as-nav-back svg{width:1.55vw;height:1.55vw;margin-right:.2vw} .as-full-view .as-logo{margin-right:1.55vw} .as-full-view .as-tab{padding:0 .87vw} .as-cinema .as-nav-search,.as-cinema .as-nav-menu,.as-cinema .as-refresh{border-radius:100%;width:3.7vw;height:3.7vw} .as-cinema .as-nav-search,.as-cinema .as-refresh{margin-left:auto} .as-cinema .as-nav-menu{margin-left:.19vw} .as-cinema .as-clock{font-weight:550;margin-left:1.42vw;font-size:1.57vw;letter-spacing:.012em;font-variant-numeric:tabular-nums} .as-cinema .as-body{width:100%;height:100%;overflow-x:hidden;overflow-y:auto;scrollbar-width:none;padding-bottom:5vw;position:relative} .as-cinema .as-body::-webkit-scrollbar{display:none} .as-cinema .as-hero{position:relative;display:flex;flex-direction:column;justify-content:center;min-height:34.2vw;padding:8.6vw 4.7vw 2.5vw} .as-cinema .as-art,.as-cinema .as-veil{position:absolute;left:0;right:0;top:0;bottom:-6.7vw;background-repeat:no-repeat;background-size:cover;background-position:center 32%;pointer-events:none} .as-cinema .as-art{background-color:#172432} .as-cinema .as-veil{background:linear-gradient(0deg,#070a10 0%,rgba(7,10,16,.91) 10%,rgba(7,10,16,.22) 35%,transparent 62%),linear-gradient(90deg,rgba(6,9,15,.98) 0%,rgba(6,9,15,.84) 20%,rgba(6,9,15,.48) 45%,rgba(6,9,15,.03) 75%),linear-gradient(180deg,#080e1640,transparent 55%)} .as-cinema .as-copy{position:relative;width:65vw} .as-cinema .as-title{font-size:4.7vw;font-weight:750;line-height:1.06;letter-spacing:-.044em;text-shadow:0 .18vw 1.1vw #0002;max-width:60vw;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden} .as-cinema .as-title.as-long{font-size:3.55vw} .as-cinema .as-meta{margin-top:1.28vw;display:flex;align-items:center;font-size:1.37vw;font-weight:550;color:#f2f3f5} .as-cinema .as-score,.as-cinema .as-datum{display:flex;align-items:center} .as-cinema .as-score{color:#ffce73;font-weight:700} .as-cinema .as-score svg{width:1.34vw;height:1.34vw;margin-right:.42vw} .as-cinema .as-meta>*+*:before{content:\"\";display:inline-block;width:.27vw;height:.27vw;border-radius:100%;background:#a6aab0;margin:0 .9vw} .as-cinema .as-overview{margin-top:1.27vw;max-width:42.6vw;font-size:1.45vw;letter-spacing:.001em;color:#d8dce2;line-height:1.47;display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden} .as-cinema .as-buttons{display:flex;align-items:center;margin-top:2.15vw} .as-cinema .as-buttons button+button{margin-left:.85vw} .as-cinema .as-pill,.as-cinema .as-circle,.as-cinema .as-slide{background:rgba(229,236,255,.15);border-radius:4vw;height:4.12vw;padding:0 1.87vw;font-size:1.47vw;font-weight:650} .as-cinema .as-pill svg{width:1.67vw;height:1.67vw;margin-right:.7vw} .as-cinema .as-circle,.as-cinema .as-slide{width:4.12vw;padding:0} .as-cinema .as-marked svg{color:#ff7144;fill:currentColor} .as-cinema .as-primary{background:#ff6538;color:white} .as-cinema .as-primary.as-on{background:#ff6538;color:white;transform:scale(1.035);box-shadow:0 0 0 .22vw #ff744331,0 .3vw 1.7vw #e5441626} .as-cinema .as-dots{display:flex;position:absolute;bottom:5vw;right:4.6vw;align-items:center} .as-cinema .as-dot{width:.53vw;height:.53vw;border-radius:1vw;background:#ffffff67;margin-left:.53vw} .as-cinema .as-dot.as-selected{width:1.85vw;background:#ff6538} .as-cinema .as-slide{width:2.85vw;height:2.85vw;border:1px solid #ffffff50;background:#0002;margin-left:1.1vw} .as-cinema .as-slide svg{width:1.4vw} .as-cinema .as-rail{position:relative;margin:0 0 2.88vw;padding:0 4.7vw} .as-cinema .as-hero+.as-rail{margin-bottom:3.85vw} .as-cinema .as-heading{font-size:1.97vw;font-weight:680;letter-spacing:-.026em;line-height:1.16;margin-bottom:1.18vw} .as-cinema .as-heading:empty{display:none} .as-cinema .as-window{position:relative;clip-path:inset(-.65vw -.65vw -.65vw -.65vw)} .as-cinema .as-track{display:flex;align-items:flex-start;position:relative;transition:transform .19s ease-out} .as-cinema .as-tile{width:21.87vw;display:block;white-space:normal;min-width:0} .as-cinema .as-tile+.as-tile,.as-cinema .as-season+.as-season{margin-left:1.04vw} .as-cinema .as-poster,.as-cinema .as-cover{position:relative;overflow:hidden;background:linear-gradient(135deg,#283647,#141c2b);background-size:cover;background-position:center;height:12.08vw;width:100%;border-radius:.94vw;transition:box-shadow .13s,transform .13s;isolation:isolate} .as-cinema .as-poster:before,.as-cinema .as-cover:before{content:\"\";position:absolute;left:0;right:0;top:0;bottom:0;border:1px solid #ffffff15;border-radius:inherit;pointer-events:none} .as-cinema .as-remaining{position:absolute;top:auto;bottom:0;left:0;right:0;padding:2.5vw 1vw .87vw;font-size:1.2vw;font-weight:600;white-space:pre;line-height:1.35;background:linear-gradient(180deg,transparent,#03060ce0)} .as-cinema .as-progress{width:100%;position:absolute;left:0;bottom:0;height:.35vw;background:#ffffff52} .as-cinema .as-meter{height:100%;border-radius:inherit;background:#ff6939} .as-cinema .as-rating{position:absolute;top:.76vw;left:.74vw;background:#060b14bd;border-radius:.39vw;padding:.18vw .49vw;font-weight:650;font-size:1.18vw} .as-cinema .as-tile-title,.as-cinema .as-tile-sub{margin-top:.64vw;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;line-height:1.32;font-size:1.45vw;font-weight:600;letter-spacing:-.01em} .as-cinema .as-tile-sub{color:#adb3bd;font-size:1.23vw;margin-top:.17vw;font-weight:500;white-space:pre} .as-cinema .as-rail:last-child{margin-bottom:0} .as-cinema .as-tile.as-on .as-poster,.as-cinema .as-season.as-on,.as-cinema .as-cover.as-on{box-shadow:0 0 0 .16vw #0a0c11,0 0 0 .39vw #ff6a3d;transform:scale(1.016)} .as-cinema .as-tile.as-on .as-tile-title{color:#ff8058} .as-cinema.as-full-view .as-overview{max-width:48vw;-webkit-line-clamp:3} .as-cinema.as-full-view .as-hero{min-height:35.6vw} .as-cinema .as-season{width:21.85vw;position:relative;background:#1a222f;align-items:flex-start;flex-direction:column;padding:1.35vw 1.25vw;overflow:hidden;height:10.45vw;justify-content:flex-end;border-radius:.94vw} .as-cinema .as-season-art,.as-cinema .as-season-art:after{position:absolute;left:0;top:0;width:100%;height:100%;background-size:cover;background-position:50% 27%} .as-cinema .as-season-art{opacity:.82} .as-cinema .as-season-art:after{content:\"\";background:linear-gradient(0deg,#02050b 0%,#080b1150 75%)} .as-cinema .as-season-no,.as-cinema .as-season-sub{position:relative;font-size:1.7vw;font-weight:670;letter-spacing:-.02em} .as-cinema .as-season-sub{font-size:1.25vw;font-weight:500;color:#ccd1d9;margin-top:.39vw} .as-cinema .as-season svg{position:absolute;top:1vw;right:1vw;background:#ff6538;border-radius:100%;width:1.85vw;height:1.85vw;padding:.32vw} .as-book-view .as-body,.as-downloads-view .as-body{padding:9.1vw 4.7vw 4vw;background:radial-gradient(ellipse at 91% -8%,#1d3348 0%,#0a0e16 52%,#070a10 85%)} .as-book-view .as-rail{padding:0} .as-cinema .as-page-heading{display:flex;align-items:center;margin-bottom:2.16vw} .as-cinema .as-page-title{font-weight:700;font-size:3.45vw;letter-spacing:-.04em} .as-book-view .as-page-title{margin-bottom:2vw} .as-cinema .as-count{margin-left:1.05vw;padding:.26vw .82vw;background:#ffffff16;border-radius:1vw;color:#e1e4eb;font-variant-numeric:tabular-nums} .as-cinema .as-storage{display:flex;margin-left:auto;font-size:1.42vw;color:#bcc7d6;white-space:nowrap} .as-cinema .as-storage-item+.as-storage-item{border-left:1px solid #ffffff30;padding-left:1.9vw;margin-left:1.9vw} .as-cinema .as-storage-label{font-size:1.27vw} .as-cinema .as-storage-value{font-size:1.85vw;font-weight:650;font-variant-numeric:tabular-nums;color:#f8f9fb;margin-top:.24vw} .as-cinema .as-storage-item:last-child .as-storage-value{color:#79e6c1} .as-cinema .as-filters{display:flex;align-items:center;margin-bottom:1.6vw} .as-cinema .as-filter{margin-right:.72vw;color:#d9dfea;border-radius:3vw;padding:.77vw 1.55vw;font-size:1.4vw;background:#ffffff0d;font-weight:550} .as-cinema .as-filter.as-current{background:#ff6538;color:white} .as-cinema .as-filter.as-current.as-on{box-shadow:0 0 0 .18vw #0a0c11,0 0 0 .37vw #ff6a3d} .as-cinema .as-download-season{display:flex;align-items:center;justify-content:space-between;margin:1.55vw 0 .96vw} .as-cinema .as-download-season .as-filter:first-child{max-width:68vw;justify-content:flex-start;background:#ffffff0a} .as-cinema .as-download-season .as-caption{overflow:hidden;text-overflow:ellipsis} .as-cinema .as-download-season .as-remove svg{width:1.45vw;height:1.45vw;margin-right:.65vw} .as-cinema .as-download-season .as-filter.as-on{background:#ff7041;color:#101419} .as-cinema .as-download-row{display:flex;align-items:center;background:#171e29aa;border:1px solid #ffffff10;border-radius:1.25vw;padding:.92vw 1.62vw .92vw .95vw;margin-bottom:.97vw;height:10.47vw} .as-cinema .as-cover{width:15.15vw;height:8.55vw;flex:none} .as-cinema .as-download-body{width:45vw;min-width:0;margin-left:1.84vw;margin-right:auto} .as-cinema .as-download-name{font-size:1.79vw;font-weight:650;margin-bottom:.62vw;letter-spacing:-.023em;text-overflow:ellipsis;white-space:nowrap;overflow:hidden} .as-cinema .as-download-info{display:flex;align-items:center;font-size:1.31vw} .as-cinema .as-state{color:#ff8055;display:flex;align-items:center;font-weight:570} .as-cinema .as-state.as-ready{color:#79d7b6;flex-direction:row-reverse} .as-cinema .as-state svg{height:1.39vw;width:1.39vw;margin-right:.36vw} .as-cinema .as-volume{color:#acb6c4;margin-left:1.35vw;white-space:pre} .as-cinema .as-download-bar{background:#353f4b;border-radius:2vw;height:.45vw;max-width:36vw;margin-top:1.05vw;overflow:hidden} .as-cinema .as-download-row .as-pill,.as-cinema .as-download-row .as-circle{height:3.85vw;margin-left:.84vw} .as-cinema .as-download-row .as-circle{width:3.85vw} .as-cinema .as-empty{text-align:center;padding:6.7vw 0 1.2vw;position:relative} .as-cinema .as-empty>svg{width:4.1vw;height:4.1vw;margin:0 auto 1.5vw;color:#ff7245} .as-cinema .as-empty-title{font-size:2.12vw;font-weight:650} .as-cinema .as-empty-detail{color:#b4bdcb;margin-top:.9vw} .as-cinema .as-empty .as-buttons,.as-cinema .as-empty-link{display:flex;justify-content:center} .as-cinema button.as-on:not(.as-tile):not(.as-season):not(.as-cover):not(.as-primary){color:#10151d;background:#fff;text-shadow:none} .as-cinema button.as-remove.as-on{box-shadow:0 0 0 .24vw #ff7049} .as-cinema button.as-tab.as-on:after{display:none} .asabis-style .menu__item.focus,.asabis-style .settings-folder.focus,.asabis-style .selectbox-item.focus,.asabis-style .full-start__button.focus{background:#ff6538;color:#fff;border-radius:.75em} .asabis-style .card.focus .card__view:after,.asabis-style .card.hover .card__view:after{border-color:#ff6538} .asabis-style .card__view{border-radius:.72em} .asabis-style .menu__box,.asabis-style .selectbox__body,.asabis-style .settings__body{background-color:#111a24} @media (hover:hover){.as-cinema button:not(.as-on):hover{box-shadow:0 0 0 .12vw #ffffff75;border-radius:1.8vw}.as-cinema button.as-tile:hover{border-radius:.9vw}} @media (prefers-reduced-motion:reduce){.as-cinema *{transition:none!important}} /* Native Lampa activities share the same brand, destinations and system actions. */ .asabis-header{z-index:17} .asabis-screen .asabis-header{display:none!important} .as-global{display:flex;align-items:center;padding:0 2.8vw;height:4em;max-height:7.6vw;background:linear-gradient(#070a10,#0d141ef5);box-shadow:0 .6vw 2.8vw #02060e4d;overflow:hidden;font-weight:550} .as-global .as-logo{display:flex;align-items:center;color:#fff;font:bold 1.43vw Arial;letter-spacing:.16em;margin-right:1.55vw} .as-global .as-logo svg{color:#ff6538;width:2.17vw;height:1.94vw;margin-right:.56vw} .as-global-button{display:flex;align-items:center;justify-content:center;flex:none;color:#edf0f7;font-size:1.27vw;line-height:1.24;cursor:pointer;padding:0 .89vw;border-radius:4vw;height:3.26vw} .as-global-button svg{width:1.82vw;height:1.82vw} .as-global .head__title{visibility:hidden;min-width:0;flex:1} .as-global .head__actions{display:flex;align-items:center;max-width:33vw;overflow:auto;scrollbar-width:none} .as-global .head__actions::-webkit-scrollbar,.as-global .head__markers,.as-global .head__time>div:not(.head__time-now){display:none} .as-global .head__time{margin-left:1.45vw} .as-global .head__time-now{font:550 1.55vw Arial} .as-global .head__action{width:3.4vw;height:3.4vw;flex:none;margin-left:.35vw;border-radius:50%} .as-global .head__action svg{height:1.73vw;width:1.73vw} .as-global .selector.focus{background:#ff6538;color:white} .as-drawer{position:fixed;top:0;left:0;right:0;bottom:0;z-index:48;background:linear-gradient(90deg,#03060ce6,#02050ac4 38%,#02050a66);color:#f6f7fa;font:500 1.53vw/1.26 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif} .as-side{position:relative;width:28vw;height:100%;overflow:auto;scrollbar-width:none;padding:3.1vw 1.85vw;box-sizing:border-box;background:linear-gradient(160deg,#182331,#0c131d 50%,#080e16);box-shadow:1.6vw 0 4vw #03060c70;border-right:1px solid #ffffff0f} .as-side::-webkit-scrollbar{display:none} .as-side .as-logo{display:flex;align-items:center;margin:0 1.1vw 2.45vw;font-size:1.66vw;font-weight:750;letter-spacing:.18em} .as-side .as-logo svg{width:2.66vw;height:2.4vw;margin-right:.77vw;color:#ff6b40} .as-side .as-side-row{display:flex;align-items:center;outline:none;border:none;width:100%;border-radius:.95vw;padding:0 1.3vw;height:4.07vw;margin:0 0 .18vw;background:none;color:#dae1eb;cursor:pointer;font:inherit;text-align:left} .as-side-row svg{width:1.92vw;height:1.92vw;margin-right:1.25vw} .as-side .as-side-row[aria-current]{background:#ffffff0b;color:#fff} .as-side-row[aria-current] svg{color:#ff774f} .as-side-row[aria-current]:after{content:\"\";background:#ff7143;border-radius:50%;width:.58vw;height:.58vw;margin-left:auto} .as-side .as-side-row.as-on{background:#fff;color:#0a1019;font-weight:650} .as-side-rule{margin:1vw 1.1vw;border-top:1px solid #ffffff23} .as-cinema .as-address{font-size:1.27vw;margin-top:1vw;color:#b9c3cf;text-align:center} .as-cinema .as-empty-link button+button{margin-left:1vw} .asabis-style .settings__layer{background:#01040baa} .asabis-style .settings .settings__content{width:42%;max-width:100%;background:linear-gradient(152deg,#182434,#0b121d 58%);box-shadow:-1vw 0 4vw #0005;color:#f4f6fb} .asabis-style .settings__head{padding:2.65vw 3.1vw 1.6vw} .asabis-style .settings__head:before,.asabis-style .search .search__body:before{content:\"ASABIS\";font:700 1.07vw/1.4 Arial,sans-serif;letter-spacing:.21em;color:#ff845d;display:block;margin-bottom:.6vw} .asabis-style .settings__title{font-weight:680;letter-spacing:-.03em;font-size:2.48vw} .asabis-style .settings .settings__body{background:none} .asabis-style .settings .settings-folder,.asabis-style .settings .settings-param{padding:1.05vw 1.35vw;margin:0 1.6vw .48vw;border-radius:1vw;background:#ffffff08} .asabis-style .settings-folder__name,.asabis-style .settings-param__name{font-size:1.55vw;font-weight:550} .asabis-style .settings-folder__icon{height:2vw;width:2vw;margin-right:1.3vw} .asabis-style .settings-folder[data-component=\"asabis\"] .settings-folder__icon,.asabis-style .settings-param__value{color:#ff845b} .asabis-style .settings-folder:after{content:\"\";display:block;width:.6vw;height:.6vw;border:solid currentColor;border-width:.14vw .14vw 0 0;transform:rotate(45deg);margin-left:auto;opacity:.6} .asabis-style .settings .settings-param__descr{font-size:1.14vw;line-height:1.4;opacity:.72} .asabis-style .settings .settings-folder.focus,.asabis-style .settings .settings-param.focus{color:#101823;background:#fff} .asabis-style .settings-param.focus .settings-param__value{color:#b5360d} .asabis-style .search,.asabis-style .settings-input .settings-input__content{color:#f2f5fc;background:radial-gradient(ellipse at 82% 0%,#1d334a,#0e1724 48%,#070b12)} .asabis-style .search .search__body{padding:0 3vw} .asabis-style .search .search__body:before{margin:.5vw 0 1.1vw} .asabis-style .search .search__keypad{padding-bottom:.9vw} .asabis-style .simple-keyboard-input,.asabis-style .settings-input__input,.asabis-style .search__input{border-radius:1vw;background-color:#080f1c;box-shadow:inset 0 0 0 .12vw #ffffff22;color:#fff} .asabis-style .simple-keyboard-input,.asabis-style .search__input{font-size:1.9vw;line-height:1.32;padding:1.05vw 1.6vw;box-sizing:border-box;min-height:4.7vw;margin-bottom:1.3vw} .asabis-style .search__input.filled,.asabis-style .simple-keyboard-input:focus{box-shadow:inset 0 0 0 .13vw #fe7849} .asabis-style .search .search__bar{margin-bottom:1.15vw;min-height:4.85vw;padding:0 1.15vw;border-radius:1vw;background:#0a1321;box-shadow:inset 0 0 0 .12vw #ffffff26} .asabis-style .search .search__bar .search__input{min-height:0;margin:0;padding:0 0 0 .3em;line-height:1.4;background:none;box-shadow:none} /* The TV layout supplies labels in spans. The home layout uses its own icon backgrounds. */ .asabis-style .search .simple-keyboard{overflow:visible} .asabis-style .search__input+.search__keypad .simple-keyboard .hg-row .hg-functionBtn{font-size:1.9vw} .asabis-style .simple-keyboard .hg-row .hg-button{background:#ffffff12;border-radius:.68vw;font-weight:550;box-shadow:none;border:0;color:#f3f6fa;font-size:1.4vw;height:4.55vw;padding:0} .asabis-style .simple-keyboard .hg-row .hg-standardBtn>span{font-size:2.08vw} .asabis-style .simple-keyboard .hg-row .hg-functionBtn{background:#314051} .asabis-style .simple-keyboard .hg-row .hg-functionBtn>span{font-size:1.44vw;line-height:1.2} .asabis-style .simple-keyboard .hg-row .hg-functionBtn svg+b{margin-left:.32em} .asabis-style .simple-keyboard .hg-row .hg-functionBtn.focus:after{filter:brightness(.15)} .asabis-style .simple-keyboard .hg-row .hg-button.focus,.asabis-style .simple-keyboard .hg-row .hg-button.hg-activeButton{background:#ff7143;color:#0b0f16;box-shadow:0 0 0 .17vw white} .asabis-style .search-source,.asabis-style .search-history-key{border-radius:3vw;background-color:#ffffff12;opacity:1;color:#c5cfdb} .asabis-style .search-source.active{background-color:#ff7143;color:#111927} .asabis-style .search-source.focus,.asabis-style .search-history-key.focus{color:#101724;background:#fff} .asabis-style .season-episode,.asabis-style .full-episode__body,.asabis-style .torrent-serial{background-color:#121d2b;border-radius:.8vw} .asabis-style .season-episode.focus,.asabis-style .full-episode.focus .full-episode__body,.asabis-style .torrent-serial.focus{background-color:#273547;color:white} .asabis-style .season-episode.focus:after,.asabis-style .full-episode.focus:after{border-color:#ff7647} /* Keep the core's focusable rows and scrolling area, including optional track details. */ .modal.as-picker,.as-buffer{display:flex;align-items:center;justify-content:center;padding:0;background:rgba(2,5,11,.81);color:#f7f9ff;font:500 1.32vw/1.26 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif} .as-picker *,.as-buffer *{box-sizing:border-box} .modal.as-picker.hide{display:none} .modal.as-picker .modal__content,.as-buffer-panel{position:relative;overflow:hidden;padding:0;width:74vw;max-width:none;bottom:auto;margin:0;background:#101722;border:1px solid #ffffff24;border-radius:1.85vw;box-shadow:0 2vw 8vw #0009} .modal.as-picker .modal__head,.as-buffer-head{position:relative;display:block;margin:0;padding:2.05vw 2.45vw 1.4vw;background:linear-gradient(180deg,#1b293c,#101722)} .as-file-art{position:absolute;top:0;right:0;width:68%;height:100%;background-size:cover;background-position:center 36%;opacity:.8;-webkit-mask-image:linear-gradient(90deg,transparent,#000 58%);mask-image:linear-gradient(90deg,transparent,#000 58%)} .as-file-art:after{content:\"\";position:absolute;top:0;left:0;right:0;bottom:0;background:linear-gradient(0deg,#101722,rgba(15,22,34,.18) 68%)} .as-file-eyebrow,.as-file-eyebrow .as-logo,.as-file-help,.as-file-keys{display:flex;position:relative;align-items:center} .as-file-eyebrow .as-logo{font-size:1.08vw;letter-spacing:.17em;font-weight:800} .as-file-eyebrow .as-logo svg{width:1.86vw;height:1.63vw;margin-right:.55vw;color:#ff7041} .as-file-section{border-left:1px solid #ffffff50;margin-left:1.1vw;padding-left:1.1vw;color:#c5cfdd;letter-spacing:.12em;text-transform:uppercase;font-size:1.02vw;font-weight:650} .as-picker .modal__title,.as-buffer-title{position:relative;margin:1.12vw 0 0;font:700 2.43vw/1.15 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif;letter-spacing:-.032em;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;text-shadow:0 .12vw .9vw #0009} .as-file-help{margin-top:1.12vw;justify-content:space-between;color:#b8c5d6;font-size:1.12vw} .as-file-count{font-size:1.24vw;color:#dee6f1} .as-file-key{padding:.1vw .4vw;min-width:1.85vw;text-align:center;border-radius:.4vw;border:1px solid #ffffff52;margin:0 .46vw 0 1.35vw;color:#fff;font-size:1.02vw;font-weight:650} .as-file-keys{text-shadow:0 .15vw .3vw #000} .as-picker .modal__body{padding:0 2.08vw 1.75vw} .as-picker .modal__body .scroll--mask{-webkit-mask-image:none;mask-image:none} .as-picker .modal__body .scroll__content{padding:.48vw .36vw;max-height:calc(89vh - 14vw)!important} .as-picker .torrent-files>*+*{margin-top:.8vw!important} .as-picker .as-file-pack,.as-picker .as-pack-note{display:flex;align-items:center;border-radius:1vw;padding:1.27vw 1.45vw;font-size:1.42vw;font-weight:600;background:#27374b;color:#f5f8ff} .as-picker .as-file-pack svg{width:1.86vw;height:1.86vw;margin-right:1vw;color:#ff9067} .as-picker .as-file-pack strong{margin-left:auto;font-weight:550;font-size:1.27vw} .as-picker .as-file-pack.focus,.as-picker .as-file-pack:hover,.as-picker .as-pack-note.focus{background:#ff7849;color:#111927} .as-picker .as-file-pack.focus svg,.as-picker .as-file-pack:hover svg{color:inherit} .as-picker .torrnet-folder-name{font:600 1.24vw/1.4 Arial,sans-serif;color:#c2ccdb;word-break:break-word} .as-file-line{display:flex;align-items:stretch;flex-wrap:wrap} .as-picker .as-file-row,.as-file-save{display:flex;position:relative;align-items:center;min-height:6.25vw;padding:1.05vw 1.36vw;background:#1a2433;border-radius:1.03vw;color:#f6f8fc;box-shadow:inset 0 0 0 1px #ffffff0a;cursor:pointer;min-width:0} .as-file-line>.as-file-row{flex:1} .as-picker .as-file-row.focus,.as-picker .as-file-row:hover{background:linear-gradient(100deg,#432c29,#282632 76%);color:white;box-shadow:inset 0 0 0 .21vw #ff7445} .as-picker .as-file-row:after,.as-picker .as-file-save:after,.as-picker .tracks-metainfo .selector:after{display:none} .as-file-row .torrent-file__title,.as-file-row .torrent-file__size,.as-file-row .torrent-serial__body,.as-file-row .torrent-serial__detail,.as-file-row .torrent-serial__episode,.as-file-row:not(.as-file-still) .torrent-serial__img{display:none} .as-file-row .torrent-serial__content{position:static;flex:0;padding:0;margin:0} .as-file-disc{width:3.55vw;height:3.55vw;border-radius:50%;background:#ffffff14;display:flex;align-items:center;justify-content:center;flex:none} .as-file-disc svg{width:1.68vw;height:1.68vw} .as-file-row.focus .as-file-disc,.as-file-row:hover .as-file-disc{background:#ff6b39;color:#fff} .as-file-row.as-file-still .torrent-serial__img{width:8.2vw;height:4.6vw;object-fit:cover;border-radius:.56vw;align-self:center} .as-file-still .as-file-disc{position:absolute;left:3.9vw;background:#070b12a6;width:3vw;height:3vw} .as-file-text{margin-left:1.3vw;min-width:0;flex:1} .as-file-name{font-size:1.56vw;font-weight:600;letter-spacing:-.01em;line-height:1.2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap} .as-file-meta{margin-top:.34vw;color:#b8c5d7;font-size:1.17vw;font-variant-numeric:tabular-nums;white-space:pre} .as-file-seen{color:#ff916b;margin-left:1vw;font-size:1.1vw} .as-picker .as-file-row .time-line{position:absolute;top:auto;bottom:.6vw;left:6.25vw;right:1.6vw;margin:0;background:transparent;height:.23vw} .as-picker .as-file-still .time-line{left:10.88vw} .as-picker .as-file-row .time-line>div{background:#ff7041;height:100%} .as-file-save{justify-content:center;order:1;flex:none;width:13.6vw;margin-left:.8vw;font-size:1.27vw;font-weight:600} .as-file-save svg{width:1.8vw;height:1.8vw;color:#ff835d;margin-right:.62vw} .as-picker .as-file-save.focus,.as-picker .as-file-save:hover{background:#ff7041;color:#101419;box-shadow:inset 0 0 0 .17vw #ffb79b} .as-file-save.focus svg,.as-file-save:hover svg{color:inherit} .as-picker .tracks-loading,.as-picker .tracks-metainfo{order:2;flex:0 0 100%;width:100%;min-width:0;margin:.6vw 0 0} .as-picker .tracks-metainfo .tracks-metainfo__line{margin:1vw 0 0} .as-picker .tracks-metainfo .tracks-metainfo__label{font-size:1.24vw;font-weight:600;color:#c5d0df;margin:0 0 .56vw} .as-picker .tracks-metainfo .tracks-metainfo__item{display:flex;align-items:center;padding:.74vw 1.28vw;margin:.35vw 0 0;border-radius:.72vw;background:#192230;min-height:3vw;font-size:1.17vw;line-height:1.25;color:#e5eaf2} .as-picker .tracks-metainfo .tracks-metainfo__item.focus{background:#30394a;box-shadow:inset 0 0 0 .18vw #ff7445} .as-picker .tracks-metainfo__item>div{min-width:0;white-space:nowrap;text-overflow:ellipsis;overflow:hidden} .as-picker .tracks-metainfo__item>div+div{margin-left:1.25vw} .as-picker .tracks-metainfo__column--num{color:#9eafc6;width:1.6vw} .as-picker .tracks-metainfo__column--lang{color:#ff946d;font-weight:700;width:3.6vw} .as-picker .tracks-metainfo__column--name,.as-picker .tracks-metainfo__column--video{flex:1} .as-buffer{position:fixed;top:0;right:0;bottom:0;left:0;z-index:101;background:radial-gradient(ellipse at 70% 8%,#182c43,#090f19 56%,#05080e)} .as-buffer-panel{width:54vw} .as-buffer-head{padding:2.7vw 2.9vw 2.2vw} .as-buffer-title{white-space:normal;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical} .as-buffer-part{position:relative;color:#dfe6ef;margin-top:.62vw} .as-buffer-body{padding:.55vw 2.9vw 2.65vw} .as-buffer-line,.as-buffer-stats,.as-buffer-buttons,.as-buffer-button{display:flex;align-items:center} .as-buffer-line{justify-content:space-between;font-size:1.46vw;font-weight:600} .as-buffer-percent{font-size:1.8vw;color:#ff8457;font-weight:700} .as-buffer-bar{height:.54vw;margin:1vw 0;border-radius:1vw;overflow:hidden;background:#323d4d} .as-buffer-fill{height:100%;background:linear-gradient(90deg,#ff512d,#ff9661);width:0;border-radius:inherit;transition:width .23s linear} .as-buffer-stats{color:#c1cdde;font-size:1.2vw;font-variant-numeric:tabular-nums} .as-buffer-speed{margin-left:auto} .as-buffer-peers:not(:empty){border-left:1px solid #ffffff36;padding-left:1vw;margin-left:1vw} .as-buffer-buttons{margin-top:2.55vw} .as-buffer-button{border:0;outline:0;background:#243043;color:#f8faff;cursor:pointer;font:600 1.38vw/1.22 -apple-system,BlinkMacSystemFont,\"Segoe UI\",Arial,sans-serif;justify-content:center;height:4.1vw;padding:0 1.85vw;border-radius:4vw} .as-buffer-button+.as-buffer-button{margin-left:1vw} .as-buffer-button svg{width:1.6vw;height:1.6vw;margin-right:.7vw} .as-buffer-button.as-on,.as-buffer-button:hover{background:#ff7041;color:#101419;box-shadow:0 0 0 .15vw #ffb79b} .as-buffer-button[hidden]{display:none} .as-checking .as-buffer-button{margin-left:0} .as-checking .as-buffer-percent,.as-checking .as-buffer-stats{visibility:hidden} .as-checking .as-buffer-fill{width:100%!important} @media(max-aspect-ratio:4/3){.modal.as-picker .modal__content,.as-buffer-panel{width:93vw}.as-picker .as-file-row,.as-file-save{min-height:9vw}.as-file-name,.as-buffer-line,.as-buffer-button{font-size:2.2vw}.as-file-meta,.as-file-keys,.as-file-save,.as-buffer-stats{font-size:1.8vw}.as-file-save{width:18vw}.as-buffer-button{height:6.4vw}.as-picker .modal__title,.as-buffer-title{font-size:3.2vw}} @media(max-width:680px){.asabis-style .settings .settings__content{width:100%}.asabis-style .settings-folder__name,.asabis-style .settings-param__name{font-size:1.25em}.asabis-style .settings .settings-param__descr{font-size:1em}}";
    document.head.appendChild(style);
    function filePart(file) {
        if (!file.card || !tv(file.card) || !file.episode)
            return '';
        return (file.season ? 'Сезон ' + file.season + '  ·  ' : '') + 'Серия ' + file.episode;
    }
    function fileHeading(parent, m, caption) {
        var art = box(parent, 'file-art');
        if (m)
            image(art, m, true);
        var line = box(parent, 'file-eyebrow');
        brand(line);
        box(line, 'file-section', caption);
    }
    function fileHeader(node, file, count, download) {
        var root = node.closest('.modal'), head = root === null || root === void 0 ? void 0 : root.querySelector('.modal__head');
        var title = head === null || head === void 0 ? void 0 : head.querySelector('.modal__title');
        if (!root || !head || !title || root.classList.contains('as-picker'))
            return;
        root.classList.add('as-picker');
        fileHeading(head, file.card, download ? 'Скачать на сервер' : 'Файлы');
        title.textContent = file.card ? label(file.card) : 'Выберите файл';
        head.appendChild(title);
        var footer = box(head, 'file-help');
        box(footer, 'file-count', plural(count, 'файл', 'файла', 'файлов'));
        var hints = box(footer, 'file-keys');
        function hint(key, action) {
            box(hints, 'file-key', key, 'span');
            box(hints, 'file-action', action, 'span');
        }
        hint('OK', download ? 'Скачать' : 'Смотреть');
        if (root.querySelector('.as-file-save'))
            hint('→', 'Скачать');
        hint('↩', 'Назад');
    }
    function fileRow(node, file, download) {
        var _a;
        if (!node.matches('.torrent-file,.torrent-serial') || node.classList.contains('as-file-row'))
            return;
        var part = filePart(file), filename = (file.path || '').split(/[\\/]/).pop() || '';
        var ext = (file.exe || filename.split('.').pop() || '').toUpperCase();
        var name = file.fname || file.path_human || filename.replace(/\.[^.]+$/, '') || file.title || 'Видео';
        var title = part && /^(?:эпизод|серия|episode)\s*\d+$/i.test(name) ? part :
            file.card && !tv(file.card) && name === label(file.card) && file.path_human ? file.path_human : name;
        node.classList.add('as-file-row');
        node.setAttribute('role', 'button');
        node.setAttribute('aria-label', (download ? 'Скачать ' : 'Смотреть ') + title);
        if (file.img && !/img_broken\.svg/.test(file.img) && part)
            node.classList.add('as-file-still');
        glyph(box(node, 'file-disc'), download ? 'download' : 'play');
        var text = box(node, 'file-text');
        box(text, 'file-name', title).title = filename;
        var details = [];
        if (part && title !== part)
            details.push(part);
        if (/^[A-Z0-9]{2,6}$/.test(ext))
            details.push(ext);
        if (file.length)
            details.push(api.bytes(file.length));
        if (details.length)
            box(text, 'file-meta', details.join('   ·   '));
        var progress = Math.min(100, Math.round(((_a = file.timeline) === null || _a === void 0 ? void 0 : _a.percent) || 0));
        if (progress > 0)
            box(node, 'file-seen', progress >= 96 ? 'Просмотрено' : progress + '%');
    }
    function bufferPanel(file, cancel, start) {
        var previous = ctl.enabled().name, layer = box(document.body, 'buffer'), panel = box(layer, 'buffer-panel');
        layer.setAttribute('role', 'dialog');
        layer.setAttribute('aria-label', 'Подготовка видео');
        var head = box(panel, 'buffer-head');
        fileHeading(head, file.card, 'Плеер');
        box(head, 'buffer-title', file.card ? label(file.card) : file.title || 'Видео');
        var part = filePart(file);
        if (part)
            box(head, 'buffer-part', part);
        var body = box(panel, 'buffer-body'), line = box(body, 'buffer-line');
        var status = box(line, 'buffer-status', 'Заполняем буфер'), percent = box(line, 'buffer-percent', '0%');
        var bar = box(body, 'buffer-bar'), fill = box(bar, 'buffer-fill');
        bar.setAttribute('role', 'progressbar');
        bar.setAttribute('aria-label', 'Буфер');
        var stats = box(body, 'buffer-stats');
        var size = box(stats, 'buffer-size', 'Ожидаем данные…'), speed = box(stats, 'buffer-speed'), peers = box(stats, 'buffer-peers');
        var actions = box(body, 'buffer-buttons');
        function button(icon, text, run) {
            var b = box(actions, 'buffer-button', '', 'button');
            b.type = 'button';
            glyph(b, icon);
            box(b, 'caption', text, 'span');
            b.onclick = function () { if (active() && !b.disabled)
                run(); };
            return b;
        }
        var play = button('play', 'Смотреть сейчас', start), stop = button('stop', 'Отменить', cancel);
        var current = play, closed = false;
        function active() { return !closed && ctl.enabled().name === 'asabis_buffer'; }
        function focus(b) {
            current.classList.remove('as-on');
            current = b.disabled ? stop : b;
            current.classList.add('as-on');
        }
        function close() {
            var restore = active();
            closed = true;
            layer.remove();
            if (restore)
                ctl.toggle(previous || 'content');
        }
        function mb(n) { return (n / 1048576).toFixed(1).replace('.', ',') + ' МБ'; }
        ctl.add('asabis_buffer', { invisible: true, toggle: function () { return focus(current); }, left: function () { return focus(play); }, right: function () { return focus(stop); },
            enter: function () { return current.click(); }, back: cancel, gone: function (next) {
                if (!closed && next !== 'asabis_buffer') {
                    closed = true;
                    cancel();
                }
            } });
        ctl.toggle('asabis_buffer');
        return {
            close: close,
            checking: function () {
                play.disabled = true;
                play.hidden = true;
                focus(stop);
                status.textContent = 'Проверяем совместимость…';
                panel.classList.add('as-checking');
            },
            update: function (bytes, goal, data) {
                var p = goal ? Math.min(100, Math.floor(bytes / goal * 100)) : 0;
                bar.setAttribute('aria-valuenow', String(p));
                fill.style.width = p + '%';
                percent.textContent = p + '%';
                size.textContent = mb(bytes) + (goal ? ' из ' + mb(goal) : '');
                var rate = data.download_speed || 0;
                speed.textContent = rate > 0 ? (rate < 104858 ? Math.max(1, Math.round(rate / 1024)) + ' КБ' : mb(rate)) + '/с' : '';
                peers.textContent = data.connected_seeders != null ? 'Раздают ' + data.connected_seeders :
                    data.active_peers != null ? 'Подключено ' + data.active_peers : '';
            }
        };
    }
    api.filePicker({ allowed: allowed, icon: svg('download'), row: fileRow, header: fileHeader, buffer: bufferPanel });
    var screens = new WeakMap();
    var instant = new WeakSet();
    function content(name) {
        return ['content', 'items_line', 'full_start', 'full_descr'].indexOf(name) >= 0;
    }
    var visible;
    var tabs = [['main', 'Главная'], ['movie', 'Фильмы'], ['tv', 'Сериалы'], ['book', 'Избранное'], ['downloads', 'Загрузки']];
    var restoreHead;
    function mountHead() {
        var _a;
        if (!allowed()) {
            if (restoreHead)
                restoreHead();
            restoreHead = undefined;
            return;
        }
        if (restoreHead || !((_a = app.Head) === null || _a === void 0 ? void 0 : _a.render))
            return;
        var host = app.Head.render(true), original = host === null || host === void 0 ? void 0 : host.querySelector('.head__body');
        if (!original || !original.parentNode || !original.querySelector('.head__actions'))
            return;
        var nav = document.createElement('nav'), moved = [];
        nav.className = 'as-global';
        nav.setAttribute('aria-label', 'Asabis');
        brand(nav);
        function control(name, icon, run) {
            var node = box(nav, 'global-button selector', icon ? '' : name);
            node.setAttribute('aria-label', name);
            if (icon)
                glyph(node, icon);
            node.addEventListener('hover:enter', run);
        }
        if (original.querySelector('.head__backward'))
            control('Назад', 'back', function () { return ctl.back(); });
        control('Меню', 'menu', menu);
        tabs.forEach(function (_a) {
            var key = _a[0], name = _a[1];
            return control(name, '', function () { return visit(key); });
        });
        ['.head__title', '.head__actions', '.head__markers', '.head__time'].forEach(function (sel) {
            var node = original.querySelector(sel);
            if (!node || !node.parentNode)
                return;
            var anchor = document.createComment('');
            node.parentNode.replaceChild(anchor, node);
            moved.push({ node: node, anchor: anchor });
            nav.appendChild(node);
        });
        original.parentNode.replaceChild(nav, original);
        host.classList.add('asabis-header');
        restoreHead = function () {
            var _a;
            host.classList.remove('asabis-header');
            moved.forEach(function (_a) {
                var _b;
                var node = _a.node, anchor = _a.anchor;
                return (_b = anchor.parentNode) === null || _b === void 0 ? void 0 : _b.replaceChild(node, anchor);
            });
            (_a = nav.parentNode) === null || _a === void 0 ? void 0 : _a.replaceChild(original, nav);
        };
    }
    function visit(tab) {
        var title = tabs.filter(function (t) { return t[0] === tab; })[0][1];
        var source = app.Storage.field('source') || 'tmdb';
        if (tab === 'movie' || tab === 'tv')
            activity.push({ component: 'category', url: tab, source: source, title: title, page: 1 });
        else
            activity.push({ component: tab === 'main' ? 'main' : 'asabis_' + tab, url: '', source: source, title: title, page: 1 });
    }
    function details(m, play) {
        if (play === void 0) { play = false; }
        var page = { component: 'full', id: m.id, card: m, source: m.source || String(app.Storage.field('source') || 'tmdb'),
            method: tv(m) ? 'tv' : 'movie', url: '', page: 1 };
        if (play)
            instant.add(page);
        activity.push(page);
    }
    var ScreenView = (function () {
        function ScreenView(page, kind) {
            var _this = this;
            this.root = document.createElement('section');
            this.owner = profile();
            this.lines = [];
            this.y = 1;
            this.timer = 0;
            this.tick = 0;
            this.requests = 0;
            this.heroIndex = 0;
            this.hero = [];
            this.catalogue = [];
            this.loaded = false;
            this.episodes = {};
            this.season = 0;
            this.filter = 'all';
            this.library = [];
            this.loadState = 'wait';
            this.inFlight = false;
            this.native = false;
            this.morePending = false;
            this.moreEnded = false;
            this.page = page;
            this.kind = kind;
            this.root.className = 'as-cinema as-' + kind + '-view';
            this.root.setAttribute('lang', 'ru');
            this.root.onwheel = function (e) { if (visible === _this && e.deltaY) {
                e.preventDefault();
                _this.vertical(e.deltaY > 0 ? 1 : -1);
            } };
            screens.set(page, this);
        }
        ScreenView.prototype.active = function () { return visible === this && this.page === activity.active() && this.owner === profile(); };
        ScreenView.prototype.line = function (node) {
            var line = { node: node, buttons: [], index: 0 };
            this.lines.push(line);
            return line;
        };
        ScreenView.prototype.action = function (line, key, name, icon, run, cls, text) {
            var _this = this;
            if (cls === void 0) { cls = 'pill'; }
            if (text === void 0) { text = true; }
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'as-' + cls;
            b.dataset.key = key;
            b.setAttribute('aria-label', name);
            if (icon)
                glyph(b, icon);
            if (name && text)
                box(b, 'caption', name, 'span');
            var index = line.buttons.length;
            b.onclick = function (e) {
                e.stopPropagation();
                if (!_this.active() || ctl.enabled().name !== 'asabis')
                    return;
                line.index = index;
                _this.y = _this.lines.indexOf(line);
                _this.focus();
                run();
            };
            line.buttons.push({ node: b, key: key, run: run });
            line.node.appendChild(b);
            return b;
        };
        ScreenView.prototype.selected = function () { var l = this.lines[this.y]; return l && l.buttons[l.index]; };
        ScreenView.prototype.focus = function (key) {
            var _this = this;
            if (key)
                this.lines.forEach(function (line, i) {
                    var j = line.buttons.findIndex(function (btn) { return btn.key === key; });
                    if (j >= 0) {
                        _this.y = i;
                        line.index = j;
                    }
                });
            this.y = Math.max(0, Math.min(this.lines.length - 1, this.y));
            var chosen = this.selected();
            if (!chosen)
                return;
            var prev = this.root.querySelector('.as-on');
            if (prev)
                prev.classList.remove('as-on');
            chosen.node.classList.add('as-on');
            var line = this.lines[this.y].node;
            if (line.classList.contains('as-track')) {
                var width = line.parentElement.clientWidth;
                var shift = chosen.node.offsetLeft + chosen.node.offsetWidth - width;
                var old = Number(line.dataset.shift || 0);
                var x = Math.max(0, Math.min(chosen.node.offsetLeft, Math.max(old, shift)));
                line.dataset.shift = String(x);
                line.style.transform = 'translate3d(' + (-x) + 'px,0,0)';
            }
            var rect = chosen.node.getBoundingClientRect(), area = this.main.getBoundingClientRect();
            var top = area.top + window.innerWidth * 0.095, bottom = area.bottom - window.innerWidth * 0.023;
            if (this.y === 1 && this.kind !== 'downloads')
                this.main.scrollTop = 0;
            else if (this.y > 0 && rect.bottom > bottom)
                this.main.scrollTop += rect.bottom - bottom + window.innerWidth * .032;
            else if (this.y > 0 && rect.top < top)
                this.main.scrollTop -= top - rect.top + window.innerWidth * .034;
            this.root.classList.toggle('as-scrolled', this.main.scrollTop > 18);
        };
        ScreenView.prototype.vertical = function (d) {
            if (this.y + d < 0 || this.y + d >= this.lines.length) {
                if (d > 0)
                    this.more();
                return;
            }
            this.y += d;
            this.focus();
            if (this.y >= this.lines.length - 1)
                this.more();
        };
        ScreenView.prototype.horizontal = function (d) {
            var l = this.lines[this.y];
            if (!l)
                return;
            if (l.index + d < 0)
                return menu();
            if (l.index + d >= l.buttons.length)
                return;
            l.index += d;
            this.focus();
        };
        ScreenView.prototype.more = function () {
            var _this = this;
            var _a;
            var comp = (_a = this.page.activity) === null || _a === void 0 ? void 0 : _a.component;
            if (!this.catalogue.length || !(comp === null || comp === void 0 ? void 0 : comp.emit) || this.morePending || this.moreEnded)
                return;
            this.morePending = true;
            var stop = function () { _this.morePending = false; _this.moreEnded = true; };
            comp.emit('next', function (rows) {
                if (!rows || !rows.length)
                    return stop();
                _this.morePending = false;
                _this.addRows(rows);
            }, stop);
        };
        ScreenView.prototype.back = function () {
            if (this.main.scrollTop > 0 && this.y > 1) {
                this.y = 1;
                this.main.scrollTop = 0;
                this.focus();
                return;
            }
            if (activity.all().length > 1)
                activity.backward();
            else
                menu();
        };
        ScreenView.prototype.header = function () {
            var _this = this;
            var nav = box(this.root, 'nav', '', 'nav'), line = this.line(nav);
            brand(nav);
            if (this.kind === 'full')
                this.action(line, 'back', 'Назад', 'back', function () { return _this.back(); }, 'nav-back');
            tabs.forEach(function (_a) {
                var tab = _a[0], name = _a[1];
                var b = _this.action(line, 'nav-' + tab, name, '', function () {
                    if (_this.kind === tab) {
                        _this.y = 1;
                        _this.main.scrollTop = 0;
                        _this.focus();
                    }
                    else
                        visit(tab);
                }, 'tab');
                if (_this.kind === tab) {
                    b.classList.add('as-current');
                    line.index = line.buttons.length - 1;
                }
            });
            if (app.Search)
                this.action(line, 'search', 'Поиск', 'search', search, 'nav-search', false);
            this.action(line, 'tools', 'Настройки', 'tools', settings, 'nav-menu', false);
            this.action(line, 'menu', 'Меню Asabis', 'menu', menu, 'nav-menu', false);
            this.clock = box(nav, 'clock');
            this.updateTime();
        };
        ScreenView.prototype.updateTime = function () {
            var now = new Date();
            this.clock.textContent = ('0' + now.getHours()).slice(-2) + ':' + ('0' + now.getMinutes()).slice(-2);
        };
        ScreenView.prototype.bookmark = function (line, m) {
            var marked = app.Favorite.check(m).book;
            var b = this.action(line, 'bookmark', marked ? 'Убрать из избранного' : 'В избранное', 'book', function () {
                var added = app.Favorite.toggle('book', m);
                b.classList.toggle('as-marked', added);
                b.setAttribute('aria-label', added ? 'Убрать из избранного' : 'В избранное');
                notify(added ? 'Добавлено в избранное' : 'Удалено из избранного');
            }, 'circle', false);
            b.classList.toggle('as-marked', marked);
        };
        ScreenView.prototype.metadata = function (parent, m) {
            var bar = box(parent, 'meta'), score = Number(m.vote_average);
            if (score > 0 && score <= 10) {
                var rating = box(bar, 'score');
                glyph(rating, 'star');
                box(rating, 'digits', score.toFixed(1));
            }
            var genres = (m.genres || []).slice(0, 2).map(function (g) { return g.name; }).join(', ');
            var length = tv(m) ? m.number_of_seasons ? plural(m.number_of_seasons, 'сезон', 'сезона', 'сезонов') : 'Сериал' :
                m.runtime ? duration(m.runtime) : 'Фильм';
            [year(m), genres, length].filter(Boolean).forEach(function (s) { return box(bar, 'datum', s); });
        };
        ScreenView.prototype.feature = function (m) {
            var _this = this;
            var _a, _b, _c;
            var detail = !!this.detail;
            var hero = box(this.main, 'hero'), art = box(hero, 'art');
            image(art, m, true);
            box(hero, 'veil');
            var copy = box(hero, 'copy');
            var title = box(copy, 'title', label(m), 'h1');
            if (label(m).length > 20)
                title.classList.add('as-long');
            this.metadata(copy, m);
            if (m.overview)
                box(copy, 'overview', m.overview);
            var line = this.line(box(copy, 'buttons'));
            var ready = ((_a = this.copy) === null || _a === void 0 ? void 0 : _a.state) === 'ready';
            var time = tv(m) ? {} : getProgress(m);
            var play = ready ? 'С сервера' : detail && this.season ? 'Сезон ' + this.season :
                !tv(m) && time.percent && time.percent < 96 ? 'Продолжить' : 'Смотреть';
            this.action(line, 'watch', play, 'play', function () {
                if (!detail)
                    details(m, true);
                else if (ready)
                    api.watch(m, _this.copy);
                else
                    api.quick(m, _this.season || null, true);
            }, 'pill as-primary');
            if (!detail) {
                this.action(line, 'details', 'Подробнее', 'info', function () { return details(m); });
            }
            else {
                this.action(line, 'picks', 'Топ-5', 'list', function () { return api.quick(m, _this.season || null, false); });
                if (tv(m)) {
                    this.action(line, 'episodes', 'Серии', '', function () { return activity.push({ component: 'episodes', card: m,
                        title: label(m), season: _this.season || 1, source: m.source, url: '', page: 1 }); });
                    if (api.catalogId(m))
                        this.action(line, 'copy', 'Скачать', 'download', function () { return api.quick(m, _this.season || null, false, true); });
                }
                else if (api.movieId(m)) {
                    var status_1 = (_b = this.copy) === null || _b === void 0 ? void 0 : _b.state;
                    var txt = !status_1 ? 'Проверяю…' : ready ? 'Загружен' : status_1 === 'saving' ? percent(this.copy) + '%' : status_1 === 'stopping' ? 'Отмена…' :
                        status_1 === 'failed' ? 'Повторить' : ((_c = this.copy) === null || _c === void 0 ? void 0 : _c.access) ? 'Загрузки' : status_1 === 'unavailable' ? 'Проверить' : 'Скачать';
                    this.action(line, 'copy', txt, ready ? 'check' : 'download', function () {
                        var _a;
                        if (ready || ((_a = _this.copy) === null || _a === void 0 ? void 0 : _a.access) || status_1 === 'saving' || status_1 === 'stopping')
                            visit('downloads');
                        else if (status_1 === 'unavailable')
                            _this.refresh();
                        else if (status_1)
                            api.quick(m, null, false, true);
                    });
                }
            }
            this.bookmark(line, m);
            if (detail)
                this.action(line, 'native', 'Дополнительные действия', 'more', function () { return _this.original(); }, 'circle', false);
            else if (this.hero.length > 1) {
                var dots_1 = box(hero, 'dots');
                this.hero.forEach(function (_, i) { return box(dots_1, i === _this.heroIndex ? 'dot as-selected' : 'dot'); });
                var btn = this.action(line, 'slide', 'Следующая рекомендация', 'next', function () {
                    _this.heroIndex = (_this.heroIndex + 1) % _this.hero.length;
                    _this.draw('slide');
                }, 'slide', false);
                dots_1.appendChild(btn);
            }
        };
        ScreenView.prototype.rail = function (name) {
            var section = box(this.main, 'rail');
            box(section, 'heading', name, 'h2');
            return this.line(box(box(section, 'window'), 'track'));
        };
        ScreenView.prototype.tile = function (line, m, key, progress) {
            var b = this.action(line, key, label(m), '', function () { return details(m); }, 'tile', false);
            var poster = box(b, 'poster');
            image(poster, m);
            if (progress) {
                var e = getProgress(m, this.episodes);
                var pos = Math.min(100, Math.max(0, e.percent || 0));
                var remaining = (e.duration || 0) - (e.time || 0);
                var text = [e.episode ? 'С' + (e.season || 1) + ' · ' + e.episode + ' серия' : tv(m) ? 'Сериал' : '',
                    remaining > 59 ? 'Ещё ' + duration(Math.ceil(remaining / 60)) : pos ? Math.floor(pos) + '%' : ''].filter(Boolean).join('  ·  ');
                if (text)
                    box(poster, 'remaining', text);
                if (pos > 0)
                    box(box(poster, 'progress'), 'meter').style.width = pos + '%';
            }
            else if (m.vote_average && Number(m.vote_average) > 0) {
                box(poster, 'rating', Number(m.vote_average).toFixed(1));
            }
            box(b, 'tile-title', label(m));
            if (!progress)
                box(b, 'tile-sub', [year(m), tv(m) ? 'Сериал' : 'Фильм'].filter(Boolean).join('  ·  '));
        };
        ScreenView.prototype.filmRow = function (title, movies, id, progress) {
            var _this = this;
            if (progress === void 0) { progress = false; }
            if (!movies.length)
                return;
            var line = this.rail(title);
            movies.forEach(function (m, i) { return _this.tile(line, m, id + '-' + i, progress); });
        };
        ScreenView.prototype.seasons = function (m) {
            var _this = this;
            var entries = (m.seasons || []).filter(function (s) { return s.season_number > 0 && s.episode_count !== 0; });
            if (!entries.length)
                entries = Array.from({ length: Math.min(m.number_of_seasons || 1, 100) }, function (_, n) { return ({ season_number: n + 1 }); });
            var line = this.rail('Сезоны');
            entries.forEach(function (s) {
                var _a;
                var n = s.season_number;
                var b = _this.action(line, 'season-' + n, 'Сезон ' + n, '', function () { _this.season = n; _this.draw('watch'); }, 'season', false);
                var art = box(b, 'season-art');
                image(art, __assign(__assign({}, m), { backdrop_path: s.poster_path || m.backdrop_path }));
                box(b, 'season-no', 'Сезон ' + n);
                box(b, 'season-sub', [s.episode_count ? plural(s.episode_count, 'серия', 'серии', 'серий') : '', (_a = s.air_date) === null || _a === void 0 ? void 0 : _a.slice(0, 4)].filter(Boolean).join(' · '));
                if (n === _this.season) {
                    b.classList.add('as-picked');
                    glyph(b, 'check');
                }
            });
        };
        ScreenView.prototype.history = function () {
            var all = app.Favorite.get({ type: 'history' }) || [];
            var done = app.Favorite.get({ type: 'viewed' }).concat(app.Favorite.get({ type: 'thrown' }));
            return all.filter(function (m) { return valid(m) && !done.some(function (v) { return v.id === m.id && tv(v) === tv(m); }) &&
                (tv(m) || (getProgress(m).percent || 0) < 96); }).slice(0, 20);
        };
        ScreenView.prototype.home = function () {
            var _this = this;
            var previous = this.kind === 'main' ? this.history() : [];
            var books = this.kind === 'book' ? app.Favorite.get({ type: 'book' }).filter(valid) : [];
            if (this.kind === 'book') {
                box(this.main, 'page-title', 'Избранное', 'h1');
                if (!books.length)
                    this.empty('В избранном пока пусто', 'Добавляйте фильмы и сериалы кнопкой с закладкой.', 'book', function () { return visit('main'); });
                for (var i = 0; i < books.length; i += 4)
                    this.filmRow('', books.slice(i, i + 4), 'book' + i);
                return;
            }
            var banners = this.catalogue.reduce(function (a, r) { return a.concat(r.results); }, []);
            this.hero = banners.filter(function (m) { return m.backdrop_path || m.background_image; }).slice(0, 5);
            if (!this.hero.length)
                this.hero = banners.concat(previous).slice(0, 3);
            if (this.hero.length)
                this.feature(this.hero[this.heroIndex] || this.hero[0]);
            else if (!this.loaded)
                this.empty('Загружаю каталог…', '', 'refresh');
            else
                this.empty('Подборки пока недоступны', 'Откройте сохранённые фильмы или попробуйте другой источник.', 'download', function () { return visit('downloads'); });
            this.episodes = previous.some(tv) ? latestEpisodes() : {};
            this.filmRow('Продолжить просмотр', previous, 'history', true);
            this.catalogue.forEach(function (r, i) {
                if (previous.length && r.title === 'Продолжить просмотр')
                    return;
                var items = r.results.filter(function (m) { return r.results.length < 6 || m !== _this.hero[_this.heroIndex]; });
                _this.filmRow(r.title || 'Сейчас смотрят', items, 'row' + i);
            });
        };
        ScreenView.prototype.card = function (info) {
            var _this = this;
            var m = info.movie;
            this.feature(m);
            if (tv(m))
                this.seasons(m);
            [info.collection, info.recomend, info.simular].forEach(function (r, i) {
                if (r && Array.isArray(r.results))
                    _this.filmRow(r.title || 'Похожие', r.results.filter(valid), 'full' + i);
            });
        };
        ScreenView.prototype.empty = function (title, detail, icon, action) {
            var blank = box(this.main, 'empty');
            glyph(blank, icon);
            box(blank, 'empty-title', title);
            box(blank, 'empty-detail', detail);
            if (action)
                this.action(this.line(box(blank, 'buttons')), 'empty-action', icon === 'refresh' ? 'Повторить' : icon === 'download' ? 'К загрузкам' : 'На главную', icon === 'refresh' ? 'refresh' : 'back', action);
        };
        ScreenView.prototype.filmFor = function (entry) {
            var parts = entry.card.split('-');
            var series = parts.length === 4, id = parts[0] + '-' + parts[1];
            var local = app.Favorite.get({ type: 'history' }).find(function (c) { return tv(c) === series && api.catalogId(c) === id; });
            var m = __assign(__assign(__assign({}, local), entry.movie), { id: Number(parts[1]), source: parts[0] });
            if (series) {
                m.media_type = 'tv';
                m.name = m.name || m.title || m.original_name || 'Сериал №' + parts[1];
                if (!m.original_name)
                    m.original_name = m.name;
                return m;
            }
            if (!m.title)
                m.title = m.original_title || 'Фильм ' + parts[0].toUpperCase() + ' №' + parts[1];
            return m;
        };
        ScreenView.prototype.downloadTitle = function (entry, m) {
            var part = /-s(\d+)-e(\d+)$/.exec(entry.card);
            return (part ? 'С' + part[1] + ' · Серия ' + part[2] + '   —   ' : '') + label(m);
        };
        ScreenView.prototype.confirm = function (entry, m) {
            var _this = this;
            var ready = entry.state === 'ready', title = ready ? 'Удалить копию с сервера' : 'Отменить загрузку';
            var version = entry.version;
            var close = function () { return ctl.toggle('content'); };
            app.Select.show({
                title: title + '?', items: [{ title: 'Оставить как есть', selected: true },
                    { title: title + ' · ' + this.downloadTitle(entry, m).replace(/[<>&]/g, '') + ' · ' + api.bytes(entry.size || 0), confirm: true }],
                onBack: close, onSelect: function (pick) {
                    close();
                    if (!pick.confirm || !_this.active() || !allowed())
                        return;
                    api.change(entry.card, ready ? 'delete' : 'cancel', version, function () { if (_this.active())
                        _this.refresh(); });
                }
            });
        };
        ScreenView.prototype.seasonHeading = function (key, group) {
            var _this = this;
            var parts = key.split('-s'), season = Number(parts[1]), m = this.filmFor(group[0]);
            var size = api.bytes(group.reduce(function (sum, r) { return sum + (r.size || 0); }, 0));
            var summary = 'Сезон ' + season + '  ·  ' + plural(group.length, 'файл', 'файла', 'файлов') + '  ·  ' + size;
            var line = this.line(box(this.main, 'download-season'));
            this.action(line, 'show-' + key, label(m) + '   ·   ' + summary, '', function () { return details(m); }, 'filter');
            if (group.some(function (r) { return r.state !== 'ready'; }))
                return;
            var versions = group.map(function (r) { return r.version; });
            this.action(line, 'delete-' + key, 'Удалить сезон', 'trash', function () {
                var close = function () { return ctl.toggle('content'); };
                app.Select.show({
                    title: 'Удалить сезон ' + season + '?  ·  ' + size,
                    items: [{ title: 'Оставить как есть', selected: true },
                        { title: 'Удалить все версии · ' + label(m).replace(/[<>&]/g, '') + ' · ' + summary, confirm: true }],
                    onBack: close, onSelect: function (pick) {
                        close();
                        if (!pick.confirm || !_this.active() || !allowed())
                            return;
                        api.deleteSeason(parts[0], season, versions, function (result) {
                            notify(result.state === 'deleted' ? 'Сезон удалён' : result.state === 'playing' ? 'Завершите просмотр серии' :
                                result.state === 'stale' ? 'Состав сезона изменился. Проверьте список' : 'Не удалось удалить сезон');
                            if (_this.active())
                                _this.refresh();
                        });
                    }
                });
            }, 'filter as-remove');
        };
        ScreenView.prototype.downloadRows = function (items) {
            var _this = this;
            var groups = {};
            var order = [];
            for (var _i = 0, items_1 = items; _i < items_1.length; _i++) {
                var item = items_1[_i];
                var key = item.card.indexOf('-s') >= 0 ? item.card.split('-e')[0] : item.version;
                if (!groups[key]) {
                    order.push(key);
                    groups[key] = [];
                }
                groups[key].push(item);
            }
            var _loop_1 = function (key) {
                var group = groups[key];
                if (key.indexOf('-s') >= 0) {
                    group.sort(function (a, b) { return Number(a.card.split('-e')[1]) - Number(b.card.split('-e')[1]); });
                    this_1.seasonHeading(key, this_1.library.filter(function (i) { return i.card.indexOf(key + '-e') === 0; }));
                }
                group.forEach(function (item) { return _this.download(item); });
            };
            var this_1 = this;
            for (var _a = 0, order_1 = order; _a < order_1.length; _a++) {
                var key = order_1[_a];
                _loop_1(key);
            }
        };
        ScreenView.prototype.download = function (entry) {
            var _this = this;
            var ready = entry.state === 'ready', stopping = entry.state === 'stopping', paused = entry.state === 'paused';
            var m = this.filmFor(entry), line = this.line(box(this.main, 'download-row'));
            var cover = this.action(line, 'open-' + entry.version, 'Карточка · ' + label(m), '', function () { return details(m); }, 'cover', false);
            image(cover, m);
            var body = box(line.node, 'download-body');
            box(body, 'download-name', this.downloadTitle(entry, m));
            var total = api.bytes(entry.size || 0);
            var left = Math.max(1, Math.ceil(((entry.expires || 0) - Date.now() / 1000) / 60));
            var info = box(body, 'download-info');
            var labelNode = box(info, 'state', stopping ? 'Отмена…' : ready ? 'Загружен' : entry.state === 'queued' ? 'В очереди' :
                paused ? 'Приостановлено' : 'Загрузка · ' + percent(entry) + '%');
            if (ready) {
                labelNode.classList.add('as-ready');
                glyph(labelNode, 'check');
            }
            box(info, 'volume', ready ? total + '   ·   Осталось ' + duration(left) : api.bytes(entry.done || 0) + ' из ' + total);
            if (!ready)
                box(box(body, 'download-bar'), 'meter').style.width = percent(entry) + '%';
            if (ready) {
                this.action(line, 'watch-' + entry.version, 'Смотреть', 'play', function () {
                    if (_this.inFlight)
                        return;
                    _this.inFlight = true;
                    api.status('', function (response) {
                        var _a;
                        _this.inFlight = false;
                        if (!_this.active() || ctl.enabled().name !== 'asabis')
                            return;
                        var exact = (_a = response.items) === null || _a === void 0 ? void 0 : _a.find(function (i) { return i.version === entry.version && i.card === entry.card && i.file === entry.file; });
                        if (exact && exact.state === 'ready')
                            api.watch(m, exact);
                        else {
                            notify('Копия недоступна');
                            _this.refresh();
                        }
                    });
                }, 'pill as-watch-copy');
                line.index = 1;
            }
            if (paused) {
                this.action(line, 'resume-' + entry.version, 'Продолжить', 'refresh', function () {
                    api.change(entry.card, 'resume', entry.version, function () { if (_this.active())
                        _this.refresh(); });
                });
                line.index = 1;
            }
            if (!stopping)
                this.action(line, 'remove-' + entry.version, ready ? 'Удалить' : 'Отменить', ready ? 'trash' : 'stop', function () { return _this.confirm(entry, m); }, ready || paused ? 'circle as-remove' : 'pill as-remove', !ready && !paused);
        };
        ScreenView.prototype.downloads = function () {
            var _this = this;
            var heading = box(this.main, 'page-heading');
            box(heading, 'page-title', 'Загрузки', 'h1');
            var count = this.library.length;
            if (count)
                box(heading, 'count', String(count));
            var sum = this.library.reduce(function (v, r) { return v + (r.done || 0); }, 0);
            if (this.storage) {
                var stats_1 = box(heading, 'storage');
                var metric = function (title, value) {
                    var item = box(stats_1, 'storage-item');
                    box(item, 'storage-label', title);
                    box(item, 'storage-value', value);
                };
                if (sum)
                    metric('Загружено', api.bytes(sum));
                metric('Свободно на диске', this.storage.free);
                metric('Для новых загрузок', this.storage.available);
            }
            else if (sum)
                box(heading, 'storage', api.bytes(sum) + ' на сервере');
            var line = this.line(box(this.main, 'filters'));
            var filters = [['all', 'Все'], ['saving', 'Загружаются'], ['ready', 'Готовые']];
            filters.forEach(function (_a) {
                var key = _a[0], name = _a[1];
                var b = _this.action(line, 'filter-' + key, name, '', function () { _this.filter = key; _this.draw('filter-' + key); }, 'filter');
                if (_this.filter === key)
                    b.classList.add('as-current');
            });
            this.action(line, 'refresh', 'Обновить', 'refresh', function () { return _this.refresh(); }, 'refresh', false);
            if (this.loadState === 'wait')
                return this.empty('Проверяю загрузки…', '', 'clock');
            if (this.loadState === 'access') {
                this.empty('Загрузки в домашнем Asabis', 'Lampa не получила доступ к файлам. Откройте раздел напрямую в домашней сети.', 'download');
                var actions = this.line(box(this.main, 'empty-link'));
                this.action(actions, 'home-downloads', 'Открыть загрузки', 'download', function () { return window.location.assign(api.homeDownloads); }, 'pill as-primary');
                this.action(actions, 'retry', 'Повторить', 'refresh', function () { return _this.refresh(); });
                box(this.main, 'address', api.homeDownloads.split('?')[0]);
                return;
            }
            if (this.loadState === 'offline')
                return this.empty('Сервер недоступен', 'Проверьте подключение к домашней сети и доступ Lampa к загрузкам.', 'refresh', function () { return _this.refresh(); });
            var items = this.library.filter(function (r) { return _this.filter === 'all' || (r.state === 'ready' ? 'ready' : 'saving') === _this.filter; });
            if (!items.length) {
                this.empty(count ? 'Здесь пока пусто' : 'Загрузок пока нет', count ? 'Выберите другой фильтр.' : 'Откройте фильм или сериал и выберите «Скачать». Копия хранится на сервере 24 часа.', 'download');
                if (!count)
                    this.action(this.line(box(this.main, 'empty-link')), 'catalog', 'Выбрать фильм', 'play', function () { return visit('movie'); });
            }
            else
                this.downloadRows(items);
        };
        ScreenView.prototype.draw = function (key) {
            var _a, _b;
            if (!this.active())
                return;
            var focus = key || ((_a = this.selected()) === null || _a === void 0 ? void 0 : _a.key);
            var oldScroll = ((_b = this.main) === null || _b === void 0 ? void 0 : _b.scrollTop) || 0;
            var previous = this.lines.map(function (l) { var _a; return (_a = l.buttons[l.index]) === null || _a === void 0 ? void 0 : _a.key; });
            this.lines = [];
            this.root.textContent = '';
            this.header();
            this.main = box(this.root, 'body');
            if (this.kind === 'downloads')
                this.downloads();
            else if (this.detail)
                this.card(this.detail);
            else
                this.home();
            this.lines.forEach(function (l, i) {
                var index = l.buttons.findIndex(function (btn) { return btn.key === previous[i]; });
                if (index >= 0)
                    l.index = index;
            });
            this.main.scrollTop = oldScroll;
            this.focus(focus);
        };
        ScreenView.prototype.refresh = function () {
            var _this = this;
            if (!this.active() || !allowed())
                return;
            window.clearTimeout(this.timer);
            var downloads = this.kind === 'downloads', id = this.detail ? api.movieId(this.detail.movie) : '';
            if (!downloads && !id)
                return;
            var request = ++this.requests;
            api.status(id, function (result) {
                var _a, _b, _c, _d, _e;
                if (!_this.active() || request !== _this.requests || !allowed())
                    return;
                var delay = 0, changed = false;
                if (downloads) {
                    var items = Array.isArray(result.items) ? result.items.filter(function (r) {
                        return /^(?:tmdb|cub|kp)-[1-9]\d{0,14}(?:-s[1-9]\d{0,2}-e[1-9]\d{0,3})?$/.test(r.card) && /^[a-f0-9]{32}$/.test(r.version) &&
                            ['saving', 'queued', 'paused', 'ready', 'stopping'].indexOf(r.state) >= 0;
                    }) : null;
                    var state = items ? 'ok' : result.access ? 'access' : 'offline';
                    var disk = result.storage;
                    var storage = items && disk && Number.isFinite(disk.free) && Number.isFinite(disk.available)
                        && disk.available >= 0 && disk.available <= disk.free
                        ? { free: api.bytes(disk.free), available: api.bytes(disk.available) } : undefined;
                    changed = _this.loadState !== state || JSON.stringify(items) !== JSON.stringify(_this.library)
                        || (storage === null || storage === void 0 ? void 0 : storage.free) !== ((_a = _this.storage) === null || _a === void 0 ? void 0 : _a.free) || (storage === null || storage === void 0 ? void 0 : storage.available) !== ((_b = _this.storage) === null || _b === void 0 ? void 0 : _b.available);
                    _this.storage = storage;
                    if (state === 'access' && _this.loadState === 'wait' && _this.y === 1)
                        _this.y = 2;
                    _this.loadState = state;
                    _this.library = items || [];
                    if (items)
                        delay = _this.library.some(function (r) { return r.state !== 'ready' && r.state !== 'paused'; }) ? 4000 : 20000;
                }
                else {
                    changed = ((_c = _this.copy) === null || _c === void 0 ? void 0 : _c.state) !== result.state || ((_d = _this.copy) === null || _d === void 0 ? void 0 : _d.version) !== result.version || ((_e = _this.copy) === null || _e === void 0 ? void 0 : _e.percent) !== result.percent;
                    _this.copy = result;
                    delay = result.state === 'saving' || result.state === 'stopping' ? 4000 : 0;
                }
                if (changed)
                    _this.draw();
                if (delay)
                    _this.timer = window.setTimeout(function () { return _this.refresh(); }, delay);
            });
        };
        ScreenView.prototype.addRows = function (rows) {
            var _this = this;
            if (!Array.isArray(rows))
                return;
            var firstContent = !this.loaded && this.lines.length === 1;
            this.loaded = true;
            rows.forEach(function (row) {
                if (!Array.isArray(row === null || row === void 0 ? void 0 : row.results))
                    return;
                var results = row.results.filter(valid);
                if (results.length)
                    _this.catalogue.push(__assign(__assign({}, row), { results: results }));
            });
            if (this.active())
                this.draw(firstContent ? 'watch' : undefined);
            else
                this.bind();
        };
        ScreenView.prototype.configure = function (data) { this.detail = data; this.bind(); };
        ScreenView.prototype.original = function () {
            this.native = true;
            this.hide();
            ctl.toggle('content');
        };
        ScreenView.prototype.hide = function () {
            this.requests++;
            window.clearTimeout(this.timer);
            window.clearInterval(this.tick);
            if (this.root.parentNode)
                this.root.parentNode.removeChild(this.root);
            if (visible === this) {
                visible = undefined;
                document.body.classList.remove('asabis-screen');
            }
        };
        ScreenView.prototype.bind = function () {
            var _this = this;
            var _a;
            if (this.native || this.page !== activity.active() || !((_a = this.page.activity) === null || _a === void 0 ? void 0 : _a.is_started) ||
                !allowed() || profile() !== this.owner || !content(ctl.enabled().name))
                return;
            if (this.kind === 'full' && !this.detail)
                return;
            if (visible && visible !== this)
                visible.hide();
            var first = visible !== this;
            visible = this;
            try {
                if (first) {
                    document.body.appendChild(this.root);
                    this.draw();
                    this.tick = window.setInterval(function () { return _this.updateTime(); }, 20000);
                }
                ctl.add('asabis', {
                    invisible: true, toggle: function () {
                        document.body.classList.add('asabis-screen');
                        _this.root.hidden = false;
                        _this.focus();
                    },
                    up: function () { return _this.vertical(-1); }, down: function () { return _this.vertical(1); }, left: function () { return _this.horizontal(-1); }, right: function () { return _this.horizontal(1); },
                    enter: function () { var _a; if (_this.active())
                        (_a = _this.selected()) === null || _a === void 0 ? void 0 : _a.run(); }, back: function () { return _this.back(); },
                    long: function () { if (_this.kind === 'full')
                        _this.original();
                    else
                        menu(); },
                    gone: function (next) { _this.root.hidden = ['player', 'player-loading', 'search', 'settings'].indexOf(next) >= 0; }
                });
                ctl.toggle('asabis');
                if (this.detail && instant.has(this.page)) {
                    instant.delete(this.page);
                    var movie_1 = this.detail.movie;
                    window.setTimeout(function () {
                        if (_this.active() && ctl.enabled().name === 'asabis')
                            api.quick(movie_1, null, true);
                    }, 0);
                }
                this.refresh();
            }
            catch (error) {
                this.native = true;
                this.hide();
                if (ctl.enabled().name === 'asabis')
                    ctl.toggle('content');
                console.warn('Asabis: native screen retained', error instanceof Error ? error.name : 'error');
            }
        };
        return ScreenView;
    }());
    function bindEpisodes(page, rows) {
        var card = page.card;
        if (!card || !valid(card) || !Array.isArray(rows))
            return;
        rows.forEach(function (row) {
            var season = Number(row.season_number || page.season), episode = Number(row.episode_number);
            if (!row.params || !row.params.onEnter || row.comeing || !(season > 0 && episode > 0))
                return;
            var original = row.params.onEnter;
            row.params.onEnter = function (item) {
                var _a;
                if (!allowed() || activity.active() !== page)
                    return original(item);
                var resume = function () { return ctl.toggle('content'); };
                var watch = 'Смотреть', pick = 'Выбрать раздачу', save = 'Скачать серию', mark = ((_a = row.timeline) === null || _a === void 0 ? void 0 : _a.percent) ? 'Отметить непросмотренной' : 'Отметить просмотренной';
                app.Select.show({ title: 'Сезон ' + season + '  ·  Серия ' + episode,
                    items: [{ title: watch }, { title: pick }, { title: save }, { title: mark }], onBack: resume, onSelect: function (choice) {
                        resume();
                        if (activity.active() !== page || !allowed())
                            return;
                        if (choice.title === mark)
                            item.emit('mark');
                        else
                            api.quick(card, season, choice.title === watch, choice.title === save, episode);
                    } });
            };
        });
    }
    function attach(page, late) {
        var _a, _b;
        if (late === void 0) { late = false; }
        if (!allowed() || screens.has(page))
            return;
        var comp = (_a = page.activity) === null || _a === void 0 ? void 0 : _a.component;
        if ((comp === null || comp === void 0 ? void 0 : comp.use) && page.component === 'episodes') {
            comp.use({ onBuild: function (data) { return bindEpisodes(page, data.results); } });
            return;
        }
        if (!(comp === null || comp === void 0 ? void 0 : comp.use) || !(page.component === 'main' || page.component === 'category' && (page.url === 'movie' || page.url === 'tv')))
            return;
        var screen = new ScreenView(page, page.component === 'main' ? 'main' : page.url === 'movie' ? 'movie' : 'tv');
        comp.use({ onBuild: function (rows) { return screen.addRows(rows); }, onEmpty: function () { return screen.addRows([]); },
            onPause: function () { return screen.hide(); }, onDestroy: function () { return screen.hide(); } });
        if (late && ((_b = comp.items) === null || _b === void 0 ? void 0 : _b.length))
            screen.addRows(comp.items.map(function (i) { return i.data; }).filter(Boolean));
    }
    function custom(kind) {
        return function (page) {
            var node = document.createElement('div'), screen = new ScreenView(page, kind);
            return {
                create: function () { }, render: function () { return node; }, pause: function () { return screen.hide(); }, destroy: function () { return screen.hide(); },
                start: function () {
                    if (!allowed()) {
                        node.textContent = 'Раздел доступен домашнему профилю Asabis';
                        ctl.add('content', { back: function () { return activity.backward(); }, enter: menu });
                        ctl.toggle('content');
                    }
                    else
                        screen.bind();
                }
            };
        };
    }
    app.Component.add('asabis_downloads', custom('downloads'));
    app.Component.add('asabis_book', custom('book'));
    app.Listener.follow('activity', function (e) {
        var _a, _b;
        if (e.type === 'init')
            attach(e.object);
        else if (e.type === 'destroy') {
            (_a = screens.get(e.object)) === null || _a === void 0 ? void 0 : _a.hide();
            screens.delete(e.object);
        }
        else if (e.type === 'start') {
            if (visible && visible.page !== e.object)
                visible.hide();
            mountHead();
            if (allowed())
                document.body.classList.add('asabis-style');
            else
                document.body.classList.remove('asabis-style');
            (_b = screens.get(e.object)) === null || _b === void 0 ? void 0 : _b.bind();
        }
    });
    app.Listener.follow('full', function (e) {
        var _a, _b;
        if ((e.type !== 'complite' && e.type !== 'complete') || !((_a = e.object) === null || _a === void 0 ? void 0 : _a.activity) || !allowed() || !valid((_b = e.data) === null || _b === void 0 ? void 0 : _b.movie))
            return;
        var screen = screens.get(e.object) || new ScreenView(e.object, 'full');
        screen.configure(e.data);
    });
    ctl.listener.follow('toggle', function (event) {
        var _a;
        if (event.name === 'menu' && ctl.enabled().name === 'menu' && allowed()) {
            menu();
            return;
        }
        if (event.name === 'head' && (visible === null || visible === void 0 ? void 0 : visible.active()) && ctl.enabled().name === 'head') {
            ctl.toggle('content');
            return;
        }
        if (!content(event.name))
            return;
        var page = activity.active();
        if (visible && (!visible.active() || !allowed()))
            visible.hide();
        if (page)
            (_a = screens.get(page)) === null || _a === void 0 ? void 0 : _a.bind();
    });
    var installed = false;
    function ready() {
        if (installed || !allowed())
            return;
        installed = true;
        document.body.classList.add('asabis-style');
        mountHead();
        var settingsApi = app.SettingsApi;
        if ((settingsApi === null || settingsApi === void 0 ? void 0 : settingsApi.addComponent) && settingsApi.getParam) {
            settingsApi.addComponent({ component: 'asabis', before: 'interface', icon: svg('play'), name: 'Asabis Player' });
            var settings_1 = app.Settings;
            if ((settings_1 === null || settings_1 === void 0 ? void 0 : settings_1.listener) && settings_1.render)
                settings_1.listener.follow('open', function (e) {
                    if (!allowed())
                        return;
                    var panel = settings_1.render(true), title = panel.querySelector('.settings__title');
                    if (title)
                        title.textContent = e.name === 'asabis' ? 'Asabis Player' : 'Настройки';
                    if (e.name !== 'main')
                        return;
                    ['player', 'parser', 'server'].forEach(function (group, i) {
                        var _a;
                        var icon = (((_a = e.body) === null || _a === void 0 ? void 0 : _a[0]) || panel).querySelector('[data-component="' + group + '"] .settings-folder__icon');
                        if (icon)
                            icon.innerHTML = svg(['tv', 'search', 'server'][i]);
                    });
                });
            ['player', 'parser'].forEach(function (group) { return (settingsApi.getParam(group) || []).forEach(function (item) {
                if (/^(asabis_player_mode|home_prowlarr_(screen|sound|audio))$/.test(item.param.name))
                    settingsApi.addParam(__assign(__assign({}, item), { component: 'asabis' }));
            }); });
        }
        var current = activity.active();
        if (current)
            attach(current, true);
    }
    if ((_a = app.SettingsApi) === null || _a === void 0 ? void 0 : _a.addParam)
        app.SettingsApi.addParam({ component: 'interface',
            param: { name: 'asabis_style', type: 'select', values: { asabis: 'Asabis', stock: 'Lampa' }, default: 'asabis' },
            field: { name: 'Оформление домашнего каталога', description: 'Главная, подборки и карточки. Применяется при новом запуске Lampa.' } });
    app.Listener.follow('app', function (e) { if (e.type === 'ready')
        ready(); });
    if (window.appready)
        ready();
}

}());
