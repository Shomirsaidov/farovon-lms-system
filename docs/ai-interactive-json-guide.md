# Guide: Creating Interactive AI Interfaces with JSON & Tools

This guide describes the architecture and implementation of **Interactive AI Agents** that communicate using structured JSON embedded in natural language, enabling rich, reactive UI components within a chat-based experience.

---

## 1. The Core Concept: Hybrid Output
Traditional AI chat returns plain text or markdown. To make it interactive, we use a **Hybrid Output Protocol**:
1. **Natural Language**: Explains what the AI is doing or providing.
2. **Structured JSON**: Contains the data needed to render UI components (cards, lists, buttons).

The AI is instructed to wrap structured data in custom tags:
```html
Here is your progress:
<CARDS type="stats">{"xp": 1250, "level": 12, "coins": 450}</CARDS>
```

---

## 2. The Mechanism: How JSON Rendering Works

### Step A: System Prompt Composition
The AI must be initialized with a comprehensive system prompt that defines its persona, context, and capabilities. A robust prompt includes:

1.  **Persona & Voice**: Who the AI is (e.g., "a company coach") and how it should speak (e.g., "professional yet friendly").
2.  **User Context**: Injected data about the current user (Name, Role, Tier) to personalize responses.
3.  **Command Protocol**: A list of "Slash Commands" the AI understands (e.g., `/enroll`, `/stats`).
4.  **Card Protocol**: Specific instructions on when and how to use the `<CARDS>` tags.

#### Card Instructions (System Prompt Example):
> PROTOCOL: If the user asks for status, courses, or lists, embed raw JSON inside `<CARDS type="...">[...]</CARDS>`.
> VALID TYPES: `courses`, `leaderboard`, `stats`, `shop`, `success`, `error`.

### Step B: Backend Extraction (The Parser)
Since the LLM streams text, the backend must monitor the stream for these tags.
1. **Regex Parsing**: Use a regex like `r'<CARDS type="([^"]+)">([\s\S]*?)<\/CARDS>'` to extract the type and data.
2. **SSE Streaming**: Use **Server-Sent Events** to stream fragments to the frontend.
   - `delta`: Tiny fragments of text as they come from the AI.
   - `tool_start`: Sent when the AI initiates a tool call, allows the frontend to show a "Loading..." state.
   - `cards`: Sent once a `<CARDS>` block is fully captured and parsed on the backend.
   - `done`: Final event with the full text and all collected cards.

### Step C: Frontend Rendering
The frontend handles the rendering via two main layers:
1. **MessageRenderer**: 
   - **Text Sanitization**: Strips the `<CARDS>` tags from the display text.
   - **Markdown Rendering**: Converts `**bold**` and `*italic*` to HTML.
   - **Card Mapping**: Iterates over the `card_data` array and passes each item to the `CardRenderer`.
2. **CardRenderer**:
   - A logic switch that returns the specific component for each `type`.
   - Example: `type="courses"` → renders a horizontal scrollable list of course cards.

---

## 3. Tool Usage: Bringing Real Data to the AI
To ensure the AI doesn't hallucinate data (like your real progress or current shop items), we use **Function Calling**.

### The Tool Schema
You must define tools in a standard format (OpenAI compatible):
```json
{
  "name": "get_user_stats",
  "description": "Returns XP, coins, and level for the user",
  "parameters": { "type": "object", "properties": {} }
}
```

### The Interactive Loop (Step-by-Step)
1. **User asks**: "How many coins do I have?"
2. **LLM triggers tool**: The AI response includes a `tool_call` instead of text.
3. **Execution**: The backend detects this, runs the logic (e.g., DB query), and sends the result back to the LLM.
4. **Tool Result Handling**: The backend can handle multiple rounds of tool calls (recursion depth up to 5) before returning a final answer.
5. **Final Response**: The LLM uses the tool data to output the final interactive JSON.

---

## 4. The Streaming Protocol (SSE)
Since LLM responses are slow, use **Server-Sent Events (SSE)** to provide immediate feedback.

### Event Sequential Flow
| Event Type | Payload | When it occurs |
|------------|---------|----------------|
| `init` | `{"conversation_id": 123}` | As soon as the request is accepted |
| `delta` | `{"text": "Sure! "}` | Every time the LLM generates a text chunk |
| `tool_start`| `{"name": "fetch_data"}` | When the LLM decides to call a tool |
| `cards` | `{"type": "stats", "data": {...}}` | After a `<CARDS>` block is completed and verified |
| `done` | `{"full_text": "...", "cards": [...]}` | When parsing is complete and the stream ends |

### SSE Format Example:
```text
data: {"type": "delta", "text": "Here are your stats:"}

data: {"type": "tool_start", "name": "get_my_stats"}

data: {"type": "cards", "card_type": "stats", "data": {"xp": 100}}

data: {"type": "done", "full_text": "...", "cards": [...]}
```

---

## 5. Making Responses Interactive

Interactivity is achieved by adding **Actions** inside the JSON data.

### Example JSON Schema:
```json
{
  "id": "course_101",
  "title": "Advanced AI Patterns",
  "actions": [
    { "label": "Enroll Now", "command": "/enroll course_101" },
    { "label": "View Details", "link": "/courses/101" }
  ]
}
```

### Types of Interactivity:
1. **Slash Commands**: Buttons in the UI that send a hidden message back to the AI (e.g., `/buy object_id`). This triggers a new AI turn.
2. **Navigation**: Direct links to application routes.
3. **Optimistic UI**: Frontend can immediately update the card state (e.g., "Joining...") while the backend processes the command.

---

## 5. Implementation Blueprint (Reusable Pattern)

If you are starting a new project, follow these steps:

### 1. Define your UI Components
Build a library of "Chat Cards" that accept a JSON `data` prop and fit in a chat bubble.

### 2. Set Up the Prompt Protocol
In your AI System Prompt, include:
> You are a helpful assistant. To show structured items, use:
> <CARDS type="example">[{"id":1, "name":"Item"}]</CARDS>

### 3. Build the Streaming SSE Parser
On your backend, wrap your LLM stream. Buffer text until you see `</CARDS>`, then parse and send as a separate SSE event. This ensures the frontend doesn't try to parse partial JSON.

### 4. Implement the "Card Switcher"
Create a component that receives `{ type, data }` and returns the correct component. This keeps your main Chat Message component clean.

### 5. Extension: Adding New Features
To add a new capability to the agent:
1.  **Define a Tool**: Create a function that fetches the data and add its schema to the AI's tool list.
2.  **Update Prompt**: Tell the AI in the system prompt about the new tool and the new `card_type`.
3.  **Create Frontend Card**: Build a component to render the new JSON structure.
4.  **Register in Switcher**: Add the new type to the `CardRenderer`.

---

## Summary of Benefits
- **No Hallucination**: AI uses real DB data via tools.
- **Rich Experience**: Users get beautiful, interactive UI instead of walls of text.
- **Clean Code**: UI logic is decoupled from AI logic; the AI just provides the "Content" while the Frontend provides the "Style".
