// NAVBAR

const navbar = document.getElementById("navbar");
const menuToggle = document.getElementById("menuToggle");
const navLinks = document.getElementById("navLinks");
const navItems = document.querySelectorAll(".nav-link");

window.addEventListener("scroll", function () {

    navbar.classList.toggle("scrolled", window.scrollY > 40);

});


// MOBILE MENU

menuToggle.addEventListener("click", function () {

    navLinks.classList.toggle("show");
    menuToggle.classList.toggle("active");

    const isOpen = navLinks.classList.contains("show");

    menuToggle.setAttribute("aria-expanded", isOpen);

});


// CLOSE MENU AFTER CLICK

navItems.forEach(function (link) {

    link.addEventListener("click", function () {

        navLinks.classList.remove("show");
        menuToggle.classList.remove("active");
        menuToggle.setAttribute("aria-expanded", "false");

    });

});


// ACTIVE NAVBAR LINK

const sections = document.querySelectorAll(
    "#home, #write, #time-capsule, #memories, #journal, #dreams"
);

const observer = new IntersectionObserver(function (entries) {

    entries.forEach(function (entry) {

        if (entry.isIntersecting) {

            navItems.forEach(function (link) {
                link.classList.remove("active");
            });

            const activeLink = document.querySelector(
                '.nav-link[href="#' + entry.target.id + '"]'
            );

            if (activeLink) {
                activeLink.classList.add("active");
            }

        }

    });

}, {
    rootMargin: "-30% 0px -60% 0px"
});

sections.forEach(function (section) {
    observer.observe(section);
});


// ENVELOPE ANIMATION

const envelope = document.getElementById("envelope");
const envelopeHint = document.getElementById("envelopeHint");

envelope.addEventListener("click", function () {

    envelope.classList.toggle("open");

    if (envelope.classList.contains("open")) {

        envelopeHint.textContent = "A little message, just for you ♡";

    } else {

        envelopeHint.textContent = "Click the envelope to open it";

    }

});


// DAILY MESSAGES - 100 ORIGINAL MESSAGES

