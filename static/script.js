// global map to remember positions and lengths for each wrong word
const posMap = {};

function checkSpelling() {
    let text = document.getElementById("inputText").value;

    fetch("/check", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: text })
    })
    .then(res => res.json())
    .then(data => showSuggestions(data.suggestions));
}

function showSuggestions(suggestions) {
    let box = document.getElementById("suggestionsBox");
    box.innerHTML = "";

    const text = document.getElementById("inputText").value;

    for (let wrongWord in suggestions) {
        let sugList = suggestions[wrongWord];

        // find first occurrence index of wrongWord in current text and store it
        // (if not found, we keep previous index if present — fallback)
        let idx = text.indexOf(wrongWord);
        if (idx === -1 && posMap[wrongWord] && typeof posMap[wrongWord].index === 'number') {
            // keep old index (user may have replaced already)
            idx = posMap[wrongWord].index;
        }
        // store index and length for replacement
        posMap[wrongWord] = { index: idx, length: wrongWord.length };

        let div = document.createElement("div");
        div.innerHTML = `<b>${wrongWord}</b>: `;

        sugList.forEach(s => {
            let btn = document.createElement("button");
            btn.innerText = s;
            btn.style.margin = "4px";

            // Replace at stored index every time (infinite clicks allowed)
            btn.onclick = () => replaceWordAtPosition(wrongWord, s);

            div.appendChild(btn);
        });

        box.appendChild(div);
    }

    console.log("posMap (stored positions):", posMap);
}

function replaceAt(str, index, removeLen, insertText) {
    // if index is invalid, fallback to simple replace
    if (typeof index !== 'number' || index < 0 || index > str.length) {
        console.warn("Invalid index for replaceAt, falling back to simple replace.");
        return str.replace(new RegExp(str.substr(index, removeLen)), insertText);
    }
    return str.slice(0, index) + insertText + str.slice(index + removeLen);
}

function replaceWordAtPosition(oldWord, newWord) {
    let textBox = document.getElementById("inputText");
    let text = textBox.value;

    const meta = posMap[oldWord];
    if (!meta || typeof meta.index !== 'number' || meta.index < 0) {
        // As a robust fallback, replace first occurrence of oldWord
        console.warn("Position not known — falling back to normal replace for", oldWord);
        let updatedFallback = text.replace(oldWord, newWord);
        textBox.value = updatedFallback;
        document.getElementById("correctedText").innerText = updatedFallback;
        console.log(`Replaced (fallback) ${oldWord} -> ${newWord}`);
        return;
    }

    // Perform replacement at stored index
    const updated = replaceAt(text, meta.index, meta.length, newWord);

    // Update textarea and corrected text display
    textBox.value = updated;
    document.getElementById("correctedText").innerText = updated;

    console.log(`Replaced at position ${meta.index}: "${oldWord}" -> "${newWord}"`);
    console.log("Updated text:", updated);

    // IMPORTANT: keep posMap[oldWord] unchanged so user can click unlimited times.
    // If you want future checkSpelling() to re-calc positions, call it separately.
}
