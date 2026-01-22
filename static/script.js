// DOM Elements
const dropZone = document.getElementById('drop-zone');
const fileInput = document.getElementById('file-input');
const fileInfo = document.getElementById('file-info');
const fileName = document.getElementById('file-name');
const removeFileBtn = document.getElementById('remove-file');
const numCardsInput = document.getElementById('num-cards');
const generateBtn = document.getElementById('generate-btn');

const uploadSection = document.getElementById('upload-section');
const loadingSection = document.getElementById('loading-section');
const flashcardSection = document.getElementById('flashcard-section');
const errorMessage = document.getElementById('error-message');

const progressFill = document.getElementById('progress-fill');
const scoreEl = document.getElementById('score');
const totalEl = document.getElementById('total');
const currentCardEl = document.getElementById('current-card');
const totalCardsEl = document.getElementById('total-cards');
const questionText = document.getElementById('question-text');
const optionsContainer = document.getElementById('options');
const prevBtn = document.getElementById('prev-btn');
const nextBtn = document.getElementById('next-btn');
const restartBtn = document.getElementById('restart-btn');

const resultsSection = document.getElementById('results-section');
const resultPercentage = document.getElementById('result-percentage');
const resultScore = document.getElementById('result-score');
const resultTime = document.getElementById('result-time');
const resultsMessage = document.getElementById('results-message');
const circleProgress = document.getElementById('circle-progress');
const tryAgainBtn = document.getElementById('try-again-btn');
const newFileBtn = document.getElementById('new-file-btn');

const searchToggle = document.getElementById('search-toggle');
const searchContainer = document.getElementById('search-container');
const searchInput = document.getElementById('search-input');
const searchResults = document.getElementById('search-results');

const aiToggle = document.getElementById('ai-toggle');
const aiPanel = document.getElementById('ai-panel');
const aiClose = document.getElementById('ai-close');
const aiMessages = document.getElementById('ai-messages');
const aiInput = document.getElementById('ai-input');
const aiSend = document.getElementById('ai-send');

// State
let uploadedContent = null;
let flashcards = [];
let currentIndex = 0;
let score = 0;
let answered = [];
let startTime = null;

// File Upload Handling
dropZone.addEventListener('click', () => fileInput.click());

dropZone.addEventListener('dragover', (e) => {
    e.preventDefault();
    dropZone.classList.add('drag-over');
});

dropZone.addEventListener('dragleave', () => {
    dropZone.classList.remove('drag-over');
});

dropZone.addEventListener('drop', (e) => {
    e.preventDefault();
    dropZone.classList.remove('drag-over');
    const files = e.dataTransfer.files;
    if (files.length > 0) {
        handleFile(files[0]);
    }
});

fileInput.addEventListener('change', (e) => {
    if (e.target.files.length > 0) {
        handleFile(e.target.files[0]);
    }
});

removeFileBtn.addEventListener('click', () => {
    resetUpload();
});

async function handleFile(file) {
    const formData = new FormData();
    formData.append('file', file);

    showError(null);

    try {
        const response = await fetch('/upload', {
            method: 'POST',
            body: formData
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Upload failed');
        }

        uploadedContent = data.content;
        fileName.textContent = data.filename;
        fileInfo.classList.remove('hidden');
        dropZone.classList.add('hidden');
        generateBtn.disabled = false;

    } catch (error) {
        showError(error.message);
        resetUpload();
    }
}

function resetUpload() {
    uploadedContent = null;
    fileInput.value = '';
    fileInfo.classList.add('hidden');
    dropZone.classList.remove('hidden');
    generateBtn.disabled = true;
}

// Generate Flashcards
generateBtn.addEventListener('click', async () => {
    if (!uploadedContent) return;

    showSection('loading');
    showError(null);

    try {
        const response = await fetch('/generate', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                content: uploadedContent,
                num_cards: parseInt(numCardsInput.value) || 5
            })
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Generation failed');
        }

        flashcards = data.flashcards;
        currentIndex = 0;
        score = 0;
        answered = new Array(flashcards.length).fill(null);
        startTime = Date.now();

        showSection('flashcard');
        renderFlashcard();

    } catch (error) {
        showError(error.message);
        showSection('upload');
    }
});

// Flashcard Navigation
prevBtn.addEventListener('click', () => {
    if (currentIndex > 0) {
        currentIndex--;
        renderFlashcard();
    }
});

nextBtn.addEventListener('click', () => {
    if (currentIndex < flashcards.length - 1) {
        currentIndex++;
        renderFlashcard();
    }
});

restartBtn.addEventListener('click', () => {
    resetUpload();
    showSection('upload');
});

