import books from "../db";

// Get Books
export async function GET(request: Request) {
  return Response.json(books);
}

// Post Book
export async function POST(request: Request) {
  const book = await request.json();
  books.push(book);

  return Response.json(book);
}
