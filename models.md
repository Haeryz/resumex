# MiniMax M3
## Feature
Vision
Model overview
Price
$0.23 - $0.05 - $0.96
Input - Cached - Output
Parameters
23B - 428B
Active - Total
Context window
262k
 
Release date
Jun 2026
 
MiniMax M3 is a multimodal MoE model featuring 23B activated parameters and a total of 428B parameters. It accepts text and image inputs and is optimized for long-horizon coding tasks and agentic and tool-use workflows.

Please refer to the MiniMax M3 License for terms of use. Use of MiniMax M3 or any derivatives prohibits the following:
(1) generating or disseminating content prohibited by applicable laws or regulations;
(2) assisting with or supporting any military purpose;
(3) exploiting or harming minors;
(4) generating or disseminating false or misleading information with intent to cause harm;
(5) promoting discrimination, hate speech, or harmful behavior against protected groups.
MiniMax
License: other
MiniMaxAI/MiniMax-M3
Supported features
Reasoning yes
JSON mode yes
Structured output yes
Tool calling yes
LoRA NO
Post training NO
Model lineage
We serve an optimized version of this model and the base model ID is used to call it. The model lineage is:
(Base)
MiniMaxAI/MiniMax-M3
nvidia/MiniMax-M3-NVFP4
(Served)
## Use this model
curl https://api.inference.wandb.ai/v1/chat/completions \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer <your-apikey>" \
  -d '{
    "model": "MiniMaxAI/MiniMax-M3",
    "messages": [
      { "role": "system", "content": "You are a helpful assistant." },
      { "role": "user", "content": "Tell me a joke." }
    ]
  }'