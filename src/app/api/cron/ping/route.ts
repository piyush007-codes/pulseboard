import { NextRequest, NextResponse } from 'next/server';
import { dbConnect } from '@/lib/db';
import { redis } from '@/lib/redis';
import { pingUrl } from '@/lib/ping';
import { Monitor } from '@/models/Monitor';
import { PingLog } from '@/models/PingLog';

const LOCK_KEY = 'pulseboard:cron:ping:lock';
const LOCK_TTL_SECONDS = 55;

export async function GET(req: NextRequest) {
  // 1. Verify secret so random users can't trigger your worker
  const authHeader = req.headers.get('authorization');
  if (authHeader !== `Bearer ${process.env.CRON_SECRET}`) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  // 2. Acquire Redis lock (prevents two workers from colliding)
  const locked = await redis.set(LOCK_KEY, '1', {
    nx: true,
    ex: LOCK_TTL_SECONDS,
  });

  if (!locked) {
    return NextResponse.json(
      { message: 'Ping worker already running, skipping.' },
      { status: 429 }
    );
  }
try {
    await dbConnect();

    const monitors = await Monitor.find({ isActive: true }).lean();

    if (monitors.length === 0) {
      return NextResponse.json({ checked: 0, message: 'No active monitors' });
    }

    const results = await Promise.all(
      monitors.map(async (monitor) => {
        const result = await pingUrl(
          monitor.url,
          monitor.method,
          monitor.timeoutMs,
          monitor.expectedStatus
        );

        await PingLog.create({
          monitorId: monitor._id,
          isUp: result.isUp,
          statusCode: result.statusCode,
          latencyMs: result.responseTimeMs,
          error: result.error,
        });

        await Monitor.findByIdAndUpdate(monitor._id, {
          status: result.isUp ? 'up' : 'down',
          lastCheckedAt: new Date(),
        });

        return {
          id: String(monitor._id),
          name: monitor.name,
          ...result,
        };
      })
    );

    return NextResponse.json({ checked: results.length, results });
  } catch (error: unknown) {
    console.error('Cron ping failed:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  } finally {
    await redis.del(LOCK_KEY);
  }
}
