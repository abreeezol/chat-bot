import { getFiles } from '@/index';
import { NextResponse } from 'next/server';

export async function GET() {
  try {
    const files = await getFiles();
    return NextResponse.json(files);
  } catch (error) {
    return NextResponse.json({error: 'Internal server error'}, {status: 500});
  }
}