---
title: "AI"
description: "James Smith on AI and security research: running LLMs locally, quantisation and inference, autonomous vulnerability discovery, measuring coverage and whether findings stand up, and security testing of AI systems."
aliases:
  - /artificial-intelligence/
---

I'm spending quite a bit of time looking at what LLMs can actually do when it comes to security research. There are plenty of claims about AI finding vulnerabilities, but I'm more interested in how reliably it can do it, how much of a codebase it actually investigates and whether the findings stand up to scrutiny.

I run models locally as well as using cloud-based services, and spend a fair amount of time experimenting with different models, quantisation, inference configurations and agentic systems.

A lot of my research is around autonomous vulnerability discovery. Give a model a repository and a set of tools, and see whether it can independently find something worth reporting. More importantly, understand why it doesn't when it fails.

## Autonomous vulnerability discovery

Finding something that looks like a vulnerability isn't the same as showing that it is one. Telling those two apart is most of the work, and it comes down to a few things I'm trying to measure:

- **Coverage.** How much of the codebase did it actually look at, and how much did it skip or skim? A clean report means very little if most of the code was never read.
- **Reliability.** Is a finding real, can it be reproduced, and does the evidence support it? Does the same setup find the same thing twice?
- **Agents against direct use.** How does an autonomous research agent with tools compare with simply working through the code with a model myself?
- **Repeatability.** Experiments I can run again and compare, rather than one good-looking result.
- **Failure.** Why models do well at some security research tasks and badly at others, and what the failures have in common.

I'm currently spending quite a bit of time developing and experimenting with AI-assisted security research tooling, particularly around autonomous vulnerability discovery, source code analysis and evaluating how reliably LLMs can conduct technical research.

## Running models locally

Locally, I use an AMD Radeon RX 7900 XT with 20GB of VRAM for inference and experiments. Most of the work is comparing models and seeing what quantisation and different inference settings do to speed and to the quality of the output, mostly with open-weight models in GGUF format. As examples, that means tools like llama.cpp and llama-server, Ollama and LM Studio, and models such as Qwen.

On the cloud side I use OpenAI and Anthropic models, including through OpenAI Codex and Claude Code. Comparing local and hosted models on the same task is part of the point.

## Attacking AI

The offensive side interests me too: how AI can be used in offensive security, and how AI systems themselves get tested and broken. At Bridewell I launched an AI testing service line.

## Building with AI

[iNTERCEPT](/projects/#intercept) was written with AI as a coding partner, and I've never hidden that. It doesn't replace understanding, and it doesn't do the debugging, the hardware testing or the hours of fixing edge cases. What it does do is make iteration much faster. There's more in [the iNTERCEPT story](https://www.covertswarm.com/post/intercept-rf-experiment-community-sigint-platform) on the CovertSwarm blog.

Work projects and unpublished findings stay off this site.
