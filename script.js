let tableHtmlForPrint = "";
let savedOrder = [];

function renderRoom() {
  if (savedOrder.length === 0) return;

  let settings = getRoomSettings();
  let rows = settings.rows;
  let maxDesks = settings.maxDesks;
  let rowConfigs = settings.rowConfigs;

  let columnsData = [];
  let index = 0;

  for (let r = 0; r < rows; r++) {
    let rowDesks = [];
    let desksInRow = rowConfigs[r].desks;
    let seatsPerDesk = rowConfigs[r].seats;

    for (let p = 0; p < desksInRow; p++) {
      let deskStudents = [];
      for (let m = 0; m < seatsPerDesk; m++) {
        let st = savedOrder[index];
        index++;
        if (st !== null && st !== undefined) {
          deskStudents.push(st);
        } else {
          deskStudents.push(null);
        }
      }
      rowDesks.push(deskStudents);
    }
    columnsData.push(rowDesks);
  }

  let html = "<thead><tr><th>Парта</th>";
  let printHtml = "<thead><tr><th>Парта</th>";

  for (let r = 0; r < rows; r++) {
    let title =
      "Ряд " +
      (r + 1) +
      " (" +
      rowConfigs[r].desks +
      " п. × " +
      rowConfigs[r].seats +
      " м.)";
    html += "<th>" + title + "</th>";
    printHtml += "<th>" + title + "</th>";
  }
  html += "</tr></thead><tbody>";
  printHtml += "</tr></thead><tbody>";

  for (let p = 0; p < maxDesks; p++) {
    html += "<tr><td class='parta-col'>Парта " + (p + 1) + "</td>";
    printHtml += "<tr><td class='parta-col'>Парта " + (p + 1) + "</td>";

    for (let r = 0; r < rows; r++) {
      if (p >= rowConfigs[r].desks) {
        html += "<td style='background-color: #f1f5f9; color: #94a3b8;'>—</td>";
        printHtml += "<td>—</td>";
        continue;
      }

      html += "<td>";
      let cellNames = [];
      let deskStudents = columnsData[r][p];

      for (let m = 0; m < deskStudents.length; m++) {
        let st = deskStudents[m];
        if (st !== null) {
          html +=
            "<span class='student-tag " +
            st.gender +
            "'>" +
            st.name +
            "</span>";
          cellNames.push(st.name);
        } else {
          html += "<span class='student-tag'>Пусто</span>";
          cellNames.push("Пусто");
        }
      }
      html += "</td>";
      printHtml += "<td>" + cellNames.join(" / ") + "</td>";
    }
    html += "</tr>";
    printHtml += "</tr>";
  }
  html += "</tbody>";
  printHtml += "</tbody>";

  tableHtmlForPrint = `<!DOCTYPE html>
<html lang="ru">
<head>
<meta charset="UTF-8">
<title>Рассадка класса для печати</title>
<style>
    body { font-family: Arial, sans-serif; padding: 20px; }
    .board { border: 2px solid #000; text-align: center; padding: 10px; font-weight: bold; font-size: 18px; letter-spacing: 3px; margin-bottom: 15px; }
    table { width: 100%; border-collapse: collapse; }
    th, td { border: 2px solid #000; padding: 12px; text-align: center; font-size: 16px; }
    th { background-color: #f0f0f0; }
    .parta-col { font-weight: bold; width: 110px; }
</style>
</head>
<body onload="window.print()">
    <div class="board">ДОСКА</div>
    <table>${printHtml}</table>
</body>
</html>`;

  document.getElementById("seating-table").innerHTML = html;
  document.getElementById("result-box").style.display = "block";
}

