const board = document.getElementById("board");
const cardsArea = document.getElementById("dreamCards");
const threadLayer = document.getElementById("threadLayer");
const modal = document.getElementById("dreamModal");
const dreamForm = document.getElementById("dreamForm");

let dreams = JSON.parse(localStorage.getItem("dearTomorrowDreams")) || [];
let threads = JSON.parse(localStorage.getItem("dearTomorrowThreads")) || [];
let editingId = null;
let connectMode = false;
let selectedDreams = [];
let selectedCategory = "Places to Visit";

// Content for all eight categories
const categoryContent = {
    "My Future Career": {
        eyebrow: "THE FUTURE I WANT TO BUILD",
        heading: "Careers I Dream Of.",
        description: "The person I want to become and the future I want to build. Collect the careers and professional goals that inspire you.",
        button: "Add a Career Dream",
        icon: "✧",
        artEyebrow: "MY FUTURE, MY PATH...",
        artTitle: "A future<br>to create.",
        artText: "One step at a time, towards my dream."
    },

    "Places to Visit": {
        eyebrow: "THE WORLD IS WAITING",
        heading: "Places I want to see.",
        description: "Add your travel dreams to your board and collect the places you hope to visit one day.",
        button: "Add a Travel Dream",
        icon: "✈",
        artEyebrow: "ONE DAY, SOMEWHERE...",
        artTitle: "Let's see<br>the world.",
        artText: "Collect places, not just postcards."
    },

    "Things to Experience": {
        eyebrow: "MOMENTS I WANT TO LIVE",
        heading: "Experiences I Want to Live.",
        description: "From new adventures to little unforgettable moments, save all the experiences you hope to have.",
        button: "Add an Experience",
        icon: "♡",
        artEyebrow: "A LIFE FULL OF MOMENTS...",
        artTitle: "More things<br>to experience.",
        artText: "Make room for unforgettable memories."
    },

    "My Life Goals": {
        eyebrow: "SMALL STEPS, BIG DREAMS",
        heading: "Goals I Want to Achieve.",
        description: "Write down the milestones you want to reach and the things you want to accomplish in your life.",
        button: "Add a Life Goal",
        icon: "✦",
        artEyebrow: "ONE GOAL AT A TIME...",
        artTitle: "Keep going.<br>Keep growing.",
        artText: "Every little step counts."
    },

    "Things to Own": {
        eyebrow: "LITTLE WISHES, BIG SMILES",
        heading: "Things I Wish to Own.",
        description: "Save the special things you hope to own one day, from useful essentials to things that make you happy.",
        button: "Add Something I Want",
        icon: "❀",
        artEyebrow: "A LITTLE WISHLIST...",
        artTitle: "Things I<br>hope to have.",
        artText: "A collection of future wishes."
    },

    "Personal Dreams": {
        eyebrow: "DREAMS CLOSE TO MY HEART",
        heading: "Dreams Close to My Heart.",
        description: "Keep your personal wishes, promises and meaningful dreams together in one special place.",
        button: "Add a Personal Dream",
        icon: "♡",
        artEyebrow: "JUST FOR ME...",
        artTitle: "My own<br>little dreams.",
        artText: "Some wishes are close to the heart."
    },

    "Future Lifestyle": {
        eyebrow: "THE LIFE I IMAGINE",
        heading: "The Life I Imagine.",
        description: "Describe the lifestyle you hope to create, the routines you want and the kind of everyday life you imagine.",
        button: "Add My Lifestyle Dream",
        icon: "☼",
        artEyebrow: "MY FUTURE EVERYDAY...",
        artTitle: "A life<br>of my own.",
        artText: "Build a life that feels like yours."
    },

    "Someday List": {
        eyebrow: "NOT NOW, BUT SOMEDAY",
        heading: "Things I Want to Do Someday.",
        description: "Collect all those little wishes and unexpected ideas you may want to do one day. No deadline needed.",
        button: "Add to My Someday List",
        icon: "☆",
        artEyebrow: "MAYBE ONE DAY...",
        artTitle: "Someday<br>I'll do it.",
        artText: "Keep every little possibility."
    }
};

// Save dreams and connections
function saveData() {
    localStorage.setItem("dearTomorrowDreams", JSON.stringify(dreams));
    localStorage.setItem("dearTomorrowThreads", JSON.stringify(threads));
}

