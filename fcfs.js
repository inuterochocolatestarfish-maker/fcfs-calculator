const calculate = document.getElementById("calculateBtn"), table = document.getElementById("fcfsTable"), inputs = document.querySelectorAll('input'),
	spaces = "\u00A0\u00A0\u00A0\u00A0\u00A0", onlyInputs = ['0','1','2','3','4','5','6','7','8','9',' ','Backspace','Tab'];
calculate.addEventListener('click', finalAnswer);

inputs.forEach((input) => {
	input.addEventListener('keydown', (event) => {
		if (!onlyInputs.includes(event.key)) event.preventDefault();
	})
});

function finalAnswer() {
	const AT = document.getElementById("AT"), BT = document.getElementById("BT"), eoOutput = document.getElementById("eoOutput"),
		gcProcesses = document.getElementById("gcProcesses"), gcTimes = document.getElementById("gcTimes");
	const ATValues = (AT.value.split(" ")).map(item => parseInt(item, 10)), BTValues = (BT.value.split(" ")).map(item => parseInt(item, 10));
	const ATlen = ATValues.length, BTlen = BTValues.length;
	if (!ATValues.includes(NaN) && !BTValues.includes(NaN) && ATlen === BTlen && !BTValues.includes(0)) {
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
		for (let i=0;i<ganttProcessNum.length;i++) gcProcesses.textContent += ganttProcessNum[i] + spaces;
		for (let i=0;i<gantt.length;i++) gcTimes.textContent += gantt[i] + spaces;
	} else alert("Invalid input");
}
