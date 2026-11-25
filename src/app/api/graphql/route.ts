import { ApolloServer } from "@apollo/server";
import { startServerAndCreateNextHandler } from "@as-integrations/next";
import { NextRequest } from "next/server";
import { typeDefs } from "@/graphql/typeDefs";
import { resolvers, GraphQLContext } from "@/graphql/resolvers";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";

const server = new ApolloServer<GraphQLContext>({
  typeDefs,
  resolvers,
});

const handler = startServerAndCreateNextHandler<NextRequest, GraphQLContext>(
  server,
  {
    context: async (): Promise<GraphQLContext> => {
      try {
        const supabase = createSupabaseServerClient();
        const {
          data: { user },
        } = await supabase.auth.getUser();

        if (!user) {
          return {
            userId: null,
            userRole: null,
            accountNumber: null,
            isBlocked: false,
          };
        }

        const admin = createSupabaseAdminClient();
        const { data: profile } = await admin
          .from("profiles")
          .select("role, account_number, is_blocked")
          .eq("id", user.id)
          .single();

        return {
          userId: user.id,
          userRole: (profile?.role as "CLIENT" | "ADMIN") ?? "CLIENT",
          accountNumber: profile?.account_number ?? null,
          isBlocked: Boolean(profile?.is_blocked),
        };
      } catch {
        return {
          userId: null,
          userRole: null,
          accountNumber: null,
          isBlocked: false,
        };
      }
    },
  }
);

export async function GET(request: NextRequest) {
  return handler(request);
}

export async function POST(request: NextRequest) {
  return handler(request);
}
