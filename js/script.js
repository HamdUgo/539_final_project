// Camera elements
const photoboothSection = document.querySelector("#photobooth");
const video = document.querySelector("#video");
const canvas = document.querySelector("#canvas");
const countdown = document.querySelector("#countdown");
const statusMessage = document.querySelector("#status");

// Flash
const flash = document.querySelector("#flash");
const snapButton = document.querySelector("#capture_button");
const galleryButton = document.querySelector("#gallery_button");

// Control elements
const filterOptions = document.querySelector("#filter_options");
const overlayOptions = document.querySelector("#overlay_options");

// Overlay images
const overlays = document.querySelectorAll(".overlay");

// Gallery elements
const gallerySection = document.querySelector("#gallery");
const saveButton = document.querySelector("#save_button");
const deleteButton = document.querySelector("#delete_button");
const backButton = document.querySelector("#back_button");
const emptyAlert = document.querySelector("#empty_alert");
const photoGrid = document.querySelector("#photo_grid");

// Photo Count
const selectedCount = document.querySelector("#selected_count");

let photos = [];

// Filter options for summer and neon generated using Claude Opus 5.5. The others are standard CSS filters.
const filters = {
    none: "none",
    grayscale: "grayscale(100%)",
    sepia: "sepia(100%)",
    invert: "invert(100%)",
    summer: "saturate(140%) sepia(20%) brightness(110%)",
    neon: "saturate(300%) contrast(130%) hue-rotate(90deg)",
}

// Following functions were generated with the help of Claude Opus 5.5 to help me set 
// up the camera.
function getCheckedValue(groupName) {
  return document.querySelector(`input[name="${groupName}"]:checked`).value;
}

async function startCamera() {
  try {
    const stream = await navigator.mediaDevices.getUserMedia({
      video: { width: { ideal: 1280 }, height: { ideal: 720 } },
      audio: false
    });
    video.srcObject = stream;
  } catch (error) {
    statusMessage.textContent = "Couldn't access the camera. Check your browser's permissions.";
    console.error(error);
  }
}


function showGallery() {
    photoboothSection.hidden = true;
    gallerySection.hidden = false;
    document.querySelector("#gallery_heading").focus();
}

function showCamera() {
    gallerySection.hidden = true;
    photoboothSection.hidden = false;
    galleryButton.focus();
}

function applyFilter() {
    const currentFilter = getCheckedValue("filter");
    video.style.filter = filters[currentFilter];
}

function applyOverlay() {
    const currentOverlay = getCheckedValue("overlay");
    overlays.forEach(function(overlay) {
        overlay.hidden = true;
    });
    if (currentOverlay !== "none") {
        document.getElementById(currentOverlay).hidden = false;
    }
}

function handleSnapClick() {
    const seconds = Number(getCheckedValue("timer"));
    if (seconds === 0) {
        takePhoto();
    } else {
        runCountdown(seconds);
    }
}

function runCountdown(seconds) {
    let count = seconds;
    snapButton.disabled = true;
    countdown.textContent = count;

    const interval = setInterval(function() {
        count = count - 1;
        countdown.textContent = count;
        console.log(count);
        if (count === 0) {
            clearInterval(interval);
            takePhoto();
            snapButton.focus();
        }
    }, 1000);
}

function takePhoto() {
    if (video.videoWidth === 0 || video.videoHeight === 0) {
        statusMessage.textContent = "Video not ready. Please try again.";
        snapButton.disabled = false;
        countdown.textContent = "";
        return;
    }
    console.log("Taking photo...");

    // Used Claude Opus 5.5 to help me set up the flash animation.
    flash.classList.add("is-firing");

    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;
    const context = canvas.getContext("2d");
    const currentFilter = getCheckedValue("filter");

    context.filter = filters[currentFilter];
    context.drawImage(video, 0, 0, canvas.width, canvas.height);
    context.filter = "none";

    const currentOverlay = getCheckedValue("overlay");
    if (currentOverlay !== "none") {
        const overlayImage = document.getElementById(currentOverlay);
        context.drawImage(overlayImage, 0, 0, canvas.width, canvas.height);
    }

    const imageData = canvas.toDataURL("image/png");
    const filterName = document.querySelector('input[name="filter"]:checked + label').textContent;
    const overlayName = document.querySelector('input[name="overlay"]:checked + label').textContent;

    photos.push({id: Date.now(), src: imageData, filter: filterName, overlay: overlayName});
    console.log("Photo taken and added to gallery.");
    snapButton.disabled = false;
    countdown.textContent = "";
    renderGallery();
    statusMessage.textContent = `Photo ${photos.length} taken!`;
}

function renderGallery() {
    photoGrid.innerHTML = "";

    photos.forEach(function(photo, index) {
        const listItem = document.createElement("li");
        const label = document.createElement("label");
        const checkbox = document.createElement("input");
        const img = document.createElement("img");

        checkbox.type = "checkbox";
        checkbox.value = photo.id;
        img.src = photo.src;
        img.alt = `Photo ${index + 1}, filter: ${photo.filter}, overlay: ${photo.overlay}`;

        label.append(checkbox, img);
        listItem.append(label);
        photoGrid.append(listItem);
    });

    emptyAlert.hidden = photos.length > 0;
    updateSelectedCount();
}

function getSelectedIds() {
    const checkedBoxes = photoGrid.querySelectorAll("input:checked");
    const selectedIds = [];

    checkedBoxes.forEach(function(box) {
        selectedIds.push(Number(box.value));
    });

    return selectedIds;
}

function deleteSelected() {
    const selectedIds = getSelectedIds();

    if (selectedIds.length === 0) {
        return;
    }

    photos = photos.filter(function(photo) {
        return !selectedIds.includes(photo.id);
    });

    renderGallery();
}

function saveSelected() {
    const selectedIds = getSelectedIds();

    selectedIds.forEach(function(id) {
        const photo = photos.find(function(item) {
            return item.id === id;
        });

        const link = document.createElement("a");
        link.href = photo.src;
        link.download = `pose-photo-${id}.png`;
        link.click();
    });
}

function updateSelectedCount() {
    const count = getSelectedIds().length;
    selectedCount.textContent = `${count} selected`;
}

snapButton.addEventListener("click", handleSnapClick);
galleryButton.addEventListener("click", showGallery);
backButton.addEventListener("click", showCamera);
filterOptions.addEventListener("change", applyFilter);
overlayOptions.addEventListener("change", applyOverlay);
saveButton.addEventListener("click", saveSelected);
deleteButton.addEventListener("click", deleteSelected);
photoGrid.addEventListener("change", updateSelectedCount);
// Used Claude Opus 5.5 to help me set up the flash animation.
flash.addEventListener("animationend", function() {
    flash.classList.remove("is-firing");
});

startCamera();
renderGallery();