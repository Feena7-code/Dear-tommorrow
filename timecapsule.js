const capsuleForm = document.getElementById("capsuleForm");

const titleInput = document.getElementById("capsuleTitle");
const savedLetterSelect = document.getElementById("savedLetter");
const messageInput = document.getElementById("capsuleMessage");
const openDateInput = document.getElementById("openDate");

const capsuleList = document.getElementById("capsuleList");
const formNote = document.getElementById("formNote");

const modal = document.getElementById("openModal");

let capsules = JSON.parse(
    localStorage.getItem("dearTomorrowCapsules") || "[]"
);

let savedLetters = JSON.parse(
    localStorage.getItem("dearTomorrowLetters") || "[]"
);

// Local date helper
function getLocalDate() {
    const today = new Date();

    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, "0");
    const day = String(today.getDate()).padStart(2, "0");

    return year + "-" + month + "-" + day;
}

// Set minimum opening date to tomorrow
function setMinimumDate() {
    const tomorrow = new Date();
    tomorrow.setDate(tomorrow.getDate() + 1);

    const year = tomorrow.getFullYear();
    const month = String(tomorrow.getMonth() + 1).padStart(2, "0");
    const day = String(tomorrow.getDate()).padStart(2, "0");

    openDateInput.min = year + "-" + month + "-" + day;
}

setMinimumDate();

// Save capsules
function saveCapsules() {
    localStorage.setItem(
        "dearTomorrowCapsules",
        JSON.stringify(capsules)
    );
}

// Load letters from the Write a Letter page
function loadSavedLetters() {
    savedLetterSelect.innerHTML =
        '<option value="">Write a new message instead</option>';

    savedLetters.forEach(function(letter) {
        const option = document.createElement("option");

        option.value = letter.id;
        option.textContent = letter.title;

        savedLetterSelect.appendChild(option);
    });
}

// Select an existing letter
savedLetterSelect.addEventListener("change", function() {
    const selectedId = Number(savedLetterSelect.value);

    if (!selectedLetterExists(selectedId)) {
        return;
    }

    const letter = savedLetters.find(function(item) {
        return item.id === selectedId;
    });

    titleInput.value = letter.title;
    messageInput.value = letter.message;

    formNote.textContent =
        "Your saved letter has been added. You can still edit this message.";
});

function selectedLetterExists(id) {
    return savedLetters.some(function(letter) {
        return letter.id === id;
    });
}

// Create a new capsule
capsuleForm.addEventListener("submit", function(event) {
    event.preventDefault();

    const today = getLocalDate();

    if (openDateInput.value <= today) {
        formNote.textContent = "Please select a future date.";
        return;
    }

    const capsule = {
        id: Date.now(),
        title: titleInput.value.trim(),
        message: messageInput.value.trim(),
        openDate: openDateInput.value,
        createdDate: today
    };

    if (!capsule.title || !capsule.message) {
        formNote.textContent = "Please fill in all the required details.";
        return;
    }

    capsules.push(capsule);

    saveCapsules();

    capsuleForm.reset();
    savedLetterSelect.value = "";

    formNote.textContent =
        "Your time capsule has been sealed. See you in the future!";

    displayCapsules();
});

// Calculate remaining days
function getDaysRemaining(date) {
    const today = getLocalDate();

    const todayNumber = Date.parse(today + "T00:00:00Z");
    const targetNumber = Date.parse(date + "T00:00:00Z");

    return Math.ceil((targetNumber - todayNumber) / 86400000);
}

// Display capsules
function displayCapsules() {
    capsuleList.innerHTML = "";

    if (capsules.length === 0) {
        capsuleList.innerHTML = `
            <div class="empty-state">
                <span>✉</span>
                <h3>Your time capsules will live here.</h3>
                <p>Create your first capsule and give your words a future.</p>
            </div>
        `;
        return;
    }

    capsules.forEach(function(capsule) {
        const days = getDaysRemaining(capsule.openDate);
        const isOpen = days <= 0;

        const card = document.createElement("div");
        card.className = "capsule-card";

        const top = document.createElement("div");
        top.className = "card-top";

        const icon = document.createElement("span");
        icon.className = "lock-icon";
        icon.textContent = isOpen ? "✉" : "🔒";

        const status = document.createElement("span");
        status.className = "status";
        status.textContent = isOpen ? "READY TO OPEN" : "SEALED";

        top.append(icon, status);

        const heading = document.createElement("h3");
        heading.textContent = capsule.title;

        const date = document.createElement("p");
        date.textContent = "Opening date: " + capsule.openDate;

        const countdown = document.createElement("div");
        countdown.className = "countdown";

        if (isOpen) {
            countdown.textContent = "Your moment has arrived!";
        } else if (days === 1) {
            countdown.textContent = "Just 1 day left...";
        } else {
            countdown.textContent = days + " days until your letter opens";
        }

        const actions = document.createElement("div");
        actions.className = "card-actions";

        const openButton = document.createElement("button");
        openButton.className = "open-button";
        openButton.textContent = isOpen ? "Open Letter ✉" : "Still Locked";
        openButton.disabled = !isOpen;

        openButton.addEventListener("click", function() {
            if (getDaysRemaining(capsule.openDate) <= 0) {
                openCapsule(capsule);
            }
        });

        const deleteButton = document.createElement("button");
        deleteButton.className = "delete-button";
        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function() {
            deleteCapsule(capsule.id);
        });

        actions.append(openButton, deleteButton);
        card.append(top, heading, date, countdown, actions);

        capsuleList.appendChild(card);
    });
}

// Open a capsule after its date
function openCapsule(capsule) {
    if (getDaysRemaining(capsule.openDate) > 0) {
        return;
    }

    document.getElementById("modalTitle").textContent = capsule.title;
    document.getElementById("modalDate").textContent =
        "Written on " + capsule.createdDate;

    document.getElementById("modalMessage").textContent =
        capsule.message;

    modal.classList.add("show");
}

// Close modal
document.getElementById("closeModal").addEventListener("click", function() {
    modal.classList.remove("show");
});

modal.addEventListener("click", function(event) {
    if (event.target === modal) {
        modal.classList.remove("show");
    }
});

// Delete a capsule
function deleteCapsule(id) {
    const confirmed = confirm(
        "Are you sure you want to delete this time capsule?"
    );

    if (!confirmed) {
        return;
    }

    capsules = capsules.filter(function(capsule) {
        return capsule.id !== id;
    });

    saveCapsules();
    displayCapsules();
}

// Initial display
loadSavedLetters();
displayCapsules();