---
active: true
building: ''
collaborators: []
email: ''
github: ''
instagram: ''
linkedin: ''
members: []
project_leader: Natalia-Romero
room: ''
twitter: ''
vimeo: ''
website: ''
youtube: ''
description: "Disordered Ising models run on D-Wave quantum annealers: when and why the hardware finds (or misses) the ground state, and where annealing helps in hard inference problems such as binary compressed sensing."
image: /uploads/project-cards/Ising-Models-on-Quantum-Hardware.jpg
tags:
- quantum computing
- quantum annealing
- Ising models
- D-Wave
title: "Ising Models on Quantum Hardware"
---

## Overview

Quantum annealers such as D-Wave's program an Ising Hamiltonian, a network of interacting spins, and let the hardware search for its lowest-energy configuration. In practice the hardware realizes that Hamiltonian only approximately, and its success varies strongly from one problem instance to the next. This project studies disordered Ising models on real quantum hardware to understand that behavior and to find problems where annealing offers a genuine advantage.

## Research questions

- **Instance-dependent failure:** is the hardware's success on a given instance reproducible across processors, and can it be predicted from the instance's physics and the geometry of its configuration space before the hardware is ever used?
- **Quantum annealing in hard inference:** in binary compressed sensing, is there a regime (the *relaxation gap*) where annealing recovers signals that classical solvers, including Bayes-optimal message passing, miss?
- **Hardware as a physical system:** how do memory and hysteresis in disordered Ising networks show up on the annealer, compared with classical dynamics?

## Approach

Structured random-field Ising instances with exactly certified ground states, pre-registered predictions, replication on several D-Wave processors, and comparison against simulated annealing and other classical baselines. The work is part of the lab's broader [D-Wave Quantum Computing](/projects/D-Wave-Quantum-Computing/) effort.