// Update the lower section when a category is clicked
function showCategory(category, shouldScroll = true) {
    const content = categoryContent[category];

    if (!content) return;

    selectedCategory = category;

    document.getElementById("detailEyebrow").textContent = content.eyebrow;
    document.getElementById("detailHeading").textContent = content.heading;
    document.getElementById("detailDescription").textContent = content.description;
    document.getElementById("detailAddButton").textContent = content.button;
    document.getElementById("detailIcon").textContent = content.icon;
    document.getElementById("detailArtEyebrow").textContent = content.artEyebrow;
    document.getElementById("detailArtTitle").innerHTML = content.artTitle;
    document.getElementById("detailArtText").textContent = content.artText;

    document.querySelectorAll(".category-card").forEach(card => {
        card.classList.toggle(
            "active-category",
            card.dataset.category === category
        );
    });

    if (shouldScroll) {
        document.getElementById("categoryDetails").scrollIntoView({
            behavior: "smooth",
            block: "center"
        });
    }
}

// Make category cards clickable
document.querySelectorAll(".category-card").forEach(card => {

    card.addEventListener("click", function() {
        showCategory(this.dataset.category);
    });

    card.addEventListener("keydown", function(event) {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            showCategory(this.dataset.category);
        }
    });

});

// Open the dream form
function openDreamForm(dream = null, category = selectedCategory) {

    modal.classList.add("show");
    dreamForm.reset();

    if (dream) {

        editingId = dream.id;

        document.getElementById("formHeading").textContent = "Edit Your Dream";
        document.getElementById("dreamTitle").value = dream.title;
        document.getElementById("dreamCategory").value = dream.category;
        document.getElementById("dreamDescription").value = dream.description;
        document.getElementById("dreamImage").value = dream.image;
        document.getElementById("dreamYear").value = dream.year;
        document.getElementById("dreamPriority").value = dream.priority;
        document.getElementById("dreamProgress").value = dream.progress;

    } else {

        editingId = null;

        document.getElementById("formHeading").textContent = "Add a Dream";
        document.getElementById("dreamCategory").value = category;

    }
}

// Close form
function closeDreamForm() {
    modal.classList.remove("show");
    editingId = null;
}

document.getElementById("openForm").addEventListener("click", function() {
    openDreamForm(null, selectedCategory);
});

document.getElementById("emptyAdd").addEventListener("click", function() {
    openDreamForm(null, selectedCategory);
});

document.getElementById("closeForm").addEventListener("click", closeDreamForm);

modal.addEventListener("click", function(event) {
    if (event.target === modal) {
        closeDreamForm();
    }
});

// Save or update dream
dreamForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const dream = {
        id: editingId || Date.now().toString(),

        title: document.getElementById("dreamTitle").value.trim(),

        category: document.getElementById("dreamCategory").value,

        description: document.getElementById("dreamDescription").value.trim(),

        image: document.getElementById("dreamImage").value.trim(),

        year: document.getElementById("dreamYear").value,

        priority: document.getElementById("dreamPriority").value,

        progress: document.getElementById("dreamProgress").value,

        x: 30 + Math.random() * Math.max(0, board.clientWidth - 240),

        y: 100 + Math.random() * Math.max(0, board.clientHeight - 270)
    };

    if (editingId) {

        const oldDream = dreams.find(item => item.id === editingId);

        if (oldDream) {
            dream.x = oldDream.x;
            dream.y = oldDream.y;
        }

        dreams = dreams.map(item =>
            item.id === editingId ? dream : item
        );

    } else {

        dreams.push(dream);

    }

    saveData();
    renderAll();
    closeDreamForm();

});

// Delete dream
function deleteDream(id) {

    if (!confirm("Are you sure you want to delete this dream?")) {
        return;
    }

    dreams = dreams.filter(dream => dream.id !== id);

    threads = threads.filter(thread =>
        thread.from !== id && thread.to !== id
    );

    saveData();
    renderAll();

}

// Edit dream
function editDream(id) {

    const dream = dreams.find(item => item.id === id);

    if (dream) {
        openDreamForm(dream);
    }

}

