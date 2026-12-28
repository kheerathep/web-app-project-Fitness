import React from 'react';
import { GymDetailClient } from '@/components/gym/GymDetailClient';

export default async function GymDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <GymDetailClient gymId={decodeURIComponent(id)} />;
}
