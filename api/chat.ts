
type Request = { method?: string; body?: unknown }
type Response = {
  status: (code: number) => Response
  json: (body: unknown) => void
}

export default async function handler(req: Request, res: Response) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed.' })
  }

  const key = process.env.GEMINI_API_KEY

  if (!key) {
    return res.status(503).json({
      error: 'AI analyst is not configured. Add GEMINI_API_KEY to the environment.',
    })
  }

  const body = (req.body ?? {}) as {
    messages?: unknown
    filings?: unknown
  }

  if (!Array.isArray(body.messages) || !Array.isArray(body.filings)) {
    return res.status(400).json({
      error: 'A valid message history and filing dataset are required.',
    })
  }

  if (JSON.stringify(body.filings).length > 24000) {
    return res.status(413).json({ error: 'The filing dataset is too large.' })
  }

  const messages = body.messages
    .slice(-12)
    .filter(
      (m): m is { role: 'user' | 'assistant'; content: string } =>
        !!m &&
        typeof m === 'object' &&
        ((m as { role?: string }).role === 'user' ||
          (m as { role?: string }).role === 'assistant') &&
        typeof (m as { content?: unknown }).content === 'string' &&
        (m as { content: string }).content.length <= 3000
    )

  if (!messages.length || messages[messages.length - 1].role !== 'user') {
    return res.status(400).json({ error: 'Please send a question.' })
  }

  const system = `You are Filesure AI Analyst for Tarangini Packaging Private Limited.

Answer using ONLY the supplied filings JSON and derived facts.

Be clear, concise and useful to a business owner.
Cite filing IDs such as [S1239] for every material factual claim.

Never invent missing values, causes, assets, liabilities, cash flow,
tax basis or business events.

Distinguish filed facts, arithmetic calculations and hypotheses.

Missing FY 2020-21 accounts are unknown, not zero.
S1081 is a duplicate record and should be counted once.
S1171 is the revised FY 2021-22 filing and takes precedence
in the main series; retain S1166 for comparison.

S1239 reports 8.91 lakhs as filed. Any crores interpretation
is hypothetical and must never be stated as fact.

Loan repayment S1190 filed 2019-06-30 predates loan registration
S1102 filed 2020-01-20. Filing dates do not establish when funds
moved or whether they are the same facility.

The dataset says the company and every figure are made up.

If a question cannot be answered from these records, say so.
Do not give legal, investment or lending advice.`

  const contents = [
    {
      role: 'user',
      parts: [{
        text:
          `${system}\n\nSUPPLIED FILINGS JSON:\n` +
          `${JSON.stringify(body.filings).slice(0, 18000)}\n\n` +
          'Use this information to answer the conversation below.',
      }],
    },
    ...messages.map((m) => ({
      role: m.role === 'assistant' ? 'model' : 'user',
      parts: [{ text: m.content }],
    })),
  ]

  try {
    const upstream = await fetch(
      'https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash:generateContent',
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-goog-api-key': key,
        },
        body: JSON.stringify({
          contents,
          generationConfig: {
            maxOutputTokens: 700,
            temperature: 0.3,
          },
        }),
      }
    )

    const data = await upstream.json() as {
      candidates?: {
        content?: {
          parts?: { text?: string }[]
        }
      }[]
      error?: { message?: string }
    }

    if (!upstream.ok) {
      console.error('Gemini API error:', data.error?.message)
      return res.status(502).json({
        error: 'Gemini could not process the request. Please try again.',
      })
    }

    const answer =
      data.candidates?.[0]?.content?.parts
        ?.map((part) => part.text || '')
        .join('')
        .trim()

    return res.status(200).json({
      answer: answer || 'I could not generate an answer. Please try again.',
    })
  } catch {
    return res.status(502).json({
      error: 'Could not reach Gemini. Please try again.',
    })
  }
}
