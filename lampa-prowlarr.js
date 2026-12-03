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
            description: 'Если есть раздачи с сидами и пометкой русской озвучки, показывать варианты с такой озвучкой. Иначе показывать все.'
        }
    });

    function russianAudio(title) {
        // Match explicit audio labels. A Russian title or a subtitle language alone says nothing about audio.
        var text = (title || '').toLowerCase();
        if (/(?:без|нет) русск[а-яё]* (?:звук|озвуч|перевод|дубляж|дорож)/.test(text)) return false;
        if (/(?:\baudio(?: tracks?)?|аудио(?:дорожки)?|звуковые дорожки)\s*[:=]\s*(?:(?:eng|en|deu|ger|fra|fre|jpn|ukr|ita|spa)\s*[,/+&]\s*)*(?:rus(?:sian)?\b|ru\b|русск)/.test(text)) return true;
        if (/(?:озвучка|перевод|дубляж)\s*[:=]\s*(?:lostfilm|hdrezka studio|кубик в кубе|невафильм)/.test(text)) return true;
        return /(?:русск[а-яё]* (?:дубляж|озвуч|звук|дорожк|перевод)|(?:озвучка|перевод|аудио|звук)\s*[:=]\s*русск|\b(?:rus(?:sian)?|ru)[ ._-]+(?:audio|dub(?:bed)?|voiceover)\b|\b(?:dub(?:bed)?|audio)[ ._:=\-]+(?:rus(?:sian)?|ru)\b)/.test(text);
    }

    function chooseResults(first, second) {
        var rows = first.Results.concat(second ? second.Results : []);
        var byLink = Object.create(null);
        var unique = [];
        rows.forEach(function (item) {
            if (!item || !item.MagnetUri) return;
            var link = item.MagnetUri;
            var hash = /^magnet:\?/i.test(link) && link.match(/[?&]xt=(urn:bt(?:ih|mh):[a-z0-9]+)(?:&|$)/i);
            var key = hash ? hash[1].toLowerCase() : link;
            if (byLink[key] === undefined) {
                byLink[key] = unique.length;
                unique.push(item);
            } else if ((item.Seeders || 0) > (unique[byLink[key]].Seeders || 0)) {
                unique[byLink[key]] = item;
            }
        });
        if (app.Storage.field(audioSetting) !== 'all') {
            var russian = unique.filter(function (item) { return russianAudio(item.Title); });
            if (russian.some(function (item) { return item.Seeders > 0; })) unique = russian;
        }
        // Lampa applies the user's selected sort (by default, seeders for movies) when it builds the list.
        return { Results: unique };
    }

    var originalGet = app.Parser.get;
    app.Parser.get = function (params, complete, error) {
        var self = this;
        if (!params || !params.movie || params.from_search || params.clarification || params.global ||
            app.Storage.field('parser_torrent_type') !== 'prowlarr') return originalGet.apply(self, arguments);

        function season(title) {
            return (title.match(/\sS\d+(?:E\d+)?$/i) || [''])[0].toLowerCase();
        }
        var primary = params.search || '';
        var alternate = primary === params.search_one ? params.search_two :
            (primary === params.search_two ? params.search_one : '');
        if (!alternate || !primary.trim() || alternate.trim().toLowerCase() === primary.trim().toLowerCase() ||
            season(alternate) !== season(primary)) alternate = '';

        function finish(first, firstError) {
            if (!alternate) {
                if (first) complete(chooseResults(first));
                else error(firstError);
                return;
            }
            var next = {};
            Object.keys(params).forEach(function (key) { next[key] = params[key]; });
            next.search = alternate;
            originalGet.call(self, next, function (second) {
                complete(first ? chooseResults(first, second) : chooseResults(second));
            }, function (secondError) {
                if (first) complete(chooseResults(first));
                else error(firstError || secondError);
            });
        }
        return originalGet.call(self, params, function (first) { finish(first); }, function (reason) { finish(null, reason); });
    };
}());
