const weightsInput = document.getElementById("weightsInput");
const valuesInput = document.getElementById("valuesInput");
const capacityInput = document.getElementById("capacityInput");
const solveBtn = document.getElementById("solveBtn");
const sampleBtn = document.getElementById("sampleBtn");
const edgeSampleBtn = document.getElementById("edgeSampleBtn");
const resetBtn = document.getElementById("resetBtn");
const greedyStartBtn = document.getElementById("greedyStartBtn");
const greedyPauseBtn = document.getElementById("greedyPauseBtn");
const greedyResumeBtn = document.getElementById("greedyResumeBtn");
const greedyNextBtn = document.getElementById("greedyNextBtn");
const greedyFastBtn = document.getElementById("greedyFastBtn");
const greedySpeedStatus = document.getElementById("greedySpeedStatus");
const dpStartBtn = document.getElementById("dpStartBtn");
const dpPauseBtn = document.getElementById("dpPauseBtn");
const dpResumeBtn = document.getElementById("dpResumeBtn");
const dpNextBtn = document.getElementById("dpNextBtn");
const dpFastBtn = document.getElementById("dpFastBtn");
const dpSpeedStatus = document.getElementById("dpSpeedStatus");
const message = document.getElementById("message");
const loading = document.getElementById("loading");
const greedyCard = document.getElementById("greedyCard");
const dpCard = document.getElementById("dpCard");
const greedyContent = document.getElementById("greedyContent");
const dpContent = document.getElementById("dpContent");
const ratioList = document.getElementById("ratioList");
const dpTableWrap = document.getElementById("dpTableWrap");
const comparisonText = document.getElementById("comparisonText");
const greedyStepsList = document.getElementById("greedySteps");
const dpStepsList = document.getElementById("dpSteps");

let STEP_DELAY = 1800;
const FAST_FORWARD_DELAY = 200;

const playback = {
  greedy: { index: -1, steps: [], stepMeta: [], sorted: [], statusMap: new Map(), timer: null, delay: STEP_DELAY },
  dp: { index: -1, steps: [], table: [], timer: null, delay: STEP_DELAY },
};

function parseCSVNumbers(text) {
  return text
    .split(",")
    .map((x) => x.trim())
    .filter(Boolean)
    .map((x) => Number(x));
}

function fractionalKnapsack(weights, values, capacity) {
  const items = weights.map((w, i) => ({
    index: i,
    weight: w,
    value: values[i],
    ratio: values[i] / w,
  }));

  items.sort((a, b) => b.ratio - a.ratio);

  let remaining = capacity;
  let totalValue = 0;
  let totalWeight = 0;
  const selected = [];
  const steps = [];
  const stepMeta = [];
  const statusMap = new Map(items.map((it) => [it.index, "skipped"]));

  steps.push("Step 1: Sort items by value/weight ratio in descending order.");
  stepMeta.push({ currentItem: null });
  let stepNo = 2;

  for (const item of items) {
    if (remaining <= 0) break;
    if (item.weight <= remaining) {
      selected.push({
        index: item.index,
        fraction: 1,
        pickedWeight: item.weight,
        pickedValue: item.value,
      });
      remaining -= item.weight;
      totalWeight += item.weight;
      totalValue += item.value;
      statusMap.set(item.index, "selected");
      steps.push(`Step ${stepNo}: Pick item ${item.index} fully. Remaining capacity = ${remaining.toFixed(2)}.`);
      stepMeta.push({ currentItem: item.index });
      stepNo += 1;
    } else {
      const fraction = remaining / item.weight;
      selected.push({
        index: item.index,
        fraction,
        pickedWeight: remaining,
        pickedValue: item.value * fraction,
      });
      totalWeight += remaining;
      totalValue += item.value * fraction;
      statusMap.set(item.index, "selected");
      steps.push(
        `Step ${stepNo}: Pick ${fraction.toFixed(2)} fraction of item ${item.index}. Remaining capacity = 0.`
      );
      stepMeta.push({ currentItem: item.index });
      stepNo += 1;
      remaining = 0;
    }
  }

  steps.push(`Step ${stepNo}: Greedy total value = ${totalValue.toFixed(2)}.`);
  stepMeta.push({ currentItem: null });
  return { selected, totalValue, totalWeight, sorted: items, steps, stepMeta, statusMap };
}

