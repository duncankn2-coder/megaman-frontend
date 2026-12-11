import { Suspense } from 'react';
import { Metadata } from 'next';
import ProjectsListClient from './ProjectsListClient';
import { getSiteContext } from '../utils/siteContext';

export const revalidate = 300;

export const metadata: Metadata = {
  title: 'Projects & Case Studies | MEGAMAN® High-Performance LED Solutions',
  description: 'Explore Megaman\'s architectural lighting portfolio. Filter by application type and discover our global references across Hospitality, Retail, Residential, and Commercial projects.',
};

async function getProjects() {
  try {
    const payloadUrl = process.env.NEXT_PUBLIC_PAYLOAD_URL || 'http://localhost:3000';
    const response = await fetch(`${payloadUrl}/api/projects?limit=100&depth=2&sort=-priority,-createdAt`, {
      next: { revalidate: 300 },
    });
    if (!response.ok) {
      throw new Error(`Failed to fetch projects: ${response.status}`);
    }
    const data = await response.json();
    return data.docs || [];
  } catch (error) {
    console.error('Error fetching projects from CMS:', error);
    return [];
  }
}

export default async function ProjectsPage() {
  const [projects, siteContext] = await Promise.all([
    getProjects(),
    getSiteContext(),
  ]);

  const filteredProjects = projects
    .filter(
      (project: { sites?: string[] }) => (!project.sites || project.sites.length === 0 ? siteContext !== 'hk' : project.sites.includes(siteContext)),
    )
    .sort((a: { priority?: number; createdAt?: string }, b: { priority?: number; createdAt?: string }) => {
      const pA = typeof a.priority === 'number' ? a.priority : 0;
      const pB = typeof b.priority === 'number' ? b.priority : 0;
      if (pB !== pA) return pB - pA;
      const tA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const tB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return tB - tA;
    });

  return (
    <Suspense fallback={<div className="container mx-auto px-6 py-24 text-center font-mono text-xs uppercase tracking-widest text-gray-400">Loading portfolio...</div>}>
      <ProjectsListClient initialProjects={filteredProjects} />
    </Suspense>
  );
}
