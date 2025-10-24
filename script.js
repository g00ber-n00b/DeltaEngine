const canvas = document.getElementById("myCanvas");
const ctx = canvas.getContext("2d");
const colorPicker = document.getElementById("colorPicker");
const posXInput = document.getElementById("posX");
const posYInput = document.getElementById("posY");
const rotationInput = document.getElementById("rotationInput");
const scaleInput = document.getElementById("scaleInput");

canvas.width = 800;
canvas.height = 600;

// Each circle’s data
let circles = [
  { x: 250, y: 200, radius: 40, color: "#7c3aed", rotation: 0, scale: 1 },
  { x: 400, y: 300, radius: 50, color: "#ef4444", rotation: 0, scale: 1 },
  { x: 150, y: 350, radius: 30, color: "#10b981", rotation: 0, scale: 1 },
];

let selectedCircle = null;
let dragging = false;
let resizing = false;
let rotating = false;
let showIndicator = false;  // whether to show the transformation value
let indicatorValue = "";    // the text value to display (like "45°" or "1.2×")
let indicatorX = 0;         // screen position for the text
let indicatorY = 0;
let indicatorAlpha = 1;     // controls the transparency for fade-out 
let showGrid = true;        // controls whether the grid is visible

// Handle size for scaling and rotation
const handleSize = 10;

function drawGrid(gridSize = 25) {
  ctx.strokeStyle = "#e5e7eb"; // light gray
  ctx.lineWidth = 1;

  for (let x = 0; x < canvas.width; x += gridSize) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, canvas.height);
    ctx.stroke();
  }

  for (let y = 0; y < canvas.height; y += gridSize) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(canvas.width, y);
    ctx.stroke();
  }
}

// Function to draw a single circle
function drawCircle(circle) {
  ctx.save();
  ctx.translate(circle.x, circle.y);
  ctx.rotate(circle.rotation);
  ctx.scale(circle.scale, circle.scale);

  ctx.beginPath();
  ctx.arc(0, 0, circle.radius, 0, Math.PI * 2);
  ctx.fillStyle = circle.color;
  ctx.fill();

  ctx.restore();
}

// Draw all circles on canvas
function drawAllCircles() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Draw grid only if showGrid is true
  if (showGrid) {
    drawGrid();
  }

  circles.forEach(circle => {
    drawCircle(circle);
  });

  if (selectedCircle) drawHandles(selectedCircle);

  // draw transformation indicator if active
  if (showIndicator && selectedCircle) {
    ctx.save();
    ctx.font = "14px Arial";
    ctx.fillStyle = `rgba(34, 197, 94, ${indicatorAlpha})`; // fade via alpha
    ctx.textAlign = "center";
    ctx.fillText(indicatorValue, selectedCircle.x, selectedCircle.y + selectedCircle.radius * selectedCircle.scale + 30);
    ctx.restore();
  }
}

function updatePropertiesUI() {
  if (selectedCircle) {
    posXInput.value = selectedCircle.x.toFixed(0);
    posYInput.value = selectedCircle.y.toFixed(0);
    rotationInput.value = (selectedCircle.rotation * 180 / Math.PI).toFixed(0);
    scaleInput.value = selectedCircle.scale.toFixed(2);
  }
}

// Draw transform handles (resize + rotate)
function drawHandles(circle) {
  const cos = Math.cos(circle.rotation);
  const sin = Math.sin(circle.rotation);

  // Position of resize handle (bottom right)
  const resizeX = circle.x + cos * circle.radius * circle.scale;
  const resizeY = circle.y + sin * circle.radius * circle.scale;

  // Position of rotate handle (top)
  const rotateX = circle.x - sin * (circle.radius * 1.5 * circle.scale);
  const rotateY = circle.y - cos * (circle.radius * 1.5 * circle.scale);

  // Draw selection outline
  ctx.beginPath();
  ctx.arc(circle.x, circle.y, circle.radius * circle.scale + 10, 0, Math.PI * 2);
  ctx.strokeStyle = "#94a3b8";
  ctx.setLineDash([5, 5]);
  ctx.stroke();
  ctx.setLineDash([]);

  // Resize handle
  ctx.beginPath();
  ctx.rect(resizeX - handleSize / 2, resizeY - handleSize / 2, handleSize, handleSize);
  ctx.fillStyle = "#facc15";
  ctx.fill();

  // Rotate handle
  ctx.beginPath();
  ctx.rect(rotateX - handleSize / 2, rotateY - handleSize / 2, handleSize, handleSize);
  ctx.fillStyle = "#38bdf8";
  ctx.fill();
}