// Display dream cards
function renderDreams() {

    cardsArea.innerHTML = "";

    document.getElementById("emptyBoard").style.display =
        dreams.length === 0 ? "block" : "none";

    dreams.forEach((dream, index) => {

        const card = document.createElement("div");

        card.className = "dream-card";
        card.dataset.id = dream.id;

        card.style.left = dream.x + "px";
        card.style.top = dream.y + "px";

        card.style.setProperty(
            "--tilt",
            ((index % 5) - 2) + "deg"
        );

        const pin = document.createElement("div");
        pin.className = "pin";
        card.appendChild(pin);

        if (dream.image) {

            const img = document.createElement("img");

            img.src = dream.image;
            img.alt = dream.title;

            img.onerror = function() {
                img.remove();
            };

            card.appendChild(img);

        }

        const category = document.createElement("p");

        category.className = "dream-category";
        category.textContent = dream.category;

        card.appendChild(category);

        const title = document.createElement("h3");

        title.textContent = dream.title;

        card.appendChild(title);

        const year = document.createElement("p");

        year.className = "dream-year";
        year.textContent = dream.year ? "✧ " + dream.year : dream.priority;

        card.appendChild(year);

        const status = document.createElement("p");

        status.className = "card-status";
        status.textContent = "✦ " + dream.progress;

        card.appendChild(status);

        const actions = document.createElement("div");

        actions.className = "card-actions";

        const editButton = document.createElement("button");

        editButton.textContent = "Edit";

        editButton.addEventListener("click", function(event) {
            event.stopPropagation();
            editDream(dream.id);
        });

        const deleteButton = document.createElement("button");

        deleteButton.textContent = "Delete";

        deleteButton.addEventListener("click", function(event) {
            event.stopPropagation();
            deleteDream(dream.id);
        });

        actions.append(editButton, deleteButton);

        card.appendChild(actions);

        card.addEventListener("click", function() {
            if (connectMode) {
                selectForConnection(dream.id);
            }
        });

        makeDraggable(card, dream);

        cardsArea.appendChild(card);

    });

    renderThreads();
    updateStats();
    renderSomeday();

}

// Drag dream cards
function makeDraggable(card, dream) {

    let startX, startY, originalX, originalY, moved = false;

    card.addEventListener("pointerdown", function(event) {

        if (event.target.tagName === "BUTTON" || connectMode) {
            return;
        }

        startX = event.clientX;
        startY = event.clientY;

        originalX = dream.x;
        originalY = dream.y;

        moved = false;

        card.setPointerCapture(event.pointerId);

    });

    card.addEventListener("pointermove", function(event) {

        if (!card.hasPointerCapture(event.pointerId)) {
            return;
        }

        const dx = event.clientX - startX;
        const dy = event.clientY - startY;

        if (Math.abs(dx) + Math.abs(dy) > 4) {
            moved = true;
        }

        if (moved) {

            dream.x = Math.max(
                0,
                Math.min(
                    board.clientWidth - card.offsetWidth,
                    originalX + dx
                )
            );

            dream.y = Math.max(
                0,
                Math.min(
                    board.clientHeight - card.offsetHeight,
                    originalY + dy
                )
            );

            card.style.left = dream.x + "px";
            card.style.top = dream.y + "px";

            renderThreads();

        }

    });

    card.addEventListener("pointerup", function() {

        if (moved) {
            saveData();
        }

    });

}

// Automatically connect dreams in the same category
function automaticConnections() {

    threads = [];

    for (let i = 0; i < dreams.length; i++) {

        for (let j = i + 1; j < dreams.length; j++) {

            if (dreams[i].category === dreams[j].category) {

                threads.push({
                    from: dreams[i].id,
                    to: dreams[j].id,
                    automatic: true
                });

            }

        }

    }

    saveData();
    renderThreads();

    document.getElementById("boardMessage").textContent =
        "Related dreams have been connected!";

}

// Manual connection mode
document.getElementById("connectMode").addEventListener("click", function() {

    connectMode = !connectMode;

    selectedDreams = [];

    this.classList.toggle("selected", connectMode);

    document.getElementById("boardMessage").textContent =
        connectMode
        ? "Now select two dream cards to connect them."
        : "Connection mode turned off.";

    document.querySelectorAll(".dream-card").forEach(card => {
        card.classList.remove("selected");
    });

});

