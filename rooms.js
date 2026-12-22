function buildRowInputs() {
  let count = Number(document.getElementById("rows-count").value);
  if (count < 1) count = 1;
  if (count > 10) count = 10;

  let box = document.getElementById("rows-settings-box");
  let oldDesks = [];
  let oldSeats = [];

  let existingDesks = document.querySelectorAll(".row-desks-input");
  let existingSeats = document.querySelectorAll(".row-seats-input");
  for (let i = 0; i < existingDesks.length; i++) {
    oldDesks.push(existingDesks[i].value);
    oldSeats.push(existingSeats[i].value);
  }

  let html = "";
  for (let r = 0; r < count; r++) {
    let dVal = oldDesks[r] !== undefined ? oldDesks[r] : 4;
    let sVal = oldSeats[r] !== undefined ? oldSeats[r] : 2;

    html += `
        <div class="inputs-row" style="margin-bottom: 12px; background: #f8fafc; padding: 12px; border-radius: 8px; border: 1px solid #cbd5e1;">
            <div style="display: flex; align-items: center; font-weight: bold; font-size: 17px; color: #14532d; max-width: 110px;">
                Ряд ${r + 1}:
            </div>
            <div>
                <label style="font-size: 15px;">Парт в ряду:</label>
                <input type="number" class="row-desks-input" value="${dVal}" min="1">
            </div>
            <div>
                <label style="font-size: 15px;">Мест за партой:</label>
                <input type="number" class="row-seats-input" value="${sVal}" min="1">
            </div>
        </div>`;
  }

  box.innerHTML = html;
}

function getRoomSettings() {
  let deskInputs = document.querySelectorAll(".row-desks-input");
  let seatInputs = document.querySelectorAll(".row-seats-input");

  let rows = deskInputs.length;
  let maxDesks = 0;
  let rowConfigs = [];

  for (let r = 0; r < rows; r++) {
    let d = Number(deskInputs[r].value);
    let s = Number(seatInputs[r].value);
    if (d < 1) d = 1;
    if (s < 1) s = 1;

    if (d > maxDesks) {
      maxDesks = d;
    }
    rowConfigs.push({ desks: d, seats: s });
  }

  return { rows: rows, maxDesks: maxDesks, rowConfigs: rowConfigs };
}

document.getElementById("rows-count").oninput = function () {
  buildRowInputs();
};

document.getElementById("btn-change-room").onclick = function () {
  if (typeof savedOrder === "undefined" || savedOrder.length === 0) {
    alert(
      "Сначала нажмите «Сделать таблицу рассадки», чтобы рассадить учеников!",
    );
    return;
  }
  if (typeof renderRoom === "function") {
    renderRoom();
  }
};

buildRowInputs();
