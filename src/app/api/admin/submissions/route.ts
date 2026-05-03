import { NextRequest, NextResponse } from 'next/server';
import { getAdminClient } from '@/lib/supabase';

export const dynamic = 'force-dynamic';

function isAuthorized(req: NextRequest): boolean {
  const token = req.cookies.get('admin_auth')?.value;
  const expected = process.env.ADMIN_TOKEN || 'african-stories-admin';
  return token === expected;
}

export async function GET(req: NextRequest) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: 'Unauthorized.' }, { status: 401 });
  }

  const { searchParams } = new URL(req.url);
  const status = searchParams.get('status');
  const search = searchParams.get('search');

  const supabase = getAdminClient();

  let query = supabase
    .from('submissions')
    .select('*')
    .order('created_at', { ascending: false });

  if (status && status !== 'all') {
    query = query.eq('status', status);
  }

  if (search) {
    query = query.or(
      `full_name.ilike.%${search}%,email.ilike.%${search}%,story_title.ilike.%${search}%`,
    );
  }

  const { data, error } = await query;

  if (error) {
    console.error('Admin submissions fetch error:', error);
    return NextResponse.json(
      { error: 'Failed to fetch submissions.' },
      { status: 500 },
    );
  }

  return NextResponse.json({ submissions: data });
}
