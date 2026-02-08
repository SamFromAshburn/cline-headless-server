# Add Numbers Skill

A simple demo skill that adds two numbers together using GitHub Copilot CLI.

## Description
This skill takes two numbers as input and returns their sum. It demonstrates
how skills can be defined in markdown and executed through the MCP server.

## Parameters
- `a` (number, required): First number to add
- `b` (number, required): Second number to add

## Prompt Template
```
Calculate the sum of {{a}} + {{b}}. 
Reply with ONLY the numeric result, nothing else.
```
