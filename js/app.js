/*
 * Troca de Lunar Arcanum
 * Monta a lista de troca (Tenho / Procuro), salva no navegador
 * e gera uma imagem 1920x1080 ou um texto para compartilhar.
 */
(() => {
    'use strict';

    // ---------- Dados ----------

    const ARCANA = [
        ['fool', 'The Fool'],
        ['magician', 'The Magician'],
        ['high-priestess', 'The High Priestess'],
        ['empress', 'The Empress'],
        ['emperor', 'The Emperor'],
        ['hierophant', 'The Hierophant'],
        ['lovers', 'The Lovers'],
        ['chariot', 'The Chariot'],
        ['strength', 'Strength'],
        ['hermit', 'The Hermit'],
        ['wheel-of-fortune', 'Wheel of Fortune'],
        ['justice', 'Justice'],
        ['hanged-man', 'The Hanged Man'],
        ['death', 'Death'],
        ['temperance', 'Temperance'],
        ['devil', 'The Devil'],
        ['tower', 'The Tower'],
        ['star', 'The Star'],
        ['moon', 'The Moon'],
        ['sun', 'The Sun'],
        ['judgment', 'Judgment'],
        ['world', 'The World'],
    ];

    const CARD_DIR = 'img/cards/';
    const BG_SRC = 'img/bg.webp';
    const STORAGE_KEY = 'arcana-trade-v2';
    const HISTORY_LIMIT = 50;

    const DEFAULT_STATE = {
        cards: ARCANA.map(([id, name]) => ({ id, name, src: CARD_DIR + id + '.png' })),
        have: [],
        want: [],
        nick: '',
        uid: '',
    };

    // ---------- Idiomas ----------

    const LANG_KEY = 'arcana-trade-lang';

    const STRINGS = {
        pt: {
            htmlLang: 'pt-BR',
            title: 'Troca de Lunar Arcanum',
            description: 'Monte sua lista de Troca de Lunar Arcanum e gere uma imagem ou texto para compartilhar.',
            intro: 'Marque na coleção as cartas que você tem sobrando e as que procura, ou arraste-as para os painéis.',
            undo: 'Desfazer',
            copy: 'Copiar texto',
            png: 'Gerar imagem',
            nick: 'Seu nick',
            toTop: 'Voltar ao topo',
            collection: 'Coleção',
            dropHere: 'Solte aqui para tirar da troca',
            have: 'Tenho',
            want: 'Procuro',
            seal: 'TROCO POR',
            selectedCard: 'Carta selecionada',
            qtyMinus: 'Diminuir quantidade',
            qtyPlus: 'Aumentar quantidade',
            remove: 'Tirar da troca',
            close: 'Fechar',
            dlgTitle: 'Sua imagem de troca',
            download: 'Baixar PNG',
            dlgAlt: 'Prévia da imagem de troca',
            dlgFoot: 'Se o download não funcionar aqui, toque e segure (ou clique com o botão direito) na imagem para salvar.',
            noName: 'Sem nome',
            unnamedCard: 'Carta sem nome',
            unnamedCardText: '(carta sem nome)',
            emptyHave: 'Arraste para cá as cartas que você tem sobrando.',
            emptyWant: 'Arraste para cá as cartas que você quer receber.',
            cards: n => n + (n === 1 ? ' carta' : ' cartas'),
            textTitle: '🔮 TROCA DE LUNAR ARCANUM',
            textHave: 'Tenho:',
            textWant: 'Troco por:',
            copied: 'Texto copiado',
            copyFail: 'Não foi possível copiar aqui',
            pngFail: 'Não deu para gerar a imagem',
            saved: 'Imagem salva',
            fileName: 'troca-de-lunar-arcanum.png',
            switchTo: 'Mudar para português',
        },
        en: {
            htmlLang: 'en',
            title: 'Lunar Arcanum Trade',
            description: 'Build your Lunar Arcanum trade list and generate an image or text to share.',
            intro: 'Mark the cards you have to spare and the ones you are looking for in the collection, or drag them to the panels.',
            undo: 'Undo',
            copy: 'Copy text',
            png: 'Generate image',
            nick: 'Your nickname',
            toTop: 'Back to top',
            collection: 'Collection',
            dropHere: 'Drop here to remove',
            have: 'Have',
            want: 'Want',
            seal: 'TRADING FOR',
            selectedCard: 'Selected card',
            qtyMinus: 'Decrease quantity',
            qtyPlus: 'Increase quantity',
            remove: 'Remove from trade',
            close: 'Close',
            dlgTitle: 'Your trade image',
            download: 'Download PNG',
            dlgAlt: 'Trade image preview',
            dlgFoot: 'If the download doesn\'t work here, tap and hold (or right-click) the image to save it.',
            noName: 'No name',
            unnamedCard: 'Unnamed card',
            unnamedCardText: '(unnamed card)',
            emptyHave: 'Drag here the cards you have to spare.',
            emptyWant: 'Drag here the cards you want to receive.',
            cards: n => n + (n === 1 ? ' card' : ' cards'),
            textTitle: '🔮 LUNAR ARCANUM TRADE',
            textHave: 'Have:',
            textWant: 'Trading for:',
            copied: 'Text copied',
            copyFail: 'Couldn\'t copy here',
            pngFail: 'Couldn\'t generate the image',
            saved: 'Image saved',
            fileName: 'lunar-arcanum-trade.png',
            switchTo: 'Switch to English',
        },
    };

    let lang = loadLang();

    function loadLang() {
        try {
            const saved = localStorage.getItem(LANG_KEY);
            if (STRINGS[saved]) return saved;
        } catch (e) {
            // localStorage indisponível
        }
        return /^pt\b/i.test(navigator.language || '') ? 'pt' : 'en';
    }

    const t = key => STRINGS[lang][key];

    /** Aplica o idioma atual aos textos fixos do HTML. */
    function applyLang() {
        document.documentElement.lang = t('htmlLang');
        document.title = t('title');
        document.querySelector('meta[name="description"]').content = t('description');

        document.querySelectorAll('[data-i18n]').forEach(el => {
            el.textContent = t(el.dataset.i18n);
        });
        ['placeholder', 'aria-label', 'alt'].forEach(attr => {
            document.querySelectorAll(`[data-i18n-${attr}]`).forEach(el => {
                el.setAttribute(attr, t(el.getAttribute('data-i18n-' + attr)));
            });
        });

        // O botão mostra o outro idioma
        const other = lang === 'pt' ? 'en' : 'pt';
        const btn = document.getElementById('lang');
        btn.textContent = other.toUpperCase();
        btn.lang = STRINGS[other].htmlLang;
        btn.setAttribute('aria-label', STRINGS[other].switchTo);
    }

    function setLang(next) {
        lang = next;
        try {
            localStorage.setItem(LANG_KEY, lang);
        } catch (e) {
            // segue sem salvar
        }
        applyLang();
        render();
    }

    // ---------- Estado ----------

    let state = loadState();
    let selected = null;
    const history = [];

    function loadState() {
        let saved = null;
        try {
            saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        } catch (e) {
            // localStorage indisponível ou conteúdo inválido
        }

        const s = structuredClone(DEFAULT_STATE);
        if (!saved) return s;

        // Aproveita do estado salvo só o que ainda existe: as 22 cartas fixas
        // (mantendo nomes editados) e as listas Tenho / Procuro.
        const ids = new Set(s.cards.map(c => c.id));
        const savedNames = new Map((saved.cards || []).map(c => [c.id, c.name]));
        s.cards.forEach(c => {
            if (savedNames.has(c.id)) c.name = savedNames.get(c.id);
        });
        s.have = (saved.have || []).filter(h => ids.has(h.id));
        s.want = (saved.want || []).filter(id => ids.has(id));
        s.nick = saved.nick || '';
        s.uid = saved.uid || '';

        return s;
    }

    function save() {
        try {
            localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
        } catch (e) {
            // sem espaço ou modo privado: segue sem salvar
        }
    }

    function snapshot() {
        history.push(JSON.stringify(state));
        if (history.length > HISTORY_LIMIT) history.shift();
        $('undo').disabled = false;
    }

    // ---------- Utilitários ----------

    const $ = id => document.getElementById(id);

    const escapeHtml = s => String(s).replace(/[&<>"']/g, c => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;',
    }[c]));

    const findCard = id => state.cards.find(c => c.id === id);

    function zoneOf(id) {
        if (state.have.some(h => h.id === id)) return 'have';
        if (state.want.includes(id)) return 'want';
        return '';
    }

    function qtyOf(id) {
        const entry = state.have.find(h => h.id === id);
        return entry ? entry.qty : 1;
    }

    function removeFromZones(id) {
        state.have = state.have.filter(h => h.id !== id);
        state.want = state.want.filter(w => w !== id);
    }

    function toast(text) {
        const el = $('toast');
        el.textContent = text;
        el.classList.add('on');
        clearTimeout(toast.timer);
        toast.timer = setTimeout(() => el.classList.remove('on'), 1800);
    }

    // ---------- Ações ----------

    /** Move a carta para a zona indicada, antes da carta `beforeId` (ou no fim). */
    function move(id, zone, beforeId) {
        snapshot();
        const qty = qtyOf(id);
        removeFromZones(id);

        if (zone === 'have') {
            const i = state.have.findIndex(h => h.id === beforeId);
            state.have.splice(i < 0 ? state.have.length : i, 0, { id, qty });
        }

        if (zone === 'want') {
            const i = state.want.indexOf(beforeId);
            state.want.splice(i < 0 ? state.want.length : i, 0, id);
        }

        render();
    }

    /** Botões rápidos da coleção: põe a carta na zona ou, se já estiver nela, tira. */
    function toggleZone(id, zone) {
        move(id, zoneOf(id) === zone ? '' : zone);
    }

    function changeQty(delta) {
        const entry = state.have.find(h => h.id === selected);
        if (!entry) return;
        snapshot();
        entry.qty = Math.max(1, Math.min(99, entry.qty + delta));
        render();
    }

    function undo() {
        const previous = history.pop();
        if (previous) {
            state = JSON.parse(previous);
            render();
            loadProfile();
        }
        $('undo').disabled = !history.length;
    }

    // ---------- Renderização ----------

    function cardHTML(c, where) {
        const zone = zoneOf(c.id);

        const name = c.name
            ? `<span class="nm">${escapeHtml(c.name)}</span>`
            : `<span class="nm none">${t('noName')}</span>`;

        const qty = where === 'have'
            ? `<span class="qty">× ${qtyOf(c.id)}</span>`
            : '';

        const button = `<button type="button" class="card${selected === c.id ? ' sel' : ''}" draggable="true" data-id="${escapeHtml(c.id)}" aria-label="${escapeHtml(c.name || t('unnamedCard'))}">`
            + `<img src="${escapeHtml(c.src)}" alt="" loading="lazy">`
            + name
            + qty
            + '</button>';

        if (where !== 'cat') return button;

        // Na coleção, a carta ganha atalhos para Tenho / Procuro
        const quick = ['have', 'want'].map(z => {
            const on = zone === z;
            return `<button type="button" class="quick quick-${z}${on ? ' on' : ''}" data-quick="${z}" data-id="${escapeHtml(c.id)}" aria-pressed="${on}">${t(z)}</button>`;
        }).join('');

        return `<div class="cat-item${zone ? ' in-' + zone : ''}">${button}<div class="quick-row">${quick}</div></div>`;
    }

    function renderZone(containerId, ids, where, emptyText) {
        $(containerId).innerHTML = ids.length
            ? ids.map(id => cardHTML(findCard(id), where)).join('')
            : `<div class="empty">${emptyText}</div>`;
    }

    // Ids presentes em cada painel no último render (para animar só as cartas que chegaram)
    let shown = null;

    function animateArrivals(containerId, ids) {
        const before = shown && shown[containerId];
        if (!before) return;
        $(containerId).querySelectorAll('.card').forEach(el => {
            if (!before.has(el.dataset.id)) el.classList.add('arrive');
        });
    }

    function render() {
        const haveIds = state.have.map(h => h.id);
        renderZone('haveCards', haveIds, 'have', t('emptyHave'));
        renderZone('wantCards', state.want, 'want', t('emptyWant'));
        animateArrivals('haveCards', haveIds);
        animateArrivals('wantCards', state.want);

        $('haveCount').textContent = t('cards')(state.have.reduce((sum, h) => sum + h.qty, 0));
        $('wantCount').textContent = t('cards')(state.want.length);
        $('cat').innerHTML = state.cards.map(c => cardHTML(c, 'cat')).join('');

        // Entrada escalonada da coleção, só no primeiro render
        if (!shown) {
            const cat = $('cat');
            cat.querySelectorAll('.cat-item').forEach((el, i) => el.style.setProperty('--i', i));
            cat.classList.add('intro');
            setTimeout(() => cat.classList.remove('intro'), 1600);
        }
        shown = { haveCards: new Set(haveIds), wantCards: new Set(state.want) };

        renderTray();
        save();
    }

    function renderTray() {
        const tray = $('tray');
        const c = selected && findCard(selected);

        if (!c) {
            selected = null;
            tray.classList.remove('on');
            return;
        }

        const zone = zoneOf(selected);
        const hasQty = zone === 'have';

        tray.classList.add('on');
        $('tImg').src = c.src;

        $('tStep').style.display = hasQty ? 'flex' : 'none';
        if (hasQty) $('qVal').textContent = qtyOf(selected);

        $('toHave').disabled = zone === 'have';
        $('toWant').disabled = zone === 'want';
        $('toNone').disabled = !zone;
    }

    // ---------- Cliques e teclado ----------

    document.addEventListener('click', e => {
        const quick = e.target.closest('[data-quick]');
        if (quick) {
            toggleZone(quick.dataset.id, quick.dataset.quick);
            return;
        }

        const btn = e.target.closest('.card');
        if (!btn) return;
        selected = selected === btn.dataset.id ? null : btn.dataset.id;
        render();
    });

    $('close').onclick = () => {
        selected = null;
        render();
    };
    $('toHave').onclick = () => move(selected, 'have');
    $('toWant').onclick = () => move(selected, 'want');
    $('toNone').onclick = () => move(selected, '');
    $('qMinus').onclick = () => changeQty(-1);
    $('qPlus').onclick = () => changeQty(1);
    $('undo').onclick = undo;
    $('lang').onclick = () => setLang(lang === 'pt' ? 'en' : 'pt');

    document.addEventListener('keydown', e => {
        if ((e.ctrlKey || e.metaKey) && e.key === 'z' && document.activeElement.tagName !== 'INPUT') {
            e.preventDefault();
            $('undo').click();
        }
        if (e.key === 'Escape' && selected) {
            selected = null;
            render();
        }
    });

    // ---------- Arrastar e soltar ----------

    let dragId = null;

    document.addEventListener('dragstart', e => {
        const btn = e.target.closest('.card');
        if (!btn) return;
        dragId = btn.dataset.id;
        btn.classList.add('lifted');
        document.body.classList.add('dragging');
        e.dataTransfer.effectAllowed = 'move';
        try {
            e.dataTransfer.setData('text/plain', dragId);
        } catch (err) {
            // alguns navegadores não aceitam setData aqui
        }
    });

    document.addEventListener('dragend', () => {
        dragId = null;
        document.body.classList.remove('dragging');
        document.querySelectorAll('.lifted').forEach(c => c.classList.remove('lifted'));
        document.querySelectorAll('.over').forEach(z => z.classList.remove('over'));
    });

    document.querySelectorAll('[data-zone]').forEach(zone => {
        zone.addEventListener('dragover', e => {
            if (!dragId) return;
            e.preventDefault();
            zone.classList.add('over');
        });

        zone.addEventListener('dragleave', e => {
            if (!zone.contains(e.relatedTarget)) zone.classList.remove('over');
        });

        zone.addEventListener('drop', e => {
            e.preventDefault();
            zone.classList.remove('over');
            if (!dragId) return;

            const target = e.target.closest('.card');
            const beforeId = target && target.dataset.id !== dragId ? target.dataset.id : null;
            move(dragId, zone.dataset.zone, beforeId);
            dragId = null;
        });
    });

    // ---------- Perfil (nick e UID) ----------

    function loadProfile() {
        $('nick').value = state.nick || '';
        $('uid').value = state.uid || '';
    }

    ['nick', 'uid'].forEach(key => {
        $(key).addEventListener('input', e => {
            state[key] = e.target.value.slice(0, 80);
            save();
        });
    });

    // ---------- Copiar como texto ----------

    $('copy').onclick = async () => {
        const nameOf = id => findCard(id).name || t('unnamedCardText');
        const title = t('textTitle')
            + (state.nick ? ' — ' + state.nick : '')
            + (state.uid ? ' (UID ' + state.uid + ')' : '');

        const lines = [
            title,
            '',
            t('textHave'),
            ...state.have.map(h => '• ' + nameOf(h.id) + ' ×' + h.qty),
            '',
            t('textWant'),
            ...state.want.map(id => '• ' + nameOf(id)),
        ];

        try {
            await navigator.clipboard.writeText(lines.join('\n'));
            toast(t('copied'));
        } catch (err) {
            toast(t('copyFail'));
        }
    };

    // ---------- Exportar imagem ----------

    const loadImage = src => new Promise(resolve => {
        const img = new Image();
        img.onload = () => resolve(img);
        img.onerror = () => resolve(null);
        img.src = src;
    });

    /** Escolhe o número de colunas que deixa as cartas o maior possível dentro de W x H. */
    function fitGrid(n, W, H, aspect, gapY, extra, gapX = gapY) {
        let best = { cols: 1, h: 0 };
        for (let cols = 1; cols <= n; cols++) {
            const rows = Math.ceil(n / cols);
            const cellW = (W - gapX * (cols - 1)) / cols;
            const cellH = (H - gapY * (rows - 1)) / rows - extra;
            const h = Math.min(cellH, cellW / aspect);
            if (h > best.h) best = { cols, h };
        }
        return best;
    }

    function roundRect(ctx, x, y, w, h, r) {
        ctx.beginPath();
        ctx.roundRect(x, y, w, h, r);
    }

    /** Quebra o texto em linhas que cabem em maxW. */
    function wrapText(ctx, text, maxW) {
        const lines = [];
        let line = '';
        for (const word of text.split(/\s+/)) {
            const test = line ? line + ' ' + word : word;
            if (line && ctx.measureText(test).width > maxW) {
                lines.push(line);
                line = word;
            } else {
                line = test;
            }
        }
        if (line) lines.push(line);
        return lines;
    }

    async function drawTradeImage() {
        try {
            await document.fonts.ready;
        } catch (e) {
            // segue com as fontes disponíveis
        }

        const W = 1920;
        const H = 1080;
        const canvas = document.createElement('canvas');
        canvas.width = W;
        canvas.height = H;
        const ctx = canvas.getContext('2d');

        // Fundo
        let g = ctx.createRadialGradient(350, 600, 0, 350, 600, 900);
        g.addColorStop(0, '#2a2466');
        g.addColorStop(1, '#0a0b22');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        g = ctx.createRadialGradient(1500, 540, 0, 1500, 540, 900);
        g.addColorStop(0, 'rgba(28,35,88,.9)');
        g.addColorStop(1, 'rgba(28,35,88,0)');
        ctx.fillStyle = g;
        ctx.fillRect(0, 0, W, H);

        const bg = await loadImage(BG_SRC);
        if (bg) {
            const k = Math.max(W / bg.width, H / bg.height);
            ctx.globalAlpha = .45;
            ctx.drawImage(bg, (W - bg.width * k) / 2, (H - bg.height * k) / 2, bg.width * k, bg.height * k);
            ctx.globalAlpha = 1;
        }

        // Título
        ctx.textBaseline = 'alphabetic';
        ctx.fillStyle = '#b9a6ff';
        ctx.font = '600 15px Inter, sans-serif';
        ctx.fillText('G E N S H I N   I M P A C T', 72, 92);
        ctx.fillStyle = '#f4f1ff';
        ctx.font = '900 62px "Cinzel Decorative", Cinzel, serif';
        ctx.fillText(t('title'), 72, 156);

        // Nick e UID
        const who = [state.nick, state.uid ? 'UID ' + state.uid : ''].filter(Boolean).join('   ·   ');
        if (who) {
            ctx.font = '600 22px Inter, sans-serif';
            const tw = ctx.measureText(who).width;
            roundRect(ctx, W - 72 - tw - 56, 100, tw + 56, 60, 30);
            ctx.fillStyle = 'rgba(12,13,40,.7)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(217,220,236,.4)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = '#f4f1ff';
            ctx.fillText(who, W - 72 - tw - 28, 138);
        }

        // Painéis
        const top = 200;
        const panelH = H - top - 72;
        const leftW = Math.max(420, Math.min(900, 180 + state.have.length * 240));
        const sealX = 72 + leftW + 70;
        const rightX = sealX + 70;
        const rightW = W - 72 - rightX;

        for (const [px, pw, title] of [[72, leftW, t('have')], [rightX, rightW, t('want')]]) {
            roundRect(ctx, px, top, pw, panelH, 28);
            ctx.fillStyle = 'rgba(16,17,52,.6)';
            ctx.fill();
            ctx.strokeStyle = 'rgba(207,211,230,.2)';
            ctx.lineWidth = 1.5;
            ctx.stroke();
            ctx.fillStyle = '#f4f1ff';
            ctx.font = '700 34px Cinzel, serif';
            ctx.fillText(title, px + 32, top + 56);
        }

        // Selo "troco por"
        const sealY = top + panelH / 2 - 14;
        ctx.strokeStyle = '#d9dcec';
        ctx.lineWidth = 2;
        ctx.fillStyle = 'rgba(10,11,34,.9)';
        ctx.shadowColor = 'rgba(185,166,255,.5)';
        ctx.shadowBlur = 22;
        ctx.beginPath();
        ctx.arc(sealX, sealY, 34, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
        ctx.shadowBlur = 0;

        const k = 1.45;
        const sx = sealX - 12 * k;
        const sy = sealY - 12 * k;
        ctx.lineCap = 'round';
        ctx.lineJoin = 'round';
        ctx.lineWidth = 1.6;
        ctx.beginPath();
        [[4, 8, 18, 8], [14, 4, 18, 8], [18, 8, 14, 12], [20, 16, 6, 16], [10, 12, 6, 16], [6, 16, 10, 20]]
            .forEach(([x1, y1, x2, y2]) => {
                ctx.moveTo(sx + x1 * k, sy + y1 * k);
                ctx.lineTo(sx + x2 * k, sy + y2 * k);
            });
        ctx.stroke();

        ctx.fillStyle = '#d9dcec';
        ctx.font = '700 14px Cinzel, serif';
        ctx.textAlign = 'center';
        ctx.fillText(t('seal'), sealX, top + panelH / 2 + 44);

        // Cartas de cada painel
        async function layout(ids, px, pw, named, qtys) {
            if (!ids.length) return;

            const imgs = await Promise.all(ids.map(id => loadImage(findCard(id).src)));
            const aspect = imgs.reduce((sum, img) => sum + (img ? img.width / img.height : .4), 0) / imgs.length;
            const twoLines = named && !qtys;
            const extra = named ? (qtys ? 74 : 62) : 0;

            const areaW = pw - 64;
            const areaH = panelH - 110;
            const gap = 26;
            const gapX = named ? 48 : gap;
            const fit = fitGrid(ids.length, areaW, areaH, aspect, gap, extra, gapX);
            const cardH = Math.min(fit.h, 470);
            const cardW = cardH * aspect;

            const rows = Math.ceil(ids.length / fit.cols);
            const blockH = rows * (cardH + extra) + (rows - 1) * gap;
            const y0 = top + 86 + (areaH - blockH) / 2;

            ids.forEach((id, i) => {
                const row = Math.floor(i / fit.cols);
                const col = i % fit.cols;
                const inRow = Math.min(fit.cols, ids.length - row * fit.cols);
                const rowW = inRow * cardW + (inRow - 1) * gapX;
                const x = px + (pw - rowW) / 2 + col * (cardW + gapX);
                const y = y0 + row * (cardH + extra + gap);
                const midX = x + cardW / 2;

                const img = imgs[i];
                if (img) {
                    const iw = Math.min(cardW, cardH * img.width / img.height);
                    ctx.shadowColor = 'rgba(140,130,255,.45)';
                    ctx.shadowBlur = 26;
                    ctx.drawImage(img, x + (cardW - iw) / 2, y, iw, cardH);
                    ctx.shadowBlur = 0;
                }

                const name = findCard(id).name;
                if (named && name) {
                    const fs = cardH > 300 ? 26 : 20;
                    ctx.fillStyle = '#f4f1ff';
                    ctx.font = `600 ${fs}px Cinzel, serif`;
                    wrapText(ctx, name, cardW + gapX - 10)
                        .slice(0, twoLines ? 2 : 3)
                        .forEach((line, n) => ctx.fillText(line, midX, y + cardH + fs + 6 + n * fs * 1.18));
                }

                if (qtys) {
                    const text = '× ' + qtys[i];
                    ctx.font = '600 16px Inter, sans-serif';
                    const tw = ctx.measureText(text).width + 28;
                    roundRect(ctx, midX - tw / 2, y + cardH + 44, tw, 28, 14);
                    ctx.fillStyle = 'rgba(231,199,123,.14)';
                    ctx.fill();
                    ctx.strokeStyle = 'rgba(231,199,123,.55)';
                    ctx.lineWidth = 1;
                    ctx.stroke();
                    ctx.fillStyle = '#e7c77b';
                    ctx.fillText(text, midX, y + cardH + 63);
                }
            });
        }

        await layout(state.have.map(h => h.id), 72, leftW, true, state.have.map(h => h.qty));
        await layout(state.want, rightX, rightW, state.want.some(id => findCard(id).name), null);
        ctx.textAlign = 'left';

        return canvas;
    }

    let lastBlob = null;

    $('png').onclick = async () => {
        $('png').disabled = true;
        try {
            const canvas = await drawTradeImage();
            lastBlob = await new Promise(resolve => canvas.toBlob(resolve, 'image/png'));
            $('dlgImg').src = URL.createObjectURL(lastBlob);
            $('dlg').showModal();
        } catch (e) {
            toast(t('pngFail'));
        }
        $('png').disabled = false;
    };

    $('dlgClose').onclick = () => $('dlg').close();

    $('dlgSave').onclick = () => {
        if (!lastBlob) return;
        const a = document.createElement('a');
        a.href = URL.createObjectURL(lastBlob);
        a.download = t('fileName');
        document.body.appendChild(a);
        a.click();
        a.remove();
        toast(t('saved'));
    };

    // ---------- Voltar ao topo ----------

    const toTop = $('totop');
    const updateToTop = () => toTop.classList.toggle('on', window.scrollY > 400);
    window.addEventListener('scroll', updateToTop, { passive: true });
    toTop.onclick = () => {
        const smooth = !matchMedia('(prefers-reduced-motion: reduce)').matches;
        window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
    };

    // ---------- Início ----------

    applyLang();
    loadProfile();
    render();
    updateToTop();
})();
