// ---------- Menu button ----------
// Laptop: makes the sidebar small (icons only)
// Phone: opens the sidebar over the page

let menuBtn = document.getElementById("menuBtn");
let overlay = document.getElementById("overlay");

menuBtn.addEventListener("click", function () {
    if (window.innerWidth <= 650) {
        document.body.classList.toggle("menu-open");
    } else {
        document.body.classList.toggle("small-sidebar");
    }
});

overlay.addEventListener("click", function () {
    document.body.classList.remove("menu-open");
});

window.addEventListener("resize", function () {
    if (window.innerWidth > 650) {
        document.body.classList.remove("menu-open");
        document.body.classList.remove("search-open");
    }
});


// ---------- Mobile search ----------
// On phones the search bar is hidden; the search icon opens it full width

document.getElementById("mobileSearch").addEventListener("click", function () {
    document.body.classList.add("search-open");
    document.getElementById("searchInput").focus();
});

document.getElementById("searchBack").addEventListener("click", function () {
    document.body.classList.remove("search-open");
});


// ---------- Search and category filter (AI-assisted features) ----------

let videos = document.querySelectorAll(".video");
let chips = document.querySelectorAll(".chip[data-filter]");
let searchForm = document.getElementById("searchForm");
let searchInput = document.getElementById("searchInput");
let searchClear = document.getElementById("searchClear");
let noResults = document.querySelector(".no-results");
let watchLaterEmpty = document.getElementById("watchLaterEmpty");
let clearFilters = document.getElementById("clearFilters");

let activeCategory = "all";
let showingWatchLater = false; // true when the Watch later page is open

function filterVideos() {
    let searchText = searchInput.value.toLowerCase().trim();
    let count = 0;

    videos.forEach(function (video) {
        let title = video.querySelector(".title").textContent.toLowerCase();
        let channel = video.querySelector(".channel").textContent.toLowerCase();

        let matchesSearch = title.includes(searchText) || channel.includes(searchText);
        let matchesCategory = activeCategory === "all" || video.dataset.category === activeCategory;

        let matchesList = !showingWatchLater || isSaved(video);

        if (matchesSearch && matchesCategory && matchesList) {
            video.hidden = false;
            count++;
        } else {
            video.hidden = true;
        }
    });

    // An empty Watch later list gets its own message instead of "No results"
    let listIsEmpty = showingWatchLater && watchLater.length === 0;
    watchLaterEmpty.hidden = !listIsEmpty;
    noResults.hidden = count > 0 || listIsEmpty;
    searchClear.hidden = searchText === "";
}

searchInput.addEventListener("input", filterVideos);

searchForm.addEventListener("submit", function (event) {
    event.preventDefault();
    filterVideos();
});

searchClear.addEventListener("click", function () {
    searchInput.value = "";
    filterVideos();
});

chips.forEach(function (chip) {
    chip.addEventListener("click", function () {
        chips.forEach(function (c) {
            c.classList.remove("active");
        });
        chip.classList.add("active");
        activeCategory = chip.dataset.filter;
        filterVideos();
    });
});

clearFilters.addEventListener("click", function () {
    searchInput.value = "";
    activeCategory = "all";
    chips.forEach(function (c) {
        c.classList.remove("active");
        if (c.dataset.filter === "all") {
            c.classList.add("active");
        }
    });
    filterVideos();
});


// ---------- Dark mode ----------
// Adds/removes the "dark" class on <html> and remembers the choice

let themeToggle = document.getElementById("themeToggle");

function updateThemeIcon() {
    let isDark = document.documentElement.classList.contains("dark");
    themeToggle.textContent = isDark ? "light_mode" : "dark_mode";
}

themeToggle.addEventListener("click", function () {
    let isDark = document.documentElement.classList.toggle("dark");
    localStorage.setItem("theme", isDark ? "dark" : "light");
    updateThemeIcon();
});

updateThemeIcon();


// ---------- Hover video preview (AI-assisted feature) ----------
// Hover a thumbnail for 600ms and a muted preview of the video plays

let canHover = window.matchMedia("(hover: hover)").matches;