const messages = [

    // SELF LOVE

    "You deserve the same kindness you give to everyone else.",
    "Never forget that you are worthy of beautiful things.",
    "You do not have to be perfect to be wonderful.",
    "Give yourself permission to grow at your own pace.",
    "Your little efforts matter more than you realize.",
    "You are allowed to begin again, as many times as needed.",
    "Be proud of the person you are becoming.",
    "You deserve moments of peace and happiness.",
    "Your worth is not measured by your achievements.",
    "Learn to appreciate the person looking back at you.",
    "You are more than your mistakes.",
    "Treat your dreams and yourself with tenderness.",
    "It is okay to take your time.",
    "You deserve a life that feels like your own.",
    "Your existence makes this world a little different.",
    "Celebrate even the smallest steps forward.",
    "You can be a work in progress and still be wonderful.",
    "Remember to make time for yourself.",
    "You are growing in ways you cannot always see.",
    "Be gentle with your own journey.",

    // DREAMS AND GOALS

    "Your dreams deserve more than just a place in your imagination.",
    "One small step can take you somewhere beautiful.",
    "Keep a little space in your heart for big dreams.",
    "The future is waiting for the efforts you make today.",
    "Do not let the fear of beginning stop you.",
    "Your goals are worth your patience.",
    "Every skill you learn is a gift to your future self.",
    "Keep going, even when progress feels invisible.",
    "One day, your hard work will become your favourite memory.",
    "Dream beyond what you currently know.",
    "Your journey does not need to look like anyone else's.",
    "Let your curiosity lead you to new places.",
    "The smallest beginning can lead to a beautiful story.",
    "Build a future that makes you feel excited.",
    "Keep collecting reasons to believe in yourself.",
    "Your ambitions deserve your attention.",
    "Be brave enough to try something new.",
    "You have so many chapters left to write.",
    "Let today's effort become tomorrow's achievement.",
    "Never stop discovering what you are capable of.",

    // HOPE AND FUTURE

    "Beautiful things can happen in unexpected chapters.",
    "Your story is still unfolding. Give it time.",
    "Tomorrow is another chance to discover something wonderful.",
    "Leave a little room for surprises.",
    "Not every unanswered question needs an answer today.",
    "The future is not written yet.",
    "There is still so much beauty waiting to find you.",
    "Trust the process of becoming.",
    "Some of the best memories have not happened yet.",
    "A new chapter can begin with one simple decision.",
    "Let hope be a quiet part of your everyday life.",
    "The next page might hold something beautiful.",
    "Keep looking forward with an open heart.",
    "Every season brings a different kind of beauty.",
    "Your future self is cheering for your little efforts.",
    "You never know which ordinary day will become special.",
    "Give tomorrow a chance to surprise you.",
    "Life has more stories than you have imagined.",
    "Keep believing in the possibilities ahead.",
    "There is beauty in not knowing everything yet.",

    // MEMORIES AND LIFE

    "One day, today's ordinary moments may become precious memories.",
    "Take pictures of the little things you want to remember.",
    "Some moments deserve to live beyond the moment.",
    "Never underestimate the beauty of an ordinary day.",
    "Your memories are little pieces of your story.",
    "Remember how far you have travelled to reach today.",
    "Keep the moments that make your heart feel full.",
    "A handwritten memory can outlive a thousand passing thoughts.",
    "The smallest details sometimes become our favourite memories.",
    "Save a little piece of today for tomorrow.",
    "Your life is made of moments, not just milestones.",
    "One day, you will miss the things you barely notice now.",
    "Let yourself enjoy the chapter you are living.",
    "Every memory has a story worth remembering.",
    "Some days deserve an extra page in your diary.",
    "Keep the photographs that make you tell stories.",
    "Your past is part of your story, not its ending.",
    "Notice the little things before they become yesterday.",
    "Life becomes beautiful in unexpected details.",
    "Make memories you will love looking back on.",

    // LITTLE REMINDERS

    "Drink some water, take a breath, and keep going.",
    "You do not need to figure out everything today.",
    "A quiet day can still be a meaningful day.",
    "Make room for things that bring you joy.",
    "It is okay if today was not your most productive day.",
    "Take a moment to notice how far you have come.",
    "You are allowed to change your mind.",
    "Let yourself enjoy the little victories.",
    "Not every beautiful thing needs to be rushed.",
    "A fresh page is always waiting.",
    "Keep your heart open to new experiences.",
    "You can take a break without giving up.",
    "There is no deadline for becoming yourself.",
    "Make something beautiful out of an ordinary moment.",
    "Your pace is your own.",
    "Do not forget to enjoy the journey.",
    "Leave a little room for laughter today.",
    "Small acts of courage count too.",
    "You are writing a story only you can tell.",
    "And remember, tomorrow is another page."

];


// DATE-BASED DAILY MESSAGE

const dailyMessage = document.getElementById("dailyMessage");
const nextMessage = document.getElementById("nextMessage");

const today = new Date();

const dateKey =
    today.getFullYear() + "-" +
    (today.getMonth() + 1) + "-" +
    today.getDate();

const storageKey = "dearTomorrowMessage-" + dateKey;


// Calculate today's default message

const startDate = new Date(2026, 0, 1);

const currentDate = new Date(
    today.getFullYear(),
    today.getMonth(),
    today.getDate()
);

const dayNumber = Math.floor(
    (currentDate - startDate) / (1000 * 60 * 60 * 24)
);

const defaultIndex =
    ((dayNumber % messages.length) + messages.length) % messages.length;


// Load saved daily message

let currentIndex = defaultIndex;

const savedMessage = localStorage.getItem(storageKey);

if (savedMessage !== null) {

    const savedIndex = Number(savedMessage);

    if (
        Number.isInteger(savedIndex) &&
        savedIndex >= 0 &&
        savedIndex < messages.length
    ) {
        currentIndex = savedIndex;
    }

}


// DISPLAY MESSAGE

function showMessage(index) {

    dailyMessage.style.opacity = "0";

    setTimeout(function () {

        dailyMessage.textContent = messages[index];

        dailyMessage.style.opacity = "1";

    }, 250);

}


// Show today's message

showMessage(currentIndex);


// NEXT MESSAGE BUTTON

nextMessage.addEventListener("click", function () {

    let newIndex;

    do {

        newIndex = Math.floor(Math.random() * messages.length);

    } while (newIndex === currentIndex);

    currentIndex = newIndex;

    localStorage.setItem(storageKey, currentIndex);

    showMessage(currentIndex);

});


// FIRST LOAD ANIMATION

window.addEventListener("load", function () {

    document.body.classList.add("page-loaded");

});