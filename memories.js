const memoryForm = document.getElementById("memoryForm");

const photoInput = document.getElementById("memoryPhoto");
const titleInput = document.getElementById("memoryTitle");
const dateInput = document.getElementById("memoryDate");
const locationInput = document.getElementById("memoryLocation");
const descriptionInput = document.getElementById("memoryDescription");
const relatedInput = document.getElementById("relatedMemory");

const memoryModal = document.getElementById("memoryModal");
const detailModal = document.getElementById("detailModal");

const memoryGrid = document.getElementById("memoryGrid");
const boardContent = document.getElementById("boardContent");
const boardViewport = document.getElementById("boardViewport");
const threadLayer = document.getElementById("threadLayer");

const photoPreview = document.getElementById("photoPreview");
const formNote = document.getElementById("formNote");

let memories = [];

try {
    memories = JSON.parse(
        localStorage.getItem("dearTomorrowMemories") || "[]"
    );
} catch (error) {
    memories = [];
}

let editingId = null;
let selectedMemoryId = null;
let temporaryPhoto = "";
let currentZoom = 1;
let boardX = 0;
let boardY = 0;

const savedPhotoLimit = 800;

// SAVE DATA

function saveMemories() {
    try {
        localStorage.setItem(
            "dearTomorrowMemories",
            JSON.stringify(memories)
        );

        return true;
    } catch (error) {
        alert(
            "Browser storage is full. Try using smaller photos or deleting some old memories."
        );

        return false;
    }
}

// COMPRESS PHOTO

function compressPhoto(file) {
    return new Promise(function(resolve, reject) {
        const reader = new FileReader();

        reader.onload = function() {
            const image = new Image();

            image.onload = function() {
                const canvas = document.createElement("canvas");

                let width = image.width;
                let height = image.height;

                if (width > savedPhotoLimit || height > savedPhotoLimit) {
                    const scale = Math.min(
                        savedPhotoLimit / width,
                        savedPhotoLimit / height
                    );

                    width = Math.round(width * scale);
                    height = Math.round(height * scale);
                }

                canvas.width = width;
                canvas.height = height;

                const context = canvas.getContext("2d");

                context.drawImage(image, 0, 0, width, height);

                const compressed = canvas.toDataURL(
                    "image/jpeg",
                    0.65
                );

                resolve(compressed);
            };

            image.onerror = reject;
            image.src = reader.result;
        };

        reader.onerror = reject;
        reader.readAsDataURL(file);
    });
}

// PHOTO PREVIEW

photoInput.addEventListener("change", function() {
    const file = photoInput.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
        formNote.textContent = "Please choose an image file.";
        photoInput.value = "";
        return;
    }

    if (file.size > 8 * 1024 * 1024) {
        formNote.textContent =
            "Please choose a photo smaller than 8 MB.";
        photoInput.value = "";
        return;
    }

    const reader = new FileReader();

    reader.onload = function() {
        photoPreview.innerHTML = "";

        const image = document.createElement("img");
        image.src = reader.result;
        image.alt = "Selected memory preview";

        photoPreview.appendChild(image);
    };

    reader.readAsDataURL(file);
});

// OPEN ADD MEMORY FORM

function openAddForm() {
    editingId = null;
    temporaryPhoto = "";

    memoryForm.reset();

    document.getElementById("formHeading").textContent =
        "Add a Memory";

    document.getElementById("saveMemoryBtn").textContent =
        "Pin My Memory ✿";

    document.getElementById("photoNote").textContent =
        "Choose a photo from your device.";

    photoPreview.innerHTML =
        "<span>Your photo preview will appear here</span>";

    dateInput.value = new Date().toLocaleDateString("en-CA");

    formNote.textContent = "";

    updateRelatedOptions();

    memoryModal.classList.add("show");
}

document.getElementById("addMemoryBtn").addEventListener(
    "click",
    openAddForm
);

// CLOSE FORMS

document.getElementById("closeMemoryModal").addEventListener(
    "click",
    function() {
        memoryModal.classList.remove("show");
    }
);

document.getElementById("closeDetailModal").addEventListener(
    "click",
    function() {
        detailModal.classList.remove("show");
    }
);

memoryModal.addEventListener("click", function(event) {
    if (event.target === memoryModal) {
        memoryModal.classList.remove("show");
    }
});

detailModal.addEventListener("click", function(event) {
    if (event.target === detailModal) {
        detailModal.classList.remove("show");
    }
});

// RELATED MEMORY OPTIONS

