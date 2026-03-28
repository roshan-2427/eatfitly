import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const OPENAI_API_KEY = Deno.env.get("OPENAI_API_KEY");
    if (!OPENAI_API_KEY) {
      throw new Error("OPENAI_API_KEY is not configured");
    }

    const { userDetails, weightGoal, calorieTarget } = await req.json();

    if (!userDetails || !weightGoal || !calorieTarget) {
      return new Response(
        JSON.stringify({ error: "Missing required fields: userDetails, weightGoal, calorieTarget" }),
        { status: 400, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const prompt = `You are a certified nutritionist. Generate a personalized daily diet plan for:
- Name: ${userDetails.name}
- Age: ${userDetails.age}
- Gender: ${userDetails.gender}
- Weight: ${userDetails.weight} kg
- Height: ${userDetails.height} cm
- Activity Level: ${userDetails.activityLevel}
- Goal: Weight ${weightGoal} (${weightGoal === 'gain' ? 'muscle building & mass gain' : 'fat loss & lean body'})
- Target Calories: ~${calorieTarget} kcal/day

Return ONLY a valid JSON object (no markdown, no code blocks) with this exact structure:
{
  "dailyCalories": number,
  "protein": number (grams),
  "carbs": number (grams),
  "fats": number (grams),
  "meals": [
    {
      "name": "Meal Name",
      "time": "HH:MM AM/PM",
      "calories": number,
      "foods": ["food item 1", "food item 2", "food item 3"]
    }
  ]
}

Include 4-5 meals. Use real, specific Indian and international foods. Ensure macros add up correctly. Make it practical and delicious.`;

    const response = await fetch("https://api.openai.com/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${OPENAI_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "gpt-4o-mini",
        messages: [
          { role: "system", content: "You are a certified nutritionist. Always respond with valid JSON only, no markdown." },
          { role: "user", content: prompt },
        ],
        temperature: 0.7,
        max_tokens: 1500,
      }),
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error("OpenAI API error:", response.status, errorText);
      
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit exceeded. Please try again in a moment." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }
      
      return new Response(
        JSON.stringify({ error: "Failed to generate diet plan" }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const data = await response.json();
    const content = data.choices?.[0]?.message?.content;

    if (!content) {
      throw new Error("No content in AI response");
    }

    // Parse the JSON response
    const dietPlan = JSON.parse(content);

    return new Response(JSON.stringify({ dietPlan }), {
      headers: { ...corsHeaders, "Content-Type": "application/json" },
    });
  } catch (error) {
    console.error("generate-diet-plan error:", error);
    return new Response(
      JSON.stringify({ error: error instanceof Error ? error.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
