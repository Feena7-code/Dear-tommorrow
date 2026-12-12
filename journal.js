const journalForm = document.getElementById("journalForm");

const titleInput = document.getElementById("entryTitle");
const textInput = document.getElementById("entryText");
const searchInput = document.getElementById("searchEntries");
const moodFilter = document.getElementById("filterMood");

const entriesList = document.getElementById("entriesList");
const formNote = document.getElementById("formNote");

const readModal = document.getElementById("readModal");

let entries = [];

try {
    entries = JSON.parse(
        localStorage.getItem("dearTomorrowJournal") || "[]"
    );
} catch (error) {
    entries = [];
}

let selectedMood = "";
let editingId = null;
let selectedEntryId = null;

// GET TODAY'S DATE

function getToday() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

document.getElementById("todayDate").textContent =
    new Date().toLocaleDateString("en-US", {
        day: "numeric",
        month: "long",
        year: "numeric"
    });

// SAVE ENTRIES

function saveEntries() {
    try {
        localStorage.setItem(
            "dearTomorrowJournal",
            JSON.stringify(entries)
        );

        return true;
    } catch (error) {
        alert("Your browser storage is full. Please remove some old entries.");
        return false;
    }
}

// MOOD SELECTION

const moodButtons = document.querySelectorAll(".mood");

moodButtons.forEach(function(button) {
    button.addEventListener("click", function() {
        moodButtons.forEach(function(item) {
            item.classList.remove("selected");
        });

        button.classList.add("selected");
        selectedMood = button.dataset.mood;
    });
});

function resetMood() {
    selectedMood = "";

    moodButtons.forEach(function(button) {
        button.classList.remove("selected");
    });
}

// WORD COUNT

textInput.addEventListener("input", function() {
    const words = textInput.value.trim()
        ? textInput.value.trim().split(/\s+/).length
        : 0;

    document.getElementById("wordCount").textContent =
        words + (words === 1 ? " word" : " words");
});

// SAVE OR UPDATE ENTRY

journalForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const text = textInput.value.trim();

    if (!title || !text) {
        formNote.textContent = "Please write a title and your diary entry.";
        return;
    }

    if (!selectedMood) {
        formNote.textContent = "Please choose your mood first.";
        return;
    }

    const entry = {
        id: editingId || Date.now(),
        title: title,
        text: text,
        mood: selectedMood,
        date: editingId
            ? entries.find(function(item) {
                return item.id === editingId;
            }).date
            : getToday(),
        updatedAt: new Date().toISOString()
    };

    const oldEntries = entries.slice();

    if (editingId) {
        const index = entries.findIndex(function(item) {
            return item.id === editingId;
        });

        if (index !== -1) {
            entries[index] = entry;
        }
    } else {
        entries.unshift(entry);
    }

    if (!saveEntries()) {
        entries = oldEntries;
        return;
    }

    journalForm.reset();
    resetMood();

    editingId = null;

    document.getElementById("saveEntryBtn").textContent =
        "Save Today's Entry ✿";

    document.getElementById("wordCount").textContent = "0 words";

    formNote.textContent = editingId
        ? "Your entry has been updated."
        : "Your diary entry has been saved. ♡";

    formNote.textContent = "Your diary entry has been saved. ♡";

    displayEntries();
});

// DISPLAY ENTRIES

function displayEntries() {
    entriesList.innerHTML = "";

    const search = searchInput.value.toLowerCase().trim();
    const mood = moodFilter.value;

    const filteredEntries = entries.filter(function(entry) {
        const matchesSearch =
            entry.title.toLowerCase().includes(search) ||
            entry.text.toLowerCase().includes(search) ||
            entry.date.includes(search);

        const matchesMood = !mood || entry.mood === mood;

        return matchesSearch && matchesMood;
    });

    document.getElementById("totalEntries").textContent =
        entries.length;

    if (filteredEntries.length === 0) {
        entriesList.innerHTML = `
            <div class="empty-entries">
                <span>📖</span>
                <h3>No pages found.</h3>
                <p>Try another search or write a new diary entry.</p>
            </div>
        `;

        return;
    }

    filteredEntries.forEach(function(entry) {
        const card = document.createElement("div");
        card.className = "entry-card";

        const date = document.createElement("p");
        date.className = "entry-date";
        date.textContent = formatDate(entry.date);

        const title = document.createElement("h3");
        title.textContent = entry.title;

        const moodTag = document.createElement("span");
        moodTag.className = "entry-mood";
        moodTag.textContent = "♡ " + entry.mood;

        const preview = document.createElement("p");
        preview.className = "entry-preview";

        preview.textContent =
            entry.text.length > 140
                ? entry.text.substring(0, 140) + "..."
                : entry.text;

        const actions = document.createElement("div");
        actions.className = "entry-actions";

        const readButton = document.createElement("button");
        readButton.textContent = "Read Entry";
        readButton.addEventListener("click", function() {
            readEntry(entry.id);
        });

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", function() {
            editEntry(entry.id);
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-entry";
        deleteButton.textContent = "Delete";
        deleteButton.addEventListener("click", function() {
            deleteEntry(entry.id);
        });

        actions.append(readButton, editButton, deleteButton);

        card.append(date, title, moodTag, preview, actions);

        entriesList.appendChild(card);
    });
}

// FORMAT DATE

function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString(
        "en-US",
        {
            day: "numeric",
            month: "long",
            year: "numeric"
        }
    );
}

// READ ENTRY

function readEntry(id) {
    const entry = entries.find(function(item) {
        return item.id === id;
    });

    if (!entry) return;

    selectedEntryId = id;

    document.getElementById("readTitle").textContent =
        entry.title;

    document.getElementById("readMeta").textContent =
        formatDate(entry.date);

    document.getElementById("readMood").textContent =
        "Your mood: ♡ " + entry.mood;

    document.getElementById("readText").textContent =
        entry.text;

    readModal.classList.add("show");
}

// CLOSE READ MODAL

document.getElementById("closeReadModal").addEventListener(
    "click",
    function() {
        readModal.classList.remove("show");
    }
);

readModal.addEventListener("click", function(event) {
    if (event.target === readModal) {
        readModal.classList.remove("show");
    }
});

// EDIT ENTRY

function editEntry(id) {
    const entry = entries.find(function(item) {
        return item.id === id;
    });

    if (!entry) return;

    editingId = id;

    titleInput.value = entry.title;
    textInput.value = entry.text;

    resetMood();

    moodButtons.forEach(function(button) {
        if (button.dataset.mood === entry.mood) {
            button.classList.add("selected");
            selectedMood = entry.mood;
        }
    });

    document.getElementById("saveEntryBtn").textContent =
        "Update My Entry ✿";

    formNote.textContent = "You are editing an old entry.";

    const words = entry.text.trim().split(/\s+/).length;

    document.getElementById("wordCount").textContent =
        words + (words === 1 ? " word" : " words");

    document.getElementById("write-entry").scrollIntoView({
        behavior: "smooth"
    });
}

// DELETE ENTRY

function deleteEntry(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this diary entry?"
    );

    if (!confirmed) return;

    const oldEntries = entries.slice();

    entries = entries.filter(function(entry) {
        return entry.id !== id;
    });

    if (!saveEntries()) {
        entries = oldEntries;
        return;
    }

    displayEntries();
}

// SEARCH AND FILTER

searchInput.addEventListener("input", displayEntries);
moodFilter.addEventListener("change", displayEntries);

// INITIAL DISPLAY

displayEntries();