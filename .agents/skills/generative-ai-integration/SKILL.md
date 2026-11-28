---
name: generative-ai-integration
description: Implement or evaluate the library policy chatbot and its server-side Generative AI provider integration.
---

# Generative AI integration

Read the proposal's chatbot scope and decisions D08–D09. Gemini is only a candidate: verify availability, terms, limits and cost before selecting it. Supply only relevant librarian-approved policy text, and refer unsupported or uncertain questions to a librarian. The chatbot gives guidance and cannot approve requests, change records or determine penalties.

Keep credentials server-side. Never send credentials or personal student records to the provider. Test approved, unsupported and adversarial questions, service failure, request contents and cost limits against librarian-reviewed expected answers. Log actual AI development prompts separately from chatbot tests.
