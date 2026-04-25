import { createClient } from "@supabase/supabase-js";
import 'dotenv/config';

async function run() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  console.log("Registering test student...");
  const email = `test_${Date.now()}@test.com`;
  
  // 1. Register Auth user
  const { data: authData, error: authError } = await supabase.auth.signUp({
    email,
    password: "Password123!",
  });

  if (authError) {
    console.error("Auth errored:", authError);
    return;
  }
  console.log("Auth User:", authData.user?.id);

  // 2. Call API to create their app profile
  const res = await fetch("http://localhost:3000/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      authUserId: authData.user!.id,
      username: `test_stud_${Date.now()}`,
      password: "Password123!",
      role: "student",
      schoolId: 101
    })
  });
  
  const text = await res.text();
  console.log("Register API response:", text);

  // 3. Select quests to see if RLS triggers error or returns empty
  const { data: qData, error: qError } = await supabase.from("quest").select("*");
  console.log("Quests select:", qData, qError);

  // 4. Try insert quests to see if RLS triggers error
  const initData = [
    { student_id: JSON.parse(text).appUserId, topic: 'Algebra', title: 'Level 1', type: 'practice', status: 'active', xp_reward: 5 }
  ];
  const { data: iData, error: iError } = await supabase.from("quest").insert(initData).select();
  console.log("Quests insert:", iData, iError);
}

run().catch(console.error);
