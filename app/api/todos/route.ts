let todos: string[] = [];

export async function GET() {
  return Response.json(todos);
}

export async function POST(req: Request) {
  const { text } = await req.json();
  todos.push(text);
  return Response.json({ success: true });
}

export async function DELETE(req: Request) {
  const { index } = await req.json();
  todos.splice(index, 1);
  return Response.json({ success: true });
}