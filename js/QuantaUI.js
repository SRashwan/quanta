export class QuantaUI {
    constructor(circuit, onInteract) {
        this.circuit = circuit;
        this.onInteract = onInteract;
        
        // DOM Elements
        this.container = document.getElementById('circuit-container');
        this.chart = document.getElementById('prob-chart');
        this.modal = document.getElementById('gate-modal');
        
        // New Math Elements
        this.mathDisplay = document.getElementById('math-display');
        this.mathTableBody = document.querySelector('#math-table tbody');
        this.fsButton = document.getElementById('fs-toggle');
        
        this.selectedPos = null;

        this.initListeners();
    }

    initListeners() {
        // Fullscreen Toggle Logic
        this.fsButton.onclick = () => {
            if (!document.fullscreenElement) {
                document.documentElement.requestFullscreen().catch(e => {
                    console.log(`Error enabling fullscreen: ${e.message}`);
                });
            } else {
                if (document.exitFullscreen) document.exitFullscreen();
            }
        };

        // Modal Logic
        window.closeModal = (e) => {
            if (e.target.id === 'gate-modal') this.modal.style.display = 'none';
        };

        const buttons = this.modal.querySelectorAll('.gate-btn');
        const removeBtn = this.modal.querySelector('.btn');

        buttons.forEach(btn => {
            btn.onclick = () => {
                const text = btn.innerText.trim();
                const type = (text === 'CX' || text === '⊕') ? 'CNOT' : text;
                this.handleGateSelection(type);
            };
        });

        if (removeBtn) {
            removeBtn.onclick = () => this.handleGateSelection(null);
        }
    }

    handleGateSelection(type) {
        if (!this.selectedPos) return;
        this.modal.style.display = 'none';
        const { q, s } = this.selectedPos;

        if (type === null) this.circuit.removeGate(q, s);
        else this.circuit.addGate(q, s, type);

        this.onInteract();
    }

    openGateSelector(q, s) {
        this.selectedPos = { q, s };
        this.modal.style.display = 'flex';
    }

    /* --- RENDERING --- */

    renderCircuit() {
        this.container.innerHTML = '';
        for (let q = 0; q < this.circuit.numQubits; q++) {
            let row = document.createElement('div');
            row.className = 'qubit-row';
            
            let lbl = document.createElement('div');
            lbl.className = 'qubit-label';
            lbl.innerText = `q[${q}]`;
            row.appendChild(lbl);
            
            let wire = document.createElement('div');
            wire.className = 'wire';
            row.appendChild(wire);
            
            for (let s = 0; s < this.circuit.numSteps; s++) {
                let slot = document.createElement('div');
                slot.className = 'slot';
                slot.setAttribute('data-q', q);
                slot.setAttribute('data-s', s);
                slot.onclick = () => this.openGateSelector(q, s);
                
                let item = this.circuit.getGate(q, s);
                if (item) this.renderGateInSlot(slot, item, q);
                
                row.appendChild(slot);
            }
            this.container.appendChild(row);
        }
    }

    renderGateInSlot(slot, item, currentQubit) {
        if (item.type === 'CNOT') {
            if (item.role === 'control') {
                let dot = document.createElement('div');
                dot.className = 'cnot-dot';
                slot.appendChild(dot);
                
                let heightDiff = (item.target - currentQubit) * 70; 
                let line = document.createElement('div');
                line.className = 'cnot-line';
                line.style.height = Math.abs(heightDiff) + 'px';
                
                if (heightDiff > 0) line.style.top = '50%';
                else line.style.top = (50 + heightDiff) + 'px';
                
                slot.appendChild(line);
            } else {
                let target = document.createElement('div');
                target.className = 'gate-btn g-cx';
                target.innerText = '⊕';
                target.style.borderRadius = '50%';
                slot.appendChild(target);
            }
        } else {
            let g = document.createElement('div');
            g.className = `gate-btn g-${item.type.toLowerCase()}`;
            g.innerText = item.type;
            slot.appendChild(g);
        }
    }

    /* --- CHART & MATH --- */

    renderChart(stateVector) {
        this.chart.innerHTML = '';
        const numQubits = this.circuit.numQubits;

        stateVector.forEach((amp, i) => {
            let prob = amp.magSq();
            if (prob > 0.001) {
                let percent = (prob * 100).toFixed(1);
                let bin = i.toString(2).padStart(numQubits, '0');
                
                let row = document.createElement('div');
                row.className = 'prob-row';
                row.innerHTML = `
                    <div class="state-label">|${bin}⟩</div>
                    <div class="bar-bg"><div class="bar-fill" style="width: ${percent}%"></div></div>
                    <div class="prob-text">${percent}%</div>
                `;
                this.chart.appendChild(row);
            }
        });
    }

    renderMath(stateVector) {
        // 1. Render the Equation: |ψ⟩ = a|0⟩ + b|1⟩ ...
        let eqHTML = '<span class="ket">|ψ⟩</span> = ';
        let terms = [];
        let rows = "";

        const numQubits = this.circuit.numQubits;

        stateVector.forEach((amp, i) => {
            const mag = amp.magSq();
            if (mag > 0.0001) {
                const bin = i.toString(2).padStart(numQubits, '0');
                
                // Format Complex Number String (e.g. "0.71 + 0.00i")
                let re = amp.re.toFixed(2);
                let im = amp.im.toFixed(2);
                let sign = amp.im >= 0 ? "+" : "-";
                let complexStr = `${re} ${sign} ${Math.abs(amp.im)}i`;

                // Add to Equation
                terms.push(`<span class="coeff">(${complexStr})</span><span class="ket">|${bin}⟩</span>`);

                // Add to Table
                // Calculate Phase Angle (for rotation arrow)
                const phaseRad = Math.atan2(amp.im, amp.re);
                const phaseDeg = phaseRad * (180 / Math.PI);
                
                rows += `
                    <tr>
                        <td><span class="ket">|${bin}⟩</span></td>
                        <td style="font-family:'Courier New'">${complexStr}</td>
                        <td>${(mag*100).toFixed(1)}%</td>
                        <td>
                            <div class="phase-arrow">
                                <style>.phase-arrow::after { transform: rotate(${-phaseDeg}deg); }</style>
                            </div>
                            <small style="margin-left:5px; color:#888;">${phaseDeg.toFixed(0)}°</small>
                        </td>
                    </tr>
                `;
            }
        });

        if (terms.length === 0) eqHTML += "0";
        else eqHTML += terms.join(" + ");

        this.mathDisplay.innerHTML = eqHTML;
        this.mathTableBody.innerHTML = rows;
    }
}