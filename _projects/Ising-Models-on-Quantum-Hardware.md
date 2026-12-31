---
active: true
building: ''
collaborators: []
email: ''
github: ''
image: /uploads/project-cards/Ising-Models-on-Quantum-Hardware.jpg?v=3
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

## Optimization as a Commercial Tool

The Ising models studied here are the mathematical form of many everyday business decisions. Any problem that is a choice among yes-or-no options under costs and constraints can be written as a QUBO (quadratic unconstrained binary optimization) model and run on a quantum annealer, a hybrid quantum-classical solver or a classical heuristic. Typical examples include:

- **Logistics and routing:** delivery routes, fleet dispatch, evacuation and traffic flow
- **Scheduling:** staff rosters, production lines, appointments and shared facilities
- **Resource allocation:** budgets, power, inventory and supply-chain capacity under competing demands
- **Selection problems:** portfolio construction, facility siting and choosing the most informative features for machine-learning models

Our research also yields practical lessons for these uses: which problems suit current quantum hardware, how to formulate and embed them, and how to benchmark honestly against strong classical methods, so that organizations can tell when quantum optimization adds value and when a classical solver is the better choice. The same workflow, from problem formulation to QUBO to benchmarking across solvers, is what the high school fellows below applied to evacuation routing, emergency power allocation and EEG feature selection.

**Working with industry:** organizations interested in exploring quantum and classical optimization for their own problems are welcome to contact Natalia Romero, Ph.D., at [nromero@fau.edu](mailto:nromero@fau.edu).

## Approach

Structured random-field Ising instances with exactly certified ground states, pre-registered predictions, replication on several D-Wave processors, and comparison against simulated annealing and other classical baselines. The work is part of the lab's broader [D-Wave Quantum Computing](/projects/D-Wave-Quantum-Computing/) effort.

## Quantum Computing Fellowship for FAU High School Scholars

In summer 2026 the MPCR Lab ran a pilot quantum computing fellowship, created and directed by Natalia Romero, for dual-enrolled FAU High School students. Working in the Gruber AI Sandbox in FAU's S.E. Wimberly Library from May to August, fellows used the same tools, infrastructure and D-Wave Leap hardware access as the lab's own research, rather than only simulations.

Each fellow chose a real-world optimization problem, formulated it as a QUBO (quadratic unconstrained binary optimization) model, and benchmarked it with D-Wave's Ocean SDK on simulated annealing, hybrid solvers and the quantum processor itself. With mentorship, they carried their work through literature review, experimental design, statistical analysis and scientific writing, each producing an individual capstone paper:

- **Office fire evacuation routing:** assigning the occupants of a 12-room office building to exits while accounting for hallway and doorway congestion, compared with classical shortest-path routing.
- **Mars habitat crisis power allocation:** distributing limited power across a habitat's critical systems during an emergency such as a dust storm, with conflict, dependency and mandatory-system constraints.
- **EEG feature selection for brain-computer interfaces:** choosing the most informative frequency-band features for classifying left- versus right-hand motor imagery, tested on a real EEG dataset from 11 subjects.

Read more: [FAU Science Pioneers Quantum Computing Fellowships for FAU High School Scholars](https://www.fau.edu/science/news/quantum-computing-fellowships-for-fau-high-school-scholars/index.php) (FAU Charles E. Schmidt College of Science, November 19, 2026).
