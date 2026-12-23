// BASIC IMPORTS
import { NextRequest, NextResponse } from 'next/server';
import { dbConnect } from '@/lib/db'; // adjust if your MongoDB helper has a different path/name
import { Monitor } from '@/models/Monitor';
import { success } from 'zod';



// GET request
export async function GET() {
    try{
        await dbConnect();
    const monitors = await Monitor.find().sort({createdAt: -1}).lean();
    return NextResponse.json({success: true, data: monitors});
    }catch(error){
        console.error('[GET /api/monitors]',error);
        return NextResponse.json(
            {success: false, error: 'Failed to fetch monitors'},
            {status: 500}

        )
    };
};




// POST request , create new monitors 
export async function POST (req : NextRequest) {
        try{
            await dbConnect();
            const body  = await req.json();

            const { name, url, method, intervalSeconds, timeoutMs, expectedStatus } = body;
            if(!name || !url){
                return NextResponse.json(
                    { success: false, error: 'name and url are required' },
                     { status: 400 }
                );
            }

            const monitor = await Monitor.create({
                name,
                url,
                method,
                intervalSeconds,
                timeoutMs,
                expectedStatus,
            });

            return NextResponse.json({ success: true, data: monitor }, { status: 201 });
        }catch(error: unknown){
            const err = error as { name?: string; message?: string };
            if (err.name === 'ValidationError') {
      return NextResponse.json(
        { success: false, error: err.message },
        { status: 400 }
      );
    };
    console.error('[POST /api/monitors]', error);
    return NextResponse.json(
      { success: false, error: 'Failed to create monitor' },
      { status: 500 }
    );
  }
}
