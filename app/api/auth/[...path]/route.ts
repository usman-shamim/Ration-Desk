import { getAuth } from "@/lib/auth/server";

export const dynamic = "force-dynamic";

type Handler = Record<string, (request: Request, context: unknown) => Promise<Response>>;

function handlers(): Handler {
  return getAuth().handler() as unknown as Handler;
}

export async function GET(request: Request, context: unknown) {
  return handlers().GET?.(request, context) ?? new Response("Not found", { status: 404 });
}

export async function POST(request: Request, context: unknown) {
  return handlers().POST?.(request, context) ?? new Response("Not found", { status: 404 });
}

export async function PUT(request: Request, context: unknown) {
  return handlers().PUT?.(request, context) ?? new Response("Not found", { status: 404 });
}

export async function PATCH(request: Request, context: unknown) {
  return handlers().PATCH?.(request, context) ?? new Response("Not found", { status: 404 });
}

export async function DELETE(request: Request, context: unknown) {
  return handlers().DELETE?.(request, context) ?? new Response("Not found", { status: 404 });
}
