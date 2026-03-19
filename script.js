let cows = JSON.parse(localStorage.getItem('cows_v12')) || [];
let currentOwner = "";
let currentCowId = null;

// Функсияи вақти ҳозира барои календар
function setNow(id) {
    const now = new Date();
    now.setMinutes(now.getMinutes() - now.getTimezoneOffset());
    const val = now.toISOString().slice(0, 16);
    if(document.getElementById(id)) document.getElementById(id).value = val;
}

window.onload = () => {
    setNow('regTimeManual');
    renderMain();
};

// ТУГМАИ НАЗАД (Телефони мобилӣ)
window.onpopstate = () => {
    document.querySelectorAll('.modal').forEach(m => m.style.display = 'none');
};

function save() { 
    localStorage.setItem('cows_v12', JSON.stringify(cows)); 
    updateDashboard(); 
}

function addCow() {
    const name = document.getElementById('ownerName').value.trim();
    const phone = document.getElementById('ownerPhone').value.trim();
    const info = document.getElementById('cowInfo').value.trim();
    const time = document.getElementById('regTimeManual').value.replace('T', ' ');

    if (!name || !info) return alert("Ном ва маълумотро пур кунед!");

    cows.push({
        id: Date.now(),
        name, phones: [phone || "Бе номер"], info,
        regTime: time, archiveTime: null,
        payments: [], photos: [], deleted: false
    });

    save();
    document.getElementById('cowInfo').value = '';
    renderMain();
}

function renderMain() {
    const container = document.getElementById('mainList');
    const search = document.getElementById('searchInput').value.toLowerCase();
    container.innerHTML = '';
    const active = cows.filter(c => !c.deleted && c.name.toLowerCase().includes(search));
    const owners = [...new Set(active.map(c => c.name))];

    owners.reverse().forEach(owner => {
        const count = active.filter(c => c.name === owner).length;
        container.innerHTML += `
            <div class="owner-card" onclick="openModal('${owner}')">
                <b>👤 ${owner}</b>
                <span>Пода: ${count} сар</span>
            </div>`;
    });
    updateDashboard();
}

function openModal(name) {
  window.history.pushState({ modalOpen: true }, "");
    currentOwner = name;
    document.getElementById('ownerModal').style.display = 'block';
    document.getElementById('modalTitle').innerText = name;
    window.history.pushState({m:1}, "");
    renderDetails();
}

function renderDetails() {
    const activeDiv = document.getElementById('activeCows');
    const archiveDiv = document.getElementById('archivedCows');
    activeDiv.innerHTML = ''; archiveDiv.innerHTML = '';
    
    const ownerData = cows.filter(c => c.name === currentOwner);
    document.getElementById('modalPhones').innerHTML = ownerData[0].phones.map(p => `<div>📞 ${p}</div>`).join('');

    ownerData.forEach(cow => {
        const photosHtml = cow.photos.map(src => `<img src="${src}" class="cow-img" onclick="openImageViewer('${src}')">`).join('');

        const lastPay = cow.payments.length > 0 ? cow.payments[cow.payments.length-1].month : "Нест";
        
        const itemHtml = `
            <div class="cow-box ${cow.deleted ? 'archived' : ''}">
                <b>🐄 ${cow.info}</b>
                <div class="cow-gallery">${photosHtml}</div>
                <button class="btn-sm" style="background:#4b5563; width:100%; margin:5px 0;" onclick="triggerPhoto(${cow.id})">📸 Сурат +</button>
                <div style="color:var(--success); font-size:12px;">Пардохт: ${lastPay}</div>
                <div class="time-info">🕒 Омад: ${cow.regTime}</div>
                ${cow.deleted ? `<div class="time-info" style="color:var(--danger)">📦 Бурд: ${cow.archiveTime}</div>` : ''}
                <div class="actions">
                    <button class="btn-sm btn-pay" onclick="openPayModal(${cow.id})">сум</button>
                    ${!cow.deleted ? `<button class="btn-sm btn-burn" onclick="openArchiveModal(${cow.id})">Бурд</button>` : 
                    `<button class="btn-sm btn-del" onclick="deleteCow(${cow.id})">Тоза</button>`}
                </div>
            </div>`;
        if (cow.deleted) archiveDiv.innerHTML += itemHtml; else activeDiv.innerHTML += itemHtml;
    });
}

function triggerPhoto(id) { currentCowId = id; document.getElementById('extraPhotoInput').click(); }

function handleExtraPhoto(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => {
            const cow = cows.find(c => c.id === currentCowId);
            cow.photos.push(e.target.result);
            save(); renderDetails();
        };
        reader.readAsDataURL(input.files[0]);
    }
}

function addNewPhone() {
    const p = prompt("Номери навро нависед:");
    if (p) {
        cows.filter(c => c.name === currentOwner).forEach(c => c.phones.push(p));
        save(); renderDetails();
    }
}

function openPayModal(id) {
  window.history.pushState({ modalOpen: true }, "");
    currentCowId = id;
    document.getElementById('payModal').style.display = 'block';
    setNow('payDateManual');
    const cow = cows.find(c => c.id === id);
    document.getElementById('payCowTitle').innerText = cow.info;
    renderHistory(cow);
}