function zeroOneKnapsack(weights, values, capacity) {
  const n = weights.length;
  const dp = Array.from({ length: n + 1 }, () => Array(capacity + 1).fill(0));
  const fillSteps = [];

  for (let i = 1; i <= n; i += 1) {
    for (let c = 0; c <= capacity; c += 1) {
      dp[i][c] = dp[i - 1][c];
      let decision = `exclude=${dp[i - 1][c]}`;
      if (weights[i - 1] <= c) {
        const include = values[i - 1] + dp[i - 1][c - weights[i - 1]];
        const exclude = dp[i - 1][c];
        dp[i][c] = Math.max(exclude, include);
        decision = `max(include=${include}, exclude=${exclude}) = ${dp[i][c]}`;
      } else {
        decision += " (cannot include)";
      }
      fillSteps.push({ i, c, decision });
    }
  }

  const selected = [];
  let c = capacity;
  let totalWeight = 0;
  const selectedSet = new Set();
  for (let i = n; i > 0; i -= 1) {
    if (dp[i][c] !== dp[i - 1][c]) {
      selected.push(i - 1);
      selectedSet.add(i - 1);
      totalWeight += weights[i - 1];
      c -= weights[i - 1];
    }
  }
  selected.reverse();

  return { selected, selectedSet, totalValue: dp[n][capacity], totalWeight, table: dp, fillSteps };
}

function showMessage(text) {
  message.textContent = text;
}

function renderGreedy(result) {
  const items = result.selected
    .map(
      (x) =>
        `Item ${x.index}: fraction=${x.fraction.toFixed(2)}, weight=${x.pickedWeight.toFixed(2)}, value=${x.pickedValue.toFixed(
          2
        )} <span class="chip chip-selected">selected</span>`
    )
    .join("<br>");

  greedyContent.innerHTML = `
    <strong>Selected:</strong><br>${items || "None"}<br><br>
    <strong>Total weight:</strong> ${result.totalWeight.toFixed(2)}<br>
    <strong>Total value:</strong> ${result.totalValue.toFixed(2)}
  `;
}

function renderDP(result) {
  const allStatuses = Array.from({ length: Number(weightsInput.value.split(",").filter((x) => x.trim()).length) }, (_, i) => {
    const cls = result.selectedSet.has(i) ? "chip-selected" : "chip-skipped";
    const label = result.selectedSet.has(i) ? "selected" : "skipped";
    return `Item ${i} <span class="chip ${cls}">${label}</span>`;
  }).join(" | ");
  const items = result.selected.map((x) => `Item ${x}`).join(", ");
  dpContent.innerHTML = `
    <strong>Selected:</strong> ${items || "None"}<br>
    <strong>Total weight:</strong> ${result.totalWeight}<br>
    <strong>Total value:</strong> ${result.totalValue}<br><br>
    <strong>Item status:</strong><br>${allStatuses}
  `;
}

function renderRatio(sortedItems, statusMap = new Map(), currentIndex = null) {
  ratioList.innerHTML = sortedItems
    .map(
      (item) => `
      <div class="ratio-item ${currentIndex === item.index ? "current" : statusMap.get(item.index) || ""}">
        <span>Item ${item.index} (v=${item.value}, w=${item.weight})</span>
        <strong>${item.ratio.toFixed(2)}</strong>
      </div>
    `
    )
    .join("");
}

function renderDPTable(table, activeCell = null) {
  let html = "<table><thead><tr><th>i\\c</th>";
  for (let c = 0; c < table[0].length; c += 1) {
    html += `<th>${c}</th>`;
  }
  html += "</tr></thead><tbody>";
  for (let i = 0; i < table.length; i += 1) {
    html += `<tr><th>${i}</th>`;
    for (let c = 0; c < table[i].length; c += 1) {
      const cls = activeCell && activeCell.i === i && activeCell.c === c ? "dp-current" : "";
      html += `<td class="${cls}">${table[i][c]}</td>`;
    }
    html += "</tr>";
  }
  html += "</tbody></table>";
  dpTableWrap.innerHTML = html;
}

