# Knapsack Visualizer (Greedy vs Dynamic Programming)

An educational mini-project that compares two classic knapsack approaches:

- **Fractional Knapsack using Greedy**
- **0/1 Knapsack using Dynamic Programming (DP)**

The project has:

- `cpp/` for the core algorithm implementation in C++
- `client/` for a modern frontend visualizer using HTML, CSS, and JavaScript
- **No backend, no database**

---

## Project Structure

```text
Knapsack Visualizer (Greedy vs Dynamic Programming)/
├── cpp/
│   └── knapsack.cpp
├── client/
│   ├── index.html
│   ├── style.css
│   └── script.js
└── README.md
```

---

## Algorithms Used

### 1) Fractional Knapsack (Greedy)
- Sort items by **value/weight ratio** in descending order.
- Pick full items while capacity allows.
- If remaining capacity is small, pick a **fraction** of the next item.
- Works optimally because fractional choices are allowed.

### 2) 0/1 Knapsack (Dynamic Programming)
- Build `dp[i][c]` = max value using first `i` items and capacity `c`.
- Transition:
  - do not pick item `i`
  - pick item `i` if `weight[i] <= c`
- Backtrack through DP table to find selected items.
- Guarantees optimal result for indivisible (0/1) items.

---

## C++ Program (`cpp/knapsack.cpp`)

### Features
- Takes user input:
  - weights (comma-separated)
  - values (comma-separated)
  - capacity
- Computes and prints:
  - selected items
  - fractions (for greedy)
  - total value
  - total weight
- Prints a clear comparison between Greedy and DP with explanation.

### Run Instructions

From project root:

```bash
g++ -std=c++17 -O2 -o knapsack cpp/knapsack.cpp
./knapsack
```

Example input:

```text
Weights: 10,20,30
Values: 60,100,120
Capacity: 50
```

---

## Frontend UI (`client/`)

### UI Highlights
- Modern glassmorphism card layout
- Smooth hover/focus effects and loading animation
- Responsive design for desktop/mobile

### Features
- Input fields for weights, values, capacity
- `Solve`, `Sample Input`, and `Reset` buttons
- Result cards:
  - Greedy (selected items, fractions, total value)
  - DP (selected items, total value)
- Visualization:
  - Greedy ratio sorting list
  - DP table grid
- Comparison section:
  - Why greedy works for fractional
  - Why greedy can fail for 0/1
  - Why DP is optimal
- Automatically highlights the better result card.

### Open UI

Open `client/index.html` directly in a browser.

---

## Screenshots of UI

After opening the UI, take screenshots and place them in a folder like `client/screenshots/`.

Then update this section, for example:

```markdown
![Input and Result Cards](client/screenshots/input-results.png)
![DP Table Visualization](client/screenshots/dp-table.png)
![Comparison Section](client/screenshots/comparison.png)
```

---

## Viva-Friendly Explanation (Step-by-Step)

1. **Problem definition**: maximize value under capacity constraints.
2. **Fractional Knapsack**:
   - uses greedy strategy (best ratio first),
   - allows fractions, so local best gives global best.
3. **0/1 Knapsack**:
   - items are indivisible,
   - greedy can miss better combinations,
   - DP checks all include/exclude combinations efficiently.
4. **Demonstration in project**:
   - C++ console output shows selected items and totals.
   - UI visualizes ratio ordering and DP table, making the concept easy to explain.
5. **Core conclusion**:
   - Greedy is best for fractional variant.
   - DP is optimal for 0/1 variant.

---

## Goal Achievement

This project is designed to:

- Look visually impressive
- Clearly demonstrate algorithm concepts
- Be easy to explain in viva
- Work fully on frontend + local C++ execution without backend/database
