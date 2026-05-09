import { NextRequest } from "next/server";
import { createClient } from "@supabase/supabase-js";

export async function POST(req: NextRequest) {
  try {
    const supabase = createClient(
      process.env.NEXT_PUBLIC_SUPABASE_URL!,
      process.env.SUPABASE_SERVICE_ROLE_KEY!,
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      },
    );

    // Проверяем через системную таблицу — без RLS
    const { data, error } = await supabase.from("User").select("id").limit(1);

    console.log("Data:", data);
    console.log("Error:", error);

    if (error) throw new Error(error.message);

    const tables = [
      "User",
      "Course",
      "Content",
      "Answer",
      "AnswerLike",
      "Calendar",
      "CallRoom",
      "CheckLevel",
      "ContentQuestion",
      "CourseGroup",
      "Event",
      "FAQ",
      "Feedback",
      "FeedbackLesson",
    ];

    return Response.json({ connected: true, tables });
  } catch (err: any) {
    return Response.json({ connected: false, error: err.message });
  }
}
