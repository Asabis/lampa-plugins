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
            title: missing ? 'Не найдена озвучка ' + display(favorite) :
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
                if (choice.refresh) return quick(ctx.params.movie, ctx.params.homeSeason, false);
                if (choice.release) return play(choice.release, ctx, true);
                manual(ctx, !!choice.all);
            }
        });
    }
    function quick(movie, season, auto) {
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
        search(params, function (data, ctx) {
            var pick = data.Results.filter(function (row) { return row.homePick.auto; })[0];
            if (auto && pick) return play(pick, ctx, true);
            menu(ctx);
        }, function () { back(); notify('Домашний поиск недоступен'); }, auto);
    }

    // Start only for the selected file. The file list itself can contain extras.
    var movieFiles, saving, refreshMovie;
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

    function saveMovie(file) {
        var id = movieId(file && file.card);
        if (!id || !app.Torserver || !homeEndpoint(app.Torserver.url(), 8090) ||
            !/^[a-f0-9]{40}$/.test(file.torrent_hash) || !file.id || file.episode ||
            (saving && saving.file === file)) return;
        var task = saving = { file: file, keep: true };
        movieRequest(id, { hash: file.torrent_hash, index: Number(file.id) }, function (data) {
            task.keep = data.state === 'saving';
            if (data.state === 'space') notify('Недостаточно места для копии. Просмотр продолжится.');
            else if (data.state === 'busy') notify('Уже сохраняется другая версия фильма');
            else if (data.state === 'unavailable') notify('Сохранить фильм на сервере не удалось');
            else if (data.state === 'saving') notify('Фильм сохраняется на сервере на сутки');
            if (refreshMovie && refreshMovie.id === id) refreshMovie();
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
                var ready = data.state === 'ready' && /^[a-z]+-\d+\.[a-f0-9]{32}\.[a-z0-9]+$/.test(data.file);
                if (!ready && data.state !== 'saving') {
                    if (button) button.remove();
                    button = null;
                    if (play || data.state === 'failed') notify('Копия фильма недоступна');
                    return;
                }
                var label = ready ? 'С сервера' : 'Загрузка ' + Number(data.percent) + '%';
                if (!button || !button[0].isConnected) {
                    button = row.children('.home-saved').first();
                    if (!button.length) {
                        button = add(label, 'home-saved', '24', false, function () { update(true); });
                        if (row.find('.focus').length && app.Controller.collectionAppend) app.Controller.collectionAppend(button);
                    }
                }
                button.attr('aria-label', label).find('span').text(label);
                if (!ready) {
                    if (play) notify(label + ' · Можно закрыть карточку');
                    timer = window.setTimeout(function () { update(false); }, 10000);
                } else if (play) {
                    var video = { url: service + 'media/' + data.file, title: movie.title, card: movie };
                    if (app.Timeline && app.Timeline.link)
                        video.timeline = app.Timeline.view(app.Utils.hash('saved-' + id), app.Timeline.link(movie));
                    if (app.Favorite) app.Favorite.add('history', movie, 100);
                    app.Player.play(video);
                    app.Player.playlist([video]);
                    app.Player.callback(back);
                }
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
            if (ctx) stopSearch(ctx.job);
            if (ctx && !ctx.params.homeUnfiltered && app.Torserver.url()) {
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
        if (movieFiles && typeof url === 'string' && url.indexOf('&preload') >= 0) {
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
        if (e.type === 'onenter') saveMovie(e.element);
        if (e.type === 'list_close') movieFiles = saving = null;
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
    function selectedFile(data) {
        if (!app.Torserver || !app.Torserver.url || !data || data.error || data.url_reserve) return;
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
        var body = { hash: s.data.torrent_hash, index: s.index };
        if (player) body.player = player;
        function finish() {
            if (xhr !== s.request) return;
            s.request = null;
            var result;
            try { if (xhr.status === 200) result = JSON.parse(xhr.responseText); } catch (ignore) {}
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
}());
