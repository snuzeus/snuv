import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabase = createClient(
  Deno.env.get("SUPABASE_URL")!,
  Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!,
);

Deno.serve(async (req) => {
  const { destination } = await req.json();

  // 같은 목적지 waiting 요청 전체 조회
  const { data: requests, error } = await supabase
    .from("matching_requests")
    .select("id, user_id, min_passengers, applied_at")
    .eq("destination", destination)
    .eq("status", "waiting")
    .order("applied_at", { ascending: true });

  if (error || !requests || requests.length === 0) {
    return new Response(JSON.stringify({ matched: false }), { status: 200 });
  }

  // 그룹 확정 조건: 총 인원 >= max(min_passengers)
  const total = requests.length;
  const maxMin = Math.max(...requests.map((r) => r.min_passengers));

  if (total < maxMin) {
    return new Response(JSON.stringify({ matched: false }), { status: 200 });
  }

  // 대표자: applied_at 가장 빠른 사람
  const representativeId = requests[0].user_id;

  // 트랜잭션: room 생성 → room_members INSERT → matching_requests 상태 업데이트
  const { data: room, error: roomError } = await supabase
    .from("rooms")
    .insert({ destination, representative_user_id: representativeId })
    .select()
    .single();

  if (roomError || !room) {
    return new Response(JSON.stringify({ error: "room creation failed" }), { status: 500 });
  }

  // room_members 삽입
  await supabase.from("room_members").insert(
    requests.map((r) => ({ room_id: room.id, user_id: r.user_id }))
  );

  // matching_requests 상태 → matched
  await supabase
    .from("matching_requests")
    .update({ status: "matched", room_id: room.id })
    .in("id", requests.map((r) => r.id));

  // 시스템 메시지 삽입
  const repUser = await supabase
    .from("users")
    .select("name")
    .eq("id", representativeId)
    .single();

  await supabase.from("messages").insert([
    {
      room_id: room.id,
      user_id: null,
      content: `🎉 그룹이 확정되었습니다!\n대표자: ${repUser.data?.name ?? ""}님`,
      message_type: "system",
    },
    {
      room_id: room.id,
      user_id: null,
      content: destination,
      message_type: "kakao_link",
    },
  ]);

  return new Response(JSON.stringify({ matched: true, roomId: room.id }), { status: 200 });
});