function renderComparison(g, d) {
  const relationText = g.totalValue === d.totalValue
    ? "Both methods give same result for this input."
    : "Greedy allows fractional selection, so results are not directly comparable with 0/1 Knapsack.";

  comparisonText.innerHTML = `
    <strong>Result note:</strong> ${relationText}<br><br>
    <strong>Greedy solves Fractional Knapsack:</strong> It is optimal when fractions are allowed because selecting by value/weight ratio works globally.<br><br>
    <strong>DP solves 0/1 Knapsack:</strong> It guarantees the optimal whole-item combination by checking include/exclude states across capacities.<br><br>
    <strong>Important:</strong> These are different problem constraints, so this UI compares learning outcomes, not a universal winner.
  `;
}

function highlightBetter(g, d) {
  greedyCard.classList.remove("better");
  dpCard.classList.remove("better");
  greedyCard.removeAttribute("data-badge");
  dpCard.removeAttribute("data-badge");

  if (g.totalValue > d.totalValue) {
    greedyCard.classList.add("better");
    greedyCard.setAttribute("data-badge", "Higher value (fractional allowed)");
  } else if (d.totalValue > g.totalValue) {
    dpCard.classList.add("better");
    dpCard.setAttribute("data-badge", "Higher value (0/1 optimal)");
  }
}

function validateInputs(weights, values, capacity) {
  if (!weightsInput.value.trim() || !valuesInput.value.trim() || !capacityInput.value.trim()) {
    return "Please fill all input fields: weights, values, and capacity.";
  }
  if (!weights.length || !values.length) return "Please enter both weights and values.";
  if (weights.length !== values.length) return "Weights and values count must match.";
  if (weights.some((w) => !Number.isFinite(w))) return "Weights must contain valid numbers only.";
  if (values.some((v) => !Number.isFinite(v))) return "Values must contain valid numbers only.";
  if (weights.some((w) => w <= 0)) return "All weights must be positive numbers.";
  if (values.some((v) => v < 0)) return "All values must be non-negative numbers.";
  if (!Number.isFinite(capacity) || capacity <= 0) return "Capacity must be a positive number.";
  if (!Number.isInteger(capacity)) return "For DP table visualization, capacity should be an integer.";
  return "";
}

function sampleDPSteps(fillSteps, limit = 90) {
  const stride = Math.max(1, Math.floor(fillSteps.length / limit));
  const sampled = [];
  for (let i = 0; i < fillSteps.length; i += stride) sampled.push(fillSteps[i]);
  const last = fillSteps[fillSteps.length - 1];
  if (sampled[sampled.length - 1] !== last) sampled.push(last);
  return sampled;
}

function renderGreedyPlayback() {
  const upto = Math.max(0, playback.greedy.index + 1);
  greedyStepsList.innerHTML = playback.greedy.steps
    .slice(0, upto)
    .map((step, idx) => `<li class="${idx === playback.greedy.index ? "current-step" : ""}">${step}</li>`)
    .join("");
  greedyStepsList.scrollTop = greedyStepsList.scrollHeight;
  const currentMeta = playback.greedy.stepMeta[playback.greedy.index];
  const currentItem = currentMeta ? currentMeta.currentItem : null;
  renderRatio(playback.greedy.sorted, playback.greedy.statusMap, currentItem);
}

function renderDPPlayback() {
  const upto = Math.max(0, playback.dp.index + 1);
  dpStepsList.innerHTML = playback.dp.steps
    .slice(0, upto)
    .map(
      (step, idx) =>
        `<li class="${idx === playback.dp.index ? "current-step" : ""}">DP[${step.i}][${step.c}] = ${step.decision}</li>`
    )
    .join("");
  dpStepsList.scrollTop = dpStepsList.scrollHeight;
  const current = playback.dp.steps[playback.dp.index] || null;
  renderDPTable(playback.dp.table, current ? { i: current.i, c: current.c } : null);
}

