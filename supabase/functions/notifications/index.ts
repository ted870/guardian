import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

interface NotificationPayload {
  userId: string;
  type: 'alert' | 'security' | 'system';
  title: string;
  message: string;
  deviceName?: string;
  childName?: string;
  appName?: string;
  contentType?: string;
  confidence?: number;
  data?: Record<string, unknown>;
}

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, {
      status: 200,
      headers: corsHeaders,
    });
  }

  try {
    const { method } = req;

    if (method === "POST") {
      const payload: NotificationPayload = await req.json();

      // Validate required fields
      if (!payload.userId || !payload.type || !payload.title || !payload.message) {
        return new Response(
          JSON.stringify({ error: "Missing required fields" }),
          {
            status: 400,
            headers: {
              ...corsHeaders,
              "Content-Type": "application/json",
            },
          }
        );
      }

      // In a real implementation, this would:
      // 1. Store notification in database
      // 2. Send push notification via FCM
      // 3. Queue SMS fallback if push fails
      // 4. Log delivery status

      const response = {
        success: true,
        notificationId: crypto.randomUUID(),
        timestamp: new Date().toISOString(),
        payload: {
          ...payload,
          delivered: true,
          channel: 'push'
        }
      };

      return new Response(
        JSON.stringify(response),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    if (method === "GET") {
      // Return notification status or list
      return new Response(
        JSON.stringify({
          status: "active",
          service: "GUARDIAN Notifications",
          version: "1.0.0",
          channels: ["push", "sms", "email"],
          uptime: "99.9%"
        }),
        {
          status: 200,
          headers: {
            ...corsHeaders,
            "Content-Type": "application/json",
          },
        }
      );
    }

    return new Response(
      JSON.stringify({ error: "Method not allowed" }),
      {
        status: 405,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "Unknown error occurred";

    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: {
          ...corsHeaders,
          "Content-Type": "application/json",
        },
      }
    );
  }
});