document.getElementById("btn-gen").onclick = function () {
  let text = document.getElementById("students").value.trim();
  let settings = getRoomSettings();
  let rows = settings.rows;
  let maxDesks = settings.maxDesks;
  let rowConfigs = settings.rowConfigs;

  let students = [];
  let lines = text.split("\n");

  for (let i = 0; i < lines.length; i++) {
    let data = lines[i].trim().split(/\s+/);
    if (data.length >= 4) {
      students.push({
        name: data[0],
        vision: data[1].toLowerCase(),
        gender: data[2].toLowerCase(),
        enemy: data[3],
      });
    }
  }

  let badVision = [];
  let goodVision = [];

  for (let i = 0; i < students.length; i++) {
    if (students[i].vision === "да") {
      badVision.push(students[i]);
    } else {
      goodVision.push(students[i]);
    }
  }

  let frontDesksCount = maxDesks > 3 ? 3 : maxDesks;
  let frontSeatsTotal = 0;
  for (let p = 0; p < frontDesksCount; p++) {
    for (let r = 0; r < rows; r++) {
      if (p < rowConfigs[r].desks) {
        frontSeatsTotal += rowConfigs[r].seats;
      }
    }
  }

  let bestColumns = [];
  let success = false;

  for (let attempt = 0; attempt < 5000; attempt++) {
    let badCopy = badVision.slice();
    let goodCopy = goodVision.slice();

    for (let i = badCopy.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      let temp = badCopy[i];
      badCopy[i] = badCopy[j];
      badCopy[j] = temp;
    }
    for (let i = goodCopy.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      let temp = goodCopy[i];
      goodCopy[i] = goodCopy[j];
      goodCopy[j] = temp;
    }

    let frontPool = badCopy.slice();
    while (frontPool.length < frontSeatsTotal && goodCopy.length > 0) {
      frontPool.push(goodCopy.shift());
    }

    for (let i = frontPool.length - 1; i > 0; i--) {
      let j = Math.floor(Math.random() * (i + 1));
      let temp = frontPool[i];
      frontPool[i] = frontPool[j];
      frontPool[j] = temp;
    }

    let backPool = goodCopy;
    let currentColumns = [];
    for (let r = 0; r < rows; r++) {
      currentColumns.push([]);
    }
    let conflictFound = false;

    for (let p = 0; p < maxDesks; p++) {
      for (let r = 0; r < rows; r++) {
        if (p >= rowConfigs[r].desks) {
          continue;
        }

        let onDesk = [];
        let currentSeats = rowConfigs[r].seats;

        for (let m = 0; m < currentSeats; m++) {
          let isFront = p < 3;
          let activePool = isFront ? frontPool : backPool;

          if (activePool.length === 0 && isFront && backPool.length > 0) {
            activePool = backPool;
          }

          if (activePool.length === 0) {
            onDesk.push(null);
            continue;
          }

          let chosenIndex = -1;

          for (let k = 0; k < activePool.length; k++) {
            let candidate = activePool[k];
            let hasEnemy = false;

            for (let s = 0; s < onDesk.length; s++) {
              let mate = onDesk[s];
              if (mate === null) continue;
              let candEnemy = candidate.enemy.toLowerCase();
              let mateEnemy = mate.enemy.toLowerCase();
              if (
                (candEnemy !== "нет" &&
                  candEnemy === mate.name.toLowerCase()) ||
                (mateEnemy !== "нет" &&
                  mateEnemy === candidate.name.toLowerCase())
              ) {
                hasEnemy = true;
              }
            }

            if (!hasEnemy) {
              chosenIndex = k;
              break;
            }
          }

          if (chosenIndex === -1) {
            chosenIndex = 0;
            conflictFound = true;
          }

          let chosenStudent = activePool.splice(chosenIndex, 1)[0];
          onDesk.push(chosenStudent);
        }
        currentColumns[r].push(onDesk);
      }
    }

    bestColumns = currentColumns;
    if (!conflictFound) {
      success = true;
      break;
    }
  }

  if (!success) {
    alert(
      "Не удалось полностью избежать конфликтов при текущих параметрах класса.",
    );
  }

  savedOrder = [];
  for (let r = 0; r < rows; r++) {
    for (let p = 0; p < bestColumns[r].length; p++) {
      for (let m = 0; m < bestColumns[r][p].length; m++) {
        let st = bestColumns[r][p][m];
        if (st !== null) {
          savedOrder.push(st);
        }
      }
    }
  }

  renderRoom();
};

document.getElementById("btn-download").onclick = function () {
  let blob = new Blob([tableHtmlForPrint], {
    type: "text/html;charset=utf-8;",
  });
  let link = document.createElement("a");
  link.href = URL.createObjectURL(blob);
  link.download = "Рассадка_для_печати.html";
  link.click();
};
