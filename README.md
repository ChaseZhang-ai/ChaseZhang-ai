<a href="https://chasezhang-ai.github.io/ChaseZhang-ai/"><picture><source media="(prefers-reduced-motion: reduce)" srcset="still.png"><img src="motion.gif" width="100%" alt="Chengzhu Zhang · GPU architecture and AI systems · Open interactive portfolio"></picture></a>

I measure how memory access and communication slow down GPU workloads on NVIDIA Grace–Blackwell, then build models to predict performance.

[**Interactive research page ↗**](https://chasezhang-ai.github.io/ChaseZhang-ai/)　·　[Projects](#projects)　·　[Startups](#startups)　·　[About](https://chasezhang-ai.github.io/ChaseZhang-ai/#about)　·　[Email](mailto:chase.z.zhang@gmail.com)

### First-author manuscripts · 2026

**[The 16 GiB Translation Cliff ↗](https://github.com/ChaseZhang-ai/grace-blackwell-ats-tlb-page-walk-regimes/blob/main/paper/paper.pdf)**  
With 64 KiB pages, random gather throughput fell 29× as the table grew from 16 to 20 GiB.  
[Read PDF](https://github.com/ChaseZhang-ai/grace-blackwell-ats-tlb-page-walk-regimes/blob/main/paper/paper.pdf)　·　[Interactive data](https://chasezhang-ai.github.io/ChaseZhang-ai/#translation)　·　[Code](https://github.com/ChaseZhang-ai/grace-blackwell-ats-tlb-page-walk-regimes)

**[Blackwell Ultra’s Tensor Memory Pipeline ↗](https://github.com/ChaseZhang-ai/blackwell-ctap/blob/main/docs/paper.pdf)**  
Moving operand A to tensor memory cut extra load cycles from 33.8% to 9.7% in a four-warp test.  
[Read PDF](https://github.com/ChaseZhang-ai/blackwell-ctap/blob/main/docs/paper.pdf)　·　[Interactive data](https://chasezhang-ai.github.io/ChaseZhang-ai/#tensor)　·　[Code](https://github.com/ChaseZhang-ai/blackwell-ctap)

**[Beyond SM Isolation ↗](https://github.com/ChaseZhang-ai/gb300-sm-isolation/blob/main/paper/gb300-sm-isolation-coupling-v03.pdf)**  
My model achieved 2.11% mean absolute percentage error on 60 held-out matrix multiplication runtimes.  
[Read PDF](https://github.com/ChaseZhang-ai/gb300-sm-isolation/blob/main/paper/gb300-sm-isolation-coupling-v03.pdf)　·　[Interactive data](https://chasezhang-ai.github.io/ChaseZhang-ai/#overlap)　·　[Code](https://github.com/ChaseZhang-ai/gb300-sm-isolation)

### Projects

<details><summary><b>RSI-Kernel-Tune　/　GPU kernel optimization</b></summary>

I split long key/value sequences across thread blocks and used two warps to merge partial results. Across 48 GB300 attention decode workloads, geometric mean latency fell from **25.02 to 15.99 μs** compared with the AKO4X seed. [View project ↗](https://github.com/ChaseZhang-ai/RSI-Kernel-Tune)

</details>

<details><summary><b>PKU-DAIR Lab　/　Distributed training</b></summary>

In Prof. Xupeng Miao’s group at Peking University, I co-developed DynaMOPD. It lets a student model begin training on completed samples while other GPUs continue generating and scoring responses.

</details>

<details><summary><b>Verda AI Lab　/　Chip design automation</b></summary>

As an intern, I built agentEDA to turn hierarchical specifications into SystemVerilog modules and testbenches. Each simulation result links back to its inputs so agents can detect stale results after a design change.

</details>

### Startups

**Zhulu AI Marketing**　/　Co-founder & CTO · 2025–26

I built AI tools for 10+ enterprise clients. Virtual presenters cut shoppable video production costs by **96%**. We turned a profit in month five.

**Beijing Jiegou Weilai Technology**　/　CTO · 2023–24

I connected conversational plush toys to cloud language models. We launched **20+ characters** and reached **30,000 users** on our WeChat Mini Program.

---

[More about me ↗](https://chasezhang-ai.github.io/ChaseZhang-ai/#about)　·　[Contact](mailto:chase.z.zhang@gmail.com)
