import { ONE, ZERO } from './Complex.js';
import { GATES } from './QuantumGates.js';

export class QuantumEngine {
    constructor(numQubits) {
        this.numQubits = numQubits;
        this.numStates = 1 << numQubits; // 2^N
    }

    calculateState(circuit) {
        // 1. Init Vector |00...0>
        let state = new Array(this.numStates).fill(null).map((_, i) => i === 0 ? ONE : ZERO);

        // 2. Apply Steps
        for (let s = 0; s < circuit.numSteps; s++) {
            state = this.applyStep(state, circuit, s);
        }
        return state;
    }

    applyStep(state, circuit, stepIndex) {
        // Check for CNOTs
        let cnot = null;
        for (let q = 0; q < this.numQubits; q++) {
            const gate = circuit.getGate(q, stepIndex);
            if (gate && gate.type === 'CNOT') {
                cnot = gate;
                break;
            }
        }

        if (cnot) {
            return this.applyCNOT(state, cnot);
        } else {
            return this.applySingleGates(state, circuit, stepIndex);
        }
    }

    applyCNOT(state, cnotData) {
        let newState = [...state];
        for (let i = 0; i < this.numStates; i++) {
            // Check control bit
            let controlBit = (i >> (this.numQubits - 1 - cnotData.control)) & 1;
            
            if (controlBit === 1) {
                let tPos = this.numQubits - 1 - cnotData.target;
                let tIdx = i ^ (1 << tPos);
                
                // Swap amplitudes (perform only once per pair)
                if (i < tIdx) {
                    let temp = newState[i];
                    newState[i] = newState[tIdx];
                    newState[tIdx] = temp;
                }
            }
        }
        return newState;
    }

    applySingleGates(state, circuit, stepIndex) {
        let currentState = state;
        for (let q = 0; q < this.numQubits; q++) {
            const gateData = circuit.getGate(q, stepIndex);
            let gType = gateData ? gateData.type : 'I';
            let gateMatrix = GATES[gType] || GATES['I'];
            currentState = this.applyGateToVector(currentState, gateMatrix, q);
        }
        return currentState;
    }

    applyGateToVector(state, gate2x2, qubitIndex) {
        let newState = new Array(state.length);
        let bitPos = this.numQubits - 1 - qubitIndex;
        
        for (let i = 0; i < state.length; i++) {
            // Process pairs where bit at bitPos is 0
            if (((i >> bitPos) & 1) === 0) {
                let i0 = i;
                let i1 = i | (1 << bitPos);
                
                let amp0 = state[i0];
                let amp1 = state[i1];
                
                newState[i0] = gate2x2[0][0].mult(amp0).add(gate2x2[0][1].mult(amp1));
                newState[i1] = gate2x2[1][0].mult(amp0).add(gate2x2[1][1].mult(amp1));
            }
        }
        return newState;
    }
}