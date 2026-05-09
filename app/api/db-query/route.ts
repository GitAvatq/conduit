import "dotenv/config";
import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";
import Groq from "groq-sdk";

const groq = new Groq();

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!,
);

// Схема твоей БД
const SCHEMA = `
User: id, firstName, lastName, role (STUDENT/TEACHER/ADMIN), specialization, createdAt
Course: id, title, description, authorId, groupId, createdAt
Content: id, title, courseId, type, createdAt
Answer: id, userId, questionId, text, isCorrect, createdAt
ContentQuestion: id, contentId, question, correctAnswer
CourseGroup: id, name, courseId
Event: id, title, date, description, userId
Calendar: id, userId, eventId, date
FAQ: id, question, answer, courseId
Feedback: id, userId, courseId, rating, comment
CheckLevel: id, userId, level, score
`;

export async function POST(req: NextRequest) {
  const { question } = await req.json();

  try {
    // Шаг 1 — Генерируем план запроса
    const planRes = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a Supabase data analyst.
Given this database schema, figure out how to answer the user's question.

Schema:
${SCHEMA}

Return ONLY this JSON:
{
  "table": "TableName",
  "select": "column1, column2",
  "filters": {},
  "explanation": "what you are querying and why"
}

Rules:
- table must be exact table name from schema
- select: use * for all columns or specific columns
- filters: empty object if no filters needed`,
        },
        { role: "user", content: question },
      ],
    });

    const plan = JSON.parse(planRes.choices[0].message.content ?? "{}");

    // Шаг 2 — Выполняем через Supabase клиент
    let query = supabase.from(plan.table).select(plan.select || "*");

    // Применяем фильтры если есть
    if (plan.filters && Object.keys(plan.filters).length > 0) {
      for (const [key, value] of Object.entries(plan.filters)) {
        query = query.eq(key, value);
      }
    }

    const { data, error, count } = await query.limit(50);

    if (error) throw error;

    // Шаг 3 — Формируем ответ
    const answerRes = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are Conduit — AI Gateway.
Format the database results as a human-readable answer.
Respond in the same language as the question.
Return ONLY:
{
  "answer": "clear human-readable answer with specific numbers and names",
  "explanation": "what the user asked and what was found",
  "action": "which table was queried and what filters applied",
  "confidence": 0.95
}`,
        },
        {
          role: "user",
          content: `Question: ${question}
Table queried: ${plan.table}
Results (${data?.length ?? 0} rows): ${JSON.stringify(data?.slice(0, 20))}`,
        },
      ],
    });

    const answer = JSON.parse(answerRes.choices[0].message.content ?? "{}");

    return Response.json({
      ...answer,
      action: `FROM ${plan.table} SELECT ${plan.select || "*"} LIMIT 50`,
      rowCount: data?.length ?? 0,
    });
  } catch (err: any) {
    console.error("DB error:", err);
    return Response.json({
      answer: `Ошибка: ${err.message}`,
      explanation: "Не удалось выполнить запрос",
      action: "—",
      confidence: 0,
    });
  }
}
