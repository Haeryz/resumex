const inferenceUrl = "https://api.inference.wandb.ai/v1/chat/completions";

export type TextContentPart = {
  text: string;
  type: "text";
};

export type ImageContentPart = {
  image_url: {
    url: string;
  };
  type: "image_url";
};

export type ChatContent = string | Array<TextContentPart | ImageContentPart>;

export type ChatMessage = {
  content: ChatContent;
  role: "assistant" | "system" | "user";
};

export type ChatCompletionOptions = {
  maxTokens?: number;
  model?: string;
  temperature?: number;
};

function getLlmKey() {
  const llmKey =
    process.env.WANDB_API_KEY ??
    process.env.LLM_API_KEY ??
    process.env["LLM-key"];

  if (!llmKey) {
    throw new Error(
      "Missing WANDB_API_KEY, LLM_API_KEY, or LLM-key. Add the WandB API key to .env.",
    );
  }

  return llmKey;
}

export async function createChatCompletion(
  messages: ChatMessage[],
  options: ChatCompletionOptions = {},
) {
  const response = await fetch(inferenceUrl, {
    body: JSON.stringify({
      max_tokens: options.maxTokens,
      messages,
      model: options.model ?? "MiniMaxAI/MiniMax-M3",
      temperature: options.temperature,
    }),
    headers: {
      Authorization: `Bearer ${getLlmKey()}`,
      "Content-Type": "application/json",
    },
    method: "POST",
  });

  if (!response.ok) {
    throw new Error(`WandB inference request failed (${response.status}).`);
  }

  return response.json();
}

export function createImageChatCompletion(
  imageUrl: string,
  prompt: string,
  options: ChatCompletionOptions = {},
) {
  return createChatCompletion(
    [
      {
        content: "You describe images accurately and concisely.",
        role: "system",
      },
      {
        content: [
          { text: prompt, type: "text" },
          { image_url: { url: imageUrl }, type: "image_url" },
        ],
        role: "user",
      },
    ],
    options,
  );
}
