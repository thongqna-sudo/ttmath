/* TTMath: stable subject navigation for grades 6-12.
   The seven grade tabs are always present; dropdown folders are refreshed
   whenever a tab opens so late library/cloud data cannot leave a partial bar. */
(function () {
    'use strict';

    const BASE_SUBJECTS = Array.from({ length: 7 }, (_, i) => 'To\u00e1n l\u1edbp ' + (i + 6));
    const THPT_SUBJECT = '\u0110\u1ec1 thi THPT Qu\u1ed1c gia';
    const FOLDER_ICONS = ['\u{1F4C1}', '\u{1F4C4}', '\u2606', '\u2605', '\u2606', '\u2605', '\u2611', '\u{1F393}', '\u2750'];
    let buildQueued = false;

    function readDiscoveredSubjects() {
        try {
            if (typeof getLibSubjects === 'function') {
                const list = getLibSubjects();
                return Array.isArray(list) ? list.map(x => String(x || '').trim()).filter(Boolean) : [];
            }
        } catch (e) {}
        return [];
    }

    function getSubjectList() {
        const discovered = readDiscoveredSubjects().filter(x => /^To\u00e1n l\u1edbp \d+$/i.test(x));
        const allBaseAvailable = BASE_SUBJECTS.every(s => discovered.some(x => x.toLowerCase() === s.toLowerCase()));
        let grades;

        if (allBaseAvailable) {
            // Keep the library's chosen order when its full grade list is ready.
            grades = discovered.slice();
        } else {
            // During startup/cloud sync, never let an incomplete data response
            // remove grade tabs from the navigation.
            grades = BASE_SUBJECTS.slice();
            const extras = discovered.filter(x => !BASE_SUBJECTS.some(s => s.toLowerCase() === x.toLowerCase()));
            extras.sort((a, b) => Number((a.match(/\d+/) || [0])[0]) - Number((b.match(/\d+/) || [0])[0]));
            grades.push(...extras);
        }

        const unique = [];
        const seen = new Set();
        grades.forEach(s => {
            const key = s.toLowerCase();
            if (!seen.has(key)) { seen.add(key); unique.push(s); }
        });

        const grade12Index = unique.findIndex(s => /^To\u00e1n l\u1edbp 12$/i.test(s));
        unique.splice(grade12Index < 0 ? unique.length : grade12Index + 1, 0, THPT_SUBJECT);
        return unique;
    }

    function makeSpan(className, text) {
        const span = document.createElement('span');
        if (className) span.className = className;
        span.textContent = text;
        return span;
    }

    function closeAllTabs() {
        document.querySelectorAll('#subject-tabs-bar .subj-tab-item.open').forEach(item => {
            item.classList.remove('open');
            const button = item.querySelector('.subj-tab-btn');
            if (button) button.setAttribute('aria-expanded', 'false');
        });
    }

    function getRootFolders(subject, isTHPT) {
        if (isTHPT) {
            return [0, 1, 2].map(n => {
                const id = 'folder_thptqg_sub_' + n;
                let folder = null;
                try { if (typeof getFolderById === 'function') folder = getFolderById(id); } catch (e) {}
                if (!folder) folder = (window.__PRELOADED_FOLDERS__ || []).find(f => f && f.id === id);
                return folder;
            }).filter(Boolean);
        }

        try {
            if (typeof childFolders === 'function') {
                const roots = childFolders(subject, null);
                if (Array.isArray(roots)) return roots;
            }
        } catch (e) {}

        return (window.__PRELOADED_FOLDERS__ || []).filter(f => f && f.subject === subject && !f.parentId);
    }

    function openAllSubject(subject) {
        closeAllTabs();
        if (typeof openLibrary !== 'function') return;
        try {
            if (typeof libCurrentFolderId !== 'undefined') libCurrentFolderId = null;
        } catch (e) {}
        openLibrary();
        const select = document.getElementById('lib-filter-subject');
        if (select) {
            let option = Array.from(select.options || []).find(o => o.value === subject);
            if (!option) {
                option = document.createElement('option');
                option.value = subject;
                option.textContent = subject;
                select.appendChild(option);
            }
            select.value = subject;
            if (typeof renderLibraryList === 'function') renderLibraryList();
        }
    }

    function populateDropdown(dropdown, subject, shortLabel, isTHPT) {
        dropdown.replaceChildren();

        if (!isTHPT) {
            const allLink = document.createElement('button');
            allLink.type = 'button';
            allLink.className = 'subj-drop-link';
            allLink.appendChild(makeSpan('subj-drop-ico', '\u{1F4DA}'));
            allLink.appendChild(makeSpan('', 'T\u1ea4T C\u1ea2 ' + shortLabel));
            allLink.addEventListener('click', () => openAllSubject(subject));
            dropdown.appendChild(allLink);
        }

        const roots = getRootFolders(subject, isTHPT);
        roots.forEach((folder, index) => {
            const link = document.createElement('button');
            link.type = 'button';
            link.className = 'subj-drop-link';
            link.appendChild(makeSpan('subj-drop-ico', FOLDER_ICONS[index % FOLDER_ICONS.length]));
            link.appendChild(makeSpan('', String(folder.name || 'Th\u01b0 m\u1ee5c ch\u01b0a \u0111\u1eb7t t\u00ean')));
            link.addEventListener('click', () => {
                closeAllTabs();
                if (typeof openLibrary === 'function') openLibrary();
                if (typeof openLibFolder === 'function') openLibFolder(folder.id);
            });
            dropdown.appendChild(link);
        });

        if (!roots.length) {
            const empty = document.createElement('div');
            empty.className = 'subj-drop-empty';
            empty.textContent = isTHPT ? 'Ch\u01b0a c\u00f3 th\u01b0 m\u1ee5c \u0111\u1ec1 thi.' : 'Ch\u01b0a c\u00f3 th\u01b0 m\u1ee5c trong m\u00f4n n\u00e0y.';
            dropdown.appendChild(empty);
        }
    }

    function buildSubjectTabsBar() {
        const sidebar = document.getElementById('left-sidebar');
        if (!sidebar || !sidebar.parentNode) return false;

        const parent = sidebar.parentNode;
        let bar = document.getElementById('subject-tabs-bar');
        if (!bar) {
            bar = document.createElement('nav');
            bar.id = 'subject-tabs-bar';
            bar.className = 'no-print';
            bar.setAttribute('aria-label', 'Ch\u1ecdn kh\u1ed1i l\u1edbp To\u00e1n');
        }
        if (bar.parentNode !== parent || sidebar.nextElementSibling !== bar) {
            parent.insertBefore(bar, sidebar.nextSibling);
        }

        const subjects = getSubjectList();
        const signature = subjects.join('|');
        if (bar.dataset.subjectSignature === signature && bar.children.length === subjects.length) {
            observeLayout();
            return true;
        }

        bar.replaceChildren();
        subjects.forEach(subject => {
            const isTHPT = subject === THPT_SUBJECT;
            const match = subject.match(/^To\u00e1n l\u1edbp\s+(\d+)$/i);
            const shortLabel = isTHPT ? '\u0110\u1ec0 THI THPT QU\u1ed0C GIA' : 'TO\u00c1N ' + (match ? match[1] : '');
            const item = document.createElement('div');
            item.className = 'subj-tab-item' + (isTHPT ? ' subj-tab-thpt' : '');
            item.dataset.subject = subject;

            const button = document.createElement('button');
            button.type = 'button';
            button.className = 'subj-tab-btn';
            button.setAttribute('aria-haspopup', 'true');
            button.setAttribute('aria-expanded', 'false');
            button.appendChild(makeSpan('subj-tab-icon', isTHPT ? '\u{1F393}' : '\u{1F4D8}'));
            button.appendChild(makeSpan('subj-tab-label', shortLabel));
            button.appendChild(makeSpan('subj-tab-caret', '\u25be'));

            const dropdown = document.createElement('div');
            dropdown.className = 'subj-tab-dropdown';
            dropdown.id = 'subj-dropdown-' + (isTHPT ? 'thpt' : (match ? match[1] : 'other'));
            dropdown.setAttribute('role', 'menu');
            button.setAttribute('aria-controls', dropdown.id);

            button.addEventListener('click', event => {
                event.stopPropagation();
                const wasOpen = item.classList.contains('open');
                closeAllTabs();
                if (!wasOpen) {
                    // Read folders at click time, not only at page startup.
                    populateDropdown(dropdown, subject, shortLabel, isTHPT);
                    item.classList.add('open');
                    button.setAttribute('aria-expanded', 'true');
                }
            });

            item.appendChild(button);
            item.appendChild(dropdown);
            bar.appendChild(item);
        });

        bar.dataset.subjectSignature = signature;
        observeLayout();
        return true;
    }

    function scheduleBuild() {
        if (buildQueued) return;
        buildQueued = true;
        const run = () => {
            buildQueued = false;
            buildSubjectTabsBar();
            observeLayout();
        };
        if (typeof window.requestAnimationFrame === 'function') window.requestAnimationFrame(run);
        else window.setTimeout(run, 0);
    }

    function observeLayout() {
        const wrapper = document.getElementById('app-wrapper');
        if (wrapper && !wrapper.__subjectTabsChildObserver && typeof MutationObserver !== 'undefined') {
            wrapper.__subjectTabsChildObserver = new MutationObserver(scheduleBuild);
            wrapper.__subjectTabsChildObserver.observe(wrapper, { childList: true });
        }

        const sidebar = document.getElementById('left-sidebar');
        if (sidebar && !sidebar.__subjectTabsContentObserver && typeof MutationObserver !== 'undefined') {
            sidebar.__subjectTabsContentObserver = new MutationObserver(scheduleBuild);
            sidebar.__subjectTabsContentObserver.observe(sidebar, {
                childList: true, subtree: true, attributes: true, characterData: true
            });
        }

        if (document.body && !document.body.__subjectTabsClassObserver && typeof MutationObserver !== 'undefined') {
            document.body.__subjectTabsClassObserver = new MutationObserver(scheduleBuild);
            document.body.__subjectTabsClassObserver.observe(document.body, {
                attributes: true, attributeFilter: ['class']
            });
        }
    }

    document.addEventListener('click', event => {
        const bar = document.getElementById('subject-tabs-bar');
        if (bar && !bar.contains(event.target)) closeAllTabs();
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape') closeAllTabs();
    });
    window.addEventListener('load', scheduleBuild);
    window.addEventListener('pageshow', scheduleBuild);
    window.addEventListener('storage', scheduleBuild);
    window.addEventListener('resize', scheduleBuild);
    document.addEventListener('visibilitychange', () => {
        if (!document.hidden) scheduleBuild();
    });

    function boot() {
        let attempts = 0;
        const attempt = () => {
            if (buildSubjectTabsBar()) return;
            attempts += 1;
            if (attempts < 40) window.setTimeout(attempt, 100);
        };
        attempt();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot, { once: true });
    else boot();
})();
