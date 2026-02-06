export class QuantaWiki {
    constructor(ui) {
        this.ui = ui;
        this.currentStep = 0;
        this.active = true;
        
        // Dictionary of Quantum Concepts
        this.concepts = {
            'H': {
                title: "Hadamard Gate (Superposition)",
                text: "The H-gate creates a Superposition. It transforms a definite state |0⟩ into a combination of |0⟩ and |1⟩ with equal probability. Think of it as a spinning coin that hasn't landed yet."
            },
            'X': {
                title: "Pauli-X Gate (NOT)",
                text: "The X-gate acts like a classical NOT gate. It flips the state of a qubit from |0⟩ to |1⟩, or |1⟩ to |0⟩. It rotates the qubit 180° around the Bloch Sphere X-axis."
            },
            'CNOT': {
                title: "CNOT (Entanglement)",
                text: "The Controlled-NOT gate creates Entanglement. It flips the Target qubit ONLY if the Control qubit is |1⟩. When combined with an H-gate, it links two qubits so they can no longer be described independently."
            }
        };

        // Guided Tour Missions
        this.missions = [
            {
                id: 0,
                goal: "Initialize",
                message: "Welcome to Quanta. Let's build a Bell State (Quantum Entanglement). First, click the <span class='highlight-text'>H</span> gate, then click the first slot of <strong>q[0]</strong>.",
                check: (circuit) => {
                    const g = circuit.getGate(0, 0);
                    return g && g.type === 'H';
                }
            },
            {
                id: 1,
                goal: "Entangle",
                message: "Perfect. q[0] is now in superposition. Now, let's entangle it with q[1]. Select <span class='highlight-text'>CX</span> (CNOT) and click the <strong>second slot of q[0]</strong>.",
                check: (circuit) => {
                    const g = circuit.getGate(0, 1);
                    return g && g.type === 'CNOT';
                }
            },
            {
                id: 2,
                goal: "Observe",
                message: "Success! You created the state |Φ⁺⟩. Notice the probability bars on the right? You have a 50% chance of |0000⟩ and 50% chance of |1100⟩. The states |01..⟩ and |10..⟩ are impossible. <br><br>Click <strong>Measure System</strong> to collapse the wave function.",
                check: () => false // Steps beyond this are open sandbox
            }
        ];
    }

    // Call this when user hovers a gate button
    showTooltip(type, x, y) {
        const data = this.concepts[type];
        if(!data) return;

        const el = document.getElementById('wiki-tooltip');
        el.innerHTML = `<h4>${data.title}</h4><p>${data.text}</p>`;
        el.style.display = 'block';
        el.style.left = x + 20 + 'px';
        el.style.top = y + 'px';
    }

    hideTooltip() {
        document.getElementById('wiki-tooltip').style.display = 'none';
    }

    // Check mission status
    updateGuide(circuit) {
        if (!this.active || this.currentStep >= this.missions.length) return;

        const mission = this.missions[this.currentStep];
        const guideBox = document.getElementById('guide-box');
        
        // Update text
        guideBox.innerHTML = `
            <div class="guide-header">MISSION ${this.currentStep + 1}: ${mission.goal}</div>
            <div class="guide-body">${mission.message}</div>
        `;

        // Check completion
        if (mission.check(circuit)) {
            // Flash success and advance
            guideBox.style.borderColor = '#00ff00';
            setTimeout(() => {
                this.currentStep++;
                guideBox.style.borderColor = 'var(--neon-gold)';
                this.updateGuide(circuit);
            }, 1000);
        }
    }
}