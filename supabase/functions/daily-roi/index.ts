import { MongoClient, ObjectId } from "npm:mongodb@6.12.0";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

let client: MongoClient | null = null;

async function getDb() {
  if (!client) {
    const uri = Deno.env.get("MONGODB_URI");
    if (!uri) throw new Error("MONGODB_URI not configured");
    client = new MongoClient(uri);
    await client.connect();
  }
  return client.db("vaultgrow");
}

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const db = await getDb();
    const investments = db.collection("investments");
    const users = db.collection("users");

    // Find all confirmed investments that haven't completed 5 days of ROI
    const activeInvestments = await investments.find({
      status: "confirmed",
      roiDaysCompleted: { $lt: 5 },
    }).toArray();

    let processed = 0;

    for (const inv of activeInvestments) {
      const daysCompleted = inv.roiDaysCompleted || 0;
      const dailyReturn = inv.amount * 0.15; // 15% daily ROI

      if (daysCompleted < 5) {
        const newDays = daysCompleted + 1;
        const isComplete = newDays >= 5;

        // Update investment
        await investments.updateOne(
          { _id: inv._id },
          {
            $set: {
              roiDaysCompleted: newDays,
              ...(isComplete ? { status: "completed", completedAt: new Date() } : {}),
            },
          }
        );

        // Credit user wallet & withdrawable balance
        await users.updateOne(
          { _id: new ObjectId(inv.userId) },
          {
            $inc: {
              walletBalance: dailyReturn,
              withdrawableBalance: dailyReturn,
            },
          }
        );

        // If complete, decrement active investments
        if (isComplete) {
          await users.updateOne(
            { _id: new ObjectId(inv.userId) },
            { $inc: { activeInvestments: -1 } }
          );
        }

        processed++;
      }
    }

    return new Response(
      JSON.stringify({ message: `Processed ${processed} investments`, timestamp: new Date().toISOString() }),
      { headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch (e: any) {
    console.error("Daily ROI Error:", e);
    return new Response(
      JSON.stringify({ error: e.message }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