// Check if mouse is inside a circle
function isInsideCircle(circle, mouseX, mouseY) {
  const dx = mouseX - circle.x;
  const dy = mouseY - circle.y;
  const distance = Math.sqrt(dx * dx + dy * dy);
  return distance <= circle.radius * circle.scale;
}

// Check if mouse is over the resize handle
function isOverResizeHandle(circle, mouseX, mouseY) {
  const cos = Math.cos(circle.rotation);
  const sin = Math.sin(circle.rotation);
  const handleX = circle.x + cos * circle.radius * circle.scale;
  const handleY = circle.y + sin * circle.radius * circle.scale;

  return (
    mouseX >= handleX - handleSize &&
    mouseX <= handleX + handleSize &&
    mouseY >= handleY - handleSize &&
    mouseY <= handleY + handleSize
  );
}

// Check if mouse is over the rotate handle
function isOverRotateHandle(circle, mouseX, mouseY) {
  const cos = Math.cos(circle.rotation);
  const sin = Math.sin(circle.rotation);
  const handleX = circle.x - sin * (circle.radius * 1.5 * circle.scale);
  const handleY = circle.y - cos * (circle.radius * 1.5 * circle.scale);

  return (
    mouseX >= handleX - handleSize &&
    mouseX <= handleX + handleSize &&
    mouseY >= handleY - handleSize &&
    mouseY <= handleY + handleSize
  );
}

drawAllCircles(); // do not remove this!

// Mouse events
canvas.addEventListener("mousedown", (event) => {
  const { x: mouseX, y: mouseY } = getMousePos(canvas, event);
  let clickedOnCircle = false;

  // Check if clicked on a circle or handle
  for (let i = circles.length - 1; i >= 0; i--) {
    const circle = circles[i];

    if (isOverResizeHandle(circle, mouseX, mouseY)) {
      selectedCircle = circle;
      posXInput.value = selectedCircle.x.toFixed(0);
      posYInput.value = selectedCircle.y.toFixed(0);
      rotationInput.value = (selectedCircle.rotation * 180 / Math.PI).toFixed(0);
      scaleInput.value = selectedCircle.scale.toFixed(0);
      colorPicker.value = selectedCircle.color;
      resizing = true;
      clickedOnCircle = true;
      break;
    } else if (isOverRotateHandle(circle, mouseX, mouseY)) {
      selectedCircle = circle;
      colorPicker.value = selectedCircle.color;
      rotating = true;
      clickedOnCircle = true;

      // Store initial angles for smoother rotation
      const dx = mouseX - circle.x;
      const dy = mouseY - circle.y;
      circle.initialAngle = Math.atan2(dy, dx);
      circle.startAngle = circle.angle || 0;
      break;
    } else if (isInsideCircle(circle, mouseX, mouseY)) {
      selectedCircle = circle;
      colorPicker.value = selectedCircle.color;
      dragging = true;
      clickedOnCircle = true;

      // Move the selected circle to the front
      circles.push(...circles.splice(i, 1));

      break;
    }
  }

  // Deselect if clicked empty space
  if (!clickedOnCircle) {
    selectedCircle = null;
    drawAllCircles();
  }

  canvas.style.cursor = clickedOnCircle ? "grabbing" : "default";
});

canvas.addEventListener("mousemove", (event) => {
  if (resizing && selectedCircle) {
    const dx = event.offsetX - selectedCircle.x;
    const dy = event.offsetY - selectedCircle.y;
    const newRadius = Math.sqrt(dx * dx + dy * dy) - 12;
    selectedCircle.scale = newRadius / selectedCircle.radius;

    // show scale indicator
    showIndicator = true;
    indicatorValue = selectedCircle.scale.toFixed(2) + "×";

    updatePropertiesUI();

    drawAllCircles();

  } else if (rotating && selectedCircle) {
    const dx = event.offsetX - selectedCircle.x;
    const dy = event.offsetY - selectedCircle.y.initialAngle;

    // Calculate the new angle relative to the initial rotation
    selectedCircle.rotation = Math.atan2(dy, dx);
    const rotationDelta = currentAngle - selectedCircle
    selectedCircle.angle = selectedCircle.startAngle + rotationDelta;
    // show rotation indicator
    const degrees = (selectedCircle.rotation * 180 / Math.PI).toFixed(1);
    showIndicator = true;
    indicatorValue = degrees + "°";

    updatePropertiesUI();

    drawAllCircles();

    updateToolBarInfo(selectedCircle); // new function to show live info

  } else if (dragging && selectedCircle) {
    const gridSize = 25; //distance between grid lines
    const snapDistance = 8; //how close before it snaps

    let newX = event.offsetX;
    let newY = event.offsetY;

    // Find nearest grid line
    const nearestX = Math.round(newX / gridSize) * gridSize;
    const nearestY = Math.round(newY / gridSize) * gridSize;

    // If close enough, snap to grid
    if (Math.abs(newX - nearestX) < snapDistance) newX = nearestX;
    if (Math.abs(newY - nearestY) < snapDistance) newY = nearestY;

    selectedCircle.x = newX;
    selectedCircle.y = newY;

    updatePropertiesUI();

    drawAllCircles();
  }
});

