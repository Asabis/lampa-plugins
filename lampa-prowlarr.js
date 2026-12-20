(function () {
    'use strict';

    var app = window.Lampa;
    if (!app || !app.Listener || !app.Parser || window.lampaHomeProwlarr) return;
    window.lampaHomeProwlarr = true;

    function isSearchEndpoint(url) {
        var path = url.split('?')[0];
        if (!/\/api\/v1\/search$/.test(path)) return false;
        return ['prowlarr_url', 'prowlarr_url_two'].some(function (key) {
            var base = app.Storage.field(key);
            return base && app.Utils.buildUrl(app.Utils.checkEmptyUrl(base), '/api/v1/search', []) === path;
        });
    }

    var homeSearch = 'http://192.168.0.36:9696/api/v1/search';
    // Prowlarr waits for the slowest indexer in each request. Isolate RuTracker
    // from BigFANGroup, BitRu, NoNaMe, RuTor and Kinozal. Full search has no ID list.
    var groups = [
        { ids: [1, 2, 4, 5, 8], timeout: 7500 },
        { ids: [7], timeout: 5500 }
    ];
    var activeGroup;
    app.Listener.follow('request_before', function (event) {
        var url = event.params && event.params.url;
        if (!activeGroup || typeof url !== 'string' || url.split('?')[0] !== homeSearch ||
            /[?&]indexerIds(?:=|%5B|\[)/i.test(url)) return;
        event.params.url = url + (url.indexOf('?') < 0 ? '?' : '&') +
            'indexerIds=' + activeGroup.ids.join('&indexerIds=');
        event.params.timeout = activeGroup.timeout;
    });

    // Lampa emits this event before mapping the JSON to its torrent cards.
    app.Listener.follow('request_secuses', function (event) {
        if (!event.params || typeof event.params.url !== 'string' || !Array.isArray(event.data)) return;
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
    app.SettingsApi.addParam({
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
        var local = /^(?:bigfangroup|bitru|catorrent|kinozal|megapeer|noname club[l]?|opensharing|rintor\.net|rutor|rutracker(?:\.org)?|torrent-pirat|uztracker)$/i.test(item.Tracker);
        var cyrillic = /[а-яё]{2}/.test(text);
        if (/(?:без|нет)\s+(?:русск[а-яё]*\s+)?(?:звук|озвуч|перевод|дубляж|дорож)|\bno rus(?:sian)? (?:dub|audio)\b|только (?:русские )?субтитры/.test(text)) return 0;

        if (/(?:русск[а-яё]* (?:дубляж|озвуч|звук|дорожк|перевод)|(?:озвучка|перевод|аудио|звук)\s*[:=]\s*русск|\b(?:rus(?:sian)?|ru)[ ._-]+(?:audio|dub(?:bed)?|voiceover)\b|\b(?:dub(?:bed)?|audio)[ ._:=\-]+(?:rus(?:sian)?|ru)\b)/.test(text)) return 2;
        if (/(?:\baudio(?: tracks?)?|аудио(?:дорожки)?|звуковые дорожки)\s*[:=]\s*(?:[a-z]{2,3}\s*[,/+&]\s*)*(?:rus(?:sian)?\b|ru\b|русск)/.test(text)) return 2;
        var subs = /\b(?:rus(?:sian)?|ru)[ ._-]*sub|(?:\bsub\w*|субтитры)\s*[:= ._-]*[[(]?(?:[a-z]{2,3}\s*[,/+&]\s*)*(?:rus|ru\b|рус)|русск[а-яё]* суб/;
        var foreign = /(?:eng(?:lish)?|ukr|jpn)[ ._-]+(?:audio|dub)|(?:audio|звук|аудио)\s*[:=]\s*(?:eng|англ|ukr|jpn)|\b(?:dub|mvo|dvo)\s*[(]?(?:ukr|eng)\b| - (?:ukrainian|english)$/;
        if (foreign.test(text) || /(?:украинск|английск)[а-яё]* (?:дубляж|озвуч|звук)|(?:дубляж|озвучка)\s*[:=(]\s*(?:укр|англ)/.test(text)) return 0;
        if (/\b(?:lost[ ._-]?film|hdrezka(?: studio)?|newstudio|alexfilm|baibako|anilibria|anidub|le-production|red head sound)\b|кубик в кубе|невафильм|студия банда|дублированн|многоголос(?:ый|ая)|двухголос(?:ый|ая)/.test(text)) return 2;
        if (subs.test(text)) return 0;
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
        if (item.Tracker && item.Title && item.Size) return JSON.stringify([item.Tracker, item.Title, item.Size]);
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
        var match = /(?:E|[[(])(\d{1,3})(?:[-–]E?(\d{1,3}))?\s+(?:из|of)\s+(\d{1,3})\b/i.exec(title);
        if (!match) return '';
        var start = Number(match[1]), end = Number(match[2] || match[1]), total = Number(match[3]);
        if (end > total || (start === 1 && end === total)) return '';
        // "[22 из 22]" describes the pack, while "E22 of 22" is a single episode.
        if (!match[2] && end === total && !/^E/i.test(match[0])) return '';
        return (start === end ? start : start + '–' + end) + ' из ' + total;
    }

    // Lampa parses titles and then sorts the list again. Adapt only this home
    // activity, keeping explicit sorts and the user's watched items intact.
    function prepareList(params, data, hasAudio) {
        var component = params.activity && params.activity.component;
        if (!component || typeof component.sortResults !== 'function') return;
        var series = params.movie && params.movie.original_name;
        var nativeSort = component.sortResults;
        var prepared = false;
        component.sortResults = function (mode) {
            if (!prepared) {
                prepared = true;
                data.Results.forEach(function (item) {
                    item.homeAudio = hasAudio ? audioLabel(item.Title) : 'Язык не указан';
                    if (!series) return;
                    item.homePartial = partialEpisodes(item.Title);
                    var span = seasonRange(item.Title);
                    if (span && item.general) {
                        item.general.season = span[0] === span[1] ? span[0] : span.join('-');
                        item.general.seasons = [];
                        for (var i = span[0]; i <= span[1]; i++) item.general.seasons.push(i);
                    }
                });
            }
            if (mode !== 'popular' || !series || !this.sortWithViewed) return nativeSort.call(this, mode);
            data.Results.sort(function (a, b) {
                return Number(!!a.homePartial) - Number(!!b.homePartial) || bySeeds(a, b);
            });
            this.sortWithViewed();
        };
    }

    app.Listener.follow('torrent', function (event) {
        if (event.type !== 'render' || !event.element || !event.item) return;
        var audio = event.element.homeAudio;
        var partial = event.element.homePartial;
        if (!audio && !partial) return;
        var tags = event.item.find('.torrent-item__ffprobe').removeClass('hide');
        // Only fixed labels and episode numbers, never raw title text.
        if (audio) tags.prepend('<div class="m-audio">' + audio + '</div>');
        if (partial) tags.prepend('<div class="m-general"><div>' + partial + '</div></div>');
    });

    function chooseResults(rows, params, all, season) {
        var movie = params.movie;
        var series = movie && movie.original_name;
        var year = movie && parseInt(series ? movie.first_air_date : movie.release_date, 10);
        var byLink = Object.create(null);
        var ranked = [[], [], []];
        rows.forEach(function (item) {
            if (!item || !item.MagnetUri || (!all && !(item.Seeders > 0))) return;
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
        return list;
    }

    var originalGet = app.Parser.get;
    app.Parser.get = function (params, complete, error) {
        if (!params || app.Storage.field('parser_torrent_type') !== 'prowlarr')
            return originalGet.apply(this, arguments);
        var use = app.Storage.field('parser_use_link') || 'one';
        var base = app.Storage.field(use === 'two' ? 'prowlarr_url_two' : 'prowlarr_url');
        if (!base || use === 'both' || app.Utils.buildUrl(app.Utils.checkEmptyUrl(base), '/api/v1/search', []) !== homeSearch)
            return originalGet.apply(this, arguments);

        var self = this;
        var all = app.Storage.field(audioSetting) === 'all';
        var titles = queries(params);
        // Lampa appends S02 to both names. Most trackers store S2E1-22 or
        // S1-8E1-171 instead. Only widen automatic season queries, never an episode.
        var season = 0;
        if (!all && params.movie && params.movie.original_name && params.movie.number_of_seasons &&
            !params.from_search && !params.clarification && !params.global &&
            (params.search === params.search_one || params.search === params.search_two)) {
            var suffix = /\sS(\d{1,2})$/i.exec(params.search);
            if (suffix) season = Number(suffix[1]);
        }
        var exactTitles = titles;
        if (season) titles = titles.map(function (query) {
            return withTitle(query, query.search.replace(/\sS\d+$/i, ''));
        });
        var rows = [];
        var succeeded = false;
        var firstError;

        function run(terms, batch, full) {
            var pending = terms.length * batch.length;
            function receive(data, reason) {
                if (data && Array.isArray(data.Results)) {
                    succeeded = true;
                    rows = rows.concat(data.Results);
                } else if (!firstError) firstError = reason;
                if (--pending) return;
                var chosen = chooseResults(rows, params, all, season);
                // Two simultaneous spellings hit rate limits on the same tracker.
                // Try the alternate when the first title lacks variety.
                if (!full && terms[0] === titles[0] && titles.length > 1 &&
                    (chosen.audio < 8 || !chosen.results.some(function (item) {
                        return item.Tracker !== chosen.results[0].Tracker;
                    }))) return run([titles[1]], groups, false);
                // English-only hits and dead releases must not suppress the wider search.
                if (!full && !chosen.audio) return run(exactTitles, [null], true);
                if (!succeeded) return error(firstError);
                if (!chosen.audio && app.Noty) {
                    app.Noty.show(chosen.results.length ? 'Язык озвучки не подтверждён' :
                        'Раздач с русским звуком и сидами не найдено. В настройках парсера можно выбрать «Все раздачи».');
                }
                var response = { Results: chosen.results };
                if (!all) prepareList(params, response, chosen.audio);
                complete(response);
            }
            terms.forEach(function (query) {
                batch.forEach(function (group) {
                    // request_before fires synchronously. Do not leak the group to other requests.
                    var previous = activeGroup;
                    activeGroup = group;
                    try {
                        originalGet.call(self, query, receive, function (reason) { receive(null, reason); });
                    } finally { activeGroup = previous; }
                });
            });
        }
        if (all) run(titles, [null], true);
        else run([titles[0]], groups, false);
    };
}());
