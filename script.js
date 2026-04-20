const puzzleTiles = document.querySelectorAll(".puzzle-tile");
const stagePanels = document.querySelectorAll(".stage-panel");
const draggableItems = document.querySelectorAll(".draggable-item");
const timelineTracks = document.querySelectorAll(".timeline-track");
const puzzleGrid = document.querySelector(".puzzle-grid");

function emitDebug(runId, hypothesisId, location, message, data) {
  fetch("http://127.0.0.1:7628/ingest/a7c35f6c-7b7b-40da-910d-2b847db02872", { method: "POST", headers: { "Content-Type": "application/json", "X-Debug-Session-Id": "8b1b17" }, body: JSON.stringify({ sessionId: "8b1b17", runId, hypothesisId, location, message, data, timestamp: Date.now() }) }).catch(() => {});
}

// #region agent log
emitDebug("initial", "H1", "script.js:1", "script_loaded", {
  path: window.location.pathname,
  hasHtmlElement: Boolean(document.documentElement),
});
// #endregion

window.addEventListener("DOMContentLoaded", () => {
  // #region agent log
  emitDebug("initial", "H2", "script.js:12", "dom_content_loaded", {
    tileCount: puzzleTiles.length,
    panelCount: stagePanels.length,
    title: document.title,
  });
  // #endregion

  // #region agent log
  emitDebug("initial", "H3", "script.js:21", "css_probe", {
    topbarExists: Boolean(document.querySelector(".topbar")),
    topbarDisplay: document.querySelector(".topbar")
      ? window.getComputedStyle(document.querySelector(".topbar")).display
      : "missing",
    bodyBg: window.getComputedStyle(document.body).backgroundImage || "none",
  });
  // #endregion
});

let draggedTile = null;

puzzleTiles.forEach((tile) => {
  tile.setAttribute("draggable", "true");

  tile.addEventListener("dragstart", (event) => {
    draggedTile = tile;
    tile.classList.add("dragging");
    if (event.dataTransfer) event.dataTransfer.effectAllowed = "move";
  });

  tile.addEventListener("dragover", (event) => {
    event.preventDefault();
    if (tile !== draggedTile) tile.classList.add("drop-target");
  });

  tile.addEventListener("dragleave", () => {
    tile.classList.remove("drop-target");
  });

  tile.addEventListener("drop", (event) => {
    event.preventDefault();
    tile.classList.remove("drop-target");

    if (!puzzleGrid || !draggedTile || draggedTile === tile) return;

    const tiles = Array.from(puzzleGrid.querySelectorAll(".puzzle-tile"));
    const draggedIndex = tiles.indexOf(draggedTile);
    const targetIndex = tiles.indexOf(tile);
    if (draggedIndex < 0 || targetIndex < 0) return;

    if (draggedIndex < targetIndex) {
      puzzleGrid.insertBefore(draggedTile, tile.nextSibling);
    } else {
      puzzleGrid.insertBefore(draggedTile, tile);
    }

    // #region agent log
    emitDebug("initial", "H6", "script.js:puzzle_reorder", "puzzle_tile_reordered", {
      from: draggedTile.dataset.target || "unknown",
      to: tile.dataset.target || "unknown",
    });
    // #endregion
  });

  tile.addEventListener("dragend", () => {
    tile.classList.remove("dragging");
    puzzleTiles.forEach((btn) => btn.classList.remove("drop-target"));
    draggedTile = null;
  });
});

puzzleTiles.forEach((tile) => {
  tile.addEventListener("click", () => {
    const targetId = tile.dataset.target;
    const targetPanel = document.getElementById(targetId);

    puzzleTiles.forEach((btn) => btn.classList.remove("active"));
    tile.classList.add("active");

    stagePanels.forEach((panel) => panel.classList.remove("active"));
    if (targetPanel) targetPanel.classList.add("active");

    // #region agent log
    emitDebug("initial", "H4", "script.js:41", "tile_clicked", {
      targetId,
      targetFound: Boolean(targetPanel),
    });
    // #endregion
  });
});

draggableItems.forEach((item) => {
  item.addEventListener("dragstart", (event) => {
    event.dataTransfer.setData("text/plain", item.textContent.trim());
    event.dataTransfer.setData("itemType", item.dataset.type || "video");
  });
});

timelineTracks.forEach((track) => {
  track.addEventListener("dragover", (event) => {
    event.preventDefault();
    track.style.borderColor = "#7db0ff";
  });

  track.addEventListener("dragleave", () => {
    track.style.borderColor = "";
  });

  track.addEventListener("drop", (event) => {
    event.preventDefault();

    const label = event.dataTransfer.getData("text/plain");
    const itemType = event.dataTransfer.getData("itemType");
    track.style.borderColor = "";

    if (!label) return;

    const pill = document.createElement("span");
    pill.className = `timeline-pill ${itemType}`;
    pill.textContent = label;

    // Remove placeholder text after first drop.
    const placeholder = Array.from(track.childNodes).find(
      (node) => node.nodeType === Node.TEXT_NODE && node.textContent.trim() !== ""
    );
    if (placeholder) track.removeChild(placeholder);

    track.appendChild(pill);

    // #region agent log
    emitDebug("initial", "H5", "script.js:76", "timeline_drop", {
      label,
      itemType,
      slot: track.dataset.slot || "unknown",
    });
    // #endregion
  });
});
