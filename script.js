/* ================= PAGE STATE ================= */
let currentPage = Number(localStorage.getItem('currentPage')) || 1;
const totalPages = 12;

/* ================= AUDIO FILES SETUP ================= */
// هنا الكود يدور على الصوت جنب ملف الـ HTML علطول (بدون مجلد audio)
const pageAudios = {
    1: "image/page1.mp3",
    2: "image/page2.mp3",
    3: "image/page3.mp3",
    4: "image/page4.mp3",
    5: "image/page5.mp3",
    6: "image/page6.mp3",
    7: "image/page7.mp3",
    8: "image/page8.mp3",
    9: "image/page9.mp3"
};

// ملفات اللعبة أيضاً بجانب الـ HTML
const sfxCorrect = new Audio('correct.mp3');
const sfxWrong = new Audio('wrong.mp3');

let currentAudioPlayer = null;
let isMuted = false;

/* ================= INIT ================= */
window.addEventListener('load', () => {
    for (let i = 1; i < currentPage; i++) {
        document.getElementById(`p${i}`).classList.add('flipped');
    }
    updateNavButtons();
    setTimeout(() => {
        triggerPageAnimations();
    }, 600);
});

/* ================= START BUTTON ACTION ================= */
function startJourney() {
    flipNext();
}

/* ================= PAGE FLIP ================= */
function flipNext() {
    if (currentPage < totalPages) {
        document.getElementById(`p${currentPage}`).classList.add('flipped');
        currentPage++;
        persistPage();
        updateNavButtons();
        speakPageText(); 
        triggerPageAnimations(); 
    }
}

function flipPrev() {
    if (currentPage > 1) {
        currentPage--;
        document.getElementById(`p${currentPage}`).classList.remove('flipped');
        persistPage();
        updateNavButtons();
        speakPageText();
        triggerPageAnimations();
    }
}

/* ================= ANIMATIONS ================= */
function triggerPageAnimations() {
    document.querySelectorAll('h2, p').forEach(el => {
        if(!el.closest('#p1')) { 
            el.classList.remove('animate-title', 'animate-text');
            el.style.opacity = '0';
        }
    });

    const activePage = document.getElementById(`p${currentPage}`);
    if (activePage && currentPage !== 1) {
        const title = activePage.querySelector('h2');
        const paragraph = activePage.querySelector('p');

        setTimeout(() => {
            if (title) title.classList.add('animate-title');
            if (paragraph) paragraph.classList.add('animate-text');
        }, 100);
    }
}

function persistPage() {
    localStorage.setItem('currentPage', currentPage);
}

function updateNavButtons() {
    document.querySelector('.prev-btn').style.display = currentPage === 1 ? 'none' : 'flex';
    document.querySelector('.next-btn').style.display = currentPage === totalPages ? 'none' : 'flex';
}

/* ================= SOUND CONTROL ================= */
function toggleSound() {
    isMuted = !isMuted;
    document.getElementById('soundIcon').className =
        isMuted ? 'fas fa-volume-mute' : 'fas fa-volume-up';
    
    if (isMuted && currentAudioPlayer) {
        currentAudioPlayer.pause();
    } else if (!isMuted) {
        speakPageText();
    }
}

function speakPageText() {
    if (currentAudioPlayer) {
        currentAudioPlayer.pause();
        currentAudioPlayer.currentTime = 0;
    }

    if (isMuted || currentPage === 1) return;

    const audioSrc = pageAudios[currentPage];

    if (audioSrc) {
        currentAudioPlayer = new Audio(audioSrc);
        
        var playPromise = currentAudioPlayer.play();

        if (playPromise !== undefined) {
            playPromise.then(_ => {
            })
            .catch(error => {
                console.log("Audio Play Error: " + error);
            });
        }
    }
}

/* ================= THEME ================= */
function toggleTheme() {
    const body = document.body;
    if (body.hasAttribute('data-theme')) {
        body.removeAttribute('data-theme');
        document.getElementById('themeIcon').className = 'fas fa-moon';
    } else {
        body.setAttribute('data-theme', 'dark');
        document.getElementById('themeIcon').className = 'fas fa-sun';
    }
}

/* ================= MODALS ================= */
function openModal(id) {
    if (currentAudioPlayer) currentAudioPlayer.pause();
    document.getElementById(id).style.display = 'flex';
    document.body.style.overflow = 'hidden';
}

function closeModal(id) {
    document.getElementById(id).style.display = 'none';
    document.body.style.overflow = 'hidden';
}

window.onclick = e => {
    if (e.target.classList.contains('modal')) {
        closeModal(e.target.id);
    }
};

/* ================= GAME ================= */
let score = 0;
const totalItems = 8;
const items = document.querySelectorAll('.game-item');
const bins = document.querySelectorAll('.game-bin');
let draggedItem = null;

items.forEach(item => {
    item.addEventListener('dragstart', e => {
        e.dataTransfer.setData('type', item.dataset.type);
        e.dataTransfer.setData('id', [...items].indexOf(item));
        setTimeout(() => item.style.opacity = '0.5', 0);
    });

    item.addEventListener('dragend', () => item.style.opacity = '1');

    item.addEventListener('touchstart', e => {
        e.preventDefault();
        draggedItem = item;
        item.style.opacity = '0.7';
        item.style.position = 'absolute';
        item.style.zIndex = 1000;
    }, { passive: false });

    item.addEventListener('touchmove', e => {
        if (!draggedItem) return;
        const t = e.touches[0];
        const r = document.querySelector('.game-area').getBoundingClientRect();
        item.style.left = (t.clientX - r.left - 35) + 'px';
        item.style.top = (t.clientY - r.top - 35) + 'px';
    }, { passive: false });

    item.addEventListener('touchend', e => {
        item.style.opacity = '1';
        item.style.display = 'none';
        const t = e.changedTouches[0];
        const el = document.elementFromPoint(t.clientX, t.clientY);
        item.style.display = 'flex';
        const bin = el?.closest('.game-bin');
        if (bin) checkDrop(bin, item);
        item.style.position = 'static';
        item.style.zIndex = 'auto';
        draggedItem = null;
    });
});

bins.forEach(bin => {
    bin.addEventListener('dragover', e => {
        e.preventDefault();
        bin.classList.add('hovered');
    });
    bin.addEventListener('dragleave', () => bin.classList.remove('hovered'));
    bin.addEventListener('drop', e => {
        e.preventDefault();
        bin.classList.remove('hovered');
        const id = e.dataTransfer.getData('id');
        checkDrop(bin, items[id]);
    });
});

function checkDrop(bin, item) {
    if (item.dataset.type === bin.dataset.type) {
        if(!isMuted) { sfxCorrect.currentTime=0; sfxCorrect.play(); }

        item.classList.add('sorted');
        score++;
        document.getElementById('scoreVal').innerText = score;
        if (score === totalItems) {
            setTimeout(() => {
                document.getElementById('activeGame').style.display = 'none';
                document.getElementById('winMsg').style.display = 'flex';
            }, 500);
        }
    } else {
        if(!isMuted) { sfxWrong.currentTime=0; sfxWrong.play(); }

        item.classList.add('shake-anim');
        setTimeout(() => item.classList.remove('shake-anim'), 400);
    }
}

function resetGame() {
    score = 0;
    document.getElementById('scoreVal').innerText = score;
    items.forEach(i => i.classList.remove('sorted'));
    document.getElementById('activeGame').style.display = 'block';
    document.getElementById('winMsg').style.display = 'none';
}