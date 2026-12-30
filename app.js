const TOTAL_QUESTIONS = 10;
const WAIT_TIME = 2000;
const OPTION_BASE = "px-5 py-3 rounded-full border-2 text-lg font-semibold whitespace-nowrap";

let countries = [];
let questionIndex = 0;
let correctAnswers = 0;
let falseAnswers = 0;
let emptyAnswers = 0;

let correctCountry = null;
let isAnswered = false;


const startScreen = document.getElementById('start-screen');

const quizScreen = document.getElementById('quiz-screen');

const startBtn = document.getElementById('start-btn');

const questionCount = document.getElementById('question-count');

const score = document.getElementById('score');

const nextBtn = document.getElementById('next-btn');

const flagImage = document.getElementById('flag-image');

const optionsContainer = document.getElementById('options');

const statusEl = document.getElementById('status');

const feedback = document.getElementById('feedback');

const resultScreen = document.getElementById('result-screen');

const resultText = document.getElementById('result-text');

const restartBtn = document.getElementById('restart-btn');


function showScreen(screen) {
    startScreen.hidden = true;
    quizScreen.hidden = true;
    resultScreen.hidden = true;

    screen.hidden = false;
}

async function fetchCountries() {
    try {
        const response = await fetch('https://flagcdn.com/tr/codes.json');

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`)
        }
        const data = await response.json();
        const countryCodes = Object.entries(data)
            .filter(([code]) => code.length === 2 && code !== "eu" && code !== "un")
            .map(([code, name]) => ({ name, flag: `https://flagcdn.com/w320/${code}.png` }));

        return countryCodes;
    } catch (error) {
        console.error(`Error fetching countries: ${error}`);
        return [];
    }

}

function pickRandomCountries(list, count) {
    const copy = [...list];
    const selected = copy.sort(() => Math.random() - 0.5);
    return selected.slice(0, count);

}
function updateScore() {
    score.textContent = `Doğru: ${correctAnswers} · Yanlış: ${falseAnswers} · Boş: ${emptyAnswers}`;
}

function newQuestion() {
    isAnswered = false;
    nextBtn.disabled = false;
    feedback.textContent = '';

    const options = pickRandomCountries(countries, 4);
    correctCountry = options[Math.floor(Math.random() * options.length)];

    flagImage.src = correctCountry.flag;
    questionCount.textContent = `Soru ${questionIndex + 1} / ${TOTAL_QUESTIONS}`;
    updateScore();

    optionsContainer.textContent = "";

    options.forEach(country => {
        const btn = document.createElement('button');
        btn.textContent = country.name;
        btn.className = `${OPTION_BASE} border-sky-200 text-slate-700 hover:bg-sky-50 hover:border-sky-400`;
        btn.addEventListener('click', () => checkAnswer(country, btn));
        optionsContainer.appendChild(btn);
    })
}

function checkAnswer(country, btn) {

    isAnswered = true;
    nextBtn.disabled = true;
    const allButtons = optionsContainer.querySelectorAll('button');
    allButtons.forEach(b => b.disabled = true);

    if (country.name === correctCountry.name) {
        correctAnswers++;
        btn.classList.add("bg-green-400");
        feedback.textContent = "Doğru! 🎉";
    } else {
        falseAnswers++;
        btn.classList.add("bg-red-400");
        allButtons.forEach(b => {
            if (b.textContent === correctCountry.name) {
                b.classList.add("bg-green-400");
            }
        });
        btn.className = `${OPTION_BASE} bg-red-500 border-red-500 text-white`;
        btn.textContent = `✗ ${country.name}`;
        feedback.textContent = `Yanlış! Doğrusu: ${correctCountry.name}`;
    }
    setTimeout(nextStep, WAIT_TIME);
}

function nextStep() {
    questionIndex++;
    if (questionIndex < TOTAL_QUESTIONS) {
        newQuestion();
    } else {
        showResult();
    }
}


function showResult() {
    resultText.textContent = `${correctAnswers} doğru, ${falseAnswers} yanlış, ${emptyAnswers} boş`;
    showScreen(resultScreen);
}

function skipQuestion() {
    emptyAnswers++;
    nextStep();
}

function startGame() {
    questionIndex = 0;
    correctAnswers = 0;
    falseAnswers = 0;
    emptyAnswers = 0;
    showScreen(quizScreen);
    newQuestion();
}

startBtn.addEventListener('click', startGame);
nextBtn.addEventListener('click', skipQuestion);
restartBtn.addEventListener('click', startGame);

async function start() {
    statusEl.textContent = "Bayraklar yükleniyor...";
    startBtn.disabled = true;

    countries = await fetchCountries();

    if (countries.length === 0) {
        statusEl.textContent = "Bir sorun oldu, sayfayı yenile.";
        return;
    }

    statusEl.textContent = "";
    startBtn.disabled = false;
}

start();