import { NextResponse } from "next/server";
import { dbConnect } from "@/lib/db";
import { redis } from "@/lib/redis";

export async function GET() {
  try {
    await dbConnect();
    const pong = await redis.ping();

    return NextResponse.json({
      status: "ok",
      mongodb: "connected",
      redis: pong === "PONG" ? "connected" : pong,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error("Health check failed:", error);
    return NextResponse.json(
      {
        status: "error",
        message: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 }
    );
  }
}