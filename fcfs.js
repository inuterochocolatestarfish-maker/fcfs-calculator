//matrix background effect
const calculate = document.getElementById("calculateBtn"), table = document.getElementById("fcfsTable"), inputs = document.querySelectorAll('input'),
	spaces = "\u00A0\u00A0\u00A0\u00A0\u00A0", onlyInputs = ['0','1','2','3','4','5','6','7','8','9',' ','Backspace','Tab'];
calculate.addEventListener('click', finalAnswer);

const matrixCanvas = document.getElementById("matrix");
const matrixContext = matrixCanvas.getContext("2d");
const matrixCharacters = "01";
const matrixFontSize = 30;
let matrixColumns = [];

function resizeMatrix() {
	const ratio = window.devicePixelRatio || 1;
	matrixCanvas.width = window.innerWidth * ratio;
	matrixCanvas.height = window.innerHeight * ratio;
	matrixCanvas.style.width = window.innerWidth + "px";
	matrixCanvas.style.height = window.innerHeight + "px";
	matrixContext.setTransform(ratio, 0, 0, ratio, 0, 0);

	const columnCount = Math.ceil(window.innerWidth / matrixFontSize);
	matrixColumns = Array.from({ length: columnCount }, () =>
		-Math.floor(Math.random() * (window.innerHeight / matrixFontSize))
	);
}

function drawMatrix() {
	matrixContext.fillStyle = "rgba(0, 0, 0, 0.08)";
	matrixContext.fillRect(0, 0, window.innerWidth, window.innerHeight);
	matrixContext.fillStyle = "#20d760";
	matrixContext.font = `${matrixFontSize}px monospace`;

	matrixColumns.forEach((dropRow, column) => {
		const character = matrixCharacters[Math.floor(Math.random() * matrixCharacters.length)];
		const x = column * matrixFontSize;
		const y = dropRow * matrixFontSize;
		matrixContext.fillText(character, x, y);

		if (y > window.innerHeight && Math.random() > 0.975) {
			matrixColumns[column] = 0;
		} else {
			matrixColumns[column] = dropRow + 1;
		}
	});
}

resizeMatrix();
window.addEventListener("resize", resizeMatrix);
setInterval(drawMatrix, 50);

//allow only selected inputs
inputs.forEach((input) => {
	input.addEventListener('keydown', (event) => {
		if (!onlyInputs.includes(event.key)) event.preventDefault();
	})
});

//main
function finalAnswer() {
	const AT = document.getElementById("AT"), BT = document.getElementById("BT"), eoOutput = document.getElementById("eoOutput"),
		gcProcesses = document.getElementById("gcProcesses"), gcTimes = document.getElementById("gcTimes"),
		avgTAT = document.getElementById("avgTAT"), avgWT = document.getElementById("avgWT");
	const ATValues = (AT.value.split(" ")).map(item => parseInt(item, 10)), BTValues = (BT.value.split(" ")).map(item => parseInt(item, 10));
	const ATlen = ATValues.length, BTlen = BTValues.length;
	if (ATValues.includes(NaN) || BTValues.includes(NaN)) { 
		if (ATValues.includes(NaN)) alert("Contains invalid character in AT"); 
		if (BTValues.includes(NaN)) alert("Contains invalid character in BT");
	}
	else if (!(ATlen === BTlen)) {
		let timediff, lendiff;
		if (ATlen > BTlen) { 
			lendiff = ATlen-BTlen;
			timediff = "AT";
		}
		else { 
			lendiff=BTlen-ATlen; 
			timediff = "BT";
		}
		alert("AT and BT must be equal in length. Difference: " + lendiff + " in " + timediff);
	}
	else if (BTValues.includes(0)) alert("BT cannot contain zero"); 
	else {
		eoOutput.textContent = "";
		gcProcesses.textContent = "";
		gcTimes.textContent = "";
		const tableRows = table.rows.length;
		for (let d = tableRows - 1; d > 0; d--) table.deleteRow(d);
		const CTValues = [], TATValues = [], WTValues = [], gantt = [], ganttProcessNum = [], processes = [];
		for (let i = 0; i < ATlen; i++) {
			const process = {
				p: "P"+Number(i+1),
				pAT: ATValues[i],
				pBT: BTValues[i]
			}
			processes.push(process);
		}
		processes.sort((at1,at2)=>at1.pAT-at2.pAT);
		CTValues.push(processes[0].pAT);
		gantt.push(processes[0].pAT)
		for (let i = 0; i < ATlen; i++) {
			let j = i + 1, end = "→", ctfin;
			if (processes[i].pAT > CTValues[i] || i===0) {
				ctfin=processes[i].pAT + processes[i].pBT;
					if (i>0) {
						ganttProcessNum.push("__");
						gantt.push(processes[i].pAT);
					}
			} else {
				ctfin=CTValues[i]+processes[i].pBT;
			}
			ganttProcessNum.push(processes[i].p);
			CTValues.push(ctfin);
			gantt.push(ctfin);
			TATValues.push(CTValues[j] - processes[i].pAT);
			WTValues.push(TATValues[i] - processes[i].pBT);
			if (i === ATlen - 1) end = " ";
			eoOutput.textContent += processes[i].p + end;
			//output
			const row = table.insertRow(-1);
			let displayProcesses = row.insertCell(0);
			displayProcesses.textContent = processes[i].p;
			let displayAT = row.insertCell(1);
			displayAT.textContent = processes[i].pAT;
			let displayBT = row.insertCell(2);
			displayBT.textContent = processes[i].pBT;
			let displayCT = row.insertCell(3);
			displayCT.textContent = CTValues[j];
			let displayTAT = row.insertCell(4);
			displayTAT.textContent = TATValues[i];
			let displayWT = row.insertCell(5);
			displayWT.textContent = WTValues[i];
		}
		avgTAT.textContent = `Average TAT: ${(TATValues.reduce((sum, value) => sum + value, 0) / TATValues.length).toFixed(2)}`;
		avgWT.textContent = `Average WT: ${(WTValues.reduce((sum, value) => sum + value, 0) / WTValues.length).toFixed(2)}`;
		ganttProcessNum.forEach((processName, index) => {
			const segment = document.createElement("div");
			const duration = gantt[index + 1] - gantt[index];
			segment.className = processName === "__" ? "gantt-block gantt-idle" : "gantt-block";
			segment.textContent = processName === "__" ? "Idle" : processName;
			segment.style.flexGrow = String(duration);
			gcProcesses.appendChild(segment);
		});

		const chartStart = gantt[0];
		const chartEnd = gantt[gantt.length - 1];
		const totalDuration = chartEnd - chartStart;

		gantt.forEach((time, index) => {
			const label = document.createElement("span");
			label.className = "gantt-time";
			label.textContent = time;
			label.style.left = `${((time - chartStart) / totalDuration) * 100}%`;

			if (index === 0) label.classList.add("gantt-time-start");
			if (index === gantt.length - 1) label.classList.add("gantt-time-end");
			gcTimes.appendChild(label);
		});
	}
}
