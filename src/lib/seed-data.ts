import { collection, writeBatch, getDocs, Firestore, doc } from 'firebase/firestore';
import type { Project } from './types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export const seedProjects: Omit<Project, 'id' | 'members'>[] = [
    {
        title: 'TeamSync AI UI/UX Redesign',
        description: 'A complete overhaul of the main application interface.',
        status: 'On Track',
        progress: 65,
    },
    {
        title: 'Q3 Marketing Campaign',
        description: 'Launch campaign for the new TeamSync AI features.',
        status: 'At Risk',
        progress: 30,
    },
    {
        title: 'Infrastructure Migration to Cloud',
        description: 'Migrate all backend services to a new cloud provider.',
        status: 'On Track',
        progress: 80,
    },
    {
        title: 'Mobile App Development',
        description: 'Create native iOS and Android apps for TeamSync AI.',
        status: 'Off Track',
        progress: 15,
    },
];

export async function seedDatabase(db: Firestore) {
    const projectsCollectionRef = collection(db, 'projects');
    const projectsSnapshot = await getDocs(projectsCollectionRef);

    // Only seed if the projects collection is empty
    if (projectsSnapshot.empty) {
        console.log('Seeding database...');
        const usersCollectionRef = collection(db, 'users');
        const usersSnapshot = await getDocs(usersCollectionRef);
        const users = usersSnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));

        // Ensure there are users to assign to projects
        if (users.length === 0) {
            console.log('No users found to assign to projects. Skipping project seeding.');
            return;
        }

        const batch = writeBatch(db);
        seedProjects.forEach(project => {
            const newProjectRef = doc(projectsCollectionRef);
            
            // Randomly assign 2-3 users to each project
            const shuffledUsers = users.sort(() => 0.5 - Math.random());
            const memberCount = Math.floor(Math.random() * 2) + 2; // 2 or 3 members
            const projectMembers = shuffledUsers.slice(0, memberCount).map(u => ({
                name: u.name,
                avatarUrl: u.avatarUrl,
                initials: u.initials
            }));

            batch.set(newProjectRef, { ...project, members: projectMembers });
        });
        
        batch.commit().then(() => {
            console.log('Successfully seeded the projects collection.');
        }).catch(error => {
            if (error.code === 'permission-denied') {
                const permissionError = new FirestorePermissionError({
                    path: projectsCollectionRef.path,
                    operation: 'create', // This is a batch create operation
                    requestResourceData: { note: "Batch write for seeding projects." },
                });
                errorEmitter.emit('permission-error', permissionError);
            } else {
                console.error('Error seeding database:', error);
            }
        });

    } else {
        console.log('Projects collection already contains data, skipping seed.');
    }
}
