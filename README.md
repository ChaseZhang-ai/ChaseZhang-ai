<a href="https://chasezhang-ai.github.io/ChaseZhang-ai/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="still.png"><img src="motion.gif" width="100%" alt="Chengzhu Zhang · GPU architecture and AI systems · Open interactive portfolio"></picture></a>

<p align="center"><a href="https://chasezhang-ai.github.io/ChaseZhang-ai/"><b>Interactive portfolio ↗</b></a>　 /　 <a href="https://chasezhang-ai.github.io/ChaseZhang-ai/#papers">Experiments</a>　 /　 <a href="https://chasezhang-ai.github.io/ChaseZhang-ai/#ventures">Ventures</a>　 /　 <a href="mailto:chase.z.zhang@gmail.com">Email</a></p>

**I’m Chengzhu Zhang.** I study GPU microarchitecture and memory systems. I’ve led engineering at two AI startups, and I’m interested in how memory and interconnects should evolve as accelerators span multiple dies.

## 01　Papers

Selected first-author manuscripts　·　2026　·　[Explore the measurements ↗](https://chasezhang-ai.github.io/ChaseZhang-ai/#papers)

**[The 16 GiB Translation Cliff](https://github.com/ChaseZhang-ai/grace-blackwell-ats-tlb-page-walk-regimes/blob/main/paper/paper.pdf)**　[Code & data ↗](https://github.com/ChaseZhang-ai/grace-blackwell-ats-tlb-page-walk-regimes)

Adding 256 MiB to a 16 GiB table nearly halved random gather throughput on Grace–Blackwell with 64 KiB pages.

**[Anatomy of Blackwell Ultra’s Asynchronous Tensor Memory Pipeline](https://github.com/ChaseZhang-ai/blackwell-ctap/blob/main/docs/paper.pdf)**　[Code & data ↗](https://github.com/ChaseZhang-ai/blackwell-ctap)

With four consumer warps, moving operand A into tensor memory cut the extra load cycles from 33.80% to 9.72% at N = 128 and x32.

**[Beyond SM Isolation](https://github.com/ChaseZhang-ai/gb300-sm-isolation/blob/main/paper/gb300-sm-isolation-coupling-v03.pdf)**　[Code & data ↗](https://github.com/ChaseZhang-ai/gb300-sm-isolation)

I studied compute and communication interference across four GB300 GPUs. My model predicted runtimes with 2.11% mean absolute percentage error on 60 held-out configurations.

## 02　Systems

<details><summary><b>RSI-Kernel-Tune　/　GPU kernel optimization</b></summary>

I split long key/value sequences across thread blocks and used two warps to merge partial results. Across 48 GB300 attention decode workloads, geometric mean latency fell from **25.02 to 15.99 μs** compared with the AKO4X seed. [View project ↗](https://github.com/ChaseZhang-ai/RSI-Kernel-Tune)

</details>

<details><summary><b>PKU-DAIR Lab　/　Distributed training</b></summary>

In Prof. Xupeng Miao’s group at Peking University, I co-developed DynaMOPD. It lets a student model begin training on completed samples while other GPUs continue generating and scoring responses.

</details>

<details><summary><b>Verda AI Lab　/　Chip design automation</b></summary>

As an intern, I built agentEDA to turn hierarchical specifications into SystemVerilog modules and testbenches. Each simulation result links back to its inputs so agents can detect stale results after a design change.

</details>

## 03　Ventures

**Zhulu AI Marketing**　/　Co-founder & CTO · 2025–26

I built AI tools for 10+ enterprise clients. Virtual presenters cut shoppable video production costs by **96%**. We turned a profit in month five.

**Beijing Jiegou Weilai Technology**　/　CTO · 2023–24

I connected conversational plush toys to cloud language models. We launched **20+ characters** and reached **30,000 users** on our WeChat Mini Program.

---

[More about me ↗](https://chasezhang-ai.github.io/ChaseZhang-ai/#about)　·　[Contact](mailto:chase.z.zhang@gmail.com)
