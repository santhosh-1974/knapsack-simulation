#include <algorithm>
#include <iomanip>
#include <iostream>
#include <sstream>
#include <string>
#include <vector>

using namespace std;

struct Item {
    int index;
    double weight;
    double value;
    double ratio;
};

struct GreedySelection {
    int index;
    double fraction;
    double pickedWeight;
    double pickedValue;
};

struct GreedyResult {
    vector<GreedySelection> selections;
    double totalWeight = 0.0;
    double totalValue = 0.0;
};

struct DPResult {
    vector<int> selectedItems;
    int totalWeight = 0;
    int totalValue = 0;
};

vector<double> parseCSVLine(const string& line) {
    vector<double> values;
    string token;
    stringstream ss(line);

    while (getline(ss, token, ',')) {
        if (!token.empty()) {
            values.push_back(stod(token));
        }
    }
    return values;
}

GreedyResult fractionalKnapsack(vector<Item> items, double capacity) {
    sort(items.begin(), items.end(), [](const Item& a, const Item& b) {
        return a.ratio > b.ratio;
    });

    GreedyResult result;
    double remaining = capacity;

    for (const Item& item : items) {
        if (remaining <= 0) break;

        if (item.weight <= remaining) {
            result.selections.push_back({item.index, 1.0, item.weight, item.value});
            result.totalWeight += item.weight;
            result.totalValue += item.value;
            remaining -= item.weight;
        } else {
            double fraction = remaining / item.weight;
            double pickedValue = item.value * fraction;
            result.selections.push_back({item.index, fraction, remaining, pickedValue});
            result.totalWeight += remaining;
            result.totalValue += pickedValue;
            remaining = 0;
        }
    }
    return result;
}

DPResult zeroOneKnapsack(const vector<int>& weights, const vector<int>& values, int capacity) {
    int n = static_cast<int>(weights.size());
    vector<vector<int>> dp(n + 1, vector<int>(capacity + 1, 0));

    for (int i = 1; i <= n; ++i) {
        for (int w = 0; w <= capacity; ++w) {
            dp[i][w] = dp[i - 1][w];
            if (weights[i - 1] <= w) {
                dp[i][w] = max(dp[i][w], values[i - 1] + dp[i - 1][w - weights[i - 1]]);
            }
        }
    }

    DPResult result;
    result.totalValue = dp[n][capacity];

    int w = capacity;
    for (int i = n; i > 0; --i) {
        if (dp[i][w] != dp[i - 1][w]) {
            result.selectedItems.push_back(i - 1);
            result.totalWeight += weights[i - 1];
            w -= weights[i - 1];
        }
    }
    reverse(result.selectedItems.begin(), result.selectedItems.end());
    return result;
}

void printGreedyResult(const GreedyResult& result) {
    cout << "\n=== Fractional Knapsack (Greedy) ===\n";
    cout << left << setw(12) << "Item"
         << setw(12) << "Fraction"
         << setw(15) << "Picked Weight"
         << setw(12) << "Value" << '\n';

    for (const auto& s : result.selections) {
        cout << left << setw(12) << ("Item " + to_string(s.index))
             << setw(12) << fixed << setprecision(2) << s.fraction
             << setw(15) << fixed << setprecision(2) << s.pickedWeight
             << setw(12) << fixed << setprecision(2) << s.pickedValue << '\n';
    }

    cout << "Total Weight: " << fixed << setprecision(2) << result.totalWeight << '\n';
    cout << "Total Value : " << fixed << setprecision(2) << result.totalValue << '\n';
}

void printDPResult(const DPResult& result) {
    cout << "\n=== 0/1 Knapsack (Dynamic Programming) ===\n";
    cout << "Selected Items (indices): ";
    if (result.selectedItems.empty()) {
        cout << "None";
    } else {
        for (int idx : result.selectedItems) {
            cout << idx << " ";
        }
    }
    cout << '\n';
    cout << "Total Weight: " << result.totalWeight << '\n';
    cout << "Total Value : " << result.totalValue << '\n';
}

void printComparison(const GreedyResult& greedy, const DPResult& dp, const vector<int>& weights, const vector<int>& values) {
    cout << "\n=== Comparison: Greedy vs Dynamic Programming ===\n";
    cout << "Greedy (Fractional) Total Value : " << fixed << setprecision(2) << greedy.totalValue << '\n';
    cout << "DP (0/1) Total Value            : " << dp.totalValue << '\n';

    cout << "\nWhy Greedy may fail for 0/1 Knapsack:\n";
    cout << "- Greedy selects items using local best ratio (value/weight).\n";
    cout << "- In 0/1 knapsack, items cannot be split, so a locally best choice can block a better global combination.\n";
    cout << "- Dynamic Programming explores all include/exclude combinations and guarantees optimal result.\n";

    cout << "\nSample intuition with given items:\n";
    cout << "- Greedy is perfect when fractions are allowed (Fractional Knapsack).\n";
    cout << "- DP is required when only whole items are allowed (0/1 Knapsack).\n";
    cout << "- That is why both algorithms can report different totals on the same input.\n";

    (void)weights;
    (void)values;
}

int main() {
    cout << "Knapsack Visualizer (Greedy vs Dynamic Programming)\n";
    cout << "Enter weights as comma-separated values (e.g., 10,20,30): ";
    string weightsLine;
    getline(cin, weightsLine);

    cout << "Enter values as comma-separated values (e.g., 60,100,120): ";
    string valuesLine;
    getline(cin, valuesLine);

    cout << "Enter knapsack capacity: ";
    string capLine;
    getline(cin, capLine);

    vector<double> weightsD = parseCSVLine(weightsLine);
    vector<double> valuesD = parseCSVLine(valuesLine);
    if (weightsD.empty() || valuesD.empty() || weightsD.size() != valuesD.size()) {
        cerr << "Invalid input. Ensure weights and values are non-empty and of equal length.\n";
        return 1;
    }

    double capacityDouble = stod(capLine);
    if (capacityDouble <= 0) {
        cerr << "Capacity must be greater than zero.\n";
        return 1;
    }

    vector<Item> items;
    vector<int> weightsInt;
    vector<int> valuesInt;

    for (size_t i = 0; i < weightsD.size(); ++i) {
        if (weightsD[i] <= 0 || valuesD[i] < 0) {
            cerr << "Weights must be positive and values must be non-negative.\n";
            return 1;
        }
        items.push_back({static_cast<int>(i), weightsD[i], valuesD[i], valuesD[i] / weightsD[i]});
        weightsInt.push_back(static_cast<int>(weightsD[i]));
        valuesInt.push_back(static_cast<int>(valuesD[i]));
    }

    GreedyResult greedyResult = fractionalKnapsack(items, capacityDouble);
    DPResult dpResult = zeroOneKnapsack(weightsInt, valuesInt, static_cast<int>(capacityDouble));

    printGreedyResult(greedyResult);
    printDPResult(dpResult);
    printComparison(greedyResult, dpResult, weightsInt, valuesInt);

    return 0;
}