// Select dreams to connect
function selectForConnection(id) {

    if (selectedDreams.includes(id)) {
        return;
    }

    selectedDreams.push(id);

    const card = document.querySelector(
        `.dream-card[data-id="${id}"]`
    );

    if (card) {
        card.classList.add("selected");
    }

    if (selectedDreams.length === 2) {

        const [from, to] = selectedDreams;

        const alreadyConnected = threads.some(thread =>
            (thread.from === from && thread.to === to) ||
            (thread.from === to && thread.to === from)
        );

        if (alreadyConnected) {

            document.getElementById("boardMessage").textContent =
                "These dreams are already connected.";

        } else {

            threads.push({
                from: from,
                to: to,
                automatic: false
            });

            saveData();
            renderThreads();

            document.getElementById("boardMessage").textContent =
                "Your two dreams are now connected!";

        }

        selectedDreams = [];

        document.querySelectorAll(".dream-card").forEach(card => {
            card.classList.remove("selected");
        });

    }

}

// Draw red threads
function renderThreads() {

    threadLayer.innerHTML = "";

    threads.forEach(thread => {

        const first = dreams.find(dream => dream.id === thread.from);
        const second = dreams.find(dream => dream.id === thread.to);

        if (!first || !second) {
            return;
        }

        const firstCard = document.querySelector(
            `.dream-card[data-id="${first.id}"]`
        );

        const secondCard = document.querySelector(
            `.dream-card[data-id="${second.id}"]`
        );

        if (!firstCard || !secondCard) {
            return;
        }

        const x1 = first.x + firstCard.offsetWidth / 2;
        const y1 = first.y + firstCard.offsetHeight / 2;

        const x2 = second.x + secondCard.offsetWidth / 2;
        const y2 = second.y + secondCard.offsetHeight / 2;

        const middleX = (x1 + x2) / 2;
        const middleY = (y1 + y2) / 2 - 25;

        const line = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "path"
        );

        line.setAttribute(
            "d",
            `M ${x1} ${y1} Q ${middleX} ${middleY} ${x2} ${y2}`
        );

        line.setAttribute("class", "thread");

        threadLayer.appendChild(line);

    });

}

// Clear all connections
document.getElementById("clearThreads").addEventListener("click", function() {

    if (!confirm("Remove all threads from your dream board?")) {
        return;
    }

    threads = [];

    saveData();
    renderThreads();

    document.getElementById("boardMessage").textContent =
        "All connections have been cleared.";

});

document.getElementById("autoConnect").addEventListener(
    "click",
    automaticConnections
);

// Update statistics
function updateStats() {

    const total = dreams.length;

    const completed = dreams.filter(
        dream => dream.progress === "Achieved"
    ).length;

    document.getElementById("totalDreams").textContent = total;

    document.getElementById("completedDreams").textContent = completed;

    document.getElementById("activeDreams").textContent =
        total - completed;

}

// Show Someday List dreams
function renderSomeday() {

    const list = document.getElementById("somedayList");

    list.innerHTML = "";

    const somedayDreams = dreams.filter(
        dream => dream.category === "Someday List"
    );

    somedayDreams.forEach(dream => {

        const item = document.createElement("div");

        item.className = "someday-item";
        item.textContent = "✧ " + dream.title;

        list.appendChild(item);

    });

    if (somedayDreams.length === 0) {

        const message = document.createElement("p");

        message.textContent = "Your someday wishes will appear here.";
        message.style.color = "#98796d";

        list.appendChild(message);

    }

}

// Lower section button opens the form for selected category
document.getElementById("detailAddButton").addEventListener("click", function() {

    openDreamForm(null, selectedCategory);

});

// Future letter
const futureLetter = document.getElementById("futureLetter");

const savedLetter = localStorage.getItem("dearTomorrowFutureLetter");

if (savedLetter) {
    futureLetter.value = savedLetter;
}

document.getElementById("saveLetter").addEventListener("click", function() {

    localStorage.setItem(
        "dearTomorrowFutureLetter",
        futureLetter.value
    );

    document.getElementById("letterStatus").textContent =
        "Your letter has been saved. ✧";

});

// Render everything
function renderAll() {
    renderDreams();
}

// Initial page setup
showCategory("Places to Visit", false);
renderAll();