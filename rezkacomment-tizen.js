(function () {
"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __generator = (this && this.__generator) || function (thisArg, body) {
    var _ = { label: 0, sent: function() { if (t[0] & 1) throw t[1]; return t[1]; }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
    return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() { return this; }), g;
    function verb(n) { return function (v) { return step([n, v]); }; }
    function step(op) {
        if (f) throw new TypeError("Generator is already executing.");
        while (g && (g = 0, op[0] && (_ = 0)), _) try {
            if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
            if (y = 0, t) op = [op[0] & 2, t.value];
            switch (op[0]) {
                case 0: case 1: t = op; break;
                case 4: _.label++; return { value: op[1], done: false };
                case 5: _.label++; y = op[1]; op = [0]; continue;
                case 7: op = _.ops.pop(); _.trys.pop(); continue;
                default:
                    if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) { _ = 0; continue; }
                    if (op[0] === 3 && (!t || (op[1] > t[0] && op[1] < t[3]))) { _.label = op[1]; break; }
                    if (op[0] === 6 && _.label < t[1]) { _.label = t[1]; t = op; break; }
                    if (t && _.label < t[2]) { _.label = t[2]; _.ops.push(op); break; }
                    if (t[2]) _.ops.pop();
                    _.trys.pop(); continue;
            }
            op = body.call(thisArg, _);
        } catch (e) { op = [6, e]; y = 0; } finally { f = t = 0; }
        if (op[0] & 5) throw op[1]; return { value: op[0] ? op[1] : void 0, done: true };
    }
};
(function () {
    //BDVBuriлk.github.io
    //2025
    ("use strict");
    var year;
    var namemovie;
    var savedHTML = null;
    function getSettings() {
        var host = (Lampa.Storage.get('rezka_comment_host', 'https://rezka.ag') || 'https://rezka.ag').trim().replace(/\/+$/, '');
        var cookie = (Lampa.Storage.get('rezka_comment_cookie', '') || '').trim();
        var proxy = (Lampa.Storage.get('rezka_comment_proxy', 'https://worker-patient-dream-26d8.bdvburik.workers.dev:8443/') || 'https://worker-patient-dream-26d8.bdvburik.workers.dev:8443/').trim();
        if (proxy && !proxy.endsWith('/')) {
            proxy += '/';
        }
        return { host: host, cookie: cookie, proxy: proxy };
    }
    // Функция для поиска на сайте hdrezka
    function searchRezka(name, ye) {
        return __awaiter(this, void 0, void 0, function () {
            var _a, host, cookie, proxy, path, searchUrl, fc, dom, item, itemUrl, e_1;
            var _b, _c;
            return __generator(this, function (_d) {
                switch (_d.label) {
                    case 0:
                        _d.trys.push([0, 3, , 4]);
                        _a = getSettings(), host = _a.host, cookie = _a.cookie, proxy = _a.proxy;
                        path = host + "/search/?do=search&subaction=search&q=" + encodeURIComponent(name) + (ye ? "+" + ye : "");
                        searchUrl = proxy;
                        if (cookie) {
                            searchUrl += "param/Cookie=" + encodeURIComponent(cookie) + "/";
                        }
                        searchUrl += path;
                        return [4 /*yield*/, fetch(searchUrl, {
                                method: "GET",
                                headers: { "Content-Type": "text/html" }
                            }).then(function (response) {
                                if (!response.ok) {
                                    throw new Error('HTTP status ' + response.status);
                                }
                                return response.text();
                            })];
                    case 1:
                        fc = _d.sent();
                        dom = new DOMParser().parseFromString(fc, "text/html");
                        item = dom.querySelector(".b-content__inline_item");
                        if (!item) {
                            console.warn('[RezkaComment] show not found on Rezka:', name, ye);
                            if (fc.indexOf("Проверяем, что вы не бот") !== -1 || fc.indexOf("Anubis") !== -1) {
                                Lampa.Noty.show('Защита от ботов на Rezka. Настройте Cookie в настройках плагина.');
                            }
                            else {
                                Lampa.Noty.show('Фильм/сериал не найден на Rezka');
                            }
                            Lampa.Loading.stop();
                            return [2 /*return*/];
                        }
                        namemovie =
                            ((_b = item.querySelector(".b-content__inline_item-link")) === null || _b === void 0 ? void 0 : _b.innerText) || "";
                        itemUrl = ((_c = item.querySelector(".b-content__inline_item-link")) === null || _c === void 0 ? void 0 : _c.getAttribute("href")) || "";
                        return [4 /*yield*/, comment_rezka(item.dataset.id, itemUrl)];
                    case 2:
                        _d.sent();
                        return [3 /*break*/, 4];
                    case 3:
                        e_1 = _d.sent();
                        console.error('[RezkaComment] searchRezka error:', e_1);
                        Lampa.Noty.show('Ошибка поиска на Rezka: ' + e_1.message);
                        Lampa.Loading.stop();
                        return [3 /*break*/, 4];
                    case 4: return [2 /*return*/];
                }
            });
        });
    }
    // Функция для получения английского названия фильма или сериала
    function searchFromCard(movie, type, releaseYear) {
        var original = movie.original_name || movie.original_title;
        var local = movie.name || movie.title;
        function search(title) {
            if (typeof title === 'string' && title.trim()) {
                return searchRezka(normalizeTitle(title), releaseYear);
            }
            Lampa.Noty.show('В карточке отсутствует название для поиска');
            Lampa.Loading.stop();
        }
        if (movie.original_language === 'en' && original) return search(original);
        var tmdbType = type === 'movie' ? 'movie' : 'tv';
        var key = tmdbType + '_' + movie.id;
        var cache = window.__tmdbTranslationsCache || (window.__tmdbTranslationsCache = {});
        function fromTranslations(rows) {
            if (Array.isArray(rows)) {
                for (var i = 0; i < rows.length; i++) {
                    var row = rows[i];
                    if (!row || row.iso_639_1 !== 'en' || !row.data) continue;
                    var title = row.data.title || row.data.name;
                    if (typeof title === 'string' && title.trim()) return search(title);
                }
            }
            return search(original || local);
        }
        if (Array.isArray(cache[key])) return fromTranslations(cache[key]);
        if (!movie.id) return search(original || local);
        return new Promise(function (resolve, reject) {
            Lampa.Api.sources.tmdb.get(tmdbType + '/' + movie.id + '?append_to_response=translations', {}, resolve, reject);
        }).then(function (result) {
            var rows = result && result.translations && result.translations.translations;
            if (Array.isArray(rows) && rows.length) cache[key] = rows;
            return fromTranslations(rows);
        }, function () { return search(original || local); });
    }
    // Функция для очистки заголовка от лишних символов
    function cleanTitle(str) {
        return str.replace(/[\s.,:;’'`!?]+/g, " ").trim();
    }
    // Функция для нормализации заголовка
    function normalizeTitle(str) {
        return cleanTitle(str
            .toLowerCase()
            .replace(/[\-\u2010-\u2015\u2E3A\u2E3B\uFE58\uFE63\uFF0D]+/g, "-")
            .replace(/ё/g, "е"));
    }
    // Создаёт один комментарий
    function buildCommentNode(item) {
        var _a, _b, _c, _d, _e;
        var q = function (s) { return item.querySelector(s); };
        var avatar = ((_a = q(".ava img")) === null || _a === void 0 ? void 0 : _a.dataset.src) || ((_b = q(".ava img")) === null || _b === void 0 ? void 0 : _b.src) || "";
        var user = ((_c = q(".name, .b-comment__user")) === null || _c === void 0 ? void 0 : _c.innerText) || "Без имени";
        var date = ((_d = q(".date, .b-comment__time")) === null || _d === void 0 ? void 0 : _d.innerText) || "";
        var text = ((_e = q(".message .text, .text")) === null || _e === void 0 ? void 0 : _e.innerHTML) || "";
        var wrapper = document.createElement("div");
        wrapper.className = "message";
        wrapper.innerHTML = "\n            <div class=\"comment-wrap\">\n                <div class=\"avatar-column\">\n                    <img src=\"".concat(avatar, "\" class=\"avatar-img\" alt=\"").concat(user, "\">\n                </div>\n\n                <div class=\"comment-card\">\n                    <div class=\"comment-header\">\n                        <span class=\"name\">").concat(user, "</span>\n                        <span class=\"date\">").concat(date, "</span>\n                    </div>\n\n                    <div class=\"comment-text\">\n                        <div class=\"text\">").concat(text, "</div>\n                    </div>\n                </div>\n            </div>\n        ");
        return wrapper;
    }
    // Рекурсивно строит дерево
    function buildTree(root) {
        var fragment = document.createDocumentFragment();
        for (var _i = 0, _a = root.children; _i < _a.length; _i++) {
            var li = _a[_i];
            var indent = parseInt(li.dataset.indent || 0, 10);
            var wrapper = document.createElement("li");
            wrapper.className = "comments-tree-item";
            wrapper.style.marginLeft = indent > 0 ? "20px" : "0";
            wrapper.appendChild(buildCommentNode(li));
            var childrenList = li.querySelector("ol.comments-tree-list");
            if (childrenList)
                wrapper.appendChild(buildTree(childrenList));
            fragment.appendChild(wrapper);
        }
        return fragment;
    }
    // === Основная обработка комментариев Rezka с storage на сутки ===
    function comment_rezka(id, pageUrl) {
        return __awaiter(this, void 0, void 0, function () {
            function openModal(treeContent) {
                var _a;
                Lampa.Loading.stop();
                var modal = $("<div><div class=\"broadcast__text\" style=\"text-align:left;\"><div class=\"comment\"></div></div></div>");
                modal.find(".comment").append(treeContent);
                // Стили модалки (если ещё не добавлены)
                if (!document.getElementById("rezka-comment-style")) {
                    var styleEl = document.createElement("style");
                    styleEl.id = "rezka-comment-style";
                    styleEl.textContent = "\n    .comments-tree-list{list-style:none;margin:0;padding:0;}\n.comments-tree-item{list-style:none;margin:0;padding:0;}\n.comment-wrap{display:flex;margin-bottom:5px;}\n.avatar-column{margin-right:10px;}\n.avatar-img{width:48px;height:48px;border-radius:4px;}\n.comment-card{background:#1b1b1b;padding:5px 12px;border-radius:6px;border:1px solid #2a2a2a;width:100%;}\n.comment-header{display:flex;justify-content:space-between;margin-bottom:6px;}\n.comment-header .name{font-weight:600;color:#fff;}\n.comment-header .date{opacity:.7;font-size:11px;}\n.comment-text .text{color:#ddd;line-height:1.45;}\n.rc-children{margin-left:30px;border-left:1px solid #333;padding-left:14px;}\n.title_spoiler{display:inline-flex;align-items:center;background:#2a2a2a;border-radius:6px;padding:1px 4px;margin:0 2px;font-size:13px;color:#e0e0e0;cursor:pointer;box-shadow:0 0 2px rgba(0,0,0,.4);}\n.title_spoiler a{color:#e0e0e0!important;text-decoration:none!important;}\n.title_spoiler img{height:14px;width:auto;vertical-align:middle;margin:0 2px;}\n.title_spoiler .attention{height:14px;width:14px;margin-left:4px;vertical-align:middle;}\n.modal-close-btn{background:#2a2a2a;border:1px solid #444;color:#ddd;border-radius:6px;font-size:18px;line-height:18px;cursor:pointer;transition:.15s;}\n.modal-close-btn:hover{background:#3a3a3a;color:#fff;}\n                ";
                    document.head.appendChild(styleEl);
                }
                if (!window.rezkaSpoilerInit) {
                    window.rezkaSpoilerInit = true;
                    var Script = document.createElement("script");
                    Script.textContent =
                        "function ShowOrHide(id){var t=$('#'+id);t.prev('.title_spoiler').remove();t.css('display','inline');}";
                    document.head.appendChild(Script);
                }
                Lampa.Modal.open({
                    title: "",
                    html: modal,
                    size: "large",
                    style: "margin-top:10px;",
                    mask: true,
                    onBack: function () {
                        Lampa.Modal.close();
                        $(".modal--large").remove();
                        Lampa.Controller.toggle("content");
                    },
                });
                (_a = document
                    .querySelector(".modal__head")) === null || _a === void 0 ? void 0 : _a.insertAdjacentHTML("afterend", "<button class=\"modal-close-btn selector\" onclick=\"$('.modal--large').remove()\">&times;</button>  ".concat(namemovie));
            }
            var _a, host, cookie, proxy, t, path, commentsUrl, fc, json, dom, rootList, newTree, e_3;
            return __generator(this, function (_b) {
                switch (_b.label) {
                    case 0:
                        _b.trys.push([0, 2, , 3]);
                        _a = getSettings(), host = _a.host, cookie = _a.cookie, proxy = _a.proxy;
                        t = Date.now();
                        path = host + "/ajax/get_comments/?t=" + t + "&news_id=" + (id ? id : "1") + "&cstart=1&type=0&comment_id=0&skin=hdrezka";
                        commentsUrl = proxy;
                        if (cookie) {
                            commentsUrl += "param/Cookie=" + encodeURIComponent(cookie) + "/";
                        }
                        if (pageUrl) {
                            commentsUrl += "param/Referer=" + encodeURIComponent(pageUrl) + "/";
                        }
                        commentsUrl += path;
                        return [4 /*yield*/, fetch(commentsUrl, {
                                method: "GET",
                                headers: { "Content-Type": "text/plain" },
                            }).then(function (r) {
                                if (!r.ok) {
                                    throw new Error('HTTP status ' + r.status);
                                }
                                return r.text();
                            })];
                    case 1:
                        fc = _b.sent();
                        // Check if the response is actually HTML challenge instead of JSON
                        if (fc.indexOf("Проверяем, что вы не бот") !== -1 || fc.indexOf("Anubis") !== -1) {
                            Lampa.Noty.show('Защита от ботов на Rezka. Настройте Cookie в настройках плагина.');
                            Lampa.Loading.stop();
                            return [2 /*return*/];
                        }
                        json = JSON.parse(fc);
                        if (!json || !json.comments) {
                            throw new Error('Пустой ответ от сервера комментариев');
                        }
                        dom = new DOMParser().parseFromString(json.comments, "text/html");
                        Array.prototype.forEach.call(dom.querySelectorAll(".actions, i, .share-link"), function (elem) { return elem.remove(); });
                        rootList = dom.querySelector(".comments-tree-list");
                        if (!rootList) {
                            console.warn('[RezkaComment] comments-tree-list not found in parsed HTML for', id);
                            Lampa.Noty.show('Комментарии к фильму/сериалу отсутствуют');
                            Lampa.Loading.stop();
                            return [2 /*return*/];
                        }
                        newTree = buildTree(rootList);
                        openModal(newTree);
                        return [3 /*break*/, 3];
                    case 2:
                        e_3 = _b.sent();
                        console.error('[RezkaComment] comment_rezka error:', e_3);
                        Lampa.Noty.show('Ошибка получения комментариев: ' + e_3.message);
                        Lampa.Loading.stop();
                        return [3 /*break*/, 3];
                    case 3: return [2 /*return*/];
                }
            });
        });
    }
    // Функция для начала работы плагина
    function startPlugin() {
        window.comment_plugin = true;
        try {
            // Регистрация настроек
            Lampa.SettingsApi.addComponent({
                component: 'rezka_comment',
                name: 'Rezka Comments',
                icon: '<svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>'
            });
            Lampa.SettingsApi.addParam({
                component: 'rezka_comment',
                param: {
                    name: 'rezka_comment_host',
                    type: 'input',
                    placeholder: 'https://rezka.ag',
                    values: Lampa.Storage.get('rezka_comment_host', 'https://rezka.ag'),
                    default: 'https://rezka.ag'
                },
                field: {
                    name: 'Зеркало hdrezka',
                    description: 'Адрес зеркала hdrezka (например, https://hdrezka.me)'
                },
                onChange: function (value) {
                    Lampa.Storage.set('rezka_comment_host', value);
                }
            });
            Lampa.SettingsApi.addParam({
                component: 'rezka_comment',
                param: {
                    name: 'rezka_comment_cookie',
                    type: 'input',
                    placeholder: 'вставьте cookie',
                    values: Lampa.Storage.get('rezka_comment_cookie', ''),
                    default: ''
                },
                field: {
                    name: 'Cookie авторизации',
                    description: 'Cookie из вашего браузера для обхода защиты (Anubis / PHPSESSID)'
                },
                onChange: function (value) {
                    Lampa.Storage.set('rezka_comment_cookie', value);
                }
            });
            Lampa.SettingsApi.addParam({
                component: 'rezka_comment',
                param: {
                    name: 'rezka_comment_proxy',
                    type: 'input',
                    placeholder: 'https://worker-patient-dream-26d8.bdvburik.workers.dev:8443/',
                    values: Lampa.Storage.get('rezka_comment_proxy', 'https://worker-patient-dream-26d8.bdvburik.workers.dev:8443/'),
                    default: 'https://worker-patient-dream-26d8.bdvburik.workers.dev:8443/'
                },
                field: {
                    name: 'CORS Прокси',
                    description: 'Ваш Cloudflare Worker прокси (обязательно с / на конце)'
                },
                onChange: function (value) {
                    Lampa.Storage.set('rezka_comment_proxy', value);
                }
            });
        }
        catch (e) {
            console.error('[RezkaComment] Settings init error:', e);
        }
        Lampa.Listener.follow("full", function (e) {
            if (e.type == "complite") {
                $(".button--comment").remove();
                $(".full-start-new__buttons").append("<div class=\"full-start__button selector button--comment\"><svg xmlns=\"http://www.w3.org/2000/svg\" width=\"512\" height=\"512\" viewBox=\"0 0 356.484 356.484\"><g><path d=\"M293.984 7.23H62.5C28.037 7.23 0 35.268 0 69.731v142.78c0 34.463 28.037 62.5 62.5 62.5l147.443.001 70.581 70.58a12.492 12.492 0 0 0 13.622 2.709 12.496 12.496 0 0 0 7.717-11.547v-62.237c30.759-3.885 54.621-30.211 54.621-62.006V69.731c0-34.463-28.037-62.501-62.5-62.501zm37.5 205.282c0 20.678-16.822 37.5-37.5 37.5h-4.621c-6.903 0-12.5 5.598-12.5 12.5v44.064l-52.903-52.903a12.493 12.493 0 0 0-8.839-3.661H62.5c-20.678 0-37.5-16.822-37.5-37.5V69.732c0-20.678 16.822-37.5 37.5-37.5h231.484c20.678 0 37.5 16.822 37.5 37.5v142.78z\" fill=\"currentcolor\"/></g></svg><span>".concat(Lampa.Lang.translate("title_comments"), "</span></div>"));
                $(".button--comment").on("hover:enter", function (card) {
                    year = 0;
                    if (e.data.movie.release_date) {
                        year = e.data.movie.release_date.slice(0, 4);
                    }
                    else if (e.data.movie.first_air_date) {
                        year = e.data.movie.first_air_date.slice(0, 4);
                    }
                    Lampa.Loading.start();
                    searchFromCard(e.data.movie, e.object.method, year);
                });
            }
        });
    }
    if (!window.comment_plugin)
        startPlugin();
})();

})();