function getVideoId(thumbnail) {
    // Thumbnail URLs look like https://img.youtube.com/vi/VIDEO_ID/sddefault.jpg
    let src = thumbnail.querySelector(".thumbnail-img").src;
    let match = src.match(/\/vi\/([^/]+)\//);
    return match ? match[1] : null;
}

function startPreview(thumbnail) {
    let id = getVideoId(thumbnail);
    if (!id) return;

    let iframe = document.createElement("iframe");
    iframe.className = "preview-frame";
    iframe.src = "https://www.youtube-nocookie.com/embed/" + id +
        "?autoplay=1&mute=1&controls=0&rel=0&playsinline=1&modestbranding=1";
    iframe.allow = "autoplay; encrypted-media";
    iframe.title = "Video preview";
    iframe.tabIndex = -1;

    let progress = document.createElement("div");
    progress.className = "preview-progress";

    thumbnail.appendChild(iframe);
    thumbnail.appendChild(progress);
    thumbnail.classList.add("previewing");
}

function stopPreview(thumbnail) {
    clearTimeout(thumbnail.previewTimer);
    thumbnail.classList.remove("previewing");
    thumbnail.querySelectorAll(".preview-frame, .preview-progress").forEach(function (el) {
        el.remove();
    });
}

if (canHover) {
    document.querySelectorAll(".thumbnail").forEach(function (thumbnail) {
        thumbnail.addEventListener("mouseenter", function () {
            thumbnail.previewTimer = setTimeout(function () {
                startPreview(thumbnail);
            }, 600);
        });

        thumbnail.addEventListener("mouseleave", function () {
            stopPreview(thumbnail);
        });
    });
}


// ---------- Watch later (AI-assisted feature) ----------
// Clock button on each thumbnail saves the video; the list is kept in localStorage

let watchLater = loadWatchLater();
let toast = document.getElementById("toast");
let toastTimer;
let navHome = document.getElementById("navHome");
let navWatchLater = document.getElementById("navWatchLater");
let listHeading = document.getElementById("listHeading");

function loadWatchLater() {
    try {
        let saved = JSON.parse(localStorage.getItem("watchLater"));
        return Array.isArray(saved) ? saved : [];
    } catch (error) {
        return [];
    }
}

function getTitle(video) {
    return video.querySelector(".title").textContent.trim();
}

function isSaved(video) {
    return watchLater.includes(getTitle(video));
}

function showToast(message) {
    toast.textContent = message;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
        toast.classList.remove("show");
    }, 2000);
}

function updateButton(video) {
    let button = video.querySelector(".watch-later-btn");
    let saved = isSaved(video);
    button.querySelector("span").textContent = saved ? "check" : "schedule";
    button.title = saved ? "Remove from Watch later" : "Watch later";
    button.setAttribute("aria-label", button.title);
}

function updateHeading() {
    listHeading.hidden = !showingWatchLater;
    listHeading.textContent = "Watch later (" + watchLater.length + ")";
}

// Add a clock button to every video
videos.forEach(function (video) {
    let button = document.createElement("button");
    button.className = "watch-later-btn";
    button.innerHTML = '<span class="material-symbols-outlined">schedule</span>';
    video.querySelector(".thumbnail").appendChild(button);
    updateButton(video);

    button.addEventListener("click", function (event) {
        event.stopPropagation(); // don't trigger the card itself

        let title = getTitle(video);
        if (isSaved(video)) {
            watchLater = watchLater.filter(function (t) {
                return t !== title;
            });
            showToast("Removed from Watch later");
        } else {
            watchLater.push(title);
            showToast("Saved to Watch later");
        }

        localStorage.setItem("watchLater", JSON.stringify(watchLater));
        updateButton(video);
        updateHeading();
        filterVideos();
    });
});

// Sidebar: Home shows everything, Watch later shows only saved videos
function showPage(watchLaterPage) {
    showingWatchLater = watchLaterPage;
    navHome.classList.toggle("active", !watchLaterPage);
    navWatchLater.classList.toggle("active", watchLaterPage);
    document.body.classList.remove("menu-open"); // close the phone menu
    updateHeading();
    filterVideos();
    window.scrollTo(0, 0);
}

navHome.addEventListener("click", function () {
    showPage(false);
});

navWatchLater.addEventListener("click", function () {
    showPage(true);
});
