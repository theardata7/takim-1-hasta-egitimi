import { handle } from "../../ai/eas-api.cjs";

type RouteParams = { path: string | string[] };

function forward(request: Request, params: RouteParams) {
  return handle(request, params);
}

export function GET(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function HEAD(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function POST(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function PUT(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function PATCH(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function DELETE(request: Request, params: RouteParams) {
  return forward(request, params);
}

export function OPTIONS(request: Request, params: RouteParams) {
  return forward(request, params);
}
