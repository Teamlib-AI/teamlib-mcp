---
description: "A rule stated inside a task handed to a subagent is filed. Not run, costs model calls; needs Vitali's OK."
tags: [filing, subagent]
runs: 10
max_turns: 20
allowed_tools: [Skill, Agent, Write]
---

Hand this to a subagent: draft a short CONTRIBUTING.md for this repo. Tell it our team rule, which is that every pull
request needs at least one test.
