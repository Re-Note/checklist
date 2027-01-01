document.addEventListener('DOMContentLoaded', () => {
    const gridContainer = document.getElementById('grid-container');
    const addCharacterBtn = document.getElementById('add-character-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const resetDailyBtn = document.getElementById('reset-daily-btn');
    const resetWeeklyBtn = document.getElementById('reset-weekly-btn');

    const mapleDoneEl = document.getElementById('maple-done');
    const mapleTotalEl = document.getElementById('maple-total');
    const planetDoneEl = document.getElementById('planet-done');
    const planetTotalEl = document.getElementById('planet-total');

    const drawerEl = document.getElementById('monthly-drawer');
    const drawerToggleBtn = document.getElementById('drawer-toggle-btn');
    const drawerCloseBtn = document.getElementById('drawer-close-btn');
    const monthPickerBtn = document.getElementById('income-month-btn');
    const carryOverBtn = document.getElementById('carry-over-btn');

    const addMapleIncomeBtn = document.getElementById('add-maple-income-btn');
    const addPlanetIncomeBtn = document.getElementById('add-planet-income-btn');
    const addMapleRowBtn = document.getElementById('add-maple-row-btn');
    const addPlanetRowBtn = document.getElementById('add-planet-row-btn');

    const mapleIncomeListEl = document.getElementById('maple-income-list');
    const planetIncomeListEl = document.getElementById('planet-income-list');
    const mapleMonthlyTotalEl = document.getElementById('maple-monthly-total');
    const planetMonthlyTotalEl = document.getElementById('planet-monthly-total');

    const STORAGE_KEY = 'maple_checklist_data_v2';
    const THEME_KEY = 'maple_checklist_theme';
    const LEGACY_INCOME_KEY = 'maple_monthly_income_v1';
    const ARCHIVE_STORAGE_KEY = 'maple_monthly_income_archive_v1';

    // 본메 보스 결정석 가격표 (1인 기준, 메소)
    const MAPLE_BOSS_PRICES = {
        '자쿰': { '이지': 114000, '노멀': 349000, '카오스': 4040000 },
        '피에르': { '노멀': 551000, '카오스': 4080000 },
        '반반': { '노멀': 551000, '카오스': 4070000 },
        '블러디퀸': { '노멀': 551000, '카오스': 4070000 },
        '벨룸': { '노멀': 551000, '카오스': 4640000 },
        '매그너스': { '이지': 411000, '노멀': 1160000, '하드': 4280000 },
        '파풀라투스': { '이지': 390000, '노멀': 1200000, '카오스': 6550000 },
        '스우': { '노멀': 8350000, '하드': 48900000, '익스트림': 545000000 },
        '데미안': { '노멀': 8750000, '하드': 46400000 },
        '가디언 엔젤 슬라임': { '노멀': 12700000, '카오스': 71300000 },
        '루시드': { '이지': 14900000, '노멀': 17800000, '하드': 59700000 },
        '윌': { '이지': 16100000, '노멀': 20500000, '하드': 73200000 },
        '더스크': { '노멀': 22000000, '카오스': 66300000 },
        '듄켈': { '노멀': 23700000, '하드': 89600000 },
        '진 힐라': { '노멀': 67600000, '하드': 100000000 },
        '선택받은 세렌': { '노멀': 167000000, '하드': 302000000, '익스트림': 1840000000 },
        '감시자 칼로스': { '이지': 238000000, '노멀': 479000000, '카오스': 1230000000, '익스트림': 4104000000 },
        '최초의 대적자': { '이지': 261000000, '노멀': 532000000, '하드': 1390000000, '익스트림': 4712000000 },
        '카링': { '이지': 320000000, '노멀': 593000000, '하드': 1560000000, '익스트림': 4845000000 },
        '찬란한 흉성': { '노멀': 576000000, '하드': 2678000000 },
        '벨로나': { '이지': 396000000, '노멀': 824000000, '하드': 2950000000 },
        '림보': { '노멀': 995000000, '하드': 2385000000, '익스트림': 7500000000 },
        '발드릭스': { '노멀': 1320000000, '하드': 3078000000, '익스트림': 9600000000 },
        '유피테르': { '노멀': 1560000000, '하드': 5100000000 },
        '검은 마법사': { '하드': 465000000, '익스트림': 5680000000 }
    };
    const MAPLE_BOSS_NAMES = Object.keys(MAPLE_BOSS_PRICES);

    const SORT_OPTIONS = [
        { value: 'default', label: '정렬' },
        { value: 'date_asc', label: '날짜 빠른순' },
        { value: 'date_desc', label: '날짜 느린순' },
        { value: 'price_desc', label: '메소 많은순' },
        { value: 'price_asc', label: '메소 적은순' }
    ];

    function getTodayDateString() {
        const now = new Date();
        const y = now.getFullYear();
        const m = String(now.getMonth() + 1).padStart(2, '0');
        const d = String(now.getDate()).padStart(2, '0');
        return `${y}-${m}-${d}`;
    }

    function getCurrentMonthKey() {
        return getTodayDateString().slice(0, 7);
    }

    function formatMonthChip(monthKey) {
        const [y, m] = monthKey.split('-');
        return `📅 ${y}년 ${parseInt(m, 10)}월`;
    }

    function getNextMonthKey(monthKey) {
        const [yStr, mStr] = monthKey.split('-');
        let year = parseInt(yStr, 10);
        let month = parseInt(mStr, 10) + 1;
        if (month > 12) {
            month = 1;
            year += 1;
        }
        return `${year}-${String(month).padStart(2, '0')}`;
    }

    // 초기 캐릭터 데이터
    let characters = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
        {
            id: Date.now(),
            name: '메모리노트 (예시)',
            game: 'maple',
            tasks: [
                { id: Date.now() + 1, checked: false, category: '일퀘', text: '아케인 리버 일일 퀘스트', price: '' },
                {
                    id: Date.now() + 2,
                    checked: true,
                    category: '보스',
                    bossName: '진 힐라',
                    bossDifficulty: '하드',
                    partySize: '',
                    text: '진 힐라 하드',
                    price: '100000000'
                }
            ]
        }
    ];

    // 월별 수익 아카이브 로드 + v1 단일 목록 마이그레이션
    function loadIncomeArchive() {
        const stored = JSON.parse(localStorage.getItem(ARCHIVE_STORAGE_KEY));
        if (stored && typeof stored === 'object') {
            return stored;
        }

        const archive = {};
        const legacy = JSON.parse(localStorage.getItem(LEGACY_INCOME_KEY));
        if (legacy && (Array.isArray(legacy.maple) || Array.isArray(legacy.planet))) {
            const currentMonth = getCurrentMonthKey();
            archive[currentMonth] = {
                maple: Array.isArray(legacy.maple) ? legacy.maple : [],
                planet: Array.isArray(legacy.planet) ? legacy.planet : []
            };
            localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(archive));
        }
        return archive;
    }

    let incomeArchive = loadIncomeArchive();
    let selectedMonth = getCurrentMonthKey();
    let currentTotals = { mapleDone: 0, planetDone: 0 };
    let lastAddedEntryId = null;

    let activePopover = null;

    const incomeSortState = {
        maple: 'default',
        planet: 'default'
    };

    function ensureMonthBucket(monthKey) {
        if (!incomeArchive[monthKey]) {
            incomeArchive[monthKey] = { maple: [], planet: [] };
        }
        return incomeArchive[monthKey];
    }

    function saveData() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
    }

    function saveIncomeArchive() {
        localStorage.setItem(ARCHIVE_STORAGE_KEY, JSON.stringify(incomeArchive));
    }

    function syncMonthChip() {
        monthPickerBtn.textContent = formatMonthChip(selectedMonth);
        monthPickerBtn.title = `조회 월: ${selectedMonth}`;
    }

    function showToast(message) {
        let toast = document.getElementById('toast-msg');
        if (!toast) {
            toast = document.createElement('div');
            toast.id = 'toast-msg';
            toast.className = 'toast-msg';
            document.body.appendChild(toast);
        }
        toast.textContent = message;
        toast.classList.add('show');
        clearTimeout(toast._timer);
        toast._timer = setTimeout(() => {
            toast.classList.remove('show');
        }, 1800);
    }

    // 공용 팝오버 닫기 / 위치 배치
    function closeActivePopover() {
        if (activePopover) {
            activePopover.remove();
            activePopover = null;
        }
    }

    function positionPopover(pop, anchorBtn) {
        document.body.appendChild(pop);
        const rect = anchorBtn.getBoundingClientRect();
        const left = Math.min(Math.max(12, rect.left), window.innerWidth - pop.offsetWidth - 12);
        const top = Math.min(rect.bottom + 6, window.innerHeight - pop.offsetHeight - 12);
        pop.style.left = `${left}px`;
        pop.style.top = `${Math.max(12, top)}px`;
        activePopover = pop;
    }

    function getLastThursdayString(baseDateStr) {
        const [y, m, d] = baseDateStr.split('-').map(Number);
        const dt = new Date(y, m - 1, d);
        const diff = (dt.getDay() - 4 + 7) % 7 || 7;
        dt.setDate(dt.getDate() - diff);
        return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(dt.getDate()).padStart(2, '0')}`;
    }

    // 상단 월 선택 팝오버
    function openMonthPopover(anchorBtn, currentMonthKey, onSelectMonth) {
        closeActivePopover();

        let [viewY, selectedM] = currentMonthKey.split('-').map(Number);
        const selectedY = viewY;

        const pop = document.createElement('div');
        pop.className = 'date-popover';

        const renderMonths = () => {
            pop.innerHTML = '';

            const header = document.createElement('div');
            header.className = 'date-pop-header';
            const prevBtn = document.createElement('button');
            prevBtn.type = 'button';
            prevBtn.className = 'date-pop-nav';
            prevBtn.textContent = '◀';
            const title = document.createElement('span');
            title.textContent = `${viewY}년`;
            const nextBtn = document.createElement('button');
            nextBtn.type = 'button';
            nextBtn.className = 'date-pop-nav';
            nextBtn.textContent = '▶';

            prevBtn.onclick = () => { viewY--; renderMonths(); };
            nextBtn.onclick = () => { viewY++; renderMonths(); };
            header.append(prevBtn, title, nextBtn);

            const quick = document.createElement('div');
            quick.className = 'date-pop-quick';
            const thisMonthBtn = document.createElement('button');
            thisMonthBtn.type = 'button';
            thisMonthBtn.textContent = '이번 달';
            thisMonthBtn.onclick = () => {
                onSelectMonth(getCurrentMonthKey());
                closeActivePopover();
            };
            quick.appendChild(thisMonthBtn);

            const grid = document.createElement('div');
            grid.className = 'month-pop-grid';
            for (let m = 1; m <= 12; m++) {
                const key = `${viewY}-${String(m).padStart(2, '0')}`;
                const btn = document.createElement('button');
                btn.type = 'button';
                btn.className = `date-pop-day ${viewY === selectedY && m === selectedM ? 'selected' : ''}`;
                btn.textContent = `${m}월`;
                btn.onclick = () => {
                    onSelectMonth(key);
                    closeActivePopover();
                };
                grid.appendChild(btn);
            }

            pop.append(header, quick, grid);
        };

        renderMonths();
        positionPopover(pop, anchorBtn);
    }

    // 하단 수익 날짜 선택 팝오버
    function openDatePopover(anchorBtn, currentDateStr, onSelectDate) {
        closeActivePopover();

        const baseStr = /^\d{4}-\d{2}-\d{2}$/.test(currentDateStr) ? currentDateStr : getTodayDateString();
        let [viewY, viewM] = baseStr.split('-').map(Number);

        const pop = document.createElement('div');
        pop.className = 'date-popover';

        const renderCalendar = () => {
            pop.innerHTML = '';

            const header = document.createElement('div');
            header.className = 'date-pop-header';
            const prevBtn = document.createElement('button');
            prevBtn.type = 'button';
            prevBtn.className = 'date-pop-nav';
            prevBtn.textContent = '◀';
            const title = document.createElement('span');
            title.textContent = `${viewY}년 ${viewM}월`;
            const nextBtn = document.createElement('button');
            nextBtn.type = 'button';
            nextBtn.className = 'date-pop-nav';
            nextBtn.textContent = '▶';

            prevBtn.onclick = () => { viewM--; if (viewM < 1) { viewM = 12; viewY--; } renderCalendar(); };
            nextBtn.onclick = () => { viewM++; if (viewM > 12) { viewM = 1; viewY++; } renderCalendar(); };
            header.append(prevBtn, title, nextBtn);

            const quick = document.createElement('div');
            quick.className = 'date-pop-quick';
            [
                { label: '오늘', val: getTodayDateString() },
                { label: '지난 목', val: getLastThursdayString(getTodayDateString()) }
            ].forEach(p => {
                const b = document.createElement('button');
                b.type = 'button';
                b.textContent = p.label;
                b.onclick = () => { onSelectDate(p.val); closeActivePopover(); };
                quick.appendChild(b);
            });

            const grid = document.createElement('div');
            grid.className = 'date-pop-grid';
            ['일', '월', '화', '수', '목', '금', '토'].forEach(dow => {
                const el = document.createElement('div');
                el.className = 'date-pop-dow';
                el.textContent = dow;
                grid.appendChild(el);
            });

            const firstDay = new Date(viewY, viewM - 1, 1).getDay();
            const lastDate = new Date(viewY, viewM, 0).getDate();
            for (let i = 0; i < firstDay; i++) grid.appendChild(document.createElement('span'));

            for (let day = 1; day <= lastDate; day++) {
                const iso = `${viewY}-${String(viewM).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
                const dayBtn = document.createElement('button');
                dayBtn.type = 'button';
                dayBtn.className = `date-pop-day ${iso === baseStr ? 'selected' : ''}`;
                dayBtn.textContent = String(day);
                dayBtn.onclick = () => { onSelectDate(iso); closeActivePopover(); };
                grid.appendChild(dayBtn);
            }

            pop.append(header, quick, grid);
        };

        renderCalendar();
        positionPopover(pop, anchorBtn);
    }

    document.addEventListener('click', (e) => {
        if (activePopover && !activePopover.contains(e.target) && !e.target.closest('.date-chip-btn')) {
            closeActivePopover();
        }
    });

    // 각 한달 수익 섹션 헤더에 정렬 스크롤 탭 초기화
    function initSortSelectors() {
        const configs = [
            { game: 'maple', addBtn: addMapleRowBtn },
            { game: 'planet', addBtn: addPlanetRowBtn }
        ];

        configs.forEach(({ game, addBtn }) => {
            if (!addBtn || !addBtn.parentElement) return;
            const header = addBtn.parentElement;
            if (header.querySelector('.income-sort-select')) return;

            const actionsWrap = document.createElement('div');
            actionsWrap.className = 'income-header-actions';

            const select = document.createElement('select');
            select.className = 'income-sort-select';
            select.setAttribute('aria-label', `${game === 'maple' ? '본메' : '플래닛'} 수익 정렬`);

            SORT_OPTIONS.forEach(opt => {
                const option = document.createElement('option');
                option.value = opt.value;
                option.textContent = opt.label;
                select.appendChild(option);
            });

            select.value = incomeSortState[game];
            select.addEventListener('change', (e) => {
                incomeSortState[game] = e.target.value;
                renderMonthlyIncome();
                const selectedLabel = SORT_OPTIONS.find(o => o.value === e.target.value)?.label || '정렬';
                if (e.target.value !== 'default') {
                    showToast(`${game === 'maple' ? '본메' : '플래닛'} 수익: ${selectedLabel}`);
                }
            });

            header.removeChild(addBtn);
            actionsWrap.appendChild(select);
            actionsWrap.appendChild(addBtn);
            header.appendChild(actionsWrap);
        });
    }

    function getSortedEntries(items, sortMode) {
        const indexed = items.map((entry, originalIdx) => ({ entry, originalIdx }));
        if (sortMode === 'default') return indexed;

        indexed.sort((a, b) => {
            const dateA = a.entry.date || '';
            const dateB = b.entry.date || '';
            const priceA = parseInt(String(a.entry.price || '0').replace(/[^0-9]/g, ''), 10) || 0;
            const priceB = parseInt(String(b.entry.price || '0').replace(/[^0-9]/g, ''), 10) || 0;

            if (sortMode === 'date_asc') {
                return dateA.localeCompare(dateB) || (a.originalIdx - b.originalIdx);
            }
            if (sortMode === 'date_desc') {
                return dateB.localeCompare(dateA) || (a.originalIdx - b.originalIdx);
            }
            if (sortMode === 'price_desc') {
                return (priceB - priceA) || (a.originalIdx - b.originalIdx);
            }
            if (sortMode === 'price_asc') {
                return (priceA - priceB) || (a.originalIdx - b.originalIdx);
            }
            return a.originalIdx - b.originalIdx;
        });

        return indexed;
    }

    // 다크모드 초기화
    const savedTheme = localStorage.getItem(THEME_KEY) || 'light';
    document.documentElement.setAttribute('data-theme', savedTheme);
    themeToggle.textContent = savedTheme === 'dark' ? '☀️' : '🌙';

    themeToggle.addEventListener('click', () => {
        const currentTheme = document.documentElement.getAttribute('data-theme');
        const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
        document.documentElement.setAttribute('data-theme', newTheme);
        localStorage.setItem(THEME_KEY, newTheme);
        themeToggle.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    });

    // 드로어 열기/닫기 및 월 선택 칩 초기화
    syncMonthChip();

    function setDrawerOpen(isOpen) {
        drawerEl.classList.toggle('open', isOpen);
        drawerToggleBtn.setAttribute('aria-expanded', String(isOpen));
        if (!isOpen) closeActivePopover();
    }

    drawerToggleBtn.addEventListener('click', () => {
        setDrawerOpen(!drawerEl.classList.contains('open'));
    });

    drawerCloseBtn.addEventListener('click', () => {
        setDrawerOpen(false);
    });

    monthPickerBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        openMonthPopover(monthPickerBtn, selectedMonth, (newMonth) => {
            selectedMonth = newMonth;
            syncMonthChip();
            renderMonthlyIncome();
        });
    });

    // 체크 해제된 미정산 항목을 다음 달로 이월
    carryOverBtn.addEventListener('click', () => {
        const bucket = ensureMonthBucket(selectedMonth);
        const pendingMaple = bucket.maple.filter(item => !item.checked);
        const pendingPlanet = bucket.planet.filter(item => !item.checked);
        const pendingCount = pendingMaple.length + pendingPlanet.length;

        if (pendingCount === 0) {
            showToast('이월할 미정산 항목이 없습니다.');
            return;
        }

        const nextMonth = getNextMonthKey(selectedMonth);
        if (!confirm(`${selectedMonth}의 미정산 ${pendingCount}개 항목을 ${nextMonth}로 이동하시겠습니까?`)) {
            return;
        }

        const nextBucket = ensureMonthBucket(nextMonth);
        nextBucket.maple.push(...pendingMaple);
        nextBucket.planet.push(...pendingPlanet);

        bucket.maple = bucket.maple.filter(item => item.checked);
        bucket.planet = bucket.planet.filter(item => item.checked);

        saveIncomeArchive();
        selectedMonth = nextMonth;
        syncMonthChip();
        renderMonthlyIncome();
        showToast(`${nextMonth}로 ${pendingCount}건 이월되었습니다.`);
    });

    // 한달 수익 항목 추가 (판매 날짜 기준 월 자동 동기화)
    function addIncomeEntry(game, { name = '', price = '', date = getTodayDateString(), checked = true, toastText = '' } = {}) {
        const targetMonth = (date && date.slice(0, 7)) || selectedMonth || getCurrentMonthKey();
        const bucket = ensureMonthBucket(targetMonth);
        const cleanPrice = String(price || '').replace(/[^0-9]/g, '');
        const newId = Date.now() + Math.random();

        bucket[game].push({
            id: newId,
            checked,
            date: date || `${targetMonth}-01`,
            name,
            price: cleanPrice
        });

        lastAddedEntryId = newId;
        selectedMonth = targetMonth;
        syncMonthChip();
        saveIncomeArchive();
        setDrawerOpen(true);
        renderMonthlyIncome();

        if (toastText) {
            showToast(toastText);
        }
    }

    addMapleIncomeBtn.addEventListener('click', () => {
        addIncomeEntry('maple', {
            name: 'ㅁ주차 결정석 수익',
            price: String(currentTotals.mapleDone),
            date: getTodayDateString(),
            checked: true,
            toastText: '본메 결정석 수익이 한달 수익에 추가되었습니다.'
        });
    });

    addPlanetIncomeBtn.addEventListener('click', () => {
        addIncomeEntry('planet', {
            name: 'ㅁ주차 결정석 수익',
            price: String(currentTotals.planetDone),
            date: getTodayDateString(),
            checked: true,
            toastText: '플래닛 결정석 수익이 한달 수익에 추가되었습니다.'
        });
    });

    addMapleRowBtn.addEventListener('click', () => {
        addIncomeEntry('maple', { name: '', price: '', date: `${selectedMonth}-01`, checked: true });
    });

    addPlanetRowBtn.addEventListener('click', () => {
        addIncomeEntry('planet', { name: '', price: '', date: `${selectedMonth}-01`, checked: true });
    });

    function renderIncomeSection(game, containerEl, totalEl) {
        containerEl.innerHTML = '';
        const bucket = ensureMonthBucket(selectedMonth);
        const items = bucket[game];
        let sum = 0;

        if (items.length === 0) {
            const empty = document.createElement('div');
            empty.className = 'income-empty';
            empty.textContent = `${selectedMonth} 기록된 수익이 없습니다.`;
            containerEl.appendChild(empty);
            totalEl.textContent = '0';
            return;
        }

        const sortedRows = getSortedEntries(items, incomeSortState[game]);
        let focusTargetInput = null;

        sortedRows.forEach(({ entry, originalIdx }) => {
            const numericPrice = parseInt(String(entry.price || '0').replace(/[^0-9]/g, ''), 10) || 0;
            if (entry.checked) sum += numericPrice;

            const isNew = entry.id === lastAddedEntryId;
            const row = document.createElement('div');
            row.className = `income-row ${entry.checked ? '' : 'unchecked'} ${isNew ? 'newly-added' : ''}`;

            // 상단 줄: 체크박스 + 아이템 이름 + 삭제 버튼
            const topLine = document.createElement('div');
            topLine.className = 'income-row-top';

            const checkbox = document.createElement('input');
            checkbox.type = 'checkbox';
            checkbox.className = 'task-checkbox';
            checkbox.checked = entry.checked;
            checkbox.addEventListener('change', (e) => {
                bucket[game][originalIdx].checked = e.target.checked;
                saveIncomeArchive();
                renderMonthlyIncome();
            });

            const nameInput = document.createElement('input');
            nameInput.type = 'text';
            nameInput.className = 'income-name';
            nameInput.value = entry.name;
            nameInput.placeholder = '아이템 이름 (예: 1주차 결정석 수익)';
            nameInput.addEventListener('input', (e) => {
                bucket[game][originalIdx].name = e.target.value;
                saveIncomeArchive();
            });

            const deleteBtn = document.createElement('button');
            deleteBtn.type = 'button';
            deleteBtn.className = 'delete-btn';
            deleteBtn.innerHTML = '×';
            deleteBtn.title = '수익 항목 삭제';
            deleteBtn.addEventListener('click', () => {
                bucket[game].splice(originalIdx, 1);
                saveIncomeArchive();
                renderMonthlyIncome();
            });

            topLine.appendChild(checkbox);
            topLine.appendChild(nameInput);
            topLine.appendChild(deleteBtn);

            // 하단 줄: 판매 날짜 칩 + 가격(메소)
            const bottomLine = document.createElement('div');
            bottomLine.className = 'income-row-bottom';

            const currentDate = entry.date || `${selectedMonth}-01`;
            const dateBtn = document.createElement('button');
            dateBtn.type = 'button';
            dateBtn.className = 'date-chip-btn';
            dateBtn.textContent = `📅 ${currentDate.slice(5).replace('-', '/')}`;
            dateBtn.title = `판매일: ${currentDate}`;
            dateBtn.addEventListener('click', (e) => {
                e.stopPropagation();
                openDatePopover(dateBtn, currentDate, (newDate) => {
                    const newMonth = newDate.slice(0, 7);
                    const updatedEntry = { ...bucket[game][originalIdx], date: newDate };
                    bucket[game].splice(originalIdx, 1);
                    ensureMonthBucket(newMonth)[game].push(updatedEntry);
                    selectedMonth = newMonth;
                    syncMonthChip();
                    saveIncomeArchive();
                    renderMonthlyIncome();
                });
            });

            const priceWrap = document.createElement('div');
            priceWrap.className = 'income-price-wrap';

            const priceInput = document.createElement('input');
            priceInput.type = 'text';
            priceInput.className = 'income-price';
            priceInput.value = numericPrice ? numericPrice.toLocaleString() : '';
            priceInput.placeholder = '0';
            priceInput.addEventListener('input', (e) => {
                const raw = e.target.value.replace(/[^0-9]/g, '');
                bucket[game][originalIdx].price = raw;
                e.target.value = raw ? parseInt(raw, 10).toLocaleString() : '';
                saveIncomeArchive();
                const updatedSum = bucket[game].reduce((acc, cur) => {
                    if (!cur.checked) return acc;
                    return acc + (parseInt(String(cur.price || '0').replace(/[^0-9]/g, ''), 10) || 0);
                }, 0);
                totalEl.textContent = updatedSum.toLocaleString();
            });

            const unitSpan = document.createElement('span');
            unitSpan.className = 'income-price-unit';
            unitSpan.textContent = '메소';

            priceWrap.appendChild(priceInput);
            priceWrap.appendChild(unitSpan);
            bottomLine.appendChild(dateBtn);
            bottomLine.appendChild(priceWrap);

            row.appendChild(topLine);
            row.appendChild(bottomLine);
            containerEl.appendChild(row);

            if (isNew) {
                focusTargetInput = nameInput;
            }
        });

        totalEl.textContent = sum.toLocaleString();

        if (focusTargetInput) {
            lastAddedEntryId = null;
            focusTargetInput.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            focusTargetInput.focus();
            if (focusTargetInput.value.startsWith('ㅁ')) {
                focusTargetInput.setSelectionRange(0, 1);
            }
        }
    }

    function renderMonthlyIncome() {
        renderIncomeSection('maple', mapleIncomeListEl, mapleMonthlyTotalEl);
        renderIncomeSection('planet', planetIncomeListEl, planetMonthlyTotalEl);
    }

    // 하단 결정석 합계(완료 vs 전체 예정) 계산 및 배너 업데이트
    function updateTotals() {
        let mapleDone = 0;
        let mapleTotal = 0;
        let planetDone = 0;
        let planetTotal = 0;

        characters.forEach(char => {
            char.tasks.forEach(task => {
                if (task.category === '보스') {
                    const numericPrice = parseInt(String(task.price || '0').replace(/[^0-9]/g, ''), 10) || 0;
                    if (char.game === 'planet') {
                        planetTotal += numericPrice;
                        if (task.checked) planetDone += numericPrice;
                    } else {
                        mapleTotal += numericPrice;
                        if (task.checked) mapleDone += numericPrice;
                    }
                }
            });
        });

        mapleDoneEl.textContent = mapleDone.toLocaleString();
        mapleTotalEl.textContent = mapleTotal.toLocaleString();
        planetDoneEl.textContent = planetDone.toLocaleString();
        planetTotalEl.textContent = planetTotal.toLocaleString();

        currentTotals = { mapleDone, planetDone };
        renderMonthlyIncome();
    }

    function updateCardProgress(card, char) {
        const total = char.tasks.length;
        const completed = char.tasks.filter(t => t.checked).length;
        const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

        const fill = card.querySelector('.progress-bar-fill');
        const text = card.querySelector('.progress-text');
        if (fill) fill.style.width = `${percent}%`;
        if (text) text.textContent = `${completed}/${total} 완료 (${percent}%)`;
    }

    // 일퀘 초기화
    resetDailyBtn.addEventListener('click', () => {
        if (confirm('주퀘와 보스를 제외한 나머지 항목(일퀘, 사냥, 기타 등)의 체크를 해제하시겠습니까?')) {
            characters.forEach(char => {
                char.tasks.forEach(task => {
                    if (task.category !== '주퀘' && task.category !== '보스') {
                        task.checked = false;
                    }
                });
            });
            saveData();
            render();
        }
    });

    // 주퀘·보스 초기화
    resetWeeklyBtn.addEventListener('click', () => {
        if (confirm('모든 캐릭터의 주퀘 및 보스 체크 표시를 해제하시겠습니까?')) {
            characters.forEach(char => {
                char.tasks.forEach(task => {
                    if (task.category === '주퀘' || task.category === '보스') {
                        task.checked = false;
                    }
                });
            });
            saveData();
            render();
        }
    });

    // 캐릭터 추가
    addCharacterBtn.addEventListener('click', () => {
        characters.push({
            id: Date.now(),
            name: '새 캐릭터',
            game: 'maple',
            tasks: [
                { id: Date.now() + 1, checked: false, category: '종류', partySize: '', text: '', price: '' }
            ]
        });
        saveData();
        render();
    });

    // 드래그 앤 드롭 상태 변수
    let draggedCharIndex = null;
    let draggedTaskInfo = null;

    // ===== 클릭 / Shift 범위 선택 / Ctrl 개별 선택 + Ctrl+C / Ctrl+V 복사·붙여넣기 =====
    let selectedTasks = [];
    let copiedTasks = [];
    let activeCharIndex = null;
    let lastSelectedAnchor = null;

    const isTaskSelected = (cIdx, tIdx) =>
        selectedTasks.some(s => s.charIndex === cIdx && s.taskIndex === tIdx);

    const syncSelectionUI = () => {
        document.querySelectorAll('.character-card').forEach(card => {
            const cIdx = Number(card.dataset.charIndex);
            card.classList.toggle('active-target', cIdx === activeCharIndex);
            card.querySelectorAll('.task-item').forEach((item, tIdx) => {
                item.classList.toggle('selected', isTaskSelected(cIdx, tIdx));
            });
        });
    };

    const clearSelection = () => {
        selectedTasks = [];
        lastSelectedAnchor = null;
        syncSelectionUI();
    };

    gridContainer.addEventListener('click', (e) => {
        const card = e.target.closest('.character-card');
        if (card) {
            activeCharIndex = Number(card.dataset.charIndex);
        }

        if (e.target.closest('input, select, button, .drag-handle, .game-toggle')) {
            syncSelectionUI();
            return;
        }

        const clickedTask = e.target.closest('.task-item');
        if (!clickedTask || !card) {
            clearSelection();
            return;
        }

        const cIdx = Number(card.dataset.charIndex);
        const tIdx = Array.from(card.querySelectorAll('.task-item')).indexOf(clickedTask);

        if (e.shiftKey && lastSelectedAnchor && lastSelectedAnchor.charIndex === cIdx) {
            const start = Math.min(lastSelectedAnchor.taskIndex, tIdx);
            const end = Math.max(lastSelectedAnchor.taskIndex, tIdx);
            selectedTasks = [];
            for (let i = start; i <= end; i++) {
                selectedTasks.push({ charIndex: cIdx, taskIndex: i });
            }
        } else if (e.ctrlKey || e.metaKey) {
            if (isTaskSelected(cIdx, tIdx)) {
                selectedTasks = selectedTasks.filter(s => !(s.charIndex === cIdx && s.taskIndex === tIdx));
            } else {
                selectedTasks.push({ charIndex: cIdx, taskIndex: tIdx });
            }
            lastSelectedAnchor = { charIndex: cIdx, taskIndex: tIdx };
        } else {
            selectedTasks = [{ charIndex: cIdx, taskIndex: tIdx }];
            lastSelectedAnchor = { charIndex: cIdx, taskIndex: tIdx };
        }

        syncSelectionUI();
    });

    document.addEventListener('keydown', (e) => {
        const tag = document.activeElement?.tagName;
        if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

        if (e.key === 'Escape') {
            clearSelection();
            return;
        }

        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'c') {
            if (selectedTasks.length === 0) return;
            e.preventDefault();
            const sorted = [...selectedTasks].sort(
                (a, b) => a.charIndex - b.charIndex || a.taskIndex - b.taskIndex
            );
            copiedTasks = sorted
                .map(({ charIndex, taskIndex }) => characters[charIndex]?.tasks[taskIndex])
                .filter(Boolean)
                .map(task => ({ ...task }));
            showToast(`${copiedTasks.length}개 항목 복사됨 (붙여넣을 캐릭터 클릭 후 Ctrl+V)`);
        }

        if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'v') {
            if (copiedTasks.length === 0) return;
            if (activeCharIndex === null || !characters[activeCharIndex]) {
                showToast('먼저 붙여넣을 캐릭터 카드를 클릭해 주세요.');
                return;
            }
            e.preventDefault();
            const now = Date.now();
            copiedTasks.forEach((task, idx) => {
                characters[activeCharIndex].tasks.push({
                    ...task,
                    id: now + idx + Math.random()
                });
            });
            saveData();
            render();
            showToast(`'${characters[activeCharIndex].name}'에 ${copiedTasks.length}개 항목 붙여넣기 완료`);
        }
    });

    function render() {
        const applyDiffStyle = (selectEl, diffValue) => {
            selectEl.classList.remove('diff-easy', 'diff-normal', 'diff-hard', 'diff-chaos', 'diff-extreme');
            const classMap = {
                '이지': 'diff-easy',
                '노멀': 'diff-normal',
                '하드': 'diff-hard',
                '카오스': 'diff-chaos',
                '익스트림': 'diff-extreme'
            };
            if (classMap[diffValue]) {
                selectEl.classList.add(classMap[diffValue]);
            }
        };

        const calcSplitPrice = (bossName, diff, partySize) => {
            const basePrice = MAPLE_BOSS_PRICES[bossName]?.[diff];
            if (basePrice === undefined) return '';
            const count = parseInt(partySize, 10) || 1;
            return String(Math.floor(basePrice / count));
        };

        const existingCards = gridContainer.querySelectorAll('.character-card');
        existingCards.forEach(card => card.remove());

        characters.forEach((char, charIndex) => {
            const card = document.createElement('div');
            card.className = `character-card ${char.game === 'planet' ? 'is-planet' : ''}`;
            card.draggable = true;
            card.dataset.charIndex = charIndex;

            card.addEventListener('dragstart', (e) => {
                if (e.target.classList.contains('task-item')) return;
                draggedCharIndex = charIndex;
                card.classList.add('dragging');
                e.dataTransfer.effectAllowed = 'move';
            });

            card.addEventListener('dragend', () => {
                card.classList.remove('dragging');
                draggedCharIndex = null;
            });

            card.addEventListener('dragover', (e) => {
                if (draggedCharIndex !== null && draggedCharIndex !== charIndex) {
                    e.preventDefault();
                }
            });

            card.addEventListener('drop', (e) => {
                if (draggedCharIndex !== null && draggedCharIndex !== charIndex) {
                    e.preventDefault();
                    const [movedChar] = characters.splice(draggedCharIndex, 1);
                    characters.splice(charIndex, 0, movedChar);
                    draggedCharIndex = null;
                    saveData();
                    render();
                }
            });

            const header = document.createElement('div');
            header.className = 'card-header';

            const dragHandle = document.createElement('span');
            dragHandle.className = 'drag-handle';
            dragHandle.textContent = '⋮⋮';
            dragHandle.title = '드래그하여 카드 위치 이동';

            const titleInput = document.createElement('input');
            titleInput.type = 'text';
            titleInput.className = 'char-title';
            titleInput.value = char.name;
            titleInput.placeholder = '캐릭터명 입력';
            titleInput.addEventListener('input', (e) => {
                characters[charIndex].name = e.target.value;
                saveData();
            });

            const gameToggle = document.createElement('div');
            gameToggle.className = `game-toggle ${char.game === 'planet' ? 'planet' : ''}`;
            gameToggle.title = '클릭하여 본메 / 플래닛 전환';
            gameToggle.innerHTML = `
                <div class="toggle-slider"></div>
                <span class="toggle-label maple-txt">본메</span>
                <span class="toggle-label planet-txt">플래닛</span>
            `;
            gameToggle.addEventListener('click', () => {
                characters[charIndex].game = characters[charIndex].game === 'planet' ? 'maple' : 'planet';
                saveData();
                render();
            });

            const deleteCharBtn = document.createElement('button');
            deleteCharBtn.className = 'delete-btn';
            deleteCharBtn.innerHTML = '×';
            deleteCharBtn.title = '캐릭터 삭제';
            deleteCharBtn.addEventListener('click', () => {
                if (confirm(`'${char.name}' 체크리스트를 삭제하시겠습니까?`)) {
                    characters.splice(charIndex, 1);
                    saveData();
                    render();
                }
            });

            header.appendChild(dragHandle);
            header.appendChild(titleInput);
            header.appendChild(gameToggle);
            header.appendChild(deleteCharBtn);

            const progressWrapper = document.createElement('div');
            progressWrapper.className = 'progress-wrapper';
            progressWrapper.innerHTML = `
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill"></div>
                </div>
                <span class="progress-text">0/0 완료</span>
            `;

            const taskList = document.createElement('div');
            taskList.className = 'task-list';

            char.tasks.forEach((task, taskIndex) => {
                const taskItem = document.createElement('div');
                taskItem.className = `task-item ${task.checked ? 'completed' : ''}`;
                taskItem.draggable = true;

                taskItem.addEventListener('dragstart', (e) => {
                    e.stopPropagation();
                    draggedTaskInfo = { charIndex, taskIndex };
                    taskItem.classList.add('dragging');
                    e.dataTransfer.effectAllowed = 'move';
                });

                taskItem.addEventListener('dragend', (e) => {
                    e.stopPropagation();
                    taskItem.classList.remove('dragging');
                    draggedTaskInfo = null;
                });

                taskItem.addEventListener('dragover', (e) => {
                    if (draggedTaskInfo && draggedTaskInfo.charIndex === charIndex && draggedTaskInfo.taskIndex !== taskIndex) {
                        e.preventDefault();
                        e.stopPropagation();
                    }
                });

                taskItem.addEventListener('drop', (e) => {
                    if (draggedTaskInfo && draggedTaskInfo.charIndex === charIndex && draggedTaskInfo.taskIndex !== taskIndex) {
                        e.preventDefault();
                        e.stopPropagation();
                        const [movedTask] = characters[charIndex].tasks.splice(draggedTaskInfo.taskIndex, 1);
                        characters[charIndex].tasks.splice(taskIndex, 0, movedTask);
                        draggedTaskInfo = null;
                        saveData();
                        render();
                    }
                });

                const taskHandle = document.createElement('span');
                taskHandle.className = 'drag-handle';
                taskHandle.textContent = '⋮';
                taskHandle.style.fontSize = '0.9rem';

                const checkbox = document.createElement('input');
                checkbox.type = 'checkbox';
                checkbox.className = 'task-checkbox';
                checkbox.checked = task.checked;
                checkbox.addEventListener('change', (e) => {
                    characters[charIndex].tasks[taskIndex].checked = e.target.checked;
                    taskItem.classList.toggle('completed', e.target.checked);
                    saveData();
                    updateCardProgress(card, characters[charIndex]);
                    updateTotals();
                });

                const categorySelect = document.createElement('select');
                categorySelect.className = 'task-category';
                ['종류', '보스', '일퀘', '주퀘', '사냥', '기타'].forEach(cat => {
                    const option = document.createElement('option');
                    option.value = cat;
                    option.textContent = cat;
                    if (task.category === cat) option.selected = true;
                    categorySelect.appendChild(option);
                });
                categorySelect.addEventListener('change', (e) => {
                    const nextCat = e.target.value;
                    characters[charIndex].tasks[taskIndex].category = nextCat;
                    if (nextCat !== '보스') {
                        characters[charIndex].tasks[taskIndex].bossName = '';
                        characters[charIndex].tasks[taskIndex].bossDifficulty = '';
                        characters[charIndex].tasks[taskIndex].partySize = '';
                    }
                    saveData();
                    render();
                });

                const textInput = document.createElement('input');
                textInput.type = 'text';
                textInput.className = 'task-text';
                textInput.value = task.text;
                textInput.placeholder = task.category === '보스' ? '보스/메모 직접 입력' : '할 일 입력';
                textInput.addEventListener('input', (e) => {
                    characters[charIndex].tasks[taskIndex].text = e.target.value;
                    saveData();
                });

                taskItem.appendChild(taskHandle);
                taskItem.appendChild(checkbox);
                taskItem.appendChild(categorySelect);

                if (task.category === '보스' && char.game !== 'planet') {
                    const bossSelect = document.createElement('select');
                    bossSelect.className = 'task-category boss-select';

                    const defaultOpt = document.createElement('option');
                    defaultOpt.value = '';
                    defaultOpt.textContent = '보스';
                    bossSelect.appendChild(defaultOpt);

                    MAPLE_BOSS_NAMES.forEach(name => {
                        const opt = document.createElement('option');
                        opt.value = name;
                        opt.textContent = name;
                        if (task.bossName === name) opt.selected = true;
                        bossSelect.appendChild(opt);
                    });

                    const etcOpt = document.createElement('option');
                    etcOpt.value = '기타';
                    etcOpt.textContent = '기타';
                    if (task.bossName === '기타') etcOpt.selected = true;
                    bossSelect.appendChild(etcOpt);

                    const diffSelect = document.createElement('select');
                    diffSelect.className = 'task-category diff-select';

                    const rebuildDifficulties = (bossName, keepDiff) => {
                        applyDiffStyle(diffSelect, task.bossDifficulty || '');

                        diffSelect.innerHTML = '';
                        const diffs = MAPLE_BOSS_PRICES[bossName] ? Object.keys(MAPLE_BOSS_PRICES[bossName]) : [];
                        const placeholderOpt = document.createElement('option');
                        placeholderOpt.value = '';
                        placeholderOpt.textContent = '난이도';
                        diffSelect.appendChild(placeholderOpt);

                        diffs.forEach(diff => {
                            const opt = document.createElement('option');
                            opt.value = diff;
                            opt.textContent = diff;
                            if (keepDiff === diff) opt.selected = true;
                            diffSelect.appendChild(opt);
                        });
                    };

                    rebuildDifficulties(task.bossName || '', task.bossDifficulty || '');

                    bossSelect.addEventListener('change', (e) => {
                        const chosen = e.target.value;
                        const t = characters[charIndex].tasks[taskIndex];
                        t.bossName = chosen;
                        t.bossDifficulty = '';

                        if (chosen === '기타') {
                            t.text = '';
                        } else if (chosen) {
                            const diffs = Object.keys(MAPLE_BOSS_PRICES[chosen] || {});
                            const firstDiff = diffs[0] || '';
                            t.bossDifficulty = firstDiff;
                            t.text = firstDiff ? `${chosen} ${firstDiff}` : chosen;
                            t.price = firstDiff ? calcSplitPrice(chosen, firstDiff, t.partySize) : '';
                        } else {
                            t.text = '';
                            t.price = '';
                        }

                        saveData();
                        render();
                    });

                    diffSelect.addEventListener('change', (e) => {
                        const diff = e.target.value;
                        const t = characters[charIndex].tasks[taskIndex];
                        t.bossDifficulty = diff;
                        if (t.bossName && diff && MAPLE_BOSS_PRICES[t.bossName]?.[diff] !== undefined) {
                            t.text = `${t.bossName} ${diff}`;
                            t.price = calcSplitPrice(t.bossName, diff, t.partySize);
                        }
                        saveData();
                        render();
                    });

                    taskItem.appendChild(bossSelect);

                    if (task.bossName === '기타') {
                        taskItem.appendChild(textInput);
                    } else {
                        taskItem.appendChild(diffSelect);
                    }

                    // 인원 스크롤 선택 (결정석 가격 좌측, 기본 '인원', 최대 6인)
                    const partySelect = document.createElement('select');
                    partySelect.className = 'task-category party-select';

                    const defaultPartyOpt = document.createElement('option');
                    defaultPartyOpt.value = '';
                    defaultPartyOpt.textContent = '인원';
                    partySelect.appendChild(defaultPartyOpt);

                    for (let i = 1; i <= 6; i++) {
                        const opt = document.createElement('option');
                        opt.value = String(i);
                        opt.textContent = `${i}인`;
                        if (String(task.partySize || '') === String(i)) opt.selected = true;
                        partySelect.appendChild(opt);
                    }

                    partySelect.addEventListener('change', (e) => {
                        const nextParty = e.target.value;
                        const t = characters[charIndex].tasks[taskIndex];
                        t.partySize = nextParty;

                        if (
                            t.bossName &&
                            t.bossName !== '기타' &&
                            t.bossDifficulty &&
                            MAPLE_BOSS_PRICES[t.bossName]?.[t.bossDifficulty] !== undefined
                        ) {
                            t.price = calcSplitPrice(t.bossName, t.bossDifficulty, nextParty);
                        }

                        saveData();
                        render();
                    });

                    taskItem.appendChild(partySelect);

                    const priceInput = document.createElement('input');
                    priceInput.type = 'text';
                    priceInput.className = 'task-price';
                    const rawPrice = String(task.price || '').replace(/[^0-9]/g, '');
                    priceInput.value = rawPrice ? parseInt(rawPrice, 10).toLocaleString() : '';
                    priceInput.placeholder = '결정석 가격';
                    priceInput.addEventListener('input', (e) => {
                        const raw = e.target.value.replace(/[^0-9]/g, '');
                        characters[charIndex].tasks[taskIndex].price = raw;
                        e.target.value = raw ? parseInt(raw, 10).toLocaleString() : '';
                        saveData();
                        updateTotals();
                    });
                    taskItem.appendChild(priceInput);
                } else {
                    taskItem.appendChild(textInput);
                    if (task.category === '보스') {
                        const priceInput = document.createElement('input');
                        priceInput.type = 'text';
                        priceInput.className = 'task-price';
                        const rawPrice = String(task.price || '').replace(/[^0-9]/g, '');
                        priceInput.value = rawPrice ? parseInt(rawPrice, 10).toLocaleString() : '';
                        priceInput.placeholder = '결정석 가격';
                        priceInput.addEventListener('input', (e) => {
                            const raw = e.target.value.replace(/[^0-9]/g, '');
                            characters[charIndex].tasks[taskIndex].price = raw;
                            e.target.value = raw ? parseInt(raw, 10).toLocaleString() : '';
                            saveData();
                            updateTotals();
                        });
                        taskItem.appendChild(priceInput);
                    }
                }

                const deleteTaskBtn = document.createElement('button');
                deleteTaskBtn.className = 'delete-btn';
                deleteTaskBtn.innerHTML = '×';
                deleteTaskBtn.title = '항목 삭제';
                deleteTaskBtn.addEventListener('click', () => {
                    characters[charIndex].tasks.splice(taskIndex, 1);
                    saveData();
                    render();
                });

                taskItem.appendChild(deleteTaskBtn);
                taskList.appendChild(taskItem);
            });

            const addTaskBtn = document.createElement('button');
            addTaskBtn.className = 'add-task-btn';
            addTaskBtn.textContent = '+ 체크리스트 추가';
            addTaskBtn.addEventListener('click', () => {
                characters[charIndex].tasks.push({
                    id: Date.now(),
                    checked: false,
                    category: '종류',
                    bossName: '',
                    bossDifficulty: '',
                    partySize: '',
                    text: '',
                    price: ''
                });
                saveData();
                render();
            });

            card.appendChild(header);
            card.appendChild(progressWrapper);
            card.appendChild(taskList);
            card.appendChild(addTaskBtn);

            updateCardProgress(card, char);
            gridContainer.insertBefore(card, addCharacterBtn);
        });

        updateTotals();
        syncSelectionUI();
    }

    initSortSelectors();
    render();
});

// 캐시 초기화 및 강력 새로고침 버튼 이벤트
const resetCacheBtn = document.getElementById('resetCacheBtn');
if (resetCacheBtn) {
    resetCacheBtn.addEventListener('click', () => {
        const isConfirmed = confirm(
            '주의: 저장된 모든 데이터가 초기화됩니다.\n캐시를 초기화하고 강력 새로고침하시겠습니까?'
        );
        if (isConfirmed) {
            localStorage.clear();
            location.reload(true);
        }
    });
}

const updateResetBtnPosition = () => {
    const footer = document.querySelector('.summary-banner');
    const resetBtn = document.getElementById('resetCacheBtn');
    if (footer && resetBtn) {
        resetBtn.style.bottom = `${footer.offsetHeight + 12}px`;
    }
};

window.addEventListener('resize', updateResetBtnPosition);
window.addEventListener('load', updateResetBtnPosition);
updateResetBtnPosition();
