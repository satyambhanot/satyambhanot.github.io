---
title: DupHunter
summary: Finds duplicate Stack Overflow questions at scale with our own MinHash and locality-sensitive hashing on a Spark cluster, and measures how close it gets to an exact search.
order: 4
type: Data
period: Oct 2026 to now
context: ENSF 612 Large-Scale Data Analytics, University of Calgary
team: Team of 4
role: Data foundation and evaluation, covering the ETL, dataset profile and answer key, the evaluation library, scaling scripts and error analysis
stack: [Python, Spark, MinHash and LSH, Parquet]
highlight: 2.2 million questions on a two-laptop Spark cluster
repo: https://github.com/satyambhanot/DupHunter
comparison:
  title: How close does our LSH get to an exact search?
  note: From the project's E5 results on one sample of 9,650 Super User questions with 2,139 labelled duplicate pairs, one seed, on a laptop. The last two columns are the share of the exact search's pairs that each method also finds, at two Jaccard similarity levels. Do not rank the methods by their run times, which varied by up to 4.6 times between runs. Spark MinHashLSH is shown with 5 tables and a 0.6 cutoff.
  display: value
  default: b32
  metrics:
    - { id: r10, label: Recall at 10, decimals: 3 }
    - { id: j4, label: "Exact pairs found at Jaccard 0.4 or more", decimals: 1, suffix: "%" }
    - { id: j6, label: "Exact pairs found at Jaccard 0.6 or more", decimals: 1, suffix: "%" }
  options:
    - { id: exact, label: Exact search, values: { r10: 0.351, j4: 100, j6: 100 } }
    - { id: b64, label: "Our LSH, 64 bands of 2 rows", values: { r10: 0.338, j4: 100, j6: 100 } }
    - { id: b32, label: "Our LSH, 32 bands of 4 rows", values: { r10: 0.116, j4: 69.0, j6: 100 } }
    - { id: b16, label: "Our LSH, 16 bands of 8 rows", values: { r10: 0.024, j4: 4.9, j6: 61.6 } }
    - { id: spark, label: Spark MinHashLSH, values: { r10: 0.024, j4: 5.1, j6: 100 } }
---

## The problem

The project's Python subset of Stack Overflow has 2.2 million questions, and some of them repeat an earlier one. Finding the repeats by comparing every question with every other means about 2.44 trillion pairs. MinHash and locality-sensitive hashing (LSH) cut that down: each question becomes a short signature, and only questions that share a band of the signature are compared. The course project asked how many known duplicates our own implementation finds, how close that comes to an exact search, which settings give the best balance between missed duplicates and wasted work, and what slows the system down as it grows.

## What we built

- **A pipeline on Spark.** Questions are parsed from the Stack Exchange archive into Parquet, turned into word shingles of the title, hashed into 128-value MinHash signatures, and banded into candidate pairs. We wrote the MinHash and the banding ourselves.
- **An answer key from Stack Overflow's own links.** The duplicate links on Stack Overflow itself give the ground truth, so every run is scored against the same labelled pairs with Recall at 1, 5 and 10, Precision at 10, MAP and the share of pairs pruned.
- **Baselines.** An exact search that checks every pair, and Spark's own `MinHashLSH`, run on the same sample.
- **A two-laptop cluster.** Spark 3.5.3 and HDFS across an Intel i7 laptop with 8 worker cores and a Ryzen 7 laptop with 4, 12 worker cores in all, joined over Gigabit Ethernet.

## My part

I owned the data foundation and the evaluation: the ETL that streams the archive into Parquet, the dataset profile and the answer key, the evaluation library and its per-pair error analysis, and the scripts and analysis for the scaling tests. The other three workstreams are the similarity engine (shingles, MinHash, LSH), candidate checking and tag blocking, and the cluster with its baselines and full-scale runs, each with one owner and a shared data-format contract between them.

## Decisions that mattered

1. **Pick the banding by its S-curve.** With 128 hashes, 16 bands of 8 rows only brings together pairs above a Jaccard similarity of about 0.71, so duplicates of moderate similarity, between 0.4 and 0.7, are kept only by a lower setting. 32 bands of 4 rows lowers the threshold to about 0.42. We measured the share of pairs that collide against exact similarity and it tracks the theoretical curve closely.
2. **Score every method on one sample.** The exact search, our three settings and Spark use the same shingles and the same answer key, so their candidate counts and recall compare directly.
3. **Choose 32 bands of 4 rows for the full run.** On all 2.2 million questions it raised Recall at 10 from 0.0118 to 0.0378 and MAP from 0.0092 to 0.0230, at the cost of 740 million candidate pairs instead of 11.7 million. The final candidate and evaluation run took 59.5 minutes.
4. **Measure the oversized buckets and test a fix.** Left alone, 659 buckets hold 89.9% of all the implied pairs. Dropping the most common 5% of shingles cut the pairs by 11.6 times in the profile.

## Results

On the shared sample, an exact search reaches a Recall at 10 of 0.351. Our 64-band setting gets to 0.338 but returns almost as many candidates as the exact search. The project's 32-band setting returns 47 times fewer candidates (78,091 against 3,671,388), reaches about a third of the exact recall, and finds every exact pair with a Jaccard similarity of 0.6 or more and 69% of those at 0.4 or more. Spark's `MinHashLSH` with a 0.6 cutoff works at a different point: it returns about 100 pairs, which is nearly all of the exact pairs above that cutoff.

![Three panels of the share of pairs that collide against their exact Jaccard similarity, for 64 bands of 2 rows, 32 bands of 4 rows and 16 bands of 8 rows. The measured points follow the theoretical S-curve in each.](../images/duphunter/s-curves-stackoverflow.png)

Scaling on one laptop (25% of the data, median of three runs) gave speedups of 1.69, 2.92 and 3.47 times on 2, 4 and 8 cores, so efficiency falls from 84% to 43%. An Amdahl fit puts the serial share at 0.16, a ceiling of about 6 times. Across 10%, 25%, 50% and 100% of the Python subset the run time rose 6.09 times for 10 times the data, while the shuffle written grew linearly, from 11.6 GB to 115.9 GB.

![Speedup against core count on one laptop: measured 1.00, 1.69, 2.92 and 3.47 times for 1, 2, 4 and 8 cores, below the ideal line and close to an Amdahl fit with a serial share of 0.16.](../images/duphunter/speedup-cores.png)

## Limits

Absolute recall is low. At 2.2 million questions the chosen setting reaches a Recall at 10 of 0.0378, and Precision at 10 is only a lower bound because not every true duplicate is labelled. On the shared sample, the exact search itself reaches a Recall at 10 of only 0.351, because 31.5% of the labelled pairs share few or no title words and shingles of the title cannot match them. Recall also falls as the data grows, from 0.0637 at 10% to 0.0378 at 100%. The oversized-bucket fix raised Recall at 10 to 0.0475 in the E7 test, but the core and scaling runs kept the size cap alone. The speedup tables can't say why tasks slow down side by side, and the scaling and baseline times come from laptops, so the repo advises against ranking methods by them.
