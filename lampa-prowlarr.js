(function () {
    'use strict';

    var app = window.Lampa;
    if (!app || !app.Listener || !app.Parser) return;
    var home = 'http://192.168.0.36';
    var homeApp = home + ':8790';
    var service = home + ':8787/lampa-search/';

    // Some TVs still have local installs alongside CUB. Retire each exact
    // duplicate only after Lampa has actually loaded its Pages replacement.
    function syncLocalPlugins() {
        var plugins = app.Plugins;
        if (!plugins || !plugins.loaded || !plugins.get || !plugins.remove || !atHome()) return;
        var loaded = plugins.loaded();
        if (!Array.isArray(loaded)) return;
        var pages = 'https://asabis.github.io/lampa-plugins/';
        var old = home + ':8787/';
        var files = ['lampa-prowlarr.js', 'rezkacomment-tizen.js'];
        plugins.get().slice().forEach(function (plugin) {
            if (!plugin || !plugin.url) return;
            files.forEach(function (file) {
                if (plugin.url === old + file && loaded.indexOf(pages + file) >= 0) plugins.remove(plugin);
            });
        });
        // Local installs also load when the same extension is disabled in CUB.
        // Apply the account choice once. A later manual re-enable stays local.
        var marker = 'home_player_plugins_v1';
        if (!plugins.save || !app.Account || !app.Account.Permit || !app.Account.Permit.access ||
            loaded.indexOf(pages + files[0]) < 0 || !app.Storage.get || app.Storage.get(marker, false)) return;
        var account = app.Storage.get('account_plugins', '[]');
        if (!Array.isArray(account)) return;
        var changed = false;
        function address(p) { return String(p && p.url || '').replace(/^https?:\/\//, ''); }
        plugins.get().forEach(function (plugin) {
            var url = address(plugin);
            if (url !== 'cub.red/plugin/tracks' && url !== 'plugin.rootu.top/ts-preload.js') return;
            var same = account.filter(function (p) { return address(p) === url; });
            if (plugin.status && same.length && same.every(function (p) { return p.status === 0 || p.status === false; })) {
                plugin.status = 0;
                changed = true;
            }
        });
        if (changed) {
            plugins.save();
            app.Storage.set(marker, true, true);
            notify('Настройки плеера обновлены из CUB. Перезапустите Lampa.');
        }
    }
    if (app.Plugins && !window.homePagesChecked) {
        window.homePagesChecked = true;
        if (window.appready) window.setTimeout(syncLocalPlugins, 0);
        else app.Listener.follow('app', function (e) {
            if (e.type === 'ready') syncLocalPlugins();
        });
    }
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
        return app.Storage.field('parser_use') && (atHome() ||
            (app.Torserver && app.Torserver.url && homeEndpoint(app.Torserver.url(), 8090)));
    }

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
            '&source=' + source + '&home_list=' + season;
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
        if (params.movie && params.movie.original_name && params.movie.number_of_seasons &&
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
    function describe(item) {
        var pick = item.homePick;
        return [item.homeAudio, pick.pixels ? pick.pixels + 'p' : '', item.Tracker, item.Seeders + ' сид.',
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
            return { title: r.homePick.label + ' · ' + describe(r), subtitle: display(r.Title), release: r };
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
                if (choice.refresh) return quick(ctx.params.movie, ctx.params.homeSeason, false, ctx.params.homeDownload);
                if (choice.release) return play(choice.release, ctx, true);
                manual(ctx, !!choice.all);
            }
        });
    }
    function quick(movie, season, auto, download) {
        if (!homeButtons()) return back();
        if (movie.original_name && movie.number_of_seasons > 1 && !season) {
            var seasons = [];
            for (var i = 1; i <= Math.min(movie.number_of_seasons, 200); i++) {
                seasons.push({ title: 'Сезон ' + i, season: i });
            }
            return app.Select.show({ title: 'Выберите сезон', items: seasons, onBack: back,
                onSelect: function (row) { back(); quick(movie, row.season, auto); } });
        }
        var suffix = season ? ' S' + (season < 10 ? '0' : '') + season : '';
        var ru = (movie.title || movie.name || movie.original_title || movie.original_name) + suffix;
        var en = (movie.original_title || movie.original_name || movie.title || movie.name) + suffix;
        var params = { movie: movie, url: '', title: 'Торренты', component: 'torrents', page: 1,
            search: ru, search_one: ru, search_two: en, homeQuick: true };
        if (download && movieId(movie)) {
            params.homeDownload = true;
            params.title = 'Скачать на сервер';
        }
        search(params, function (data, ctx) {
            var pick = data.Results.filter(function (row) { return row.homePick.auto; })[0];
            if (auto && pick) return play(pick, ctx, true);
            menu(ctx);
        }, function () { back(); notify('Домашний поиск недоступен'); }, auto);
    }

    // Start only for the selected file. The file list itself can contain extras.
    var movieFiles, saving, refreshMovie, downloadCard;
    function movieId(movie) {
        if (!movie || movie.original_name || movie.number_of_seasons || movie.media_type === 'tv' ||
            !/^[1-9]\d{0,14}$/.test(movie.id)) return '';
        var source = movie.source || 'tmdb';
        return /^(tmdb|cub|kp)$/.test(source) ? source + '-' + movie.id : '';
    }

    function movieRequest(id, body, done) {
        var xhr = new window.XMLHttpRequest();
        function unavailable() { done({ state: 'unavailable' }); }
        xhr.onload = function () {
            if (xhr.status !== 200) return unavailable();
            var data;
            try { data = JSON.parse(xhr.responseText); } catch (ignore) { return unavailable(); }
            done(data);
        };
        xhr.onerror = xhr.ontimeout = unavailable;
        try {
            xhr.open(body ? 'POST' : 'GET', service + 'movies/' + id, true);
            xhr.timeout = 6000;
            xhr.setRequestHeader('X-Lampa-Search', '1');
            xhr.send(body ? JSON.stringify(body) : null);
        } catch (ignore) { unavailable(); }
    }

    function saveMovie(file, done) {
        var id = movieId(file && file.card);
        if (!id || !app.Torserver || !homeEndpoint(app.Torserver.url(), 8090) ||
            !/^[a-f0-9]{40}$/.test(file.torrent_hash) || !file.id || file.episode) {
            if (done) done({state:'unavailable'});
            return;
        }
        if (!done && saving && saving.file === file) return;
        var task = saving = { file: file, keep: true };
        movieRequest(id, { hash: file.torrent_hash, index: Number(file.id) }, function (data) {
            task.keep = data.state === 'saving';
            if (data.state === 'space') notify('Недостаточно места для копии на сервере');
            else if (data.state === 'busy') notify('Уже сохраняется другая версия фильма');
            else if (data.state === 'unavailable') notify('Сохранить фильм на сервере не удалось');
            else if (data.state === 'saving') notify('Фильм сохраняется на сервере на сутки');
            else if (data.state === 'ready' && done) notify('Фильм уже загружен');
            if (refreshMovie && refreshMovie.id === id) refreshMovie();
            if (done) done(data);
        });
    }

    function changeCopy(id, action, version, done) {
        movieRequest(id, {action:action, version:version}, function (data) {
            var result = {stopping:'Загрузка отменена', deleted:'Копия удалена с сервера',
                stale:'Копия изменилась. Проверьте её состояние', playing:'Файл сейчас читается. Завершите просмотр'};
            notify(result[data.state] || 'Сервер не подтвердил действие');
            if (data.state === 'stopping' && saving && movieId(saving.file.card) === id) saving.keep = false;
            if (refreshMovie && refreshMovie.id === id) refreshMovie(false);
            done(data);
        });
    }

    function playerCopy(file, action, version, done) {
        var id = movieId(file.card);
        if (!id || file.episode) return;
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
                    if (!ready) return;
                    var video = { url: service + 'media/' + data.file, title: movie.title, card: movie,
                        homeFile:data.file, homeCopy:data };
                    if (app.Timeline && app.Timeline.link)
                        video.timeline = app.Timeline.view(app.Utils.hash('saved-' + id), app.Timeline.link(movie));
                    if (app.Favorite) app.Favorite.add('history', movie, 100);
                    app.Player.play(video);
                    app.Player.playlist([video]);
                    app.Player.callback(back);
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
                quick(movie, season, false);
            }, 0);
        }
    });

    var watching;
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
        w.timer = window.setTimeout(function () { failed(w); }, delay);
    }
    if (contexts && app.Torrent && app.Torserver) {
        var start = app.Torrent.start;
        var hash = app.Torserver.hash;
        app.Torrent.start = function (item) {
            clearWatch(watching);
            var ctx = contexts.get(item);
            downloadCard = ctx && ctx.params.homeDownload && movieId(ctx.params.movie);
            if (ctx) stopSearch(ctx.job);
            if (ctx && !downloadCard && !ctx.params.homeUnfiltered && app.Torserver.url()) {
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
        if (!w || w.done) return;
        if (e.params.url.indexOf('&preload') >= 0) {
            w.buffer = Date.now();
            w.bytes = 0;
        }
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
    app.Listener.follow('torrent_file', function (e) {
        if (e.type === 'list_close') cancelCheck();
        if (e.type === 'list_open') movieFiles = e.items;
        if (downloadCard && e.type === 'render' && movieFiles === e.items && e.item.off &&
            movieId(e.element.card) === downloadCard) {
            // Replace the file action only in the dedicated download picker.
            // Never preload, play or add this selection to viewing history.
            var card = downloadCard, files = movieFiles;
            var pick = function () {
                if (movieFiles !== files || downloadCard !== card || app.Controller.enabled().name !== 'modal') return;
                if (e.element.episode) return notify('Выберите файл фильма');
                saveMovie(e.element, function () {});
                app.Controller.back();
            };
            e.item.off('hover:enter hover:long').on('hover:enter hover:long', pick);
            if (files.length === 1) window.setTimeout(pick, 100);
            else if (files[0] === e.element && app.Modal && app.Modal.title) window.setTimeout(function () {
                if (movieFiles === files && downloadCard === card) app.Modal.title('Скачать на сервер · Выберите файл');
            }, 0);
            return;
        }
        if (e.type === 'onenter') saveMovie(e.element);
        if (e.type === 'list_close') movieFiles = saving = downloadCard = null;
        var w = watching;
        if (!w) return;
        if (e.type === 'list_open') {
            window.clearTimeout(w.timer);
            w.metadata = Date.now() - w.start;
            w.items = e.items;
            if (!e.items.length) failed(w);
        }
        if (e.type === 'render' && w.items === e.items && w.ctx.instant && e.items.length === 1) {
            window.setTimeout(function () {
                if (watching === w && !w.buffer && !w.entered && !w.failed) e.item.trigger('hover:enter');
            }, 60);
        }
        if (e.type === 'onenter' && w.items === e.items && !w.done) {
            w.entered = Date.now();
            deadline(w, 30000);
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
    var session, pending, prepared;
    function cancelCheck() {
        var old = pending;
        pending = prepared = null;
        if (old) {
            if (old.request) old.request.abort();
            if (old.loading) app.Loading.stop();
        }
    }
    function endPlayback() {
        cancelCheck();
        var old = session;
        session = null;
        if (old && old.request) old.request.abort();
    }
    function validCopy(id, name) {
        return id && typeof name === 'string' && name.indexOf(id + '.') === 0 &&
            /^[a-z]+-\d+\.[a-f0-9]{32}\.[a-z0-9]+$/.test(name);
    }
    function selectedFile(data) {
        if (!app.Torserver || !app.Torserver.url || !data || data.error || data.url_reserve) return;
        if (validCopy(movieId(data.card), data.homeFile) && data.url === service + 'media/' + data.homeFile &&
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
    // Pause before Lampa creates a video element. Its ready listeners need
    // the real element synchronously, including on an automatic episode change.
    function checkPlayback(e) {
        if (prepared && prepared.data === e.data && prepared.resuming) return;
        endPlayback();
        var s = selectedFile(e.data);
        if (!s || typeof e.abort !== 'function' || !app.Player.play) return;
        e.abort();
        pending = s;
        if (app.Loading && app.Loading.start && app.Loading.stop) {
            s.loading = true;
            app.Loading.start(function () {
                if (pending !== s) return;
                cancelCheck();
                if (watching && watching.hash === s.data.torrent_hash) window.clearTimeout(watching.timer);
                if (s.data.continue_play && app.Player.close) app.Player.close();
            }, 'Проверяю совместимость с Samsung…');
        }
        var nativePlayer = app.Platform && app.Platform.is && app.Platform.is('tizen') && app.Storage.field &&
            app.Storage.field('player') === 'tizen';
        askServer(s, nativePlayer ? 'qn85a' : 'qn85a-web', function (url) {
            if (pending !== s) return;
            pending = null;
            if (s.loading) app.Loading.stop();
            if (s.data.url !== s.url || s.profile !== profileKey()) return;
            prepared = s;
            s.stream = url;
            s.resuming = true;
            try { app.Player.play(s.data); } finally { s.resuming = false; }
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
        if (s.watch && watching === s.watch) failed(s.watch, true);
        else notify('Совместимый поток недоступен. Выберите другую раздачу.');
    }
    function recover(s) {
        s.attempted = true;
        if (s.watch) window.clearTimeout(s.watch.timer);
        notify('Переключаю на совместимый поток с сервера…');
        askServer(s, '', function (url) {
            if (!current(s) || s.stopped) return;
            if (!url) return giveUp(s);
            try {
                s.switching = true;
                app.PlayerVideo.destroy(true);
                if (!current(s)) return;
                s.switching = false;
                s.compatible = true;
                app.PlayerVideo.url(url, true);
            } catch (ignore) { giveUp(s); }
        });
    }
    if (app.Player && app.Player.listener && app.Player.playdata && app.PlayerVideo &&
        app.PlayerVideo.listener && app.PlayerVideo.url && app.PlayerVideo.destroy && window.XMLHttpRequest &&
        ((app.Platform && app.Platform.is && app.Platform.is('tizen')) ||
            /\bTizen\b/i.test(window.navigator && window.navigator.userAgent))) {
        app.Player.listener.follow('create', checkPlayback);
        app.Player.listener.follow('start', beginPlayback);
        app.Player.listener.follow('destroy', endPlayback);
        // Keep the original URL in Lampa's playlist, history and torrent controls.
        var openVideo = app.PlayerVideo.url;
        app.PlayerVideo.url = function (url) {
            var s = session;
            if (s && s.stream && current(s) && (url === s.url || url === s.url.replace('&preload', '&play'))) {
                s.compatible = true;
                s.original = url;
                var stream = s.stream;
                s.stream = '';
                return openVideo.call(this, stream, true);
            }
            return openVideo.apply(this, arguments);
        };
        app.PlayerVideo.listener.follow('destroy', function () {
            if (pending || (session && !session.switching)) endPlayback();
        });
        app.PlayerVideo.listener.follow('loadeddata', function () {
            var s = session;
            if (!s || !s.compatible || s.restored || s.stopped || !current(s)) return;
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
            if (session && !session.attempted && e.current > 0 && isFinite(e.current)) {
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
                if (s.compatible && s.original) {
                    // A preflight decision is advisory. If HLS never started, try the source once.
                    var original = s.original;
                    s.original = '';
                    s.attempted = s.switching = true;
                    try {
                        app.PlayerVideo.destroy(true);
                        if (!current(s)) return;
                        s.switching = s.compatible = false;
                        return openVideo.call(app.PlayerVideo, original, true);
                    } catch (ignore) { return giveUp(s); }
                }
                if (s.compatible) return giveUp(s);
                if (s.attempted) return s.request ? undefined : giveUp(s);
                var media = app.PlayerVideo.video && app.PlayerVideo.video();
                if ((media && media.error && media.error.code === 3) ||
                    /PLAYER_ERROR_NOT_SUPPORTED_(FILE|FORMAT)\b/.test(e.error || '') ||
                    (app.Lang && e.error === app.Lang.translate('player_error_one'))) return recover(s);
            }
            if (watching && watching.entered) failed(watching);
        });
    }
    // Let Lampa select the initial Russian track before restoring the user's choice.
    if (openVideo && typeof document !== 'undefined') {
        try {
            installAsabis(app, function () { return session && current(session) ? session : null; },
                profileKey, movieId, playerCopy);
        } catch (err) { console.warn('Asabis Player: Lampa controls retained'); }
    }

    // Asabis Player · bundled TypeScript for Tizen
function copySize(bytes) {
    if (!(bytes > 0))
        return '0 МБ';
    return bytes < 1073741824 ? Math.ceil(bytes / 1048576) + ' МБ' : (bytes / 1073741824).toFixed(2).replace('.', ',') + ' ГБ';
}
function installAsabis(app, session, profile, movieId, request) {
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
            field: { name: 'Интерфейс для раздач', description: 'Управление пультом Samsung при просмотре через домашний TorrServer' } });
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
        if (list.length > 1 && !copy) {
            if (queue.position() + 1 < list.length)
                controls.push({ key: 'next', label: 'Далее' });
            controls.push({ key: 'episodes', label: current && current.data.episode ? 'Серии' : 'Плейлист', large: true });
        }
        else if (copy)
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
        if (!current || current.data.episode)
            return;
        var progress = status.state === 'saving' && status.size;
        ui('sub').textContent = progress ? copySize(status.done || 0) + ' из ' + copySize(status.size || 0) + ' на сервере' :
            status.state === 'ready' ? 'На сервере' + (status.size ? '   ·   ' + copySize(status.size) : '') : '';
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
            if (['saving', 'stopping', 'busy'].indexOf(result.state) >= 0) {
                copyTimer = later(function () { return updateCopy(); }, result.state === 'stopping' ? 1000 : 4000);
            }
        });
    }
    function copyRows() {
        var c = copy || { state: 'unavailable' };
        if (sheet === 'confirm' && confirm) {
            var choice_1 = confirm, remove_1 = choice_1.state === 'ready';
            return [{ name: remove_1 ? 'Удалить копию фильма?' : 'Остановить загрузку?',
                    detail: remove_1 ? 'На сервере освободится ' + copySize(choice_1.size || 0) : 'Недокачанная часть будет удалена' },
                { name: 'Оставить как есть', action: function () { return openSheet('download'); } },
                { name: remove_1 ? 'Удалить с сервера' : 'Отменить загрузку', action: function () { return updateCopy(remove_1 ? 'delete' : 'cancel', choice_1.version); } }];
        }
        var ready = c.state === 'ready';
        if (ready || c.state === 'saving') {
            var total = copySize(c.size || 0);
            var left = c.expires ? Math.max(1, Math.ceil((c.expires - Date.now() / 1000) / 3600)) : 0;
            var detail = ready ? total + (left ? ' · Осталось ' + left + ' ч' : '') : copySize(c.done || 0) + ' из ' + total;
            var items = [{ name: copyLabel(c), detail: detail, percent: ready ? 100 : c.percent || 0 },
                { name: 'Вернуться к фильму', action: closeSheet }];
            if (current && current.saved)
                items.push({ name: 'Фильм открыт с сервера', detail: 'Удалить копию можно из карточки после просмотра' });
            else if (c.version)
                items.push({ name: ready ? 'Удалить с сервера' : 'Отменить загрузку',
                    action: function () { confirm = c; openSheet('confirm'); } });
            return items;
        }
        if (c.state === 'busy')
            return [{ name: 'Загружается другая версия', detail: 'Управление доступно в карточке фильма' },
                { name: 'Закрыть', action: closeSheet }];
        if (c.state === 'pending' || c.state === 'stopping')
            return [{ name: copyLabel(c) }, { name: 'Закрыть', action: closeSheet }];
        if (c.state === 'unavailable')
            return [{ name: 'Проверить ещё раз', detail: 'Нет ответа от домашнего сервера', action: function () { return updateCopy(); } }];
        return [{ name: c.state === 'empty' ? 'Скачать на сервер' : 'Повторить загрузку',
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
                    current && current.saved ? 'Сохранённый файл' : 'Напрямую · TorrServer' }];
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
        if (copy && (queue.get() || []).length > 1)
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
        if (!part && movieId(data.card))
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

}());
