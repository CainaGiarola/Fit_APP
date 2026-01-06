const storageKey = "fitnessAppMax2";
const data = JSON.parse(localStorage.getItem(storageKey)) || {};
const caloriesPerExercise = {
    a1: 50, a2: 50, a3: 40, a4: 40, a5: 35, a6: 20,
    b1: 40, b2: 40, b3: 30, b4: 20, b5: 15, b6: 15,
    c1: 100, c2: 20, c3: 20, c4: 15, c5: 15,
    d1: 40, d2: 40, d3: 35, d4: 30, d5: 20, d6: 20
};

// Timer para cada treino
const timers = {
    A: { interval: null, seconds: 0 },
    B: { interval: null, seconds: 0 },
    C: { interval: null, seconds: 0 },
    D: { interval: null, seconds: 0 }
};

function today() {
    return new Date().toISOString().split("T")[0];
}

// Atualiza barra de progresso
function renderProgress() {
    ["A", "B", "C", "D"].forEach(t => {
        const page = document.getElementById(t);
        const checkboxes = page.querySelectorAll("input[type=checkbox]");
        const done = Array.from(checkboxes).filter(cb => cb.checked).length;
        document.getElementById("progress" + t).value = done;
    });
    renderReport();
}

// Salvar treino do dia
function saveDay(treino) {
    const page = document.getElementById(treino);
    data[today()] = data[today()] || {};
    page.querySelectorAll("input[type=checkbox]").forEach(cb => {
        data[today()][cb.id] = cb.checked;
    });
    localStorage.setItem(storageKey, JSON.stringify(data));
    alert("Treino salvo!");
    renderProgress();
}

// Relatório + gráfico
function renderReport() {
    const days = Object.keys(data).slice(-7);
    let totalExercises = 0;
    let totalCalories = 0;
    days.forEach(d => {
        const dayData = data[d];
        if (dayData) {
            totalExercises += Object.values(dayData).filter(v => v).length;
            totalCalories += Object.entries(dayData).reduce((sum, [id, done]) => done ? sum + (caloriesPerExercise[id] || 0) : sum, 0);
        }
    });
    document.getElementById("totalExercises").innerText = `Exercícios completados últimos 7 dias: ${totalExercises}`;
    document.getElementById("totalCalories").innerText = `Calorias gastas (aprox.): ${totalCalories} kcal`;

    // gráfico
    const ctx = document.getElementById("chart").getContext("2d");
    const values = days.map(d => Object.values(data[d]).filter(v => v).length);
    if (window.chart) window.chart.destroy();
    window.chart = new Chart(ctx, {
        type: "bar",
        data: {
            labels: days,
            datasets: [{ label: "Exercícios/dia", data: values, backgroundColor: "#22c55e" }]
        },
        options: {
            plugins: { legend: { display: false } },
            scales: {
                x: { ticks: { color: "#e5e7eb" } },
                y: { ticks: { color: "#e5e7eb" }, beginAtZero: true }
            }
        }
    });
}

// Navegação páginas
function showPage(id, btn) {
    document.querySelectorAll(".page").forEach(p => p.classList.remove("active"));
    document.querySelectorAll("nav button").forEach(b => b.classList.remove("active"));
    document.getElementById(id).classList.add("active");
    btn.classList.add("active");
    if (id === "Relatorio") renderReport(); // garante gráfico carregado
}

// Cronômetro
function updateTimerUI(treino) {
    const t = timers[treino];
    const m = Math.floor(t.seconds / 60).toString().padStart(2, "0");
    const s = (t.seconds % 60).toString().padStart(2, "0");
    document.getElementById("timer" + treino).innerText = `${m}:${s}`;
}
function startTimer(treino) {
    const t = timers[treino];
    if (t.interval) return;
    t.interval = setInterval(() => { t.seconds++; updateTimerUI(treino); }, 1000);
}
function pauseTimer(treino) {
    const t = timers[treino];
    clearInterval(t.interval);
    t.interval = null;
}
function resetTimer(treino) {
    pauseTimer(treino);
    timers[treino].seconds = 0;
    updateTimerUI(treino);
}

// Inicialização
document.querySelectorAll("input[type=checkbox]").forEach(cb => {
    cb.addEventListener("change", () => renderProgress());
});
renderProgress();
