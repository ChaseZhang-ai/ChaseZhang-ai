![Chengzhu Zhang · GPU microarchitecture, memory systems and hardware–software co-design](cover.png)

<p align="center"><a href="#papers"><b>Papers</b></a>　 /　 <a href="#systems"><b>Systems</b></a>　 /　 <a href="#ventures"><b>Ventures</b></a>　 /　 <a href="#background"><b>Background</b></a>　 /　 <a href="mailto:chase.z.zhang@gmail.com"><b>Email</b></a></p>

**I study why GPU performance changes abruptly.** On a Grace–Blackwell system, I found that adding just 256 MiB to a 16 GiB table nearly halved random gather throughput. I build PTX microbenchmarks and performance models to understand effects like this and guide kernel design.

Before turning to architecture research, I led engineering at two AI startups. For my PhD, I want to study how memory hierarchies and interconnects should evolve as AI accelerators span multiple dies.

## Papers

**Selected first-author manuscripts**　·　2026　·　NVIDIA GB300

<table>
<tr><td width="32%"><a href="https://github.com/ChaseZhang-ai/grace-blackwell-ats-tlb-page-walk-regimes/blob/main/paper/paper.pdf"><img src="reach.png" width="255" alt="Throughput fell from 3.508 to 1.863 Gops/s between 16.125 and 16.25 GiB."></a></td>
<td><b>The 16 GiB Translation Cliff</b><br><br>
With 64 KiB pages, random gather throughput fell <b>29×</b> from 16 to 20 GiB. I modeled how address translation limits throughput and tested when huge pages help.<br><br>
<a href="https://github.com/ChaseZhang-ai/grace-blackwell-ats-tlb-page-walk-regimes/blob/main/paper/paper.pdf">Paper ↗</a>　·　<a href="https://github.com/ChaseZhang-ai/grace-blackwell-ats-tlb-page-walk-regimes">Code &amp; measurements</a></td></tr>
<tr><td><a href="https://github.com/ChaseZhang-ai/blackwell-ctap/blob/main/docs/paper.pdf"><img src="ctap.png" width="255" alt="Extra load cycles fell from 33.80% to 9.72%."></a></td>
<td><b>Anatomy of Blackwell Ultra’s Asynchronous Tensor Memory Pipeline</b><br><br>
Why do reads and writes interfere even on separate halves of tensor memory? I measured how operand placement affects contention and modeled how a stall propagates between cooperating thread blocks.<br><br>
<a href="https://github.com/ChaseZhang-ai/blackwell-ctap/blob/main/docs/paper.pdf">Paper ↗</a>　·　<a href="https://github.com/ChaseZhang-ai/blackwell-ctap">Code &amp; measurements</a></td></tr>
<tr><td><a href="https://github.com/ChaseZhang-ai/gb300-sm-isolation/blob/main/paper/gb300-sm-isolation-coupling-v03.pdf"><img src="overlap.png" width="255" alt="Mean absolute percentage error fell from 10.09% to 2.11%."></a></td>
<td><b>Beyond SM Isolation</b><br><br>
Communication can slow matrix multiplication even when it uses no streaming multiprocessors. Across <b>2,800+ trials</b> on four GPUs, I studied shared resources and built a runtime model evaluated on 60 held-out configurations.<br><br>
<a href="https://github.com/ChaseZhang-ai/gb300-sm-isolation/blob/main/paper/gb300-sm-isolation-coupling-v03.pdf">Paper ↗</a>　·　<a href="https://github.com/ChaseZhang-ai/gb300-sm-isolation">Code &amp; measurements</a></td></tr>
</table>

## Systems

**[RSI-Kernel-Tune](https://github.com/ChaseZhang-ai/RSI-Kernel-Tune)　/　GPU kernel optimization**  
I split long key/value sequences across thread blocks and used two warps to merge partial results. Across 48 GB300 attention decode workloads, geometric mean latency fell from **25.02 to 15.99 μs** compared with the AKO4X seed.

**PKU-DAIR Lab　/　Distributed training**  
In Prof. Xupeng Miao’s group at Peking University, I co-developed DynaMOPD. It lets a student model begin training on completed samples while other GPUs continue generating and scoring responses.

**Verda AI Lab　/　Chip design automation**  
As an intern, I built agentEDA to turn hierarchical specifications into SystemVerilog modules and testbenches. Each simulation result links back to its inputs so agents can detect stale results after a design change.

## Ventures

| Zhulu AI Marketing | Beijing Jiegou Weilai Technology |
| :--- | :--- |
| **Co-founder & CTO** · 2025–26 | **CTO** · 2023–24 |
| I built tools that helped merchants turn customer reviews into product listings and shoppable videos. Virtual presenters cut video production costs by **96%**. | I connected embedded controllers in plush toys to cloud language models and a WeChat Mini Program. We launched **20+ interactive characters**. |
| **10+ enterprise clients** · Profitable in month five | **30,000 users** on the Mini Program |

## Background

I studied accounting at **Central University of Finance and Economics**, with a minor in economics at **Peking University**. I completed **NYU Tandon’s** nondegree Computer Science Bridge Program in 2026.

Outside the lab, I race the 400 m and 800 m. I won both events at three consecutive university meets at CUFE. I also climb and compete in triathlons.

[Get in touch](mailto:chase.z.zhang@gmail.com)　·　[Browse my repositories](https://github.com/ChaseZhang-ai?tab=repositories)
