import { QuantumCircuit } from './QuantumCircuit.js';
import { QuantumEngine } from './QuantumEngine.js';
import { QuantaUI } from './QuantaUI.js';
import { QuantaWiki } from './QuantaWiki.js';

const NUM_QUBITS = 4;
const NUM_STEPS = 6;

// Instantiate Systems
const circuit = new QuantumCircuit(NUM_QUBITS, NUM_STEPS);
const engine = new QuantumEngine(NUM_QUBITS);
const wiki = new QuantaWiki(); 

// Main Update Loop
function update() {
    // 1. Calculate Math
    const stateVector = engine.calculateState(circuit);
    
    // 2. Render UI (Circuit + Chart + Math)
    ui.renderCircuit();
    ui.renderChart(stateVector);
    ui.renderMath(stateVector); // <--- NEW Call
    
    // 3. Update Educational Guide
    wiki.updateGuide(circuit);
}

// Instantiate UI
const ui = new QuantaUI(circuit, update);

// --- Attach Wiki Hover Listeners ---
document.querySelectorAll('.toolbar .gate-btn').forEach(btn => {
    btn.addEventListener('mouseenter', (e) => {
        const type = btn.getAttribute('data-type');
        wiki.showTooltip(type, e.clientX, e.clientY);
    });
    btn.addEventListener('mouseleave', () => {
        wiki.hideTooltip();
    });
    btn.addEventListener('mousemove', (e) => {
        const el = document.getElementById('wiki-tooltip');
        el.style.left = (e.clientX + 20) + 'px';
        el.style.top = e.clientY + 'px';
    });
});

// --- Expose Globals ---
window.resetCircuit = () => {
    circuit.reset();
    document.getElementById('measure-result').innerText = '';
    wiki.currentStep = 0; 
    update();
};

window.measure = () => {
    const state = engine.calculateState(circuit);
    let r = Math.random();
    let cumulative = 0;
    let resultIdx = 0;
    
    for(let i=0; i<state.length; i++) {
        cumulative += state[i].magSq();
        if(r <= cumulative) { resultIdx = i; break; }
    }

    let bin = resultIdx.toString(2).padStart(NUM_QUBITS, '0');
    
    const resDiv = document.getElementById('measure-result');
    resDiv.innerText = `Observed State: |${bin}⟩`;
    resDiv.style.textShadow = "0 0 10px var(--neon-gold)";
    
    document.body.style.boxShadow = "inset 0 0 50px rgba(255,183,0,0.2)";
    setTimeout(() => document.body.style.boxShadow = "none", 500);
};

// Start
update();