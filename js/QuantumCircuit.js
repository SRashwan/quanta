export class QuantumCircuit {
    constructor(numQubits, numSteps) {
        this.numQubits = numQubits;
        this.numSteps = numSteps;
        this.reset();
    }

    reset() {
        this.grid = Array(this.numQubits).fill().map(() => Array(this.numSteps).fill(null));
    }

    addGate(qubit, step, type) {
        // Clear existing at this slot
        this.removeGate(qubit, step);

        if (type === 'CNOT') {
            // CNOT logic: control is clicked qubit, target is next
            // If at bottom, target is above
            let target = (qubit === this.numQubits - 1) ? qubit - 1 : qubit + 1;
            
            // Clean target slot
            this.removeGate(target, step);
            
            this.grid[qubit][step] = { type: 'CNOT', role: 'control', control: qubit, target: target };
            this.grid[target][step] = { type: 'CNOT', role: 'target', control: qubit, target: target };
        } else {
            this.grid[qubit][step] = { type: type };
        }
    }

    removeGate(qubit, step) {
        const gate = this.grid[qubit][step];
        if (gate && gate.type === 'CNOT') {
            let other = gate.role === 'control' ? gate.target : gate.control;
            this.grid[other][step] = null;
        }
        this.grid[qubit][step] = null;
    }

    getGate(qubit, step) {
        return this.grid[qubit][step];
    }
}