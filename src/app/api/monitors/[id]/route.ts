import { NextRequest, NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { dbConnect } from '@/lib/db';
import { Monitor } from '@/models/Monitor';

type RouteContext = {
  params: Promise<{ id: string }>;
};




// GET request , fetching monitor
    export async function GET(_req: NextRequest, { params }: RouteContext) {
        try{
            const { id } = await params;
            if(!mongoose.Types.ObjectId.isValid(id)) {
                return NextResponse.json({ success: false, error: 'Invalid monitor ID' }, { status: 400 });
            }
            await dbConnect();
            const monitor = await Monitor.findById(id).lean();
            if (!monitor) {
      return NextResponse.json({ success: false, error: 'Monitor not found' }, { status: 404 });
    };
    return NextResponse.json({ success: true, data: monitor });
        }catch(error){
            console.error('[GET /api/monitors/[id]]', error);
            return NextResponse.json({ success: false, error: 'Failed to fetch monitor' }, { status: 500 });
        };
    };





    // PATCH request , Update a monitor
    export async function PATCH(req: NextRequest, { params }: RouteContext) {
            try{
                const { id } = await params;
                if(!mongoose.Types.ObjectId.isValid(id)) {
                    return NextResponse.json({ success: false, error: 'Invalid monitor ID' }, { status: 400 });
                }
                await dbConnect();
                const body  = await req.json();
                const { name, url, method, intervalSeconds, timeoutMs, expectedStatus, isActive } = body;
                const updated = await Monitor.findByIdAndUpdate(id,
                { name, url, method, intervalSeconds, timeoutMs, expectedStatus, isActive },
                { new: true, runValidators: true }
                ).lean();
                if (!updated) {
                return NextResponse.json({ success: false, error: 'Monitor not found' }, { status: 404 });
                }

                return NextResponse.json({ success: true, data: updated });
            }catch (error: unknown) {
    if (error instanceof Error && error.name === 'ValidationError') {
      return NextResponse.json({ success: false, error: error.message }, { status: 400 });
    }
    console.error('[PATCH /api/monitors/[id]]', error);
    return NextResponse.json({ success: false, error: 'Failed to update monitor' }, { status: 500 });
  }
}
        



// DELETE request , remove a monitor
export async function DELETE(_req: NextRequest, { params }: RouteContext) {
  try {
    const { id } = await params;
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json({ success: false, error: 'Invalid monitor ID' }, { status: 400 });
    }

    await dbConnect();
    const deleted = await Monitor.findByIdAndDelete(id).lean();
    if (!deleted) {
      return NextResponse.json({ success: false, error: 'Monitor not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: { id } });
  } catch (error) {
    console.error('[DELETE /api/monitors/[id]]', error);
    return NextResponse.json({ success: false, error: 'Failed to delete monitor' }, { status: 500 });
  }
}