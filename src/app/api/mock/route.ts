import { NextResponse } from "next/server";
import { mockScan } from "@/core/mock";
export async function GET(){ return NextResponse.json({ scan: mockScan(), now: new Date().toISOString() }); }