function stopGreedyTimer() {
  if (playback.greedy.timer) {
    clearInterval(playback.greedy.timer);
    playback.greedy.timer = null;
  }
}

function pauseGreedy() {
  stopGreedyTimer();
}

function stopDPTimer() {
  if (playback.dp.timer) {
    clearInterval(playback.dp.timer);
    playback.dp.timer = null;
  }
}

function pauseDP() {
  stopDPTimer();
}

function nextGreedyStep() {
  if (playback.greedy.index >= playback.greedy.steps.length - 1) return;
  playback.greedy.index += 1;
  renderGreedyPlayback();
}

function nextDPStep() {
  if (playback.dp.index >= playback.dp.steps.length - 1) return;
  playback.dp.index += 1;
  renderDPPlayback();
}

function playGreedy() {
  stopGreedyTimer();
  if (!playback.greedy.steps.length) return;
  if (playback.greedy.index < 0) {
    nextGreedyStep();
  }
  playback.greedy.timer = setInterval(() => {
    if (playback.greedy.index >= playback.greedy.steps.length - 1) {
      pauseGreedy();
      return;
    }
    nextGreedyStep();
  }, playback.greedy.delay);
}

function playDP() {
  stopDPTimer();
  if (!playback.dp.steps.length) return;
  if (playback.dp.index < 0) {
    nextDPStep();
  }
  playback.dp.timer = setInterval(() => {
    if (playback.dp.index >= playback.dp.steps.length - 1) {
      pauseDP();
      return;
    }
    nextDPStep();
  }, playback.dp.delay);
}

function setGreedySpeed(delay, label, shouldRestartIfRunning = true) {
  const wasRunning = !!playback.greedy.timer;
  playback.greedy.delay = delay;
  greedySpeedStatus.textContent = `Speed: ${label}`;
  greedyFastBtn.classList.toggle("active-speed", delay === FAST_FORWARD_DELAY);
  if (wasRunning && shouldRestartIfRunning) playGreedy();
}

function setDPSpeed(delay, label, shouldRestartIfRunning = true) {
  const wasRunning = !!playback.dp.timer;
  playback.dp.delay = delay;
  dpSpeedStatus.textContent = `Speed: ${label}`;
  dpFastBtn.classList.toggle("active-speed", delay === FAST_FORWARD_DELAY);
  if (wasRunning && shouldRestartIfRunning) playDP();
}

function toggleGreedySpeed() {
  const isFast = playback.greedy.delay === FAST_FORWARD_DELAY;
  if (isFast) {
    setGreedySpeed(STEP_DELAY, "Normal");
  } else {
    setGreedySpeed(FAST_FORWARD_DELAY, "Fast Forward");
  }
}

function toggleDPSpeed() {
  const isFast = playback.dp.delay === FAST_FORWARD_DELAY;
  if (isFast) {
    setDPSpeed(STEP_DELAY, "Normal");
  } else {
    setDPSpeed(FAST_FORWARD_DELAY, "Fast Forward");
  }
}

function startGreedy() {
  pauseGreedy();
  setGreedySpeed(STEP_DELAY, "Normal", false);
  playback.greedy.index = -1;
  greedyStepsList.innerHTML = "";
  renderRatio(playback.greedy.sorted, playback.greedy.statusMap, null);
  playGreedy();
}

function startDP() {
  pauseDP();
  setDPSpeed(STEP_DELAY, "Normal", false);
  playback.dp.index = -1;
  dpStepsList.innerHTML = "";
  renderDPTable(playback.dp.table, null);
  playDP();
}

