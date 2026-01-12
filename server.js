import express from "express";
import fs from "fs";
import dotenv from "dotenv";
import cors from "cors";

dotenv.config();

const app = express();
app.use(cors({
  origin: "*",           // allow all origins (safe for dev)
  methods: ["GET", "POST", "OPTIONS"],
  allowedHeaders: ["Content-Type"]
}));
app.use(express.json());

const PERPLEXITY_API_KEY = process.env.PERPLEXITY_API_KEY;

// const openai = new OpenAI({
//   apiKey: process.env.OPENAI_API_KEY
// });

// 1️⃣ Load design system registry
const registry = JSON.parse(
  fs.readFileSync("./components.json", "utf8")
);

function flattenFigmaNodes(nodes) {
  const result = [];

  function traverse(node) {
    if (!node) return;

    result.push(node);

    if (Array.isArray(node.children)) {
      node.children.forEach(traverse);
    }
  }

  nodes.forEach(traverse);
  return result;
}

// 2️⃣ Simple matcher (deterministic)
function matchComponents(figmaNodes) {
//   console.log("Registry:", registry);
//   console.log("Figma Nodes:", figmaNodes);

  // 1️⃣ Flatten all nodes (n levels deep)
  const allNodes = flattenFigmaNodes(figmaNodes);

  // 2️⃣ Normalize node names once
  const figmaNodeNames = allNodes
    .map(n => n.name?.toLowerCase())
    .filter(Boolean);

  // 3️⃣ Match registry keys OR selectors
  return Object.fromEntries(
    Object.entries(registry).filter(([key, component]) => {
      const keyMatch = figmaNodeNames.includes(key.toLowerCase());

      const selectorMatch =
        component.selector &&
        figmaNodeNames.some(name =>
          component.selector
            .toLowerCase()
            .split(",")
            .some(sel => name.includes(sel.trim()))
        );

      return keyMatch || selectorMatch;
    })
  );
}

// 3️⃣ MCP endpoint
app.post("/mcp/generate", async (req, res) => {
  try {
    const figmaContext = req.body;

    // Match design system components
    const matchedComponents = matchComponents(figmaContext.nodes);
    console.log("Matched Components:", matchedComponents);

    if (matchedComponents.length === 0) {
      return res.json({
        warning: "No design system component matched",
        code: null
      });
    }

    // 4️⃣ Build STRICT LLM prompt
    const prompt = `
You are a senior Angular developer.

You MUST use ONLY the following design system components:

${JSON.stringify(( Object.fromEntries(
    Object.entries(matchedComponents).map(([key, c]) => [
      key,
      {
        selector: c.selector.split(',')[0].trim(),
        allowedInputs: Object.keys(c.inputs || {}),
        description: c.description
      }
    ])
  )), null,2)}

Rules:
- Do NOT invent components
- Do NOT invent inputs
- Use Angular standalone components
- Return JSON ONLY


Figma context:
${JSON.stringify(figmaContext, null, 2)}

OUTPUT CONTRACT (STRICT)
Return a JSON object with EXACTLY these keys:

{
  "componentTs": "Angular component TypeScript ONLY (.ts). No HTML or CSS.",
  "templateHtml": "Angular template ONLY (.html). No TypeScript or CSS.",
  "stylesCss": "Component styles ONLY (.css). No TypeScript or HTML."
}

IMPORTANT:
- componentTs MUST reference templateUrl and styleUrls
- templateHtml MUST NOT contain <style> or <script>
- stylesCss MUST NOT contain selectors outside this component
`;

    // 5️⃣ Call LLM
    // const completion = await openai.chat.completions.create({
    //   model: "gpt-4.1",
    //   response_format: { type: "json_object" },
    //   messages: [{ role: "user", content: prompt }]
    // });
    const messages = [{ role: "user", content: prompt }];
    console.log("Messages:", PERPLEXITY_API_KEY, messages[0].content);
    const response = await fetch("https://api.perplexity.ai/chat/completions", {
          method: "POST",
          headers: {
            Authorization: `Bearer ${PERPLEXITY_API_KEY}`,
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            model: "sonar-pro",
            messages,
            temperature: 0.2,
            stream: false
          })
        });

    const completionData = await response.json();
    console.log("Completion Data:", completionData.choices[0].message.content);

    res.json({
      matchedComponents,
      code: JSON.stringify(completionData.choices[0].message.content)
    });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});

app.listen(3001, () => {
  console.log("✅ MCP Server running at http://localhost:3001");
});
