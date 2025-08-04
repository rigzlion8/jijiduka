import { getServerSession } from "next-auth";
import { authOptions } from "./authOptions";
import { NextResponse } from "next/server";

export async function requireAdmin(req, res) {
  const session = await getServerSession(req, res, authOptions);
  
  if (session?.user?.role !== 'admin') {
    return NextResponse.json(
      { error: 'Admin access required' },
      { status: 403 }
    );
  }
  
  return session.user;
}