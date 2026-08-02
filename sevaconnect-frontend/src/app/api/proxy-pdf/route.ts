import { NextRequest, NextResponse } from 'next/server';

export async function GET(req: NextRequest) {
  const url = req.nextUrl.searchParams.get('url');
  if (!url) return new NextResponse("Missing url", { status: 400 });
  
  try {
    const cookieHeader = req.headers.get('cookie') || '';
    
    const res = await fetch(url, {
      headers: {
        'Cookie': cookieHeader
      }
    });
    if (!res.ok) throw new Error("Failed to fetch from remote");
    
    // Copy the body stream
    const body = res.body;
    
    // Create new headers forcing PDF inline display
    const headers = new Headers();
    headers.set('Content-Type', 'application/pdf');
    headers.set('Content-Disposition', 'inline; filename="document.pdf"'); 
    // We omit access-control headers here since this is consumed by our own frontend (same-origin).
    
    return new NextResponse(body, {
      status: 200,
      headers
    });
  } catch (error) {
    console.error("Proxy error:", error);
    return new NextResponse("Error fetching PDF", { status: 500 });
  }
}