function updateRelatedOptions() {
    relatedInput.innerHTML = "";

    const emptyOption = document.createElement("option");
    emptyOption.value = "";
    emptyOption.textContent = "No connection";

    relatedInput.appendChild(emptyOption);

    memories.forEach(function(memory) {
        if (memory.id === editingId) return;

        const option = document.createElement("option");

        option.value = memory.id;
        option.textContent = memory.title;

        relatedInput.appendChild(option);
    });
}

// ADD OR EDIT MEMORY

memoryForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const title = titleInput.value.trim();
    const description = descriptionInput.value.trim();

    if (!title || !description || !dateInput.value) {
        formNote.textContent = "Please fill in the required fields.";
        return;
    }

    const existingMemory = memories.find(function(memory) {
        return memory.id === editingId;
    });

    let photo = temporaryPhoto || (existingMemory ? existingMemory.photo : "");

    const file = photoInput.files[0];

    if (file) {
        formNote.textContent = "Preparing your photo...";

        try {
            photo = await compressPhoto(file);
        } catch (error) {
            formNote.textContent = "Could not load this photo. Try another one.";
            return;
        }
    }

    if (!photo) {
        formNote.textContent = "Please choose a photo.";
        return;
    }

    const memory = {
        id: editingId || Date.now(),
        title: title,
        date: dateInput.value,
        location: locationInput.value.trim(),
        description: description,
        photo: photo,
        relatedId: relatedInput.value
            ? Number(relatedInput.value)
            : null
    };

    let oldMemories = memories.slice();

    if (editingId) {
        const index = memories.findIndex(function(item) {
            return item.id === editingId;
        });

        if (index !== -1) {
            memories[index] = memory;
        }
    } else {
        memories.push(memory);
    }

    if (!saveMemories()) {
        memories = oldMemories;
        return;
    }

    memoryModal.classList.remove("show");

    renderMemories();
});

// DISPLAY MEMORY CARDS

function renderMemories() {
    memoryGrid.innerHTML = "";

    if (memories.length === 0) {
        memoryGrid.innerHTML = `
            <div class="wall-empty">
                <span>✿</span>
                <h3>Your wall is waiting.</h3>
                <p>Add your first memory to begin your collection.</p>
            </div>
        `;

        threadLayer.innerHTML = "";
        return;
    }

    memories.forEach(function(memory) {
        const card = document.createElement("div");

        card.className = "memory-card";
        card.dataset.id = memory.id;

        const pin = document.createElement("span");
        pin.className = "memory-pin";

        const image = document.createElement("img");
        image.src = memory.photo;
        image.alt = memory.title;

        const title = document.createElement("h3");
        title.textContent = memory.title;

        const date = document.createElement("p");
        date.className = "memory-small-date";
        date.textContent = memory.date;

        card.append(pin, image, title, date);

        card.addEventListener("click", function() {
            showMemory(memory.id);
        });

        memoryGrid.appendChild(card);
    });

    drawThreads();
}

// DRAW RED THREADS

function drawThreads() {
    threadLayer.innerHTML = "";

    const width = boardContent.clientWidth;
    const height = Math.max(
        boardContent.scrollHeight,
        boardViewport.clientHeight
    );

    threadLayer.setAttribute("viewBox", "0 0 " + width + " " + height);
    threadLayer.setAttribute("width", width);
    threadLayer.setAttribute("height", height);

    memories.forEach(function(memory) {
        if (!memory.relatedId) return;

        const firstCard = memoryGrid.querySelector(
            '[data-id="' + memory.id + '"]'
        );

        const secondCard = memoryGrid.querySelector(
            '[data-id="' + memory.relatedId + '"]'
        );

        if (!firstCard || !secondCard) return;

        const x1 = firstCard.offsetLeft + firstCard.offsetWidth / 2
            + memoryGrid.offsetLeft;

        const y1 = firstCard.offsetTop + firstCard.offsetHeight / 2
            + memoryGrid.offsetTop;

        const x2 = secondCard.offsetLeft + secondCard.offsetWidth / 2
            + memoryGrid.offsetLeft;

        const y2 = secondCard.offsetTop + secondCard.offsetHeight / 2
            + memoryGrid.offsetTop;

        const middleX = (x1 + x2) / 2;
        const middleY = (y1 + y2) / 2 - 30;

        const line = document.createElementNS(
            "http://www.w3.org/2000/svg",
            "path"
        );

        line.setAttribute(
            "d",
            "M " + x1 + " " + y1 +
            " Q " + middleX + " " + middleY +
            " " + x2 + " " + y2
        );

        line.setAttribute("class", "thread-line");

        threadLayer.appendChild(line);
    });
}