canvas.addEventListener("mouseup", () => {
  // fade out indicator smoothly
  if (showIndicator) {
    let fade = setInterval(() => {
      indicatorAlpha -= 0.1;
      drawAllCircles();
      if (indicatorAlpha <= 0) {
        clearInterval(fade);
        showIndicator = false;
        indicatorAlpha = 1;
        indicatorValue = "";
      }
    }, 30); // fade every 30 ms (~300ms total)
  }

  dragging = false;
  resizing = false;
  rotating = false;
  canvas.style.cursor = "default";
  drawAllCircles();
});

canvas.addEventListener("mouseleave", () => {
  if (dragging || resizing || rotating) {
    dragging = false;
    resizing = false;
    rotating = false;
    if (selectedCircle) {
      selectedCircle.color = selectedCircle.originalColor || selectedCircle.color;
      delete selectedCircle.originalColor;
    }
    canvas.style.cursor = "default";
    drawAllCircles();
  }
});

function getMousePos(canvas, event) {
  const rect = canvas.getBoundingClientRect(); //canvas position on screen
  return {
    x: (event.clientX - rect.left) * (canvas.width / rect.width),
    y: (event.clientY - rect.top) * (canvas.height / rect.height),
  };
}

window.addEventListener("keydown", (event) => {
  if (event.key.toLowerCase() === "g") {
    showGrid = !showGrid; // flip between true/false
    drawAllCircles(); //re-render
  }
});

document.getElementById("toggle-grid").addEventListener("click", () => {
  showGrid = !showGrid;
  drawAllCircles();
});

document.getElementById("export-design").addEventListener("click", () => {
  const link = document.createElement("a");
  link.download = "delta_design.png";
  link.href = canvas.toDataURL();
  link.click();
});

colorPicker.addEventListener("input", () => {
  if (selectedCircle) {
    selectedCircle.color = colorPicker.value;
    drawAllCircles();
  }
});

posXInput.addEventListener("input", () => {
  if (selectedCircle) {
    selectedCircle.x = parseFloat(posXInput.value) || 0;
    drawAllCircles();
  }
});

posYInput.addEventListener("input", () => {
  if (selectedCircle) {
    selectedCircle.y = parseFloat(posYInput.value) || 0;
    drawAllCircles();
  }
});

rotationInput.addEventListener("input", () => {
  if (selectedCircle) {
    const deg = parseFloat(rotationInput.value) || 0;
    selectedCircle.rotation = deg * Math.PI / 180; // convert to radians
    drawAllCircles();
  }
});

scaleInput.addEventListener("input", () => {
  if (selectedCircle) {
    selectedCircle.scale = parseFloat(scaleInput.value) || 1;
    drawAllCircles();
  }
});

// --- Bottom Bar Buttons ---

document.addEventListener("DOMContentLoaded", () => {
  const addCircleBtn = document.getElementById("addCircleBtn");
  const clearCanvasBtn = document.getElementById("clearCanvasBtn");
  const snapToggle = document.getElementById("toggle-snap");

  addCircleBtn.addEventListener("click", () => {
    // Create a new circle with default properties
    const newCircle = {
      x: canvas.width / 2,  // center of the canvas
      y: canvas.height / 2,
      radius: 40,
      color: `hsl(${Math.random() * 360}, 70%, 50%)`, // random color
      rotation: 0,
      scale: 1,
    };
    circles.push(newCircle);
    drawAllCircles();
  });

  clearCanvasBtn.addEventListener("click", () => {
    // Clear all circles
    circles.length = 0;
    selectedCircle = null;
    drawAllCircles();
  });

  snapToggle.addEventListener("click", () => {
    snappingEnabled = e.target.checked;
    drawAllCircles;
  });
});



function updateToolBarInfo(circle) {
  const angleDeg = (circle.angle * 180 / Math.PI).toFixed(1);
  const infoBox = document.getElementById("object-info");
  if (infoBox) {
    infoBox.textContent = `Angle: ${angleDeg}° | Radius: ${Math.round(circle.radius)}px`;
  }
}