function initPlayback(greedy, dp) {
  pauseGreedy();
  pauseDP();
  playback.greedy = {
    index: -1,
    steps: greedy.steps,
    stepMeta: greedy.stepMeta,
    sorted: greedy.sorted,
    statusMap: greedy.statusMap,
    timer: null,
    delay: STEP_DELAY,
  };
  playback.dp = {
    index: -1,
    steps: sampleDPSteps(dp.fillSteps),
    table: dp.table,
    timer: null,
    delay: STEP_DELAY,
  };
  setGreedySpeed(STEP_DELAY, "Normal", false);
  setDPSpeed(STEP_DELAY, "Normal", false);
  greedyStepsList.innerHTML = "";
  dpStepsList.innerHTML = "";
  renderRatio(greedy.sorted, greedy.statusMap, null);
  renderDPTable(dp.table, null);
  // Keep visualizations ready but paused until user explicitly clicks Start.
  if (playback.greedy.steps.length > 0) {
    playback.greedy.index = 0;
    renderGreedyPlayback();
    playback.greedy.index = -1;
  }
  if (playback.dp.steps.length > 0) {
    playback.dp.index = 0;
    renderDPPlayback();
    playback.dp.index = -1;
  }
}

async function solve() {
  const weights = parseCSVNumbers(weightsInput.value);
  const values = parseCSVNumbers(valuesInput.value);
  const capacity = Number(capacityInput.value);

  const err = validateInputs(weights, values, capacity);
  if (err) {
    showMessage(err);
    return;
  }

  showMessage("");
  loading.classList.remove("hidden");
  solveBtn.disabled = true;

  await new Promise((resolve) => setTimeout(resolve, 600));

  const greedy = fractionalKnapsack(weights, values, capacity);
  const dp = zeroOneKnapsack(weights, values, capacity);

  renderGreedy(greedy);
  renderDP(dp);
  renderRatio(greedy.sorted, greedy.statusMap);
  renderDPTable(dp.table);
  renderComparison(greedy, dp);
  highlightBetter(greedy, dp);
  initPlayback(greedy, dp);

  loading.classList.add("hidden");
  solveBtn.disabled = false;
}

function setSample() {
  weightsInput.value = "10,20,30";
  valuesInput.value = "60,100,120";
  capacityInput.value = "50";
  showMessage("Sample loaded. Click Solve.");
}

function setEdgeSample() {
  weightsInput.value = "8,9,10";
  valuesInput.value = "50,60,70";
  capacityInput.value = "7";
  showMessage("Edge case loaded: capacity is less than every item weight.");
}

function resetUI() {
  pauseGreedy();
  pauseDP();
  setGreedySpeed(STEP_DELAY, "Normal", false);
  setDPSpeed(STEP_DELAY, "Normal", false);
  weightsInput.value = "";
  valuesInput.value = "";
  capacityInput.value = "";
  showMessage("");
  greedyCard.classList.remove("better");
  dpCard.classList.remove("better");
  greedyCard.removeAttribute("data-badge");
  dpCard.removeAttribute("data-badge");
  greedyContent.textContent = "Run solver to view result.";
  dpContent.textContent = "Run solver to view result.";
  ratioList.innerHTML = "";
  dpTableWrap.innerHTML = "";
  greedyStepsList.innerHTML = "";
  dpStepsList.innerHTML = "";
  comparisonText.textContent = "Enter inputs and click Solve to generate explanation.";
}

solveBtn.addEventListener("click", solve);
sampleBtn.addEventListener("click", setSample);
edgeSampleBtn.addEventListener("click", setEdgeSample);
resetBtn.addEventListener("click", resetUI);
greedyStartBtn.addEventListener("click", startGreedy);
greedyPauseBtn.addEventListener("click", pauseGreedy);
greedyResumeBtn.addEventListener("click", playGreedy);
greedyNextBtn.addEventListener("click", () => {
  pauseGreedy();
  nextGreedyStep();
});
greedyFastBtn.addEventListener("click", toggleGreedySpeed);
dpStartBtn.addEventListener("click", startDP);
dpPauseBtn.addEventListener("click", pauseDP);
dpResumeBtn.addEventListener("click", playDP);
dpNextBtn.addEventListener("click", () => {
  pauseDP();
  nextDPStep();
});
dpFastBtn.addEventListener("click", toggleDPSpeed);