// SHOW FULL MEMORY

function showMemory(id) {
    const memory = memories.find(function(item) {
        return item.id === id;
    });

    if (!memory) return;

    selectedMemoryId = id;

    document.getElementById("detailImage").src = memory.photo;
    document.getElementById("detailTitle").textContent = memory.title;

    let details = memory.date;

    if (memory.location) {
        details += " · " + memory.location;
    }

    document.getElementById("detailMeta").textContent = details;

    document.getElementById("detailDescription").textContent =
        memory.description;

    const related = memories.find(function(item) {
        return item.id === memory.relatedId;
    });

    const connectedTo = memories.find(function(item) {
        return item.relatedId === memory.id;
    });

    let connectionText = "No connected memory yet.";

    if (related) {
        connectionText = "Connected with: " + related.title;
    } else if (connectedTo) {
        connectionText = "Connected with: " + connectedTo.title;
    }

    document.getElementById("detailConnection").textContent =
        "♡ " + connectionText;

    detailModal.classList.add("show");
}

// EDIT MEMORY

document.getElementById("editMemoryBtn").addEventListener(
    "click",
    function() {
        const memory = memories.find(function(item) {
            return item.id === selectedMemoryId;
        });

        if (!memory) return;

        editingId = memory.id;
        temporaryPhoto = memory.photo;

        detailModal.classList.remove("show");
        memoryForm.reset();

        document.getElementById("formHeading").textContent =
            "Edit Your Memory";

        document.getElementById("saveMemoryBtn").textContent =
            "Update Memory ✿";

        titleInput.value = memory.title;
        dateInput.value = memory.date;
        locationInput.value = memory.location;
        descriptionInput.value = memory.description;

        photoPreview.innerHTML = "";

        const image = document.createElement("img");
        image.src = memory.photo;
        image.alt = "Current memory photo";

        photoPreview.appendChild(image);

        document.getElementById("photoNote").textContent =
            "Choose another photo if you want to replace this one.";

        updateRelatedOptions();

        relatedInput.value = memory.relatedId || "";

        formNote.textContent = "";

        memoryModal.classList.add("show");
    }
);

// DELETE MEMORY

document.getElementById("deleteMemoryBtn").addEventListener(
    "click",
    function() {
        const confirmed = confirm(
            "Are you sure you want to delete this memory?"
        );

        if (!confirmed) return;

        const deletedId = selectedMemoryId;

        const oldMemories = memories.slice();

        memories = memories.filter(function(memory) {
            return memory.id !== deletedId &&
                memory.relatedId !== deletedId;
        });

        if (!saveMemories()) {
            memories = oldMemories;
            return;
        }

        detailModal.classList.remove("show");

        renderMemories();
    }
);

// ZOOM

function updateBoardView() {
    boardContent.style.transform =
        "translate(" + boardX + "px, " + boardY + "px) scale(" + currentZoom + ")";

    document.getElementById("zoomValue").textContent =
        Math.round(currentZoom * 100) + "%";
}

document.getElementById("zoomIn").addEventListener("click", function() {
    currentZoom = Math.min(1.4, currentZoom + 0.1);
    updateBoardView();
});

document.getElementById("zoomOut").addEventListener("click", function() {
    currentZoom = Math.max(0.7, currentZoom - 0.1);
    updateBoardView();
});

document.getElementById("resetBoard").addEventListener("click", function() {
    currentZoom = 1;
    boardX = 0;
    boardY = 0;
    updateBoardView();
});

// DRAG BOARD

let isDragging = false;
let startX = 0;
let startY = 0;

boardViewport.addEventListener("pointerdown", function(event) {
    if (event.target.closest(".memory-card")) return;

    isDragging = true;

    startX = event.clientX - boardX;
    startY = event.clientY - boardY;

    boardViewport.classList.add("dragging");
    boardViewport.setPointerCapture(event.pointerId);
});

boardViewport.addEventListener("pointermove", function(event) {
    if (!isDragging) return;

    boardX = event.clientX - startX;
    boardY = event.clientY - startY;

    updateBoardView();
});

function stopDragging() {
    isDragging = false;
    boardViewport.classList.remove("dragging");
}

boardViewport.addEventListener("pointerup", stopDragging);
boardViewport.addEventListener("pointercancel", stopDragging);
boardViewport.addEventListener("lostpointercapture", stopDragging);

// INITIAL LOAD

renderMemories();
updateBoardView();

window.addEventListener("resize", drawThreads);