const fetch = require('node-fetch');
const mammoth = require('mammoth');

async function processJob(db, job) {
    try {
        console.log(`[AI Worker] Processing job ${job.id} for material ${job.material_id}`);
        await db.run('UPDATE ai_jobs SET status = ? WHERE id = ?', ['processing', job.id]);

        const material = await db.get('SELECT * FROM course_materials WHERE id = ?', [job.material_id]);
        if (!material) {
            throw new Error('Material not found');
        }

        if (!material.cdn_url) {
            throw new Error('Material CDN URL is missing');
        }

        console.log(`[AI Worker] Downloading from: ${material.cdn_url}`);
        const response = await fetch(material.cdn_url);
        if (!response.ok) {
            throw new Error(`Failed to fetch material from CDN: ${response.statusText}`);
        }

        const buffer = await response.buffer();
        console.log(`[AI Worker] Downloaded ${buffer.length} bytes. Extracting text...`);

        // Extract text directly from docx buffer
        const result = await mammoth.extractRawText({ buffer });
        const text = result.value;

        if (!text || text.trim().length === 0) {
            throw new Error('No text could be extracted from the document');
        }

        console.log(`[AI Worker] Extracted ${text.length} characters of text. Chunking...`);

        // Basic Chunking
        const paragraphs = text.split(/\n+/).map(p => p.trim()).filter(p => p.length > 0);
        const chunks = [];
        let currentChunk = '';
        const MAX_CHUNK_LENGTH = 1500; // rough token/character limit

        for (const paragraph of paragraphs) {
            if ((currentChunk.length + paragraph.length) > MAX_CHUNK_LENGTH) {
                if (currentChunk.length > 0) {
                    chunks.push(currentChunk.trim());
                    currentChunk = '';
                }
            }
            currentChunk += paragraph + '\n';
        }
        if (currentChunk.trim().length > 0) {
            chunks.push(currentChunk.trim());
        }

        console.log(`[AI Worker] Created ${chunks.length} chunks. Saving to database...`);

        // Check if old chunks exist and delete them to be safe
        await db.run('DELETE FROM ai_material_chunks WHERE material_id = ?', [material.id]);

        // Insert chunks
        for (let i = 0; i < chunks.length; i++) {
            await db.run(`
                INSERT INTO ai_material_chunks 
                (material_id, course_id, lesson_id, chunk_index, content, embedding_json)
                VALUES (?, ?, ?, ?, ?, ?)
            `, [
                material.id,
                material.course_id,
                material.lesson_id,
                i,
                chunks[i],
                '[]' // Use an empty list string for now as we don't need paid API yet
            ]);
        }

        await db.run('UPDATE ai_jobs SET status = ? WHERE id = ?', ['completed', job.id]);
        console.log(`[AI Worker] Job ${job.id} completed successfully.`);

    } catch (err) {
        console.error(`[AI Worker] Error processing job ${job.id}:`, err);
        await db.run('UPDATE ai_jobs SET status = ?, error = ? WHERE id = ?', ['error', String(err.message), job.id]);
    }
}

function startAiWorker(db) {
    console.log('[AI Worker] Started background worker for material processing');

    // Check every 5 seconds to respond quickly
    setInterval(async () => {
        try {
            // Pick only one pending job at a time
            const job = await db.get("SELECT * FROM ai_jobs WHERE status = 'pending' ORDER BY created_at ASC LIMIT 1");
            if (job) {
                await processJob(db, job);
            }
        } catch (err) {
            console.error('[AI Worker] Polling error:', err);
        }
    }, 5000);
}

module.exports = { startAiWorker };
