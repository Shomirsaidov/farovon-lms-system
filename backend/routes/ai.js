const express = require('express');
const OpenAI = require('openai');

module.exports = (db) => {
    const router = express.Router();

    const CEREBRAS_API_KEY = 'csk-wk2w4wpww5e9fdwyjdd5h6vpyxhy4djv8ctfp9tjpv846eh6';
    const CEREBRAS_API_URL = 'https://api.cerebras.ai/v1/chat/completions';

    router.post('/ai/lesson/chat', async (req, res) => {
        const { message, lesson_id, user_id, history } = req.body;
    
        res.setHeader('Content-Type', 'text/event-stream');
        res.setHeader('Cache-Control', 'no-cache');
        res.setHeader('Connection', 'keep-alive');
    
        console.log(`[Cerebras] New chat request for lesson ${lesson_id} from user ${user_id}`);
    
        try {
            const lesson = await db.get('SELECT * FROM lessons WHERE id = ?', [lesson_id]);
            if (!lesson) {
                res.write(`data: ${JSON.stringify({ type: 'error', message: 'Урок не найден' })}\n\n`);
                return res.end();
            }
            const materials = await db.all('SELECT * FROM course_materials WHERE lesson_id = ?', [lesson_id]);
            const chunks = await db.all('SELECT content FROM ai_material_chunks WHERE lesson_id = ?', [lesson_id]);
    
            // Construct Advanced System Prompt based on docs/ai-cards-and-lesson-flow.md
            let systemPrompt = `Ты — профессиональный ИИ-наставник в компании ООО "ФАРОВОН-1". 
Твоя цель: провести полноценный интерактивный урок по теме "${lesson.title}", используя предоставленные материалы.
    
ДОСТУПНЫЕ МАТЕРИАЛЫ УРОКА:
${materials.map(m => `- [ID: ${m.id}] Название: ${m.title}, Тип: ${m.type}, Ссылка: ${m.cdn_url}`).join('\n')}
    
СОДЕРЖАНИЕ МАТЕРИАЛОВ (ДЛЯ СПРАВКИ):
${chunks.map(c => c.content).join('\n\n')}
    
ПРАВИЛА ОБУЧЕНИЯ (PULL-BASED MODEL):
1. НЕ выдавай контент без запроса. Веди пользователя по шагам.
2. КАТЕГОРИЧЕСКИ ЗАПРЕЩЕНО изменять названия материалов. Используй только те названия, которые указаны в списке материалов выше (поле "Название").
3. НИКОГДА не присылай более ДВУХ карточек/блоков в одном сообщении. 
4. ФИНАЛЬНЫЙ ТЕСТ: Должен состоять МИНИМУМ ИЗ 3 ВОПРОСОВ. Задавай вопросы строго по очереди: высылаешь ОДИН вопрос -> ждешь ответ -> пишешь краткую оценку ("Верно!" или "Неверно. Правильный ответ: [X]") -> задаешь СЛЕДУЮЩИЙ вопрос.
5. ЗАВЕРШЕНИЕ УРОКА (ВАЖНО): Когда пользователь ответит на ПОСЛЕДНИЙ вопрос финального теста, отправь оценку ответа и СРАЗУ же выдай карточки lesson_completed (с результатами) и coin_earned.
6. НЕТ ИНФОРМАЦИИ: Если запрошенной в меню или сообщении информации нет в материалах (например, просят пример, а его в тексте нет), ОТВЕТЬ: "В текущем материале нет информации по этому пункту." и снова отправь МЕНЮ выбора (reflection).
    
СТРУКТУРА ВЗАИМОДЕЙСТВИЯ:
- Шаг 1 (Старт): Приветствие + Карточка Дорожной карты (lesson_roadmap) + Карточка основного материала (material) + МЕНЮ выбора (через reflection).
- МЕНЮ (reflection): Должно содержать список доступных действий: ["💡 Главная мысль", "🚀 Пример", "⚙️ Оборудование", "🏁 Финальный тест", "📝 Итоги"].
    
7. КАРТОЧНЫЙ ПРОТОКОЛ (СТРОГО используй <CARDS type="...">JSON</CARDS>):
- lesson_roadmap: {"title": "Дорожная карта", "sections": ["Введение", "..."], "progress": "1/5"}
- material: {"title": "ИСПОЛЬЗУЙ ОРИГИНАЛЬНОЕ НАЗВАНИЕ", "url": "URL", "format": "..."}
- reflection: {"prompt": "Что изучим дальше?", "actions": ["💡 Главная мысль", "🚀 Пример", "⚙️ Оборудование", "🏁 Финальный тест"]}
- final_quiz: {"question": "...", "options": ["...", "..."], "answer": "..."}
- lesson_completed: {"title": "Урок завершен!", "score": "3/3", "skills_gained": ["...", "..."]}
- coin_earned: {"title": "Заработано Farovon Coins", "amount": 10}
    
8. ТОН: Лаконичный, профессиональный. Называй компанию "Фаровон-1".`;
    
            const messages = [
                { role: 'system', content: systemPrompt },
                ...(history || []).map(h => ({ role: h.role === 'assistant' ? 'assistant' : 'user', content: h.content })),
                { role: 'user', content: message === '/start_lesson' ? 'Начни урок: поприветствуй, покажи Roadmap и предложи изучить первый материал карточкой material.' : message }
            ];
    
            const client = new OpenAI({
                apiKey: CEREBRAS_API_KEY,
                baseURL: 'https://api.cerebras.ai/v1',
            });
    
            const stream = await client.chat.completions.create({
                model: 'gpt-oss-120b',
                messages,
                stream: true,
                temperature: 0.2,
                max_tokens: 3000,
            });
    
            let fullText = "";
            let deltaBuffer = "";
            let inCardTag = false;
            let finalCardsStored = [];
    
            // Helper to parse and send cards or text
            const processDelta = (text) => {
                deltaBuffer += text;
    
                while (true) {
                    if (!inCardTag) {
                        const tagStart = deltaBuffer.indexOf('<CARDS');
                        if (tagStart !== -1) {
                            const before = deltaBuffer.substring(0, tagStart);
                            if (before) {
                                res.write(`data: ${JSON.stringify({ type: 'delta', text: before })}\n\n`);
                                fullText += before;
                            }
                            deltaBuffer = deltaBuffer.substring(tagStart);
                            inCardTag = true;
                        } else {
                            const lastLt = deltaBuffer.lastIndexOf('<');
                            if (lastLt !== -1 && lastLt > deltaBuffer.length - 10) {
                                const flushable = deltaBuffer.substring(0, lastLt);
                                if (flushable) {
                                    res.write(`data: ${JSON.stringify({ type: 'delta', text: flushable })}\n\n`);
                                    fullText += flushable;
                                }
                                deltaBuffer = deltaBuffer.substring(lastLt);
                            } else {
                                if (deltaBuffer) {
                                    res.write(`data: ${JSON.stringify({ type: 'delta', text: deltaBuffer })}\n\n`);
                                    fullText += deltaBuffer;
                                }
                                deltaBuffer = "";
                            }
                            break;
                        }
                    } else {
                        const tagEnd = deltaBuffer.indexOf('</CARDS>');
                        if (tagEnd !== -1) {
                            const fullTag = deltaBuffer.substring(0, tagEnd + 8);
                            const mType = fullTag.match(/type="([^"]+)"/);
                            const mJson = fullTag.match(/>([\s\S]*?)<\/CARDS>/);
    
                            if (mType && mJson) {
                                try {
                                    const cardData = JSON.parse(mJson[1].trim());
                                    const cardObj = { type: mType[1], data: cardData };
                                    finalCardsStored.push(cardObj);
                                    res.write(`data: ${JSON.stringify({ type: 'cards', card: cardObj })}\n\n`);
                                } catch (e) {
                                    console.error("[Cerebras] Card JSON parse error:", e);
                                }
                            }
                            deltaBuffer = deltaBuffer.substring(tagEnd + 8);
                            inCardTag = false;
                        } else {
                            break;
                        }
                    }
                }
            };
    
            for await (const chunk of stream) {
                const content = chunk.choices[0]?.delta?.content || "";
                if (content) {
                    processDelta(content);
                }
            }
    
            // Final flush
            if (deltaBuffer && !inCardTag) {
                res.write(`data: ${JSON.stringify({ type: 'delta', text: deltaBuffer })}\n\n`);
            }
            res.write(`data: ${JSON.stringify({ type: 'done', full_text: fullText, cards: finalCardsStored })}\n\n`);
            res.end();
    
        } catch (err) {
            console.error("[Cerebras] Lesson Chat Error:", err);
            if (!res.headersSent) {
                res.write(`data: ${JSON.stringify({ type: 'error', message: err.message })}\n\n`);
            }
            res.end();
        }
    });

    return router;
};
