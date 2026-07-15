import HomeClient from '@/components/HomeClient';
import { getProfile, getProjects } from '@/lib/queries';

export const revalidate = 3600;

export default async function Home() {
  try {
    const [profileData, projects] = await Promise.all([
      getProfile(),
      getProjects(),
    ]);

    if (!profileData) {
      throw new Error('Profile data not found');
    }

    return <HomeClient profileData={profileData} projects={projects} />;
  } catch (error) {
    console.error('Error fetching page data:', error);
    return <div>Error loading profile.</div>;
  }
}
