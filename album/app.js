function openUploadModal() {
  const modal = new bootstrap.Modal(document.getElementById("uploadModal"));
  modal.show();
}

function goToGallery() {
  document.getElementById("albumGrid").scrollIntoView({ behavior: "smooth" });
}

let cardCounter = 0;
let photoData = {}; // Store photo timestamps and data

// Function to calculate time difference
function getTimeAgo(timestamp) {
  const now = new Date();
  const diff = Math.floor((now - timestamp) / 1000); // difference in seconds

  if (diff < 60) {
    return diff <= 1 ? "just now" : `${diff} seconds ago`;
  } else if (diff < 3600) {
    const minutes = Math.floor(diff / 60);
    return minutes === 1 ? "1 minute ago" : `${minutes} minutes ago`;
  } else if (diff < 86400) {
    const hours = Math.floor(diff / 3600);
    return hours === 1 ? "1 hour ago" : `${hours} hours ago`;
  } else {
    const days = Math.floor(diff / 86400);
    return days === 1 ? "1 day ago" : `${days} days ago`;
  }
}

// Function to update all timestamps
function updateAllTimestamps() {
  Object.keys(photoData).forEach((cardId) => {
    const timeElement = document.querySelector(`#${cardId} .timestamp`);
    if (timeElement) {
      timeElement.textContent = getTimeAgo(photoData[cardId].timestamp);
    }
  });
}

// Update timestamps every 30 seconds
setInterval(updateAllTimestamps, 30000);

document
  .getElementById("modalUploadForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    const fileInput = document.getElementById("modalImageInput");
    const title = document.getElementById("photoTitle").value || "Untitled";
    const description =
      document.getElementById("photoDescription").value ||
      "No description provided.";
    const file = fileInput.files[0];

    if (!file) return;

    const reader = new FileReader();
    reader.onload = function (event) {
      cardCounter++;
      const cardId = "card-" + cardCounter;
      const uploadTime = new Date();

      // Store photo data
      photoData[cardId] = {
        timestamp: uploadTime,
        title: title,
        description: description,
        src: event.target.result,
      };

      const timeAgo = getTimeAgo(uploadTime);

      const cardHTML = `
              <div class="col" id="${cardId}">
                  <div class="card shadow-sm">
                      <img src="${event.target.result}" class="card-img-top" alt="${title}">
                      <div class="card-body">
                          <p class="card-text card-title-text">${title}</p>
                          <p class="d-none card-desc-text">${description}</p>
                          <div class="d-flex justify-content-between align-items-center">
                              <div class="btn-group">
                                  <button type="button" class="btn btn-sm btn-outline-secondary" onclick="viewImage('${cardId}')">View</button>
                                  <button type="button" class="btn btn-sm btn-outline-secondary" onclick="editImage('${cardId}')">Edit</button>
                              </div>
                              <small class="text-body-secondary timestamp">${timeAgo}</small>
                          </div>
                      </div>
                  </div>
              </div>
          `;

      document
        .getElementById("albumGrid")
        .insertAdjacentHTML("afterbegin", cardHTML);

      // Close modal and reset form
      bootstrap.Modal.getInstance(
        document.getElementById("uploadModal")
      ).hide();
      fileInput.value = "";
      document.getElementById("photoTitle").value = "";
      document.getElementById("photoDescription").value = "";
    };

    reader.readAsDataURL(file);
  });

function viewImage(cardId) {
  const photo = photoData[cardId];
  if (!photo) return;

  const timeAgo = getTimeAgo(photo.timestamp);
  const fullDate = photo.timestamp.toLocaleDateString();
  const fullTime = photo.timestamp.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
  });

  const modalContent = `
          <div class="modal-body p-0">
              <img src="${photo.src}" class="img-fluid w-100" />
              <div class="p-3">
                  <h5>${photo.title}</h5>
                  <p><strong>Uploaded:</strong> ${timeAgo}</p>
                  <p><strong>Time:</strong> ${fullTime}</p>
                  <p><strong>Date:</strong> ${fullDate}</p>
                  <p><strong>Description:</strong> ${photo.description}</p>
              </div>
          </div>
      `;

  document.querySelector("#viewModal .modal-content").innerHTML = modalContent;
  const modal = new bootstrap.Modal(document.getElementById("viewModal"));
  modal.show();
}

function editImage(cardId) {
  const card = document.getElementById(cardId);
  const title = card.querySelector(".card-title-text").innerText;
  const description = card.querySelector(".card-desc-text").innerText;

  document.getElementById("editCardId").value = cardId;
  document.getElementById("editTitle").value = title;
  document.getElementById("editDescription").value = description;

  const modal = new bootstrap.Modal(document.getElementById("editModal"));
  modal.show();
}

document
  .getElementById("modalEditForm")
  .addEventListener("submit", function (e) {
    e.preventDefault();

    const cardId = document.getElementById("editCardId").value;
    const newTitle = document.getElementById("editTitle").value;
    const newDescription = document.getElementById("editDescription").value;

    const card = document.getElementById(cardId);
    card.querySelector(".card-title-text").innerText = newTitle;
    card.querySelector(".card-desc-text").innerText = newDescription;

    // Update stored data
    if (photoData[cardId]) {
      photoData[cardId].title = newTitle;
      photoData[cardId].description = newDescription;
    }

    bootstrap.Modal.getInstance(document.getElementById("editModal")).hide();
  });