function submitPayment() {
    const time = document.getElementById('payDateManual').value.replace('T', ' ');
    const month = document.getElementById('payMonth').value;
    const amount = document.getElementById('payAmount').value + "с";
    const cow = cows.find(c => c.id === currentCowId);
    cow.payments.push({month, amount, date: time});
    save(); renderHistory(cow); alert("Захира шуд!");
}

function renderHistory(cow) {
    const list = document.getElementById('paymentHistoryList');
    list.innerHTML = cow.payments.slice().reverse().map(p => `
        <div class="pay-item"><span>${p.month} (${p.date})</span><b>${p.amount}</b></div>
    `).join('');
}

function openArchiveModal(id) {
    currentCowId = id;
    document.getElementById('archiveModal').style.display = 'block';
    setNow('archiveDateManual');
}

function confirmMoveToArchive() {
    const time = document.getElementById('archiveDateManual').value.replace('T', ' ');
    const cow = cows.find(c => c.id === currentCowId);
    cow.deleted = true; cow.archiveTime = time;
    save(); closeArchiveModal(); renderDetails();
}

function closePayModal() { document.getElementById('payModal').style.display = 'none'; renderDetails(); }
function closeArchiveModal() { document.getElementById('archiveModal').style.display = 'none'; }
function closeModal() { document.getElementById('ownerModal').style.display = 'none'; }
function updateDashboard() {
    document.getElementById('totalOwners').innerText = [...new Set(cows.filter(c=>!c.deleted).map(c=>c.name))].length;
    document.getElementById('totalCows').innerText = cows.filter(c=>!c.deleted).length;
}
function deleteCow(id) { if(confirm("Тоза карда шавад?")) { cows = cows.filter(c=>c.id!==id); save(); renderDetails(); } }
function openImageViewer(src) {
    const modal = document.getElementById('imageModal');
    const fullImg = document.getElementById('fullImage');
    fullImg.src = src;
    modal.style.display = 'flex';
}

function closeImageViewer() {
    document.getElementById('imageModal').style.display = 'none';
}
window.onpopstate = function(event) {
    // Рӯйхати ҳамаи тирезаҳои модалӣ
    const modals = [
        document.getElementById('ownerModal'),
        document.getElementById('payModal'),
        document.getElementById('archiveModal'),
        document.getElementById('imageModal')
    ];

    modals.forEach(modal => {
        if (modal && modal.style.display === 'block' || (modal && modal.id === 'imageModal' && modal.style.display === 'flex')) {
            modal.style.display = 'none';
        }
    });
};
// Тағирёбандаҳо барои пайгирии ҳаракати ангушт
let touchStart = 0;

window.addEventListener('touchstart', e => {
    touchStart = e.targetTouches[0].screenY;
}, false);

window.addEventListener('touchmove', e => {
    const touchMove = e.targetTouches[0].screenY;
    const refreshIcon = document.getElementById('refresh-icon');
    
    // Агар саҳифа дар боло бошад ва ба поён кашем
    if (window.scrollY === 0 && touchMove > touchStart) {
        const distance = touchMove - touchStart;
        if (distance > 50) {
            refreshIcon.style.display = 'flex';
            refreshIcon.style.top = '10px'; // Нишон додани чархак
        }
    }
}, false);

window.addEventListener('touchend', e => {
    const touchEnd = e.changedTouches[0].screenY;
    const refreshIcon = document.getElementById('refresh-icon');

    if (window.scrollY === 0 && touchEnd - touchStart > 150) {
        // Навсозии саҳифа
        location.reload();
    } else {
        // Пинҳон кардани чархак агар кашидан кам бошад
        refreshIcon.style.top = '-50px';
        setTimeout(() => { refreshIcon.style.display = 'none'; }, 200);
    }
}, false);
function updateDatalist() {
    const dataList = document.getElementById('ownersData');
    const input = document.getElementById('ownerName').value.toLowerCase();
    
    // Гирифтани номҳои бетакрор
    const uniqueOwners = [...new Set(cows.map(c => c.name))];
    
    // Танҳо он номҳое, ки ба ҳарфи навиштаи мо мувофиқанд
    const filtered = uniqueOwners.filter(name => name.toLowerCase().startsWith(input));

    dataList.innerHTML = filtered
        .map(name => `<option value="${name}">`)
        .join('');
}
function showSuggestions() {
    const input = document.getElementById('ownerName');
    const box = document.getElementById('suggestionsBox');
    const val = input.value.toLowerCase();
    
    if (!val) { box.style.display = 'none'; return; }

    // Гирифтани номҳои бетакрор аз база
    const uniqueOwners = [...new Set(cows.map(c => c.name))];
    const filtered = uniqueOwners.filter(name => name.toLowerCase().includes(val));

    if (filtered.length > 0) {
        box.innerHTML = filtered.map(name => `
            <div class="suggestion-item" onclick="selectName('${name}')">${name}</div>
        `).join('');
        box.style.display = 'block';
    } else {
        box.style.display = 'none';
    }
}

function selectName(name) {
    document.getElementById('ownerName').value = name;
    document.getElementById('suggestionsBox').style.display = 'none';
}

// Пинҳон кардани рӯйхат вақте ки дар дигар ҷой клик мешавад
document.addEventListener('click', function(e) {
    if (e.target.id !== 'ownerName') {
        document.getElementById('suggestionsBox').style.display = 'none';
    }
});
