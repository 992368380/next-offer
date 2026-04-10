import { getCopy } from "@/lib/site-copy";
import type { AnswerCard } from "@/lib/ai/types";

export function buildAnswerCardMarkdown(card: AnswerCard) {
  const copy = getCopy(card.locale);
  const lines = [
    `# ${copy.exportPage.title}`,
    "",
    `- ${copy.workspace.currentQuestion}: ${card.prompt}`,
    `- ${copy.exportPage.generatedAt}: ${new Date(card.exportedAt).toLocaleString(card.locale)}`,
    ""
  ];

  for (const answer of card.answers) {
    lines.push(`## ${answer.provider}`);
    lines.push("");

    if (answer.status === "success" && answer.text) {
      lines.push(answer.text);
    } else {
      lines.push(answer.errorMessage || copy.workspace.unavailableBody);
    }

    lines.push("");
  }

  return lines.join("\n");
}