// Render Flashcard
function renderFlashcard() {
    const card = flashcards[currentIndex];

    // Update question
    questionText.textContent = card.question;

    // Update options
    optionsContainer.innerHTML = '';
    const letters = ['A', 'B', 'C', 'D'];

    card.options.forEach((option, index) => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerHTML = `
            <span class="option-letter">${letters[index]}</span>
            <span class="option-text">${option}</span>
        `;

        // Check if already answered
        if (answered[currentIndex] !== null) {
            btn.disabled = true;
            if (index === card.correct_answer) {
                btn.classList.add('correct');
            } else if (index === answered[currentIndex]) {
                btn.classList.add('incorrect');
            }
        } else {
            btn.addEventListener('click', () => handleAnswer(index));
        }

        optionsContainer.appendChild(btn);
    });

    // Update navigation
    prevBtn.disabled = currentIndex === 0;
    nextBtn.disabled = currentIndex === flashcards.length - 1;

    // Update progress
    const progress = ((currentIndex + 1) / flashcards.length) * 100;
    progressFill.style.width = `${progress}%`;

    currentCardEl.textContent = currentIndex + 1;
    totalCardsEl.textContent = flashcards.length;
    scoreEl.textContent = score;
    totalEl.textContent = flashcards.length;
}

function handleAnswer(selectedIndex) {
    const card = flashcards[currentIndex];
    const isCorrect = selectedIndex === card.correct_answer;

    answered[currentIndex] = selectedIndex;

    if (isCorrect) {
        score++;
    }

    // Update UI
    const buttons = optionsContainer.querySelectorAll('.option-btn');
    buttons.forEach((btn, index) => {
        btn.disabled = true;
        if (index === card.correct_answer) {
            btn.classList.add('correct');
        } else if (index === selectedIndex && !isCorrect) {
            btn.classList.add('incorrect');
        }
    });

    scoreEl.textContent = score;

    // Check if all cards are answered
    const allAnswered = answered.every(a => a !== null);

    if (allAnswered) {
        // Show results after a short delay
        setTimeout(() => {
            showResults();
        }, 1000);
    } else if (currentIndex < flashcards.length - 1) {
        // Auto-advance after delay if not last card
        setTimeout(() => {
            currentIndex++;
            renderFlashcard();
        }, 1000);
    }
}

function showResults() {
    const endTime = Date.now();
    const timeTaken = Math.floor((endTime - startTime) / 1000);
    const percentage = Math.round((score / flashcards.length) * 100);

    // Format time
    const minutes = Math.floor(timeTaken / 60);
    const seconds = timeTaken % 60;
    const timeStr = `${minutes}:${seconds.toString().padStart(2, '0')}`;

    // Update results UI
    resultPercentage.textContent = percentage;
    resultScore.textContent = `${score}/${flashcards.length}`;
    resultTime.textContent = timeStr;

    // Set circle progress
    circleProgress.style.strokeDasharray = `${percentage}, 100`;

    // Set color based on percentage
    circleProgress.classList.remove('excellent', 'good', 'average', 'poor');
    if (percentage >= 90) {
        circleProgress.classList.add('excellent');
    } else if (percentage >= 70) {
        circleProgress.classList.add('good');
    } else if (percentage >= 50) {
        circleProgress.classList.add('average');
    } else {
        circleProgress.classList.add('poor');
    }

    // Set message based on percentage
    let message;
    if (percentage >= 90) {
        message = "Excellent! You've mastered this material!";
    } else if (percentage >= 70) {
        message = "Good job! You have a solid understanding.";
    } else if (percentage >= 50) {
        message = "Not bad! Review the material and try again.";
    } else {
        message = "Keep studying! Practice makes perfect.";
    }
    resultsMessage.textContent = message;

    showSection('results');
}

// Results buttons
tryAgainBtn.addEventListener('click', () => {
    // Reset quiz with same flashcards
    currentIndex = 0;
    score = 0;
    answered = new Array(flashcards.length).fill(null);
    startTime = Date.now();
    showSection('flashcard');
    renderFlashcard();
});

newFileBtn.addEventListener('click', () => {
    resetUpload();
    showSection('upload');
});

// UI Helpers
function showSection(section) {
    uploadSection.classList.add('hidden');
    loadingSection.classList.add('hidden');
    flashcardSection.classList.add('hidden');
    resultsSection.classList.add('hidden');

    switch (section) {
        case 'upload':
            uploadSection.classList.remove('hidden');
            break;
        case 'loading':
            loadingSection.classList.remove('hidden');
            break;
        case 'flashcard':
            flashcardSection.classList.remove('hidden');
            break;
        case 'results':
            resultsSection.classList.remove('hidden');
            break;
    }
}

