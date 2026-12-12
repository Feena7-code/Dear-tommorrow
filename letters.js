const letterForm = document.getElementById("letterForm");

const nameInput = document.getElementById("letterName");
const dateInput = document.getElementById("letterDate");
const titleInput = document.getElementById("letterTitle");
const toInput = document.getElementById("letterTo");
const messageInput = document.getElementById("letterMessage");

const paperStyle = document.getElementById("paperStyle");
const fontStyle = document.getElementById("fontStyle");

const preview = document.getElementById("letterPreview");
const charCount = document.getElementById("charCount");
const saveButton = document.getElementById("saveButton");
const saveNote = document.getElementById("saveNote");

let editingId = null;

let letters = JSON.parse(localStorage.getItem("dearTomorrowLetters")) || [];

// Today's date
dateInput.value = new Date().toISOString().split("T")[0];

// Update the preview
function updatePreview() {
    document.getElementById("previewDate").textContent =
        dateInput.value || "Your date";

    document.getElementById("previewTitle").textContent =
        titleInput.value || "Your Letter Title";

    document.getElementById("previewTo").textContent =
        "Dear " + (toInput.value || "Someone") + ",";

    document.getElementById("previewMessage").textContent =
        messageInput.value || "Your words will appear here as you write...";

    document.getElementById("previewName").innerHTML =
        "With love,<br>" + (nameInput.value || "Your Name");

    charCount.textContent =
        messageInput.value.length + " characters";

    preview.className = "letter-paper " + paperStyle.value;

    if (fontStyle.value === "handwritten") {
        preview.classList.add("font-handwritten");
    } else if (fontStyle.value === "simple") {
        preview.classList.add("font-simple");
    }
}

// Update preview when typing or changing designs
const allInputs = [
    nameInput,
    dateInput,
    titleInput,
    toInput,
    messageInput,
    paperStyle,
    fontStyle
];

allInputs.forEach(function(input) {
    input.addEventListener("input", updatePreview);
    input.addEventListener("change", updatePreview);
});

updatePreview();

// Save letters
function saveLetters() {
    localStorage.setItem(
        "dearTomorrowLetters",
        JSON.stringify(letters)
    );
}

// Show saved letters
function displayLetters() {
    const savedLetters = document.getElementById("savedLetters");

    savedLetters.innerHTML = "";

    if (letters.length === 0) {
        savedLetters.innerHTML = `
            <div class="empty-message">
                <span>✉</span>
                <h3>No letters yet</h3>
                <p>Your saved letters will appear here.</p>
            </div>
        `;
        return;
    }

    letters.forEach(function(letter) {
        const card = document.createElement("div");
        card.className = "saved-card";

        const heading = document.createElement("h3");
        heading.textContent = letter.title;

        const details = document.createElement("p");
        details.textContent = "To: " + letter.to + " · " + letter.date;

        const buttons = document.createElement("div");
        buttons.className = "card-buttons";

        const editButton = document.createElement("button");
        editButton.textContent = "Edit";
        editButton.addEventListener("click", function() {
            editLetter(letter.id);
        });

        const downloadButton = document.createElement("button");
        downloadButton.textContent = "Download";
        downloadButton.addEventListener("click", function() {
            downloadLetter(letter);
        });

        const deleteButton = document.createElement("button");
        deleteButton.textContent = "Delete";
        deleteButton.className = "delete-button";
        deleteButton.addEventListener("click", function() {
            deleteLetter(letter.id);
        });

        buttons.append(editButton, downloadButton, deleteButton);
        card.append(heading, details, buttons);

        savedLetters.appendChild(card);
    });
}

// Save button
letterForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const letter = {
        id: editingId || Date.now(),
        name: nameInput.value.trim(),
        date: dateInput.value,
        title: titleInput.value.trim(),
        to: toInput.value.trim(),
        message: messageInput.value,
        paper: paperStyle.value,
        font: fontStyle.value
    };

    if (editingId !== null) {
        const index = letters.findIndex(function(item) {
            return item.id === editingId;
        });

        if (index !== -1) {
            letters[index] = letter;
        }

        saveNote.textContent = "Your letter has been updated.";
    } else {
        letters.push(letter);
        saveNote.textContent = "Your letter has been saved successfully.";
    }

    saveLetters();
    displayLetters();

    editingId = null;
    saveButton.textContent = "Save My Letter ✉";
});

// Edit a saved letter
function editLetter(id) {
    const letter = letters.find(function(item) {
        return item.id === id;
    });

    if (!letter) return;

    editingId = id;

    nameInput.value = letter.name;
    dateInput.value = letter.date;
    titleInput.value = letter.title;
    toInput.value = letter.to;
    messageInput.value = letter.message;
    paperStyle.value = letter.paper;
    fontStyle.value = letter.font;

    saveButton.textContent = "Update My Letter ✉";

    updatePreview();

    document.getElementById("write").scrollIntoView({
        behavior: "smooth"
    });
}

// Delete a letter
function deleteLetter(id) {
    const confirmed = confirm("Are you sure you want to delete this letter?");

    if (!confirmed) return;

    letters = letters.filter(function(letter) {
        return letter.id !== id;
    });

    saveLetters();
    displayLetters();

    if (editingId === id) {
        resetForm();
    }
}

// Download a letter as a text file
function downloadLetter(letter) {
    const content =
`DEAR TOMORROW

Title: ${letter.title}
From: ${letter.name}
To: ${letter.to}
Date: ${letter.date}

${letter.message}

With love,
${letter.name}
`;

    const file = new Blob([content], {
        type: "text/plain"
    });

    const url = URL.createObjectURL(file);

    const link = document.createElement("a");
    link.href = url;
    link.download = letter.title.replace(/[^a-z0-9]/gi, "_") + ".txt";

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
}

// Clear the editor
function resetForm() {
    letterForm.reset();
    dateInput.value = new Date().toISOString().split("T")[0];

    editingId = null;
    saveButton.textContent = "Save My Letter ✉";
    saveNote.textContent = "Your letters are saved privately in this browser.";

    updatePreview();
}

document.getElementById("clearButton").addEventListener("click", function() {
    resetForm();
});

displayLetters();