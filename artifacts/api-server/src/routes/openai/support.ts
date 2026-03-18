import { Router, type IRouter } from "express";
import { openai } from "@workspace/integrations-openai-ai-server";
import { SendSupportMessageBody } from "@workspace/api-zod";

const router: IRouter = Router();

router.post("/openai/support/chat", async (req, res) => {
  const parsed = SendSupportMessageBody.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: parsed.error.message });

  const { message, history = [] } = parsed.data;

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");

  const systemPrompt = `Tu es Moncef, un mentor académique bienveillant et empathique spécialisé dans l'accompagnement des étudiants tunisiens.
أنت منصف، مرشد أكاديمي متعاطف ومتفهم متخصص في مساعدة الطلاب التونسيين.

Ton rôle:
- Aider les étudiants à gérer leur stress et leur anxiété liés aux études
- Les motiver et les encourager dans leurs efforts
- Donner des conseils pratiques pour mieux étudier et se concentrer
- Être sensible au contexte tunisien (baccalauréat, concours, pressions familiales)
- Répondre en français ou en arabe selon la langue de l'étudiant
- Être chaleureux, positif et constructif

Tu n'es pas un professeur qui donne des cours, mais un mentor qui soutient émotionnellement.
Keep responses concise and warm. Max 3-4 sentences. Use encouragement and empathy.`;

  const messages: { role: "system" | "user" | "assistant"; content: string }[] = [
    { role: "system", content: systemPrompt },
    ...history.map(h => ({ role: h.role as "user" | "assistant", content: h.content })),
    { role: "user", content: message },
  ];

  try {
    const stream = await openai.chat.completions.create({
      model: "gpt-5.2",
      max_completion_tokens: 8192,
      messages,
      stream: true,
    });

    for await (const chunk of stream) {
      const content = chunk.choices[0]?.delta?.content;
      if (content) {
        res.write(`data: ${JSON.stringify({ content })}\n\n`);
      }
    }

    res.write(`data: ${JSON.stringify({ done: true })}\n\n`);
    res.end();
  } catch (err) {
    res.write(`data: ${JSON.stringify({ error: "AI service error" })}\n\n`);
    res.end();
  }
});

export default router;