function showError(message) {
    if (message) {
        errorMessage.textContent = message;
        errorMessage.classList.remove('hidden');
    } else {
        errorMessage.classList.add('hidden');
    }
}

// Search functionality
searchToggle.addEventListener('click', () => {
    searchToggle.classList.toggle('active');
    searchContainer.classList.toggle('hidden');
    if (!searchContainer.classList.contains('hidden')) {
        searchInput.focus();
    } else {
        searchInput.value = '';
        searchResults.classList.add('hidden');
    }
});

searchInput.addEventListener('input', (e) => {
    const query = e.target.value.trim().toLowerCase();

    if (query.length < 2) {
        searchResults.classList.add('hidden');
        return;
    }

    const matches = flashcards
        .map((card, index) => ({ card, index }))
        .filter(({ card }) => {
            const questionMatch = card.question.toLowerCase().includes(query);
            const optionsMatch = card.options.some(opt => opt.toLowerCase().includes(query));
            return questionMatch || optionsMatch;
        });

    if (matches.length === 0) {
        searchResults.innerHTML = '<div class="search-no-results">No flashcards found</div>';
        searchResults.classList.remove('hidden');
        return;
    }

    searchResults.innerHTML = matches.map(({ card, index }) => {
        const highlightedQuestion = highlightText(card.question, query);
        return `
            <div class="search-result-item" data-index="${index}">
                <div class="card-number">Card ${index + 1}</div>
                <div class="card-question">${highlightedQuestion}</div>
            </div>
        `;
    }).join('');

    searchResults.classList.remove('hidden');
});

searchResults.addEventListener('click', (e) => {
    const item = e.target.closest('.search-result-item');
    if (item) {
        const index = parseInt(item.dataset.index);
        currentIndex = index;
        renderFlashcard();
        searchInput.value = '';
        searchResults.classList.add('hidden');
        searchContainer.classList.add('hidden');
        searchToggle.classList.remove('active');
    }
});

// Close search when clicking outside
document.addEventListener('click', (e) => {
    if (!e.target.closest('.search-box')) {
        searchResults.classList.add('hidden');
    }
});

function highlightText(text, query) {
    const regex = new RegExp(`(${escapeRegex(query)})`, 'gi');
    return text.replace(regex, '<mark>$1</mark>');
}

function escapeRegex(string) {
    return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

// AI Assistant functionality
aiToggle.addEventListener('click', () => {
    aiPanel.classList.toggle('hidden');
});

aiClose.addEventListener('click', () => {
    aiPanel.classList.add('hidden');
});

aiSend.addEventListener('click', sendAiMessage);

aiInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendAiMessage();
    }
});

async function sendAiMessage() {
    const question = aiInput.value.trim();
    if (!question) return;

    // Add user message
    addAiMessage(question, 'user');
    aiInput.value = '';
    aiSend.disabled = true;

    // Add loading indicator
    const loadingEl = addAiLoading();

    try {
        const currentCard = flashcards[currentIndex] || {};

        const response = await fetch('/ask', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                question: question,
                context: uploadedContent || '',
                flashcard: currentCard
            })
        });

        const data = await response.json();

        // Remove loading indicator
        loadingEl.remove();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to get answer');
        }

        addAiMessage(data.answer, 'bot');

    } catch (error) {
        loadingEl.remove();
        addAiMessage(`Sorry, I encountered an error: ${error.message}`, 'bot');
    }

    aiSend.disabled = false;
}

function addAiMessage(text, type) {
    const messageEl = document.createElement('div');
    messageEl.className = `ai-message ai-${type}`;
    messageEl.innerHTML = `<p>${formatAiMessage(text)}</p>`;
    aiMessages.appendChild(messageEl);
    aiMessages.scrollTop = aiMessages.scrollHeight;
    return messageEl;
}

function addAiLoading() {
    const loadingEl = document.createElement('div');
    loadingEl.className = 'ai-message ai-loading';
    loadingEl.innerHTML = `
        <div class="ai-loading-dots">
            <span></span>
            <span></span>
            <span></span>
        </div>
    `;
    aiMessages.appendChild(loadingEl);
    aiMessages.scrollTop = aiMessages.scrollHeight;
    return loadingEl;
}

function formatAiMessage(text) {
    // Convert line breaks to <br>
    return text
        .replace(/\n\n/g, '</p><p>')
        .replace(/\n/g, '<br>')
        .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
        .replace(/\*(.*?)\*/g, '<em>$1</em>');
}
