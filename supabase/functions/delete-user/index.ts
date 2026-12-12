// Function: delete-user
// Purpose: Allows authenticated users to delete their own accounts in a React Native app

import { createClient } from "npm:@supabase/supabase-js@2.38.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

/** Deletes the RevenueCat customer for this user. A failure never blocks the account deletion. */
async function deleteRevenueCatCustomer(userId: string) {
  const key = Deno.env.get("REVENUECAT_SECRET_KEY");
  if (!key) return;
  try {
    await fetch(`https://api.revenuecat.com/v1/subscribers/${encodeURIComponent(userId)}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${key}` },
    });
  } catch {
    console.error("RevenueCat customer deletion failed");
  }
}

Deno.serve(async (req: Request) => {
  // Handle CORS preflight request
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: corsHeaders,
      status: 204,
    });
  }

  try {
    // Get the authorization header from the request
    const authHeader = req.headers.get("Authorization");
    
    if (!authHeader) {
      return new Response(
        JSON.stringify({ 
          error: "Missing authorization header",
          details: "The Authorization header is missing from the request"
        }),
        { 
          status: 401, 
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    // Extract the JWT token
    let token = authHeader;
    if (authHeader.startsWith("Bearer ")) {
      token = authHeader.substring(7);
    }

    // Initialize Supabase admin client
    const supabaseAdmin = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "",
      {
        auth: {
          autoRefreshToken: false,
          persistSession: false,
        },
      }
    );

    // Verify the token directly using the admin client
    const { data: { user }, error: verifyError } = 
      await supabaseAdmin.auth.getUser(token);

    if (verifyError || !user) {
      console.log("Token verification error:", verifyError?.message);
      
      return new Response(
        JSON.stringify({ 
          error: "Invalid authentication token", 
          details: verifyError ? verifyError.message : "Unable to verify user with provided token"
        }),
        { 
          status: 401, 
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    // No email, token or other personal data is logged here (COMPLIANCE.md, GDPR Art 32).

    // Delete the user
    const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(
      user.id
    );

    if (deleteError) {
      console.log("User deletion error:", deleteError.message);
      
      return new Response(
        JSON.stringify({ 
          error: "Failed to delete user", 
          details: deleteError.message 
        }),
        { 
          status: 400, 
          headers: { ...corsHeaders, "Content-Type": "application/json" } 
        }
      );
    }

    // Best effort: also remove the purchase-history record RevenueCat keeps under this user id.
    await deleteRevenueCatCustomer(user.id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "User account successfully deleted"
      }),
      { 
        status: 200, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );

  } catch (error) {
    console.error("Error in delete-user function:", error);
    
    return new Response(
      JSON.stringify({ 
        error: "Server error", 
        details: error.message,
      }),
      { 
        status: 500, 
        headers: { ...corsHeaders, "Content-Type": "application/json" } 
      }
    );
  }
});