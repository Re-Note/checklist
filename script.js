document.addEventListener('DOMContentLoaded', () => {
    const gridContainer = document.getElementById('grid-container');
    const addCharacterBtn = document.getElementById('add-character-btn');
    const themeToggle = document.getElementById('theme-toggle');
    const resetDailyBtn = document.getElementById('reset-daily-btn');
    const resetWeeklyBtn = document.getElementById('reset-weekly-btn');
    const mapleTotalEl = document.getElementById('maple-total');
    const planetTotalEl = document.getElementById('planet-total');

    const STORAGE_KEY = 'maple_checklist_data_v2';
    const THEME_KEY = 'maple_checklist_theme';

    // 초기 데이터 불러오기 (기존 데이터가 없거나 v1이면 기본 예시 생성)
    let characters = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [
        {
            id: Date.now(),
            name: '메모리노트 (예시)',
            game: 'maple', // 'maple' (본메) 또는 'planet' (플래닛)
            tasks: [
                { id: Date.now() + 1, checked: false, category: '일퀘', text: '아케인 리버 일일 퀘스트', price: '' },
                { id: Date.now() + 2, checked: true, category: '보스', text: '하드 스데미', price: '100000000' }
            ]
        }
    ];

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

    function saveData() {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(characters));
    }

    // 하단 결정석 합계 계산 및 배너 업데이트
    function updateTotals() {
        let mapleSum = 0;
        let planetSum = 0;

        characters.forEach(char => {
            char.tasks.forEach(task => {
                if (task.category === '보스' && task.checked) {
                    const numericPrice = parseInt(String(task.price || '0').replace(/[^0-9]/g, ''), 10) || 0;
                    if (char.game === 'planet') {
                        planetSum += numericPrice;
                    } else {
                        mapleSum += numericPrice;
                    }
                }
            });
        });

        mapleTotalEl.textContent = mapleSum.toLocaleString();
        planetTotalEl.textContent = planetSum.toLocaleString();
    }

    // 개별 캐릭터 진행률 UI만 빠르게 업데이트하는 함수
    function updateCardProgress(card, char) {
        const total = char.tasks.length;
        const completed = char.tasks.filter(t => t.checked).length;
        const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

        const fill = card.querySelector('.progress-bar-fill');
        const text = card.querySelector('.progress-text');
        if (fill) fill.style.width = `${percent}%`;
        if (text) text.textContent = `${completed}/${total} 완료 (${percent}%)`;
    }

    // 일퀘 초기화 (주퀘, 보스 제외)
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
                { id: Date.now() + 1, checked: false, category: '종류', text: '', price: '' }
            ]
        });
        saveData();
        render();
    });

    // 드래그 앤 드롭 상태 변수
    let draggedCharIndex = null;
    let draggedTaskInfo = null; // { charIndex, taskIndex }

    function render() {
        const existingCards = gridContainer.querySelectorAll('.character-card');
        existingCards.forEach(card => card.remove());

        characters.forEach((char, charIndex) => {
            const card = document.createElement('div');
            card.className = `character-card ${char.game === 'planet' ? 'is-planet' : ''}`;
            card.draggable = true;
            card.dataset.charIndex = charIndex;

            // --- 카드 드래그 앤 드롭 이벤트 ---
            card.addEventListener('dragstart', (e) => {
                // 내부 task를 드래그 중일 때는 카드 드래그 무시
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

            // --- 1. 카드 헤더 (드래그 핸들 + 제목 + 본메/플래닛 스위치 + 삭제 버튼) ---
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

            // 본메 / 플래닛 좌우 슬라이드 토글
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

            // --- 2. 진행률 바 ---
            const progressWrapper = document.createElement('div');
            progressWrapper.className = 'progress-wrapper';
            progressWrapper.innerHTML = `
                <div class="progress-bar-bg">
                    <div class="progress-bar-fill"></div>
                </div>
                <span class="progress-text">0/0 완료</span>
            `;

            // --- 3. 체크리스트 목록 ---
            const taskList = document.createElement('div');
            taskList.className = 'task-list';

            char.tasks.forEach((task, taskIndex) => {
                const taskItem = document.createElement('div');
                taskItem.className = `task-item ${task.checked ? 'completed' : ''}`;
                taskItem.draggable = true;

                // 항목 드래그 앤 드롭 (같은 캐릭터 내에서 순서 변경)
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

                // 체크박스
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

                // 종류 선택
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
                    characters[charIndex].tasks[taskIndex].category = e.target.value;
                    saveData();
                    render(); // 보스 선택 시 가격 입력칸 표시/숨김을 위해 재렌더링
                });

                // 내용 입력
                const textInput = document.createElement('input');
                textInput.type = 'text';
                textInput.className = 'task-text';
                textInput.value = task.text;
                textInput.placeholder = '할 일 입력';
                textInput.addEventListener('input', (e) => {
                    characters[charIndex].tasks[taskIndex].text = e.target.value;
                    saveData();
                });

                taskItem.appendChild(taskHandle);
                taskItem.appendChild(checkbox);
                taskItem.appendChild(categorySelect);
                taskItem.appendChild(textInput);

                // 종류가 '보스'일 때만 우측에 결정석 가격 입력칸 추가
                if (task.category === '보스') {
                    const priceInput = document.createElement('input');
                    priceInput.type = 'text';
                    priceInput.className = 'task-price';
                    priceInput.value = task.price || '';
                    priceInput.placeholder = '결정석 가격';
                    priceInput.addEventListener('input', (e) => {
                        // 숫자만 남기기 (콤마 등은 계산 시 자동 처리)
                        const raw = e.target.value.replace(/[^0-9]/g, '');
                        characters[charIndex].tasks[taskIndex].price = raw;
                        e.target.value = raw ? parseInt(raw, 10).toLocaleString() : '';
                        saveData();
                        updateTotals();
                    });
                    // 초기 로드 시 콤마 포맷팅
                    if (priceInput.value) {
                        const raw = priceInput.value.replace(/[^0-9]/g, '');
                        priceInput.value = raw ? parseInt(raw, 10).toLocaleString() : '';
                    }
                    taskItem.appendChild(priceInput);
                }

                // 삭제 버튼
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

            // 체크리스트 추가 버튼
            const addTaskBtn = document.createElement('button');
            addTaskBtn.className = 'add-task-btn';
            addTaskBtn.textContent = '+ 체크리스트 추가';
            addTaskBtn.addEventListener('click', () => {
                characters[charIndex].tasks.push({
                    id: Date.now(),
                    checked: false,
                    category: '종류',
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
    }

    render();
});
