// Function: delete-user
// Purpose: Allows authenticated users to delete their own accounts in a React Native app

import { createClient } from "npm:@supabase/supabase-js@2.38.4";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
};

Deno.serve(async (req: Request) => {
  // Handle CORS preflight request
  if (req.method === "OPTIONS") {
    return new Response(null, {
      headers: corsHeaders,
      status: 204,
    });
  }

  try {
    console.log("Function called with method:", req.method);
    
    // Get the authorization header from the request
    const authHeader = req.headers.get("Authorization");
    
    console.log("Auth header present:", !!authHeader);
    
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

    console.log("Token length:", token.length);
    console.log("Token prefix:", token.substring(0, 10) + "...");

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

    console.log("User verified:", user.id, user.email);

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

    console.log("User successfully deleted:", user.id);

    return new Response(
      JSON.stringify({ 
        success: true, 
        message: "User account successfully deleted",
        user_id: user.id,
        email: user.email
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