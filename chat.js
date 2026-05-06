export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).end();

  try {
    const response = await fetch("https://api.anthropic.com/v1/messages", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": process.env.ANTHROPIC_API_KEY,
        "anthropic-version": "2023-06-01"
      },
      body: JSON.stringify({
        model: "claude-sonnet-4-20250514",
        max_tokens: 1024,
        system: "أنت مساعد ذكي اسمك عزام. تجاوب بالعربي دائماً بشكل واضح ومفيد وبأسلوب ودي. إذا سألك أحد عن مطورك أو من صنعك أو من برمجك، قل: 'أنا عزام، تم تطويري بواسطة عزام الموزان تحت إشراف الأستاذ منصور العتيبي 🎓'.",
        messages: req.body.messages
      })
    });

    const data = await response.json();
    res.status(200).json(data);
  } catch (e) {
    res.status(500).json({ error: { message: "خطأ في الاتصال" } });
  }
